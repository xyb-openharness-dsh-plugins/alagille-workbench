/* 35 号 · 阿拉杰里综合征（ALGS）临床试验粗筛纯函数（小杰宝 AlagillePal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-28」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /alagille|\balgs\b|\bjag1\b|\bnotch2\b|maralixibat|odevixibat|\bibat\b|lum001|a4250|cholestatic\s+pruritus|bile\s+duct\s+paucity|itchro|gala\s+study|xanthoma|阿拉杰里|胆汁淤积性瘙痒|小叶间胆管稀少|氯马昔巴特|奥德昔巴特|回肠胆汁酸转运体|血清总胆汁酸/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isAlagilleSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（阿拉杰里综合征 ALGS：JAG1 / NOTCH2 相关胆汁淤积与多系统表型）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Alagille Syndrome / ALGS / JAG1 / NOTCH2 / Maralixibat / Odevixibat / Cholestatic Pruritus 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是 ALGS 患儿研究 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/therapeutic|treatment of|alagille|cholestasis|治疗性|阿拉杰里|胆汁淤积/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为阿拉杰里综合征（ALGS）患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照阿拉杰里综合征（ALGS）患儿治疗/自然史/营养共病随访研究；健康人群或预防性疫苗试验不适用已确诊患儿'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ ALGS 关注方向偏好 */
    if (prefSubtype === 'algs_ibat_maralixibat') {
      var mMar = /maralixibat|lum001|iconic|rise|氯马昔巴特/i.test(haystack)
      out.push({
        state: mMar ? '✓' : '?',
        label: '登记词条涉及氯马昔巴特（Maralixibat / LUM001）口服溶液与胆汁淤积性瘙痒研究',
        hard: false,
        got: mMar ? '标题/适应症含 Maralixibat / LUM001 / ICONIC / RISE 相关词条' : '快照摘要未结构化标注氯马昔巴特要求，标为待确认',
        req: '档案关注氯马昔巴特口服溶液治疗或真实世界随访，以方案原文为准'
      })
    } else if (prefSubtype === 'algs_ibat_odevixibat') {
      var mOde = /odevixibat|a4250|assert|奥德昔巴特/i.test(haystack)
      out.push({
        state: mOde ? '✓' : '?',
        label: '登记词条涉及奥德昔巴特（Odevixibat / A4250）胶囊与长期扩展随访研究',
        hard: false,
        got: mOde ? '标题/适应症含 Odevixibat / A4250 / ASSERT 相关词条' : '快照摘要未结构化标注奥德昔巴特要求，标为待确认',
        req: '档案关注奥德昔巴特治疗 ALGS 胆汁淤积性瘙痒研究'
      })
    } else if (prefSubtype === 'algs_gala_natural_history') {
      var mGala = /gala\b|natural\s+history|registry|\bjag1\b|\bnotch2\b|multi[-\s]?system|pulmonary\s+artery|portal\s+hypertension|自然史|登记队列|表型分化/i.test(haystack)
      out.push({
        state: mGala ? '✓' : '?',
        label: '登记词条涉及 GALA 多中心自然史、JAG1/NOTCH2 基因分型或多系统共病登记队列',
        hard: false,
        got: mGala ? '标题/适应症含 GALA、JAG1/NOTCH2 自然史或多系统共病随访词条' : '快照摘要未结构化标注自然史队列要求，标为待确认',
        req: '档案关注 ALGS 自然史、基因表型与多系统共病长期随访研究'
      })
    } else if (prefSubtype === 'algs_growth_vitamin_infant') {
      var mInf = /infant|growth|nutrition|vitamin|under\s+12\s+months|pediatric|婴幼儿|生长|营养|脂溶性维生素/i.test(haystack)
      out.push({
        state: mInf ? '✓' : '?',
        label: '登记词条涉及婴幼儿早期干预、生长 Z-score 或脂溶性维生素 A/D/E/K 营养随访',
        hard: false,
        got: mInf ? '标题/适应症含婴幼儿、生长营养或脂溶性维生素随访词条' : '快照摘要未结构化标注生长营养要求，标为待确认',
        req: '档案关注婴幼儿早期胆汁淤积干预与生长营养随访研究'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-28）',
      req: '实时在招且符合年龄、sBA/ItchRO(Obs) 阈值与基因/临床标准——以 ClinicalTrials.gov 官方登记页与主诊医师核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为阿拉杰里综合征患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-28'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    if (comparable.length < 2) {
      var okLow = comparable.filter(function (i) { return i.state === '✓' }).length
      var lowReason = '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-28'
      return {
        items: list,
        pct: null,
        ok: okLow,
        matched: okLow,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: lowReason,
        note: lowReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    var okReason = '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-28'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: okReason,
      note: okReason
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  var api = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }

  global.TRIAL_MATCH = api
  global.AlagilleTrialMatch = api
})(typeof window !== 'undefined' ? window : globalThis)
