/* 阿拉杰里综合征（Alagille syndrome，ALGS · 小杰宝 AlagillePal · 罕见病 R3 #05）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是家长代记与科普视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 阿拉杰里综合征（ALGS）数据层红线（0 主观判断列）：
 *   A. 全库不设任何主观判断类、综合评分推算类或入选资格类列名；
 *   B. JAG1 / NOTCH2 基因检测位点、小叶间胆管稀少病理及五项主要特征（慢性胆汁淤积、心脏结构异常、椎体异常、眼后胚胎环、特征性面容）仅原话照录，工作台绝不推算；
 *   C. 9 大分组 24 项核心指标（含 ITCHRO_CAREGIVER_GRADE / XANTHOMA_BURDEN_GRADE / FAT_SOLUBLE_VITAMIN_GRADE 离散散点）仅存客观测量值与报告自带参考区间；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 3岁4个月 · JAG1 移码变异 · 林妈妈代记 / 7岁8个月 · NOTCH2 错义变异 · 苏爸爸代记）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- ALGS 确诊或 IBAT 抑制剂随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「基因与临床确诊随访起点」「多系统年度随访起点」
  action_plan   TEXT,            -- 医生随访与护理计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025 / GeneReviews / GALA 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 确诊基线 / IBAT启治第4周 / IBAT第12周 / 半年度随访 / 年度MDT随访
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 生化全套 / 酶法胆汁酸 / 高效液相维生素 / 家长夜间观察 / 心脏超声 / 门诊测量
  org           TEXT,            -- 检验/影像机构或「家长代记」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、阿拉杰里综合征（ALGS）家长代记专属临床实体（7） ---------- */

/* 1. JAG1 / NOTCH2 基因档案与五项主要特征病历原话照录 */
CREATE TABLE IF NOT EXISTS alagille_genetic_profiles (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date          TEXT,            -- 基因检测或确诊报告日期
  gene_symbol_text       TEXT NOT NULL,   -- JAG1 (20p12.2) / NOTCH2 (1p13) 报告原文
  variant_verbatim_text  TEXT NOT NULL,   -- 变异位点、外显子与氨基酸改变报告原文（工作台绝不重分类）
  inheritance_origin_text TEXT,           -- 新生变异 (de novo) / 父源或母源遗传验证原文
  bile_duct_paucity_text TEXT,            -- 肝活检小叶间胆管稀少或胆汁淤积病历原话照录
  five_features_text     TEXT,            -- 五项主要特征（胆汁淤积/心脏/蝴蝶椎/后胚胎环/面容）病历原话照录
  caregiver_proxy_text   TEXT,            -- 代记家长称谓与家庭遗传咨询记录原话
  report_org             TEXT,
  report_ref             TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER,
  created_on             TEXT
);

/* 2. IBAT 抑制剂（氯马昔巴特 / 奥德昔巴特）与利胆营养干预历程（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS ibat_medication_logs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- ibat_maralixibat_solution / ibat_odevixibat_capsule / udca_choleretic_support / fat_soluble_vitamin_adek / mct_high_calorie_feeding / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 照处方抄录的完整医嘱原话（不换算剂量、不给加减量建议）
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示在用中
  adherence_pct    REAL,              -- 家长代记服药依从率（%）
  daily_stool_freq REAL,              -- 每日大便次数（次/天）
  bristol_type     INTEGER,           -- Bristol 大便性状（1–7 型）
  gi_tolerance_note TEXT,             -- 腹泻/腹痛胃肠道耐受与随餐方式记录原话
  status_text      TEXT,              -- 在用中 / 已完成 / 调整观察中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 3. ItchRO(Obs) 家长代记瘙痒观察、夜间抓挠与黄瘤负荷记录（与化验并置，不写因果） */
CREATE TABLE IF NOT EXISTS itchro_xanthoma_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  observed_on            TEXT NOT NULL,
  timepoint_label        TEXT NOT NULL,   -- baseline / week_4 / week_12 / month_6 / annual_followup
  itchro_caregiver_grade INTEGER,         -- ItchRO(Obs) 家长观察分级（0–4 离散节点）
  night_scratch_wakes    INTEGER,         -- 夜间因抓挠醒来次数（次/夜）
  scratch_minutes        REAL,            -- 白天与夜间合计抓挠时长估计（分钟/天）
  xanthoma_burden_grade  INTEGER,         -- 皮肤黄瘤分布与负荷分级（0–3 离散节点）
  sba_paired_val         REAL,            -- 同期并置血清总胆汁酸 sBA（μmol/L，仅并列展示不写因果）
  tbil_paired_val        REAL,            -- 同期并置总胆红素 TBIL（μmol/L，仅并列展示不写因果）
  skin_sleep_care_note   TEXT,            -- 皮肤抓痕部位、棉质睡衣/润肤/剪指甲及睡眠观察原话
  recorder_org           TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER,
  created_on             TEXT
);

