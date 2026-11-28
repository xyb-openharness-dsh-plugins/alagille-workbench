/**
 * 小杰宝 AlagillePal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与林小杰/苏小诺演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'alagille_genetic_profiles', 'ibat_medication_logs', 'itchro_xanthoma_logs',
  'cardiac_vascular_screens', 'spine_renal_eye_screens', 'growth_nutrition_logs',
  'portal_hypertension_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'cholestasis_labs', title: '1. 胆汁淤积核心生化（sBA/TBIL/GGT）' },
  { key: 'itch_xanthoma_obs', title: '2. ItchRO(Obs) 瘙痒与黄瘤负荷' },
  { key: 'ibat_gi_tolerance', title: '3. IBAT 抑制剂依从性与腹泻耐受' },
  { key: 'fat_soluble_vitamins', title: '4. 脂溶性维生素 A/D/E/K 监测' },
  { key: 'growth_z_score', title: '5. 生长发育与营养 Z-score' },
  { key: 'cardiac_pulmonary', title: '6. 肺动脉狭窄与心脏超声随访' },
  { key: 'liver_portal_htn', title: '7. 肝细胞损伤与门脉高压监测' },
  { key: 'renal_bone_screen', title: '8. 肾功能与骨骼脊柱随访' },
  { key: 'nutrition_sleep_qol', title: '9. 喂养热卡与家庭睡眠影响' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#1e5a8a', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insGenetic = db.prepare(`INSERT INTO alagille_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text,
       bile_duct_paucity_text, five_features_text, caregiver_proxy_text,
       report_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insIbat = db.prepare(`INSERT INTO ibat_medication_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct,
       daily_stool_freq, bristol_type, gi_tolerance_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insItch = db.prepare(`INSERT INTO itchro_xanthoma_logs
      (profile_key, observed_on, timepoint_label, itchro_caregiver_grade, night_scratch_wakes,
       scratch_minutes, xanthoma_burden_grade, sba_paired_val, tbil_paired_val, skin_sleep_care_note,
       recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insCardioVasc = db.prepare(`INSERT INTO cardiac_vascular_screens
      (profile_key, screened_on, track_kind, lpa_peak_vel_ms, rpa_peak_vel_ms, rv_pressure_note,
       vascular_mra_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insSpineRenalEye = db.prepare(`INSERT INTO spine_renal_eye_screens
      (profile_key, screened_on, organ_track, spine_cobb_angle_deg, butterfly_vertebra_note,
       scr_umol, renal_ultrasound_note, posterior_embryotoxon_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insGrowthNutri = db.prepare(`INSERT INTO growth_nutrition_logs
      (profile_key, measured_on, height_mode, height_cm, weight_kg, haz_zscore, waz_zscore,
       daily_calorie_kcal_kg, fat_soluble_vitamin_grade, mct_feeding_note, vitamin_adek_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insPortalHtn = db.prepare(`INSERT INTO portal_hypertension_logs
      (profile_key, logged_on, alt_ul, ast_ul, plt_count, spleen_span_cm, inr_val,
       portal_echo_note, transplant_eval_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['SBA', 'TBIL', 'ITCHRO_CAREGIVER_GRADE', 'FAT_SOLUBLE_VITAMIN_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.alagilleRecord && p.alagilleRecord.geneSymbolText) {
        const gp = p.alagilleRecord
        insGenetic.run(
          p.id, gp.specimenDate ?? null, gp.geneSymbolText || '', gp.variantVerbatimText || '',
          gp.inheritanceOriginText ?? null, gp.bileDuctPaucityText ?? null, gp.fiveFeaturesText ?? null,
          gp.caregiverProxyText ?? null, gp.reportOrg ?? null, gp.reportRef ?? null, seed.TODAY,
        )
        if (gp.subtypeLabel) insFact.run(p.id, 'alagille_subtype_label', gp.subtypeLabel, seed.TODAY)
      }
      for (const ix of p.itchroXanthomaLogs || []) {
        insItch.run(
          p.id, ix.observedOn, ix.timepointLabel || 'followup', ix.itchroCaregiverGrade ?? null,
          ix.nightScratchWakes ?? null, ix.scratchMinutes ?? null, ix.xanthomaBurdenGrade ?? null,
          ix.sbaPairedVal ?? null, ix.tbilPairedVal ?? null, ix.skinSleepCareNote ?? null,
          ix.recorderOrg ?? null, ix.note ?? null, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insIbat.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.adherencePct ?? null, t.dailyStoolFreq ?? null, t.bristolType ?? null,
          t.giToleranceNote ?? null, t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const cv of p.cardiacVascularScreens || []) {
        insCardioVasc.run(
          p.id, cv.screenedOn, cv.trackKind || 'cardiac_echo', cv.lpaPeakVelMs ?? null,
          cv.rpaPeakVelMs ?? null, cv.rvPressureNote ?? null, cv.vascularMraNote ?? null,
          cv.nextDueNote ?? null, cv.org ?? null, cv.note ?? null, cv.private ? 1 : 0,
        )
      }
      for (const sre of p.spineRenalEyeScreens || []) {
        insSpineRenalEye.run(
          p.id, sre.screenedOn, sre.organTrack || 'spine', sre.spineCobbAngleDeg ?? null,
          sre.butterflyVertebraNote ?? null, sre.scrUmol ?? null, sre.renalUltrasoundNote ?? null,
          sre.posteriorEmbryotoxonNote ?? null, sre.nextDueNote ?? null, sre.org ?? null, sre.note ?? null, sre.private ? 1 : 0,
        )
      }
      for (const gn of p.growthNutritionLogs || []) {
        insGrowthNutri.run(
          p.id, gn.measuredOn, gn.heightMode || '站位身高', gn.heightCm ?? null,
          gn.weightKg ?? null, gn.hazZscore ?? null, gn.wazZscore ?? null,
          gn.dailyCalorieKcalKg ?? null, gn.fatSolubleVitaminGrade ?? null,
          gn.mctFeedingNote ?? null, gn.vitaminAdekNote ?? null, gn.org ?? null, gn.note ?? null, gn.private ? 1 : 0,
        )
      }
      for (const ph of p.portalHypertensionLogs || []) {
        insPortalHtn.run(
          p.id, ph.loggedOn, ph.altUl ?? null, ph.astUl ?? null,
          ph.pltCount ?? null, ph.spleenSpanCm ?? null, ph.inrVal ?? null,
          ph.portalEchoNote ?? null, ph.transplantEvalNote ?? null, ph.org ?? null, ph.note ?? null, ph.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '代记家长', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genRow = db.prepare('SELECT * FROM alagille_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'alagille_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const alagilleRecord = genRow ? {
    specimenDate: genRow.specimen_date,
    geneSymbolText: genRow.gene_symbol_text,
    variantVerbatimText: genRow.variant_verbatim_text,
    inheritanceOriginText: genRow.inheritance_origin_text,
    bileDuctPaucityText: genRow.bile_duct_paucity_text,
    fiveFeaturesText: genRow.five_features_text,
    caregiverProxyText: genRow.caregiver_proxy_text,
    reportOrg: genRow.report_org,
    reportRef: genRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || genRow.gene_symbol_text || '',
  } : null

  const itchroXanthomaLogs = db.prepare('SELECT * FROM itchro_xanthoma_logs WHERE profile_key = ? ORDER BY observed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    observedOn: r.observed_on,
    timepointLabel: r.timepoint_label,
    itchroCaregiverGrade: r.itchro_caregiver_grade,
    nightScratchWakes: r.night_scratch_wakes,
    scratchMinutes: r.scratch_minutes,
    xanthomaBurdenGrade: r.xanthoma_burden_grade,
    sbaPairedVal: r.sba_paired_val,
    tbilPairedVal: r.tbil_paired_val,
    skinSleepCareNote: r.skin_sleep_care_note,
    recorderOrg: r.recorder_org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const treatments = db.prepare('SELECT * FROM ibat_medication_logs WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.regimen_text,
    startDate: r.start_date,
    endDate: r.end_date,
    adherencePct: r.adherence_pct,
    dailyStoolFreq: r.daily_stool_freq,
    bristolType: r.bristol_type,
    giToleranceNote: r.gi_tolerance_note,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const cardiacVascularScreens = db.prepare('SELECT * FROM cardiac_vascular_screens WHERE profile_key = ? ORDER BY screened_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    screenedOn: r.screened_on,
    trackKind: r.track_kind,
    lpaPeakVelMs: r.lpa_peak_vel_ms,
    rpaPeakVelMs: r.rpa_peak_vel_ms,
    rvPressureNote: r.rv_pressure_note,
    vascularMraNote: r.vascular_mra_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const spineRenalEyeScreens = db.prepare('SELECT * FROM spine_renal_eye_screens WHERE profile_key = ? ORDER BY screened_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    screenedOn: r.screened_on,
    organTrack: r.organ_track,
    spineCobbAngleDeg: r.spine_cobb_angle_deg,
    butterflyVertebraNote: r.butterfly_vertebra_note,
    scrUmol: r.scr_umol,
    renalUltrasoundNote: r.renal_ultrasound_note,
    posteriorEmbryotoxonNote: r.posterior_embryotoxon_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const growthNutritionLogs = db.prepare('SELECT * FROM growth_nutrition_logs WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    measuredOn: r.measured_on,
    heightMode: r.height_mode,
    heightCm: r.height_cm,
    weightKg: r.weight_kg,
    hazZscore: r.haz_zscore,
    wazZscore: r.waz_zscore,
    dailyCalorieKcalKg: r.daily_calorie_kcal_kg,
    fatSolubleVitaminGrade: r.fat_soluble_vitamin_grade,
    mctFeedingNote: r.mct_feeding_note,
    vitaminAdekNote: r.vitamin_adek_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const portalHypertensionLogs = db.prepare('SELECT * FROM portal_hypertension_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    altUl: r.alt_ul,
    astUl: r.ast_ul,
    pltCount: r.plt_count,
    spleenSpanCm: r.spleen_span_cm,
    inrVal: r.inr_val,
    portalEchoNote: r.portal_echo_note,
    transplantEvalNote: r.transplant_eval_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['SBA', 'TBIL', 'ITCHRO_CAREGIVER_GRADE', 'FAT_SOLUBLE_VITAMIN_GRADE']),
    isDemo: Boolean(s.is_demo),
    alagilleRecord,
    itchroXanthomaLogs,
    treatments,
    labs,
    cardiacVascularScreens,
    spineRenalEyeScreens,
    growthNutritionLogs,
    portalHypertensionLogs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患儿姓名/称呼不能为空')
  const key = String(input.profileKey || ('alagille-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建阿拉杰里综合征（ALGS）家长代记随访档案').trim()
  const headline = String(input.headline || `${name} 的本机家长代记随访档案，可在各模块陆续登记 JAG1/NOTCH2 基因报告原文、sBA/TBIL 与 ItchRO(Obs) 瘙痒观察、IBAT 抑制剂耐受及五项共病独立轨道。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['SBA', 'TBIL', 'ITCHRO_CAREGIVER_GRADE', 'FAT_SOLUBLE_VITAMIN_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.geneSymbolText || input.variantVerbatimText || input.caregiverProxyText) {
    db.prepare(`INSERT INTO alagille_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text, caregiver_proxy_text, created_on)
      VALUES (?,?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.geneSymbolText || 'JAG1 / NOTCH2 待补充'), String(input.variantVerbatimText || '待补充基因报告原文'), input.inheritanceOriginText ?? null, input.caregiverProxyText ?? null, today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment' || kind === 'ibat_med') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('IBAT/用药或营养方案名称不能为空')
    const info = db.prepare(`INSERT INTO ibat_medication_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct, daily_stool_freq, bristol_type, gi_tolerance_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.adherencePct != null && p.adherencePct !== '' ? Number(p.adherencePct) : null,
        p.dailyStoolFreq != null && p.dailyStoolFreq !== '' ? Number(p.dailyStoolFreq) : null,
        p.bristolType != null && p.bristolType !== '' ? Number(p.bristolType) : null,
        p.giToleranceNote ?? null, p.statusText || '在用中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'itchro_xanthoma') {
    const info = db.prepare(`INSERT INTO itchro_xanthoma_logs
      (profile_key, observed_on, timepoint_label, itchro_caregiver_grade, night_scratch_wakes, scratch_minutes, xanthoma_burden_grade, sba_paired_val, tbil_paired_val, skin_sleep_care_note, recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.observedOn || today, p.timepointLabel || '随访观察',
        p.itchroCaregiverGrade != null && p.itchroCaregiverGrade !== '' ? Number(p.itchroCaregiverGrade) : null,
        p.nightScratchWakes != null && p.nightScratchWakes !== '' ? Number(p.nightScratchWakes) : null,
        p.scratchMinutes != null && p.scratchMinutes !== '' ? Number(p.scratchMinutes) : null,
        p.xanthomaBurdenGrade != null && p.xanthomaBurdenGrade !== '' ? Number(p.xanthomaBurdenGrade) : null,
        p.sbaPairedVal != null && p.sbaPairedVal !== '' ? Number(p.sbaPairedVal) : null,
        p.tbilPairedVal != null && p.tbilPairedVal !== '' ? Number(p.tbilPairedVal) : null,
        p.skinSleepCareNote ?? null, p.recorderOrg || '家长代记', p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'cardiac_vascular') {
    const info = db.prepare(`INSERT INTO cardiac_vascular_screens
      (profile_key, screened_on, track_kind, lpa_peak_vel_ms, rpa_peak_vel_ms, rv_pressure_note, vascular_mra_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.screenedOn || today, p.trackKind || 'cardiac_echo',
        p.lpaPeakVelMs != null && p.lpaPeakVelMs !== '' ? Number(p.lpaPeakVelMs) : null,
        p.rpaPeakVelMs != null && p.rpaPeakVelMs !== '' ? Number(p.rpaPeakVelMs) : null,
        p.rvPressureNote ?? null, p.vascularMraNote ?? null, p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'spine_renal_eye') {
    const info = db.prepare(`INSERT INTO spine_renal_eye_screens
      (profile_key, screened_on, organ_track, spine_cobb_angle_deg, butterfly_vertebra_note, scr_umol, renal_ultrasound_note, posterior_embryotoxon_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.screenedOn || today, p.organTrack || 'spine',
        p.spineCobbAngleDeg != null && p.spineCobbAngleDeg !== '' ? Number(p.spineCobbAngleDeg) : null,
        p.butterflyVertebraNote ?? null,
        p.scrUmol != null && p.scrUmol !== '' ? Number(p.scrUmol) : null,
        p.renalUltrasoundNote ?? null, p.posteriorEmbryotoxonNote ?? null, p.nextDueNote ?? null,
        p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'growth_nutrition') {
    const info = db.prepare(`INSERT INTO growth_nutrition_logs
      (profile_key, measured_on, height_mode, height_cm, weight_kg, haz_zscore, waz_zscore, daily_calorie_kcal_kg, fat_soluble_vitamin_grade, mct_feeding_note, vitamin_adek_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.measuredOn || today, p.heightMode || '站位身高',
        p.heightCm != null && p.heightCm !== '' ? Number(p.heightCm) : null,
        p.weightKg != null && p.weightKg !== '' ? Number(p.weightKg) : null,
        p.hazZscore != null && p.hazZscore !== '' ? Number(p.hazZscore) : null,
        p.wazZscore != null && p.wazZscore !== '' ? Number(p.wazZscore) : null,
        p.dailyCalorieKcalKg != null && p.dailyCalorieKcalKg !== '' ? Number(p.dailyCalorieKcalKg) : null,
        p.fatSolubleVitaminGrade != null && p.fatSolubleVitaminGrade !== '' ? Number(p.fatSolubleVitaminGrade) : null,
        p.mctFeedingNote ?? null, p.vitaminAdekNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'portal_htn') {
    const info = db.prepare(`INSERT INTO portal_hypertension_logs
      (profile_key, logged_on, alt_ul, ast_ul, plt_count, spleen_span_cm, inr_val, portal_echo_note, transplant_eval_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today,
        p.altUl != null && p.altUl !== '' ? Number(p.altUl) : null,
        p.astUl != null && p.astUl !== '' ? Number(p.astUl) : null,
        p.pltCount != null && p.pltCount !== '' ? Number(p.pltCount) : null,
        p.spleenSpanCm != null && p.spleenSpanCm !== '' ? Number(p.spleenSpanCm) : null,
        p.inrVal != null && p.inrVal !== '' ? Number(p.inrVal) : null,
        p.portalEchoNote ?? null, p.transplantEvalNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '代记家长', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('资料名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('未知记录类型：' + kind)
}
