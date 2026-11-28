/* 小杰宝 AlagillePal · 阿拉杰里综合征（Alagille syndrome，ALGS · 罕见病 R3 #05）家长代记工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 9 大随访指标分组 + 3D 翻转卡 + 5 刻度一图秀（padR=168 右侧非重叠末端标签 + 3 泳道 + 离散散点 chartMode:'dots' 不连线）；
 *  3. 家长代记表达面（ItchRO(Obs) 瘙痒/夜醒/抓挠时长/黄瘤）与指标面（sBA/TBIL/DBIL/GGT）两列并置，零因果推断、零综合总评；
 *  4. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  5. 临床试验走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '表达面与指标面并置', subs: [{ key: 'overview', label: '全景并置总览' }, { key: 'alerts', label: '共病轨道与复诊提醒' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（ItchRO/黄瘤/维生素）' }] },
    { key: 'treatment', label: '基因与IBAT/瘙痒', sub: 'JAG1/NOTCH2与并置记录', subs: [{ key: 'regimen_plan', label: 'IBAT抑制剂与营养历程' }, { key: 'genetic_profile', label: 'JAG1 / NOTCH2 基因与五特征原话' }, { key: 'itch_cholestasis', label: '瘙痒表达面与胆汁酸并置台账' }] },
    { key: 'care', label: '多系统共病与生长', sub: '五项独立轨道与Z-score', subs: [{ key: 'growth_nutrition', label: '生长Z-score（身长/身高拆组）与维生素' }, { key: 'cardiac_vascular', label: '心脏（肺动脉流速）与血管MRA轨道' }, { key: 'spine_renal_eye', label: '脊柱（蝴蝶椎/Cobb角）/肾脏/眼科轨道' }, { key: 'portal_htn', label: '肝脏转氨酶与门脉高压（脾脏/PLT）随访' }] },
    { key: 'trials', label: '临床研究', sub: 'ALGS 精准粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '基因/生化/超声/解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '照处方抄录药物' }, { key: 'hospitals', label: '就诊医院与MDT' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '家长问题清单与私密区', subs: [{ key: 'prep', label: '复诊准备与问题清单' }, { key: 'feelings', label: '家长私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'growth_nutrition',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['SBA', 'TBIL', 'ITCHRO_CAREGIVER_GRADE', 'FAT_SOLUBLE_VITAMIN_GRADE'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-28', METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.itchroXanthomaLogs, prof.cardiacVascularScreens, prof.spineRenalEyeScreens, prof.growthNutritionLogs, prof.portalHypertensionLogs, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      ibat_maralixibat_solution: '#1e5a8a',
      ibat_odevixibat_capsule: '#2f855a',
      udca_choleretic_support: '#0f766e',
      fat_soluble_vitamin_adek: '#6b4c9a',
      mct_high_calorie_feeding: '#c05621'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      ibat_maralixibat_solution: '氯马昔巴特口服溶液（Maralixibat · IBAT 抑制剂）',
      ibat_odevixibat_capsule: '奥德昔巴特胶囊（Odevixibat · IBAT 抑制剂）',
      udca_choleretic_support: '熊去氧胆酸利胆支持（照处方抄录）',
      fat_soluble_vitamin_adek: '脂溶性维生素 A / D / E / K 补充方案',
      mct_high_calorie_feeding: '高能量密度 + 中链甘油三酯（MCT）强化喂养',
      other: '其他照护/随访干预记录'
    }
    return map[kind] || kind || '随访干预记录'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'alagille:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var gp = prof.alagilleRecord || {}
    var lines = [
      '【小杰宝 AlagillePal · 阿拉杰里综合征（ALGS）家长代记复诊客观摘要（已排除全部私密记录）】',
      '患儿：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '档案标签：' + (prof.tag || '—'),
      'JAG1 / NOTCH2 基因报告原话：' + (gp.geneSymbolText || '未登记') + '；' + (gp.variantVerbatimText || ''),
      '五项主要特征记录原话：' + (gp.fiveFeaturesText || '未登记'),
      '最新核心随访指标（表达面与化验面并列）：'
    ]
    var keys = ['SBA', 'TBIL', 'DBIL', 'GGT', 'ITCHRO_CAREGIVER_GRADE', 'NIGHT_SCRATCH_WAKES', 'XANTHOMA_BURDEN_GRADE', 'IBAT_ADHERENCE_PCT', 'DAILY_STOOL_FREQ', 'VITAMIN_25OHD', 'INR_VITK', 'FAT_SOLUBLE_VITAMIN_GRADE', 'HEIGHT_CM', 'WEIGHT_KG', 'HAZ_ZSCORE', 'LPA_PEAK_VEL', 'RPA_PEAK_VEL', 'PLATELET_COUNT', 'SPLEEN_SPAN_CM', 'SPINE_COBB_ANGLE']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('家长待问多学科门诊医生问题：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的小儿肝病/罕见病多学科门诊复诊沟通用语（只并列事实，不做因果推断、不给用药加减量建议）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'SBA') return '<span class="tag">' + fmtNum(v, 0) + ' μmol/L</span>'
    if (def.key === 'TBIL') return '<span class="tag">' + fmtNum(v, 1) + ' μmol/L</span>'
    if (def.key === 'DBIL') return '<span class="tag">' + fmtNum(v, 1) + ' μmol/L</span>'
    if (def.key === 'GGT') return '<span class="tag">' + fmtNum(v, 0) + ' U/L</span>'
    if (def.key === 'ITCHRO_CAREGIVER_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 偶有/无抓挠</span>' : (v === 2 ? '<span class="tag">2 级 · 日常可见抓挠</span>' : '<span class="tag">' + v + ' 级 · 夜醒/破损记录</span>')
    if (def.key === 'NIGHT_SCRATCH_WAKES') return v <= 1 ? '<span class="tag ok">' + v + ' 次/夜</span>' : '<span class="tag">' + v + ' 次/夜</span>'
    if (def.key === 'SCRATCH_MINUTES') return '<span class="tag">' + fmtNum(v, 0) + ' 分钟/天</span>'
    if (def.key === 'XANTHOMA_BURDEN_GRADE') return v === 0 ? '<span class="tag ok">0 级 · 无黄瘤</span>' : '<span class="tag">' + v + ' 级 · 已记录分布</span>'
    if (def.key === 'IBAT_ADHERENCE_PCT') return v >= 95 ? '<span class="tag ok">' + fmtNum(v, 0) + '% 照处方打卡</span>' : '<span class="tag">' + fmtNum(v, 0) + '% 已记录</span>'
    if (def.key === 'DAILY_STOOL_FREQ') return '<span class="tag">' + fmtNum(v, 1) + ' 次/天</span>'
    if (def.key === 'BRISTOL_STOOL_TYPE') return '<span class="tag">Bristol ' + fmtNum(v, 0) + ' 型</span>'
    if (def.key === 'FAT_SOLUBLE_VITAMIN_GRADE') return v === 0 ? '<span class="tag ok">0 级 · A/D/E/K达标</span>' : '<span class="tag">' + v + ' 级 · 强化随访中</span>'
    if (def.key === 'HAZ_ZSCORE' || def.key === 'WAZ_ZSCORE') return '<span class="tag">' + fmtNum(v, 2) + ' SD</span>'
    if (def.key === 'LPA_PEAK_VEL' || def.key === 'RPA_PEAK_VEL') return '<span class="tag">超声 ' + fmtNum(v, 2) + ' m/s</span>'
    if (def.key === 'SPINE_COBB_ANGLE') return '<span class="tag">Cobb ' + fmtNum(v, 1) + '°</span>'
    return '<span class="tag">已记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var gp = prof.alagilleRecord || {}
    var sba = labsFor(prof, 'SBA', 'all').pop()
    var tbil = labsFor(prof, 'TBIL', 'all').pop()
    var itchro = labsFor(prof, 'ITCHRO_CAREGIVER_GRADE', 'all').pop()
    var wakes = labsFor(prof, 'NIGHT_SCRATCH_WAKES', 'all').pop()
    var haz = labsFor(prof, 'HAZ_ZSCORE', 'all').pop()
    var cobb = labsFor(prof, 'SPINE_COBB_ANGLE', 'all').pop()

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>五项共病独立轨道与复诊准备提醒（本台无任何综合严重度总评）</h2><p>表达面（家长观察）与指标面（化验单）并列呈现；心脏、脊柱、肾脏、眼科、血管五条轨道各自独立记录</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>表达面（家长代记观察）</span><strong>ItchRO ' + (itchro ? fmtNum(itchro.value, 0) + ' 级 · 夜醒 ' + (wakes ? fmtNum(wakes.value, 0) : '—') + ' 次/夜' : '—') + '</strong><small>只记可观察动作与睡眠事实，不与化验写因果</small></div>' +
          '<div class="stat-box"><span>指标面（胆汁淤积生化）</span><strong>sBA ' + (sba ? fmtNum(sba.value, 0) + ' μmol/L' : '—') + ' · TBIL ' + (tbil ? fmtNum(tbil.value, 1) : '—') + '</strong><small>来自生化报告原文，照录检验机构与方法学</small></div>' +
          '<div class="stat-box"><span>生长与五项共病独立轨道</span><strong>HAZ ' + (haz ? fmtNum(haz.value, 2) + ' SD' : '—') + ' · Cobb ' + (cobb ? fmtNum(cobb.value, 1) + '°' : '—') + '</strong><small>' + esc(gp.subtypeLabel || gp.geneSymbolText || '基因档案已登记') + '</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">家长待问小儿肝病/罕见病多学科门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>关联记录：' + esc(q.sourceRef || '家长整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['SBA', 'TBIL', 'ITCHRO_CAREGIVER_GRADE', 'FAT_SOLUBLE_VITAMIN_GRADE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #05 阿拉杰里综合征（Alagille syndrome，ALGS）· 家长代记本机优先工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '确诊随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">已隔离家长私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      '<div class="grid-3">' +
        '<div class="stat-box"><span>表达面（家长夜间观察）</span><strong>ItchRO ' + (itchro ? fmtNum(itchro.value, 0) + ' 级 · 夜醒 ' + (wakes ? fmtNum(wakes.value, 0) : '—') + ' 次/夜' : '—') + '</strong><small>最近观察：' + (itchro ? esc(itchro.date) : '—') + ' · 与化验并置不写因果</small></div>' +
        '<div class="stat-box"><span>指标面（空腹胆汁酸与胆红素）</span><strong>sBA ' + (sba ? fmtNum(sba.value, 0) + ' · TBIL ' + (tbil ? fmtNum(tbil.value, 1) : '—') + ' μmol/L' : '—') + '</strong><small>最近报告：' + (sba ? esc(sba.date) : '—') + ' · 同机构同方法可比</small></div>' +
        '<div class="stat-box"><span>基因档案与共病筛查状态</span><strong>' + esc(gp.geneSymbolText || 'JAG1 / NOTCH2') + '</strong><small>心脏 / 脊柱 / 肾脏 / 眼科 / 血管 五项独立轨道（无总评）</small></div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>门诊随访与照护计划（病历原话照录 · 陶土样便/黑便/瘀斑或脱水请立即就医）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与说明）</h2><p>共覆盖 9 大 ALGS 家长代记随访分组（30 项指标）；进入「指标」页可查看全部 9 组</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/观察值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>家长常用入口</h2><p>记录 IBAT 抑制剂与排便耐受、查看多指标一图秀、核对五项共病独立轨道或整理复诊清单</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开多指标一图秀</strong><span>5 刻度趋势曲线 + IBAT/营养泳道 + ItchRO/黄瘤/脂溶性维生素离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录 IBAT/利胆与营养事件</strong><span>氯马昔巴特、奥德昔巴特、熊去氧胆酸、MCT 强化与腹泻耐受</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入五项共病与生长 Z-score</strong><span>卧位身长/站位身高拆组、肺动脉流速、蝴蝶椎 Cobb 角与门脉高压</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成多学科复诊沟通草稿</strong><span>脱敏客观记录一键填入 AI 面板，家长私密感受严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量与家长观察明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可核对检测机构、测量方式（卧位身长/站位身高）与方法学</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>方法/来源</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看指标说明与近 4 次历史记录</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 840, H = 336
    var padL = 46, padR = 168, padT = 74, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 3) * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? 4 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#50677d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '门诊/家长代记') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标胆汁淤积、瘙痒与生长随访一图秀</h2><p>5 刻度时间轴 + 顶部 3 泳道 IBAT/营养历程；ItchRO(Obs) 瘙痒分级、黄瘤负荷分级与脂溶性维生素达标分级严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示 IBAT/营养泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="阿拉杰里综合征多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%），只呈现同一时间轴上同时发生了什么，不代表因果关系；离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var gp = prof.alagilleRecord || {}
    if (sub === 'genetic_profile') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>JAG1 / NOTCH2 基因检测档案与五项主要特征病历原话照录</h2><p>只抄录基因报告与门诊病历原文，本台不做致病性重分类、不作分型推断</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>基因与染色体位置</span><strong>' + esc(gp.geneSymbolText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>亲代验证与遗传来源</span><strong>' + esc(gp.inheritanceOriginText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>代记家长与遗传咨询</span><strong>' + esc(gp.caregiverProxyText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>检测机构与报告日期</span><strong>' + esc((gp.reportOrg || '—') + ' · ' + (gp.specimenDate || '—')) + '</strong></div>' +
          '<div class="kv-item"><span>报告编号备注</span><strong>' + esc(gp.reportRef || '已隐去') + '</strong></div>' +
          '<div class="kv-item"><span>基因档案摘要标签</span><strong>' + esc(gp.subtypeLabel || '—') + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">变异位点与外显子报告原文</h3><p class="para">' + esc(gp.variantVerbatimText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">肝穿刺病理（小叶间胆管稀少）与胆汁淤积病历原话</h3><p class="para">' + esc(gp.bileDuctPaucityText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">五项主要临床特征病历记录原话</h3><p class="para">' + esc(gp.fiveFeaturesText || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'itch_cholestasis') {
      var list = prof.itchroXanthomaLogs || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>瘙痒表达面（家长代记观察）与胆汁淤积化验面（sBA/TBIL）两列并置台账</h2><p>左记家长看到的夜醒次数、抓挠时长与黄瘤分布，右列同期化验单 sBA 与 TBIL，两列之间严禁因果推断</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-itchro-xanthoma">＋ 登记瘙痒/黄瘤并置观察</button></div>' +
        '<ul class="list">' + (list.map(function (m) {
          return '<li><div><strong>' + esc(m.observedOn) + ' · ' + esc(m.timepointLabel) + ' ｜ 【表达面】ItchRO ' + esc(m.itchroCaregiverGrade != null ? m.itchroCaregiverGrade + ' 级' : '—') + ' · 夜醒 ' + esc(m.nightScratchWakes != null ? m.nightScratchWakes + ' 次/夜' : '—') + ' · 抓挠 ' + fmtNum(m.scratchMinutes, 0) + ' 分钟/天 · 黄瘤 ' + esc(m.xanthomaBurdenGrade != null ? m.xanthomaBurdenGrade + ' 级' : '—') + ' ｜ 【并置化验面】sBA ' + fmtNum(m.sbaPairedVal, 0) + ' μmol/L · TBIL ' + fmtNum(m.tbilPairedVal, 1) + ' μmol/L</strong>' +
            '<p class="item-body">' + esc(m.skinSleepCareNote || '') + '</p>' +
            '<small>记录来源：' + esc(m.recorderOrg || '家长代记') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无瘙痒与化验并置记录</li>') + '</ul>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>IBAT 抑制剂（氯马昔巴特/奥德昔巴特）、利胆与营养干预历程（同步展示于一图秀泳道）</h2><p>照处方抄录起始日期、服药依从率与每日排便次数/Bristol 性状耐受记录，本台不计算剂量、不提示加量或减量</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录 IBAT/利胆与营养事件</button></div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '在用中') + '</span>' +
          '<p class="item-body">' + esc(t.regimenText || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.adherencePct != null ? ' · 依从率 ' + t.adherencePct + '%' : '') + (t.dailyStoolFreq != null ? ' · 排便 ' + t.dailyStoolFreq + ' 次/天 (Bristol ' + (t.bristolType || '—') + '型)' : '') + (t.giToleranceNote ? ' · ' + esc(t.giToleranceNote) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无 IBAT/营养干预记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录 IBAT/利胆与营养事件</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'cardiac_vascular') {
      var cvs = filterPublicRecords(prof.cardiacVascularScreens)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>共病轨道 ① 心脏超声（外周肺动脉流速）与 ② 血管影像（头颅 MRA / 主动脉）</h2><p>90%–97% ALGS 伴心脏结构表现（以外周肺动脉分支狭窄最常见）；血管轨道独立记录头颅 MRA 与主动脉随访原话</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-cardiac-vascular">＋ 登记心脏/血管随访</button></div>' +
        '<ul class="list">' + (cvs.map(function (o) {
          return '<li><div><strong>' + esc(o.screenedOn) + ' · LPA 峰值流速 ' + fmtNum(o.lpaPeakVelMs, 2) + ' m/s · RPA 峰值流速 ' + fmtNum(o.rpaPeakVelMs, 2) + ' m/s</strong>' +
            '<p class="item-body">心脏超声原文：' + esc(o.rvPressureNote || '—') + '</p>' +
            '<p class="item-body">血管影像原文：' + esc(o.vascularMraNote || '—') + '</p>' +
            '<small>下次安排：' + esc(o.nextDueNote || '—') + (o.org ? ' · ' + esc(o.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无心脏与血管随访记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'spine_renal_eye') {
      var sres = filterPublicRecords(prof.spineRenalEyeScreens)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>共病轨道 ③ 脊柱（蝴蝶椎 / Cobb 角）、④ 肾脏与 ⑤ 眼科（后胚胎环）独立随访</h2><p>五项共病各自独立记录检查日期、报告原文摘录与下次复查时间，本台不设任何「整体严重度」总评列</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-spine-renal-eye">＋ 登记脊柱/肾脏/眼科</button></div>' +
        '<ul class="list">' + (sres.map(function (c) {
          return '<li><div><strong>' + esc(c.screenedOn) + ' · 脊柱 Cobb 角 ' + fmtNum(c.spineCobbAngleDeg, 1) + '° · 血清肌酐 ' + fmtNum(c.scrUmol, 1) + ' μmol/L</strong>' +
            '<p class="item-body">脊柱轨道原文：' + esc(c.butterflyVertebraNote || '—') + '</p>' +
            '<p class="item-body">肾脏轨道原文：' + esc(c.renalUltrasoundNote || '—') + '</p>' +
            '<p class="item-body">眼科轨道原文：' + esc(c.posteriorEmbryotoxonNote || '—') + '</p>' +
            '<small>下次复查安排：' + esc(c.nextDueNote || '—') + (c.org ? ' · ' + esc(c.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无脊柱/肾脏/眼科随访记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'portal_htn') {
      var phs = filterPublicRecords(prof.portalHypertensionLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>肝脏转氨酶、血小板计数与门脉高压（脾脏超声）随访台账</h2><p>定期记录 ALT/AST、血小板计数、凝血 INR 及腹部超声脾脏长径与门静脉流速报告原话</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-portal-htn">＋ 登记肝脏/门脉随访</button></div>' +
        '<ul class="list">' + (phs.map(function (n) {
          return '<li><div><strong>' + esc(n.loggedOn) + ' · ALT ' + fmtNum(n.altUl, 0) + ' U/L · AST ' + fmtNum(n.astUl, 0) + ' U/L · PLT ' + fmtNum(n.pltCount, 0) + ' ×10⁹/L · 脾脏长径 ' + fmtNum(n.spleenSpanCm, 1) + ' cm · INR ' + fmtNum(n.inrVal, 2) + '</strong>' +
            '<p class="item-body">腹部门脉超声原文：' + esc(n.portalEchoNote || '—') + '</p>' +
            '<small>专科随访记录：' + esc(n.transplantEvalNote || '—') + (n.org ? ' · ' + esc(n.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无门脉高压随访记录</li>') + '</ul>' +
      '</section>'
    }

    var gns = filterPublicRecords(prof.growthNutritionLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>生长发育 Z-score（卧位身长与站位身高拆组）、MCT 强化喂养与脂溶性维生素 A/D/E/K</h2><p>2 岁前卧位身长与 2 岁后站位身高分开标注可比组，同步记录年龄别 HAZ/WAZ、每日热卡及维生素 A/D/E/K 达标状态</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-growth-nutrition">＋ 登记生长与营养记录</button></div>' +
      '<ul class="list">' + (gns.map(function (e) {
        return '<li><div><strong>' + esc(e.measuredOn) + ' · 【' + esc(e.heightMode) + '】' + fmtNum(e.heightCm, 1) + ' cm（HAZ ' + fmtNum(e.hazZscore, 2) + ' SD）· 体重 ' + fmtNum(e.weightKg, 2) + ' kg（WAZ ' + fmtNum(e.wazZscore, 2) + ' SD）· 热卡 ' + fmtNum(e.dailyCalorieKcalKg, 0) + ' kcal/kg/d · 维生素分级 ' + esc(e.fatSolubleVitaminGrade != null ? e.fatSolubleVitaminGrade + ' 级' : '—') + '</strong>' +
          '<p class="item-body">喂养与 MCT 强化记录：' + esc(e.mctFeedingNote || '—') + '</p>' +
          '<small>脂溶性维生素 A/D/E/K 记录：' + esc(e.vitaminAdekNote || '—') + (e.org ? ' · ' + esc(e.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无生长与营养记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供家长在多学科复诊时与主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.AlagilleTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/观察方案：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>阿拉杰里综合征（ALGS）临床研究粗筛对照（快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照客观快照字段；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/自然史研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="研究方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部 ALGS 研究方向</option>' +
          '<option value="algs_ibat_maralixibat"' + (state.trialPrefs.subtype === 'algs_ibat_maralixibat' ? ' selected' : '') + '>氯马昔巴特（Maralixibat / ICONIC / RISE）</option>' +
          '<option value="algs_ibat_odevixibat"' + (state.trialPrefs.subtype === 'algs_ibat_odevixibat' ? ' selected' : '') + '>奥德昔巴特（Odevixibat / ASSERT）</option>' +
          '<option value="algs_gala_natural_history"' + (state.trialPrefs.subtype === 'algs_gala_natural_history' ? ' selected' : '') + '>GALA 自然史与 JAG1/NOTCH2 多系统队列</option>' +
          '<option value="algs_growth_vitamin_infant"' + (state.trialPrefs.subtype === 'algs_growth_vitamin_infant' ? ' selected' : '') + '>婴幼儿早期随访与生长/脂溶性维生素</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / Maralixibat / Odevixibat / GALA / JAG1…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家长照处方抄录的在服药物台账</h2><p>固定标注「以处方为准」；本台不计算、不换算、不提示加量或减量</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 照处方抄录药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>起始日期：' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在服药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与罕见病多学科（MDT）团队联络备忘</h2><p>记录小儿消化肝病科、小儿心内科、骨科、肾脏科、眼科与临床营养科随访点</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机化验单与观察文本解析（候选核对入库）</h2><p>粘贴生化报告（总胆汁酸 sBA、总胆红素 TBIL、GGT）、25(OH)D 或家长观察文本，在本机抽取 ALGS 核心指标候选（in_use=0），家长核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\n血清总胆汁酸: 72 μmol/L\n总胆红素: 58.5 μmol/L\nGGT: 198 U/L\n25-羟基维生素D: 35.2 ng/mL"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查报告原文摘录（' + reps.length + ' 份）</h2><p>基因检测、胆汁酸生化、心脏超声与脊柱 X 线关键原文摘录，与指标趋势同源互证</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>代记家长私密感受与夜间照护情绪区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条家长私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '家长私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '代记家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>小儿肝病与罕见病多学科复诊问题清单（' + prep.length + ' 条）</h2><p>由代记家长提前列好要带去门诊的化验原件与待问问题，一键生成脱敏复诊草稿</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增待问问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问') + '</span><small>来源：' + esc(v.sourceRef || '家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.ALAGILLE_LIVE_API) {
      fetch((window.ALAGILLE_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建患儿档案（家长代记）',
        '<label class="fld"><span>患儿称呼/化名 *</span><input name="name" required placeholder="如：林小禾"></label>' +
        '<label class="fld"><span>年龄（岁）</span><input name="ageYears" type="number" min="0" max="18" placeholder="如：2"></label>' +
        '<label class="fld"><span>基因与代记家长标签</span><input name="tag" placeholder="如：2岁 · JAG1 变异 · 妈妈代记"></label>' +
        '<label class="fld"><span>确诊或随访起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'alagille-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建阿拉杰里综合征（ALGS）家长代记随访档案', headline: v.name.trim() + ' 的本机家长代记档案，可陆续录入 JAG1/NOTCH2 基因原文、sBA/TBIL 与 ItchRO(Obs) 并置观察及五项共病独立轨道。',
            anchorDate: v.anchorDate || today, anchorLabel: '建档起点', dashKeys: ['SBA', 'TBIL', 'ITCHRO_CAREGIVER_GRADE', 'FAT_SOLUBLE_VITAMIN_GRADE'],
            alagilleRecord: {}, itchroXanthomaLogs: [], treatments: [], labs: [], cardiacVascularScreens: [], spineRenalEyeScreens: [], growthNutritionLogs: [], portalHypertensionLogs: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.ALAGILLE_LIVE_API) {
            fetch((window.ALAGILLE_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新患儿档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建患儿档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记化验或家长观察数值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量/观察数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
        '<label class="fld"><span>随访阶段或测量方式（身长/身高请注明卧位或站位）</span><input name="carePhase" placeholder="如：IBAT满6个月 / 站位身高"></label>' +
        '<label class="fld"><span>检验机构/备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '随访期', method: '手工登记', org: '家长代记', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录 IBAT 抑制剂/利胆或营养事件（同步显示于一图秀泳道）',
        '<label class="fld"><span>干预类别 *</span><select name="courseKind">' +
          '<option value="ibat_maralixibat_solution">氯马昔巴特口服溶液（Maralixibat · IBAT 抑制剂）</option>' +
          '<option value="ibat_odevixibat_capsule">奥德昔巴特胶囊（Odevixibat · IBAT 抑制剂）</option>' +
          '<option value="udca_choleretic_support">熊去氧胆酸利胆支持（照处方抄录）</option>' +
          '<option value="fat_soluble_vitamin_adek">脂溶性维生素 A / D / E / K 补充方案</option>' +
          '<option value="mct_high_calorie_feeding">高热卡 + 中链脂肪（MCT）强化喂养</option>' +
          '<option value="other">其他随访照护事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：氯马昔巴特口服溶液 / MCT高热卡强化"></label>' +
        '<label class="fld"><span>处方医嘱原文抄录</span><textarea name="regimenText" rows="2" placeholder="照处方抄录频次与随餐说明（具体剂量以处方为准）"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（在用中可留空）</span><input name="endDate" type="date"></label>' +
        '<label class="fld"><span>排便次数与胃肠道耐受备注</span><input name="giToleranceNote" placeholder="如：每日排便 2 次，Bristol 4 型，耐受平稳"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, giToleranceNote: v.giToleranceNote || '', statusText: v.endDate ? '已完成' : '在用中', org: '家长代记' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-itchro-xanthoma') {
      openDialog('登记瘙痒表达面（ItchRO/黄瘤）与同期化验并置记录',
        '<label class="fld"><span>观察日期 *</span><input name="observedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>随访时点标签</span><input name="timepointLabel" value="日常并置观察"></label>' +
        '<label class="fld"><span>ItchRO(Obs) 家长观察分级（0–4 级）</span><input name="itchroCaregiverGrade" type="number" min="0" max="4" value="1"></label>' +
        '<label class="fld"><span>夜间因抓挠醒来次数（次/夜）</span><input name="nightScratchWakes" type="number" min="0" step="1" value="1"></label>' +
        '<label class="fld"><span>每日抓挠时长估计（分钟/天）</span><input name="scratchMinutes" type="number" min="0" step="5" value="30"></label>' +
        '<label class="fld"><span>黄瘤负荷观察分级（0–3 级）</span><input name="xanthomaBurdenGrade" type="number" min="0" max="3" value="0"></label>' +
        '<label class="fld"><span>同期空腹总胆汁酸 sBA (μmol/L，选填)</span><input name="sbaPairedVal" type="number" step="0.1"></label>' +
        '<label class="fld"><span>同期总胆红素 TBIL (μmol/L，选填)</span><input name="tbilPairedVal" type="number" step="0.1"></label>' +
        '<label class="fld"><span>皮肤抓痕、润肤与睡眠观察事实</span><input name="skinSleepCareNote"></label>',
        function (v) {
          var rec = {
            observedOn: v.observedOn || today,
            timepointLabel: v.timepointLabel || '日常并置观察',
            itchroCaregiverGrade: v.itchroCaregiverGrade !== '' ? Number(v.itchroCaregiverGrade) : null,
            nightScratchWakes: v.nightScratchWakes !== '' ? Number(v.nightScratchWakes) : null,
            scratchMinutes: v.scratchMinutes !== '' ? Number(v.scratchMinutes) : null,
            xanthomaBurdenGrade: v.xanthomaBurdenGrade !== '' ? Number(v.xanthomaBurdenGrade) : null,
            sbaPairedVal: v.sbaPairedVal !== '' ? Number(v.sbaPairedVal) : null,
            tbilPairedVal: v.tbilPairedVal !== '' ? Number(v.tbilPairedVal) : null,
            skinSleepCareNote: v.skinSleepCareNote || '',
            recorderOrg: '家长代记'
          }
          persistRecord('itchro_xanthoma', rec, function (p) { p.itchroXanthomaLogs = [rec].concat(p.itchroXanthomaLogs || []) })
        })
      return
    }

    if (act === 'add-cardiac-vascular') {
      openDialog('登记心脏超声（肺动脉流速）与血管影像随访',
        '<label class="fld"><span>检查日期 *</span><input name="screenedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>左肺动脉（LPA）峰值流速 (m/s)</span><input name="lpaPeakVelMs" type="number" step="0.01"></label>' +
        '<label class="fld"><span>右肺动脉（RPA）峰值流速 (m/s)</span><input name="rpaPeakVelMs" type="number" step="0.01"></label>' +
        '<label class="fld"><span>心脏超声报告原文摘录</span><input name="rvPressureNote"></label>' +
        '<label class="fld"><span>头颅 MRA / 主动脉血管影像原文摘录</span><input name="vascularMraNote"></label>' +
        '<label class="fld"><span>下次随访计划原文</span><input name="nextDueNote"></label>',
        function (v) {
          var rec = { screenedOn: v.screenedOn || today, trackKind: 'cardiac_echo', lpaPeakVelMs: v.lpaPeakVelMs !== '' ? Number(v.lpaPeakVelMs) : null, rpaPeakVelMs: v.rpaPeakVelMs !== '' ? Number(v.rpaPeakVelMs) : null, rvPressureNote: v.rvPressureNote || '', vascularMraNote: v.vascularMraNote || '', nextDueNote: v.nextDueNote || '', org: '家长代记' }
          persistRecord('cardiac_vascular', rec, function (p) { p.cardiacVascularScreens = [rec].concat(p.cardiacVascularScreens || []) })
        })
      return
    }

    if (act === 'add-spine-renal-eye') {
      openDialog('登记脊柱（蝴蝶椎/Cobb角）、肾脏与眼科共病随访',
        '<label class="fld"><span>检查日期 *</span><input name="screenedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>脊柱正侧位片 Cobb 角 (°)</span><input name="spineCobbAngleDeg" type="number" step="0.1"></label>' +
        '<label class="fld"><span>蝴蝶椎与脊柱 X 线报告原文</span><input name="butterflyVertebraNote"></label>' +
        '<label class="fld"><span>血清肌酐 SCr (μmol/L)</span><input name="scrUmol" type="number" step="0.1"></label>' +
        '<label class="fld"><span>泌尿系超声与尿检报告原文</span><input name="renalUltrasoundNote"></label>' +
        '<label class="fld"><span>眼科裂隙灯（后胚胎环）报告原文</span><input name="posteriorEmbryotoxonNote"></label>' +
        '<label class="fld"><span>下次复查时间备注</span><input name="nextDueNote"></label>',
        function (v) {
          var rec = { screenedOn: v.screenedOn || today, organTrack: 'spine_renal_eye', spineCobbAngleDeg: v.spineCobbAngleDeg !== '' ? Number(v.spineCobbAngleDeg) : null, butterflyVertebraNote: v.butterflyVertebraNote || '', scrUmol: v.scrUmol !== '' ? Number(v.scrUmol) : null, renalUltrasoundNote: v.renalUltrasoundNote || '', posteriorEmbryotoxonNote: v.posteriorEmbryotoxonNote || '', nextDueNote: v.nextDueNote || '', org: '家长代记' }
          persistRecord('spine_renal_eye', rec, function (p) { p.spineRenalEyeScreens = [rec].concat(p.spineRenalEyeScreens || []) })
        })
      return
    }

    if (act === 'add-growth-nutrition') {
      openDialog('登记生长发育（区分卧位身长/站位身高）、Z-score 与营养记录',
        '<label class="fld"><span>测量日期 *</span><input name="measuredOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量方式（拆分可比组）*</span><select name="heightMode"><option value="站位身高（2岁后独立可比组）">站位身高（2岁后独立可比组）</option><option value="卧位身长（2岁前独立可比组）">卧位身长（2岁前独立可比组）</option></select></label>' +
        '<label class="fld"><span>身长或身高 (cm)</span><input name="heightCm" type="number" step="0.1"></label>' +
        '<label class="fld"><span>体重 (kg)</span><input name="weightKg" type="number" step="0.01"></label>' +
        '<label class="fld"><span>身高年龄别 Z-score HAZ (SD)</span><input name="hazZscore" type="number" step="0.01"></label>' +
        '<label class="fld"><span>体重年龄别 Z-score WAZ (SD)</span><input name="wazZscore" type="number" step="0.01"></label>' +
        '<label class="fld"><span>每日热卡摄入估计 (kcal/kg/d)</span><input name="dailyCalorieKcalKg" type="number" step="1"></label>' +
        '<label class="fld"><span>脂溶性维生素 A/D/E/K 达标分级（0–3 级）</span><input name="fatSolubleVitaminGrade" type="number" min="0" max="3" value="0"></label>' +
        '<label class="fld"><span>高热卡与 MCT 强化喂养记录</span><input name="mctFeedingNote"></label>',
        function (v) {
          var rec = { measuredOn: v.measuredOn || today, heightMode: v.heightMode, heightCm: v.heightCm !== '' ? Number(v.heightCm) : null, weightKg: v.weightKg !== '' ? Number(v.weightKg) : null, hazZscore: v.hazZscore !== '' ? Number(v.hazZscore) : null, wazZscore: v.wazZscore !== '' ? Number(v.wazZscore) : null, dailyCalorieKcalKg: v.dailyCalorieKcalKg !== '' ? Number(v.dailyCalorieKcalKg) : null, fatSolubleVitaminGrade: v.fatSolubleVitaminGrade !== '' ? Number(v.fatSolubleVitaminGrade) : 0, mctFeedingNote: v.mctFeedingNote || '', org: '家长代记' }
          persistRecord('growth_nutrition', rec, function (p) { p.growthNutritionLogs = [rec].concat(p.growthNutritionLogs || []) })
        })
      return
    }

    if (act === 'add-portal-htn') {
      openDialog('登记肝脏转氨酶、血小板与门脉高压超声随访',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>ALT (U/L)</span><input name="altUl" type="number" step="1"></label>' +
        '<label class="fld"><span>AST (U/L)</span><input name="astUl" type="number" step="1"></label>' +
        '<label class="fld"><span>血小板计数 PLT (×10⁹/L)</span><input name="pltCount" type="number" step="1"></label>' +
        '<label class="fld"><span>超声脾脏长径 (cm)</span><input name="spleenSpanCm" type="number" step="0.1"></label>' +
        '<label class="fld"><span>凝血 INR</span><input name="inrVal" type="number" step="0.01"></label>' +
        '<label class="fld"><span>门静脉超声与肝脏弹性报告原文</span><input name="portalEchoNote"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, altUl: v.altUl !== '' ? Number(v.altUl) : null, astUl: v.astUl !== '' ? Number(v.astUl) : null, pltCount: v.pltCount !== '' ? Number(v.pltCount) : null, spleenSpanCm: v.spleenSpanCm !== '' ? Number(v.spleenSpanCm) : null, inrVal: v.inrVal !== '' ? Number(v.inrVal) : null, portalEchoNote: v.portalEchoNote || '', org: '家长代记' }
          persistRecord('portal_htn', rec, function (p) { p.portalHypertensionLogs = [rec].concat(p.portalHypertensionLogs || []) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增家长复诊待问问题',
        '<label class="fld"><span>问题内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊想问小儿消化/心脏/遗传/营养多学科医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联记录</span><input name="sourceRef" placeholder="如：sBA与夜间抓挠变化 / 脂溶性维生素复查 / 共病筛查"></label>',
        function (v) {
          var rec = { kind: 'question', content: v.content.trim(), sourceRef: v.sourceRef || '家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条家长私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：夜间陪护抓挠或入园沟通的心情"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '家长私密随记', body: v.body.trim(), author: '代记家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('照处方抄录在服药物',
        '<label class="fld"><span>药物名称 *</span><input name="name" required placeholder="如：氯马昔巴特口服溶液 / 熊去氧胆酸"></label>' +
        '<label class="fld"><span>处方医嘱原文（以处方为准）</span><input name="schedule" placeholder="如：每日晨起餐前 30 分钟口服 1 次（以处方为准）"></label>' +
        '<label class="fld"><span>开具科室/备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '以处方为准', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_空腹总胆汁酸sBA与生化报告.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院与专科门诊',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：小儿肝病科 / 罕见病多学科门诊"></label>' +
        '<label class="fld"><span>门诊时间/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.ALAGILLE_LIVE_API) {
            fetch((window.ALAGILLE_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出阿拉杰里综合征核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['SBA', 'TBIL', 'ITCHRO_CAREGIVER_GRADE', 'FAT_SOLUBLE_VITAMIN_GRADE']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.ALAGILLE_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.ALAGILLE_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.ALAGILLE_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.ALAGILLE_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[alagillepal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.ALAGILLE_APP) {
      window.ALAGILLE_APP.state.trialRecords = t.records
      if (t.total) window.ALAGILLE_APP.state.trialSnapshotTotal = t.total
      if (window.ALAGILLE_APP.state.page === 'trials') window.ALAGILLE_APP.render()
    }
  }).catch(function () {})
})()