/* 4. 心脏超声（外周肺动脉狭窄 / 法洛四联症）与头颅/主动脉血管影像随访轨道 */
CREATE TABLE IF NOT EXISTS cardiac_vascular_screens (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  screened_on           TEXT NOT NULL,
  track_kind            TEXT NOT NULL,   -- cardiac_echo / vascular_mra_cta
  lpa_peak_vel_ms       REAL,            -- 左肺动脉分支峰值流速（m/s）
  rpa_peak_vel_ms       REAL,            -- 右肺动脉分支峰值流速（m/s）
  rv_pressure_note      TEXT,            -- 右心室压力梯度/法洛四联症修补状态超声报告原话
  vascular_mra_note     TEXT,            -- 头颅 MRA（颅内动脉瘤筛查）/ 主动脉影像报告原话
  next_due_note         TEXT,            -- 下次专科随访计划原话
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 5. 脊柱（蝴蝶椎 / Cobb 角）、肾脏超声与眼科（后胚胎环）共病独立随访轨道（无总评） */
CREATE TABLE IF NOT EXISTS spine_renal_eye_screens (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  screened_on           TEXT NOT NULL,
  organ_track           TEXT NOT NULL,   -- spine / renal / eye
  spine_cobb_angle_deg  REAL,            -- 脊柱正侧位 X 线 Cobb 角（°）
  butterfly_vertebra_note TEXT,          -- 蝴蝶椎/半椎体与骨密度影像报告原话
  scr_umol              REAL,            -- 血清肌酐（μmol/L）
  renal_ultrasound_note TEXT,            -- 泌尿系超声（肾实质回声/结构）与肾小管检查报告原话
  posterior_embryotoxon_note TEXT,       -- 眼科裂隙灯（后胚胎环/Axenfeld 异常）与视力报告原话
  next_due_note         TEXT,            -- 下次复查安排原话
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 6. 生长发育测量（区分卧位身长/站位身高可比组）、Z-score、MCT 强化喂养与脂溶性维生素日志 */
CREATE TABLE IF NOT EXISTS growth_nutrition_logs (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  measured_on               TEXT NOT NULL,
  height_mode               TEXT NOT NULL,   -- 卧位身长 / 站位身高（不同测量方式拆成独立可比组）
  height_cm                 REAL,            -- 身长或身高（cm）
  weight_kg                 REAL,            -- 体重（kg）
  haz_zscore                REAL,            -- 年龄别身长/身高 Z-score（SD）
  waz_zscore                REAL,            -- 年龄别体重 Z-score（SD）
  daily_calorie_kcal_kg     REAL,            -- 每日热卡摄入估计（kcal/kg/d）
  fat_soluble_vitamin_grade INTEGER,         -- 脂溶性维生素 A/D/E/K 综合达标分级（0–3 离散节点）
  mct_feeding_note          TEXT,            -- 高热卡强化、中链脂肪（MCT）替换比例与进食时长记录
  vitamin_adek_note         TEXT,            -- 维生素 A / 25(OH)D / E / INR(VitK) 检测与补充原话
  org                       TEXT,
  note                      TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER
);

/* 7. 肝脏转氨酶、血小板、脾脏超声与门脉高压随访日志 */
CREATE TABLE IF NOT EXISTS portal_hypertension_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on              TEXT NOT NULL,
  alt_ul                 REAL,            -- 丙氨酸氨基转移酶 ALT（U/L）
  ast_ul                 REAL,            -- 天冬氨酸氨基转移酶 AST（U/L）
  plt_count              REAL,            -- 血小板计数（×10⁹/L）
  spleen_span_cm         REAL,            -- 超声脾脏长径或肋下（cm）
  inr_val                REAL,            -- 凝血酶原国际标准化比值 INR
  portal_echo_note       TEXT,            -- 门静脉内径/流速、肝脏弹性或胃镜食管静脉曲张报告原话
  transplant_eval_note   TEXT,            -- 肝移植多学科团队随访沟通原话（仅抄录医嘱）
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / night_care_fatigue / school_social / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 夜间陪护抓挠疲惫 / 幼儿园入园饮食沟通 / 基因结果家庭情绪
  body          TEXT NOT NULL,
  author        TEXT,            -- 代记家长（林妈妈 / 苏爸爸）
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 sBA 与夜间瘙痒变化 / 脂溶性维生素复查 / 脊柱与血管筛查安排）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 基因检测报告 / 胆汁酸与肝功生化 / 心脏超声 / 脊柱X线与腹部超声
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录（以处方为准）
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_alagille_genetic_profile ON alagille_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_ibat_meds_profile ON ibat_medication_logs(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_itchro_xanthoma_profile ON itchro_xanthoma_logs(profile_key, observed_on);
CREATE INDEX IF NOT EXISTS idx_cardiac_vascular_profile ON cardiac_vascular_screens(profile_key, screened_on);
CREATE INDEX IF NOT EXISTS idx_spine_renal_eye_profile ON spine_renal_eye_screens(profile_key, screened_on);
CREATE INDEX IF NOT EXISTS idx_growth_nutrition_profile ON growth_nutrition_logs(profile_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_portal_htn_profile ON portal_hypertension_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
