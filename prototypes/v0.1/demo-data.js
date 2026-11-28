/* 小杰宝 AlagillePal · 阿拉杰里综合征（Alagille syndrome，ALGS · 罕见病 R3 #05）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者访谈 · 0 临床审核；以下双患儿家长代记档案均为贴合《86个罕见病病种诊疗指南（2025年版）》第5项、GeneReviews NBK1273 与 GALA 队列的虚构合成示例。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var METRIC_GROUPS = [
    { key: 'cholestasis_labs', title: '1. 胆汁淤积核心生化（sBA/TBIL/GGT）' },
    { key: 'itch_xanthoma_obs', title: '2. ItchRO(Obs) 瘙痒与黄瘤负荷' },
    { key: 'ibat_gi_tolerance', title: '3. IBAT 抑制剂依从性与腹泻耐受' },
    { key: 'fat_soluble_vitamins', title: '4. 脂溶性维生素 A/D/E/K 监测' },
    { key: 'growth_z_score', title: '5. 生长发育与营养 Z-score' },
    { key: 'cardiac_pulmonary', title: '6. 肺动脉狭窄与心脏超声随访' },
    { key: 'liver_portal_htn', title: '7. 肝细胞损伤与门脉高压监测' },
    { key: 'renal_bone_screen', title: '8. 肾功能与骨骼脊柱随访' },
    { key: 'nutrition_sleep_qol', title: '9. 喂养热卡与家庭睡眠影响' }
  ]

  var METRIC_DEFS = [
    /* 组 1：胆汁淤积核心生化（sBA/TBIL/GGT） */
    {
      key: 'SBA',
      title: '空腹血清总胆汁酸（sBA / TBA）',
      shortTitle: '总胆汁酸sBA',
      category: 'cholestasis_labs',
      unit: 'μmol/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#1e5a8a',
      ctcaeTerm: 'Serum bile acids',
      note: '来自生化报告的空腹血清总胆汁酸（常规参考区间 0–10 μmol/L）；与家长代记瘙痒观察并列呈现，不作因果推断。'
    },
    {
      key: 'TBIL',
      title: '血清总胆红素（TBIL）',
      shortTitle: '总胆红素TBIL',
      category: 'cholestasis_labs',
      unit: 'μmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#b7791f',
      ctcaeTerm: 'Blood bilirubin',
      note: '血清总胆红素（常规参考区间 3.4–20.5 μmol/L）；同一检验机构、同一方法学下纵向对比。'
    },
    {
      key: 'DBIL',
      title: '血清直接（结合）胆红素（DBIL）',
      shortTitle: '直接胆红素DBIL',
      category: 'cholestasis_labs',
      unit: 'μmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#c05621',
      ctcaeTerm: 'Direct bilirubin',
      note: '血清结合胆红素（常规参考区间 0–6.8 μmol/L）；反映胆道排泄与胆汁淤积生化指标变化。'
    },
    {
      key: 'GGT',
      title: 'γ-谷氨酰转移酶（GGT）',
      shortTitle: 'GGT谷氨酰酶',
      category: 'cholestasis_labs',
      unit: 'U/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2b6cb0',
      ctcaeTerm: 'GGT',
      note: 'ALGS 属高 GGT 型慢性胆汁淤积（常规参考区间 10–60 U/L），随访中与 sBA、TBIL 同步抄录自生化报告。'
    },

    /* 组 2：ItchRO(Obs) 瘙痒与黄瘤负荷 */
    {
      key: 'ITCHRO_CAREGIVER_GRADE',
      title: 'ItchRO(Obs) 家长代记瘙痒观察分级（0–4 级）',
      shortTitle: 'ItchRO瘙痒分级',
      category: 'itch_xanthoma_obs',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: 'Pruritus (Caregiver Observed)',
      note: '离散散点（0–4 级）：0=无抓挠 · 1=偶有轻度揉搓 · 2=每日可见抓挠 · 3=影响入睡/夜醒 · 4=皮肤破损伴明显睡眠剥夺。'
    },
    {
      key: 'NIGHT_SCRATCH_WAKES',
      title: '夜间因抓挠醒来次数（家长夜间观察）',
      shortTitle: '夜间抓挠夜醒',
      category: 'itch_xanthoma_obs',
      unit: '次/夜',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2c7a7b',
      ctcaeTerm: null,
      note: '家长夜间记录孩子因皮肤瘙痒抓挠而醒来或需抱起安抚的次数，属表达面可观察事实。'
    },
    {
      key: 'SCRATCH_MINUTES',
      title: '白天与夜间抓挠时长（家长估读）',
      shortTitle: '每日抓挠时长',
      category: 'itch_xanthoma_obs',
      unit: '分钟/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#319795',
      ctcaeTerm: null,
      note: '家长对孩子全天可见抓挠、蹭床单或揉搓耳廓/四肢累计时长的日常估读。'
    },
    {
      key: 'XANTHOMA_BURDEN_GRADE',
      title: '皮肤黄瘤分布与负荷观察分级（0–3 级）',
      shortTitle: '黄瘤负荷分级',
      category: 'itch_xanthoma_obs',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#d69e2e',
      ctcaeTerm: 'Xanthoma',
      note: '离散散点（0–3 级）：0=无黄瘤 · 1=指关节/肘膝少量扁平黄瘤 · 2=多部位结节状黄瘤 · 3=广泛融合影响抓握或摩擦破损。'
    },

    /* 组 3：IBAT 抑制剂依从性与腹泻耐受 */
    {
      key: 'IBAT_ADHERENCE_PCT',
      title: 'IBAT 抑制剂（氯马昔巴特/奥德昔巴特）服药依从率',
      shortTitle: 'IBAT服药依从率',
      category: 'ibat_gi_tolerance',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '家长按处方频次代记周期内实际完成服药的比例（%），仅作家庭漏服核对，不作剂量调整依据。'
    },
    {
      key: 'DAILY_STOOL_FREQ',
      title: '每日排便次数（IBAT 胃肠道耐受观察）',
      shortTitle: '每日排便次数',
      category: 'ibat_gi_tolerance',
      unit: '次/天',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#38a169',
      ctcaeTerm: 'Diarrhea',
      note: '回肠胆汁酸转运体（IBAT）抑制剂增加肠道胆汁酸排泄，家长记录每日排便次数供复诊时向医生反馈耐受情况。'
    },
    {
      key: 'BRISTOL_STOOL_TYPE',
      title: 'Bristol 大便性状分型（1–7 型）',
      shortTitle: 'Bristol便型',
      category: 'ibat_gi_tolerance',
      unit: '型',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#48bb78',
      ctcaeTerm: null,
      note: 'Bristol 1–7 型：3–4 型为成形软便，6–7 型为糊状或水样稀便；同时记录大便颜色（防陶土样灰白便）。'
    },

    /* 组 4：脂溶性维生素 A/D/E/K 监测 */
    {
      key: 'VITAMIN_A_LEVEL',
      title: '血清维生素 A（视黄醇）浓度',
      shortTitle: '维生素A',
      category: 'fat_soluble_vitamins',
      unit: 'μmol/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#6b4c9a',
      ctcaeTerm: null,
      note: '儿童常规参考区间约 0.70–1.75 μmol/L；慢性胆汁淤积影响脂溶性维生素吸收，按营养与消化门诊复查。'
    },
    {
      key: 'VITAMIN_25OHD',
      title: '血清 25-羟基维生素 D [25(OH)D]',
      shortTitle: '25(OH)维生素D',
      category: 'fat_soluble_vitamins',
      unit: 'ng/mL',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#805ad5',
      ctcaeTerm: null,
      note: '儿童充足区间通常为 30–100 ng/mL（<20 ng/mL 为缺乏）；与钙磷代谢及骨骼矿化随访并行记录。'
    },
    {
      key: 'VITAMIN_E_LEVEL',
      title: '血清维生素 E（α-生育酚）浓度',
      shortTitle: '维生素E',
      category: 'fat_soluble_vitamins',
      unit: 'mg/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#553c9a',
      ctcaeTerm: null,
      note: '儿童常规参考区间约 5.0–15.0 mg/L（临床常同步核对维生素 E/总脂比值）；照录营养专科化验单。'
    },
    {
      key: 'INR_VITK',
      title: '凝血酶原国际标准化比值（INR · 维生素K依赖凝血监测）',
      shortTitle: '凝血INR(VitK)',
      category: 'fat_soluble_vitamins',
      unit: '比值',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9f7aea',
      ctcaeTerm: 'INR',
      note: '常规参考区间 0.85–1.15；胆汁淤积致维生素 K 吸收减少时 INR 可延长，按医嘱复查凝血功能。'
    },
    {
      key: 'FAT_SOLUBLE_VITAMIN_GRADE',
      title: '脂溶性维生素 A/D/E/K 达标状态分级（0–3 级）',
      shortTitle: '维生素达标分级',
      category: 'fat_soluble_vitamins',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#e53e3e',
      ctcaeTerm: null,
      note: '离散散点（0–3 级）：0=A/D/E/K 均在报告参考区间 · 1=单项偏低 · 2=两项及以上偏低 · 3=伴 INR>1.3 或骨矿化不足报告提示。'
    },

    /* 组 5：生长发育与营养 Z-score */
    {
      key: 'HEIGHT_CM',
      title: '身长／身高（区分卧位身长与站位身高可比组）',
      shortTitle: '身长/身高',
      category: 'growth_z_score',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0b7285',
      ctcaeTerm: null,
      note: '2 岁前卧位身长，2 岁后站位身高；测量方式备注于每条记录，避免跨测量方式误判生长速度。'
    },
    {
      key: 'WEIGHT_KG',
      title: '体重（同一时段门诊/家用秤记录）',
      shortTitle: '体重',
      category: 'growth_z_score',
      unit: 'kg',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#099268',
      ctcaeTerm: null,
      note: '空腹或固定时段单衣称重，配合中链甘油三酯（MCT）与高热卡营养门诊随访。'
    },
    {
      key: 'HAZ_ZSCORE',
      title: '年龄别身长/身高 Z-score（HAZ）',
      shortTitle: '身高Z评分HAZ',
      category: 'growth_z_score',
      unit: 'SD',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1864ab',
      ctcaeTerm: 'Growth retardation',
      note: '儿保/营养门诊按 WHO/中国儿童生长标准计算的年龄别身高 Z 评分（正常 -2.0 至 +2.0 SD）。'
    },
    {
      key: 'WAZ_ZSCORE',
      title: '年龄别体重 Z-score（WAZ）',
      shortTitle: '体重Z评分WAZ',
      category: 'growth_z_score',
      unit: 'SD',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1971c2',
      ctcaeTerm: null,
      note: '儿保/营养门诊报告的年龄别体重 Z 评分（正常 -2.0 至 +2.0 SD），照录自生长评估单。'
    },

    /* 组 6：肺动脉狭窄与心脏超声随访 */
    {
      key: 'LPA_PEAK_VEL',
      title: '心脏超声左肺动脉（LPA）分支峰值流速',
      shortTitle: 'LPA峰值流速',
      category: 'cardiac_pulmonary',
      unit: 'm/s',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c53030',
      ctcaeTerm: 'Pulmonary artery stenosis',
      note: '外周肺动脉狭窄是 ALGS 最常见心脏结构表现；正常肺动脉流速约 0.8–1.2 m/s，流速增快按小儿心内科周期复查超声。'
    },
    {
      key: 'RPA_PEAK_VEL',
      title: '心脏超声右肺动脉（RPA）分支峰值流速',
      shortTitle: 'RPA峰值流速',
      category: 'cardiac_pulmonary',
      unit: 'm/s',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9c4221',
      ctcaeTerm: 'Pulmonary artery stenosis',
      note: '心脏彩色多普勒超声测量的右肺动脉分支收缩期峰值流速（m/s），原话抄录自超声报告。'
    },

    /* 组 7：肝细胞损伤与门脉高压监测 */
    {
      key: 'ALT',
      title: '丙氨酸氨基转移酶（ALT）',
      shortTitle: 'ALT谷丙酶',
      category: 'liver_portal_htn',
      unit: 'U/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#b7791f',
      ctcaeTerm: 'ALT',
      note: '常规参考区间 7–40 U/L；慢性胆汁淤积患儿常伴轻中度转氨酶波动，按专科周期复查生化。'
    },
    {
      key: 'AST',
      title: '天冬氨酸氨基转移酶（AST）',
      shortTitle: 'AST谷草酶',
      category: 'liver_portal_htn',
      unit: 'U/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#975a16',
      ctcaeTerm: 'AST',
      note: '常规参考区间 13–35 U/L；与 ALT、PLT、腹部超声脾脏大小同步抄录。'
    },
    {
      key: 'PLATELET_COUNT',
      title: '血小板计数（PLT · 脾亢与门脉高压随访项）',
      shortTitle: '血小板PLT',
      category: 'liver_portal_htn',
      unit: '×10⁹/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2b6cb0',
      ctcaeTerm: 'Platelet count',
      note: '儿童常规参考区间 150–400 ×10⁹/L；长期肝病随访中与脾脏大小并列观察门脉高压体征。'
    },
    {
      key: 'SPLEEN_SPAN_CM',
      title: '腹部超声脾脏长径（门脉高压随访项）',
      shortTitle: '超声脾脏长径',
      category: 'liver_portal_htn',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4a5568',
      ctcaeTerm: 'Splenomegaly',
      note: '腹部超声报告的脾脏长径（cm），结合肋下触诊与门静脉流速原话抄录。'
    },

    /* 组 8：肾功能与骨骼脊柱随访 */
    {
      key: 'SERUM_CREATININE',
      title: '血清肌酐（SCr · 肾脏共病随访项）',
      shortTitle: '血清肌酐SCr',
      category: 'renal_bone_screen',
      unit: 'μmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2c5282',
      ctcaeTerm: 'Creatinine',
      note: '儿童参考区间随年龄增长（幼儿约 20–45 μmol/L，学龄期约 30–65 μmol/L）；约 40% ALGS 伴肾脏受累，需定期复查。'
    },
    {
      key: 'SPINE_COBB_ANGLE',
      title: '脊柱全长正侧位 X 线 Cobb 角（蝴蝶椎随访项）',
      shortTitle: '脊柱Cobb角',
      category: 'renal_bone_screen',
      unit: '°',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#744210',
      ctcaeTerm: 'Butterfly vertebrae',
      note: '蝴蝶椎（矢状椎体裂）为 ALGS 特征性骨骼表现（33%–93%），骨科定期测量脊柱侧弯 Cobb 角。'
    },

    /* 组 9：喂养热卡与家庭睡眠影响 */
    {
      key: 'DAILY_CALORIE_INTAKE',
      title: '每日膳食与强化配方热卡摄入（营养师/家长估算）',
      shortTitle: '每日热卡摄入',
      category: 'nutrition_sleep_qol',
      unit: 'kcal/kg/d',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: 'ALGS 胆汁淤积患儿常需高于同龄标准（约 120–150 kcal/kg/d）的高能量密度与 MCT 强化喂养。'
    },
    {
      key: 'PARENT_SLEEP_HOURS',
      title: '照护家长夜间连续睡眠时长（家庭照护负担记录）',
      shortTitle: '家长夜间睡眠',
      category: 'nutrition_sleep_qol',
      unit: '小时/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1a365d',
      ctcaeTerm: null,
      note: '代记家长（林妈妈/苏爸爸）记录自身夜间最长连续睡眠小时数，客观呈现瘙痒夜醒对家庭睡眠的影响。'
    }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT02160782',
      recordId: 'CTGOV:NCT02160782',
      title: '氯马昔巴特（Maralixibat / LUM001）治疗阿拉杰里综合征（ALGS）患儿胆汁淤积性瘙痒的随机撤药长期研究（ICONIC）',
      fullTitle: 'A Phase 2b Study With a Randomized Withdrawal Period to Evaluate the Safety and Efficacy of Maralixibat (LUM001) in Children With Alagille Syndrome (ICONIC)',
      conditions: ['Alagille Syndrome (ALGS)', 'Cholestatic Pruritus', 'JAG1 / NOTCH2 Related Cholestasis'],
      interventions: ['Maralixibat (LUM001) Oral Solution 380 mcg/kg QD'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE2',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isAlagilleSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT02160782'
    },
    {
      nctId: 'NCT04663258',
      recordId: 'CTGOV:NCT04663258',
      title: '奥德昔巴特（Odevixibat / A4250）治疗阿拉杰里综合征（ALGS）胆汁淤积性瘙痒的 III 期随机双盲对照研究（ASSERT）',
      fullTitle: 'A Double-Blind, Randomized, Placebo-Controlled Phase 3 Study to Investigate the Efficacy and Safety of Odevixibat (A4250) in Children With Alagille Syndrome (ASSERT)',
      conditions: ['Alagille Syndrome', 'Pediatric Cholestatic Pruritus', 'Bile Acid Transport'],
      interventions: ['Odevixibat 120 mcg/kg/day Oral Capsule', 'Placebo'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isAlagilleSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04663258'
    },
    {
      nctId: 'NCT05035030',
      recordId: 'CTGOV:NCT05035030',
      title: '奥德昔巴特（Odevixibat）在阿拉杰里综合征（ALGS）患儿中的长期开放标签扩展随访研究（ASSERT-EXT）',
      fullTitle: 'An Open-Label Extension Study to Evaluate Long-Term Safety and Efficacy of Odevixibat (A4250) in Patients With Alagille Syndrome (ASSERT-EXT)',
      conditions: ['Alagille Syndrome (ALGS)', 'Long-Term IBAT Inhibitor Follow-up', 'Growth and Fat-Soluble Vitamins'],
      interventions: ['Odevixibat 120 mcg/kg/day QD'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isAlagilleSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05035030'
    },
    {
      nctId: 'NCT04185363',
      recordId: 'CTGOV:NCT04185363',
      title: '氯马昔巴特（Maralixibat）用于 12 月龄以下婴幼儿阿拉杰里综合征（ALGS）的安全性、药代与耐受性研究（RISE）',
      fullTitle: 'An Open-Label Study to Evaluate the Safety, Tolerability, and Pharmacokinetics of Maralixibat in Infants Under 12 Months of Age With Alagille Syndrome (RISE)',
      conditions: ['Infantile Alagille Syndrome', 'Neonatal / Infant Cholestasis', 'Maralixibat Oral Solution'],
      interventions: ['Maralixibat Oral Solution'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE2',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isAlagilleSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04185363'
    },
    {
      nctId: 'NCT05543187',
      recordId: 'CTGOV:NCT05543187',
      title: '中国及亚太地区阿拉杰里综合征（ALGS）患儿氯马昔巴特口服溶液临床真实世界观察与生长营养登记队列',
      fullTitle: 'Multicenter Observational Study of Maralixibat Oral Solution and Multi-System Comorbidity Follow-Up (Cardiac, Spine, Renal, Fat-Soluble Vitamins) in Chinese Pediatric Patients With Alagille Syndrome',
      conditions: ['Alagille Syndrome (JAG1 / NOTCH2)', 'Cholestatic Pruritus', 'Pediatric Growth and Nutrition'],
      interventions: ['Maralixibat Oral Solution + Standard Nutrition / Fat-Soluble Vitamin Support'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isAlagilleSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05543187'
    },
    {
      nctId: 'NCT03890211',
      recordId: 'CTGOV:NCT03890211',
      title: '全球阿拉杰里综合征联盟（GALA）多中心自然史、JAG1/NOTCH2 表型分化与门脉高压/多系统共病长期登记研究',
      fullTitle: 'The Global ALagille Alliance (GALA) Study: An International Multicenter Natural History and Genotype-Phenotype Registry of Alagille Syndrome',
      conditions: ['Alagille Syndrome', 'JAG1 and NOTCH2 Variants', 'Pulmonary Artery Stenosis and Portal Hypertension'],
      interventions: ['Observational Natural History and Multi-Organ Screening Registry'],
      studyType: 'OBSERVATIONAL',
      phase: 'REGISTRY',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isAlagilleSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03890211'
    }
  ]

  var profiles = [
    /* ==================== 画像 A：林小杰 ==================== */
    {
      id: 'profile-a',
      name: '林小杰',
      ageYears: 3,
      isDemo: true,
      tag: '3岁4个月 · JAG1 20p12.2 移码变异（ALGS 1型）· 氯马昔巴特口服溶液 · 林妈妈代记',
      headline: '林妈妈代记：1岁8个月确诊 ALGS 1 型（JAG1 新生移码变异），启动氯马昔巴特口服溶液 + 熊去氧胆酸 + MCT 强化辅食 + 脂溶性维生素 A/D/E/K 随访；sBA 由 186 降至 74 μmol/L，ItchRO(Obs) 由 4 级降至 2 级，夜间抓挠夜醒由 5 次降至 1 次。',
      anchorDate: '2025-03-18',
      anchorLabel: '基因与胆汁淤积确诊随访起点',
      actionPlan: '【小儿消化/肝病门诊医嘱原话照录】继续按处方体重剂量每日晨起餐前 30 分钟口服氯马昔巴特口服溶液，配合熊去氧胆酸及维生素 A/D/E/K 补充；记录每日排便次数、Bristol 性状及夜间抓挠醒来次数；每 3 个月复查空腹 sBA、肝功、25(OH)D 与凝血 INR，每 6–12 个月小儿心内科复查肺动脉分支流速。如出现陶土样灰白便、黑便、皮肤瘀斑或持续水样腹泻脱水请立即门诊或急诊就医。',
      dashKeys: ['SBA', 'TBIL', 'ITCHRO_CAREGIVER_GRADE', 'FAT_SOLUBLE_VITAMIN_GRADE'],
      alagilleRecord: {
        specimenDate: '2025-03-18',
        geneSymbolText: 'JAG1（20p12.2 · ALGS 1 型，OMIM #118450）',
        variantVerbatimText: '基因报告原文摘录：检出 JAG1 基因第 12 外显子杂合移码变异 c.1485_1486del (p.Cys496Phefs*9)，按 ACMG 指南评级记录为致病性变异（家长照报告原文抄录，本台不重分类）。',
        inheritanceOriginText: '家系 Sanger 验证原文：父母外周血均未检出该变异，符合新生变异（de novo）；遗传咨询门诊已告知存在低比例生殖腺嵌合可能。',
        bileDuctPaucityText: '肝穿刺病理与生化原文（2025-03-12）：汇管区小叶间胆管稀少（胆管/汇管区比值 0.35），伴毛细胆管胆汁淤积；血清总胆汁酸 sBA 186 μmol/L、GGT 342 U/L。',
        fiveFeaturesText: '五项主要临床特征记录原文：① 慢性胆汁淤积（已记录） · ② 心脏结构（轻度左肺动脉分支狭窄 LPA 2.10 m/s） · ③ 眼科（裂隙灯见双眼后胚胎环） · ④ 特征性面容（宽额、深陷眼窝、尖下巴，门诊病历记载） · ⑤ 脊柱（胸椎正侧位片未见典型蝴蝶椎，Cobb 角 4.0°）。',
        caregiverProxyText: '代记主体：林妈妈（患儿母亲）日常记录夜间醒来次数、抓挠时长与处方抄录；林爸爸协助整理化验单原件。',
        reportOrg: '国家儿童医学中心 · 小儿肝病科与医学遗传中心',
        reportRef: 'ALGS-GEN-20250318-01',
        subtypeLabel: 'JAG1 杂合移码变异 · ALGS 1 型（林妈妈代记）'
      },
      itchroXanthomaLogs: [
        {
          observedOn: '2025-09-10',
          timepointLabel: 'IBAT 启治前基线',
          itchroCaregiverGrade: 4,
          nightScratchWakes: 5,
          scratchMinutes: 135,
          xanthomaBurdenGrade: 2,
          sbaPairedVal: 186,
          tbilPairedVal: 134.0,
          skinSleepCareNote: '林妈妈代记：夜间因剧烈抓挠耳廓、小腿及前臂醒来 5 次，床单见点状血迹；双肘伸侧及指间关节可见多发黄白色扁平至微隆起黄瘤（2 级）。',
          recorderOrg: '林妈妈夜间观察表 + 同日生化报告并置'
        },
        {
          observedOn: '2025-12-15',
          timepointLabel: '氯马昔巴特第 12 周',
          itchroCaregiverGrade: 3,
          nightScratchWakes: 3,
          scratchMinutes: 85,
          xanthomaBurdenGrade: 2,
          sbaPairedVal: 128,
          tbilPairedVal: 96.5,
          skinSleepCareNote: '林妈妈代记：穿纯棉连体防抓睡衣并每日两次涂抹无香润肤霜，夜间醒来降至 3 次，抓痕破损减少；黄瘤大小较前相仿。',
          recorderOrg: '林妈妈夜间观察表 + 同日生化报告并置'
        },
        {
          observedOn: '2026-05-20',
          timepointLabel: '氯马昔巴特满 8 个月',
          itchroCaregiverGrade: 2,
          nightScratchWakes: 2,
          scratchMinutes: 50,
          xanthomaBurdenGrade: 1,
          sbaPairedVal: 92,
          tbilPairedVal: 74.0,
          skinSleepCareNote: '林妈妈代记：白天能专注搭积木，仅睡前出汗时揉搓小腿，夜醒 2 次可拍背复睡；指关节黄瘤明显变平，仅肘部残留少量扁平黄瘤（1 级）。',
          recorderOrg: '林妈妈夜间观察表 + 同日生化报告并置'
        },
        {
          observedOn: '2026-11-20',
          timepointLabel: '近期门诊复查（满 14 个月）',
          itchroCaregiverGrade: 2,
          nightScratchWakes: 1,
          scratchMinutes: 35,
          xanthomaBurdenGrade: 1,
          sbaPairedVal: 74,
          tbilPairedVal: 62.0,
          skinSleepCareNote: '林妈妈代记：夜间仅翻身抓挠醒来 1 次，皮肤无新发抓破血痂；肘部少量扁平黄瘤（1 级），不影响关节活动。',
          recorderOrg: '林妈妈夜间观察表 + 同日生化报告并置'
        }
      ],
      treatments: [
        {
          courseKind: 'udca_choleretic_support',
          title: '熊去氧胆酸口服混悬液（照处方抄录）',
          regimenText: '处方医嘱原文：按体重分早晚两次随餐口服，具体剂量以处方原件为准（本台不换算剂量）。',
          startDate: '2025-03-18',
          endDate: null,
          adherencePct: 98,
          dailyStoolFreq: 2.0,
          bristolType: 4,
          giToleranceNote: '服药耐受良好，无呕吐或拒药。',
          statusText: '在用中',
          org: '国家儿童医学中心 · 小儿肝病科'
        },
        {
          courseKind: 'ibat_maralixibat_solution',
          title: '氯马昔巴特口服溶液（IBAT 抑制剂）',
          regimenText: '处方医嘱原文：2025-09-12 起按处方阶梯起始并维持每日晨起餐前 30 分钟口服 1 次（专用刻度给药器量取，以处方为准）。',
          startDate: '2025-09-12',
          endDate: null,
          adherencePct: 96,
          dailyStoolFreq: 2.5,
          bristolType: 5,
          giToleranceNote: '启治前 3 周曾出现每日 3–4 次糊状便（Bristol 6 型），按医嘱补液观察后逐步稳定至每日 2 次软便（Bristol 4–5 型），无脱水。',
          statusText: '在用中',
          org: '国家儿童医学中心 · 小儿肝病科'
        },
        {
          courseKind: 'mct_high_calorie_feeding',
          title: '高热卡 + 中链脂肪（MCT）强化辅食与脂溶性维生素',
          regimenText: '营养门诊医嘱原文：高能量密度配方奶 + 膳食添加 MCT 油，配合维生素 A/D/E/K 个体化补充方案（以营养处方为准）。',
          startDate: '2025-04-01',
          endDate: null,
          adherencePct: 95,
          dailyStoolFreq: 2.0,
          bristolType: 4,
          giToleranceNote: '进食时长约 30–35 分钟/餐，无明显反流呕吐，身高体重 Z-score 稳步追赶。',
          statusText: '在用中',
          org: '临床营养科门诊'
        }
      ],
      labs: [
        /* 2025-09-10 */
        { metricKey: 'SBA', date: '2025-09-10', value: 186, unit: 'μmol/L', carePhase: 'IBAT启治基线', method: '循环酶法', org: '国家儿童医学中心检验科' },
        { metricKey: 'TBIL', date: '2025-09-10', value: 134.0, unit: 'μmol/L', carePhase: 'IBAT启治基线', method: '重氮法', org: '国家儿童医学中心检验科' },
        { metricKey: 'DBIL', date: '2025-09-10', value: 102.4, unit: 'μmol/L', carePhase: 'IBAT启治基线', method: '重氮法', org: '国家儿童医学中心检验科' },
        { metricKey: 'GGT', date: '2025-09-10', value: 342, unit: 'U/L', carePhase: 'IBAT启治基线', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'ITCHRO_CAREGIVER_GRADE', date: '2025-09-10', value: 4, unit: '级', carePhase: 'IBAT启治基线', method: '家长代记观察', org: '林妈妈代记' },
        { metricKey: 'NIGHT_SCRATCH_WAKES', date: '2025-09-10', value: 5, unit: '次/夜', carePhase: 'IBAT启治基线', method: '家长夜间记录', org: '林妈妈代记' },
        { metricKey: 'SCRATCH_MINUTES', date: '2025-09-10', value: 135, unit: '分钟/天', carePhase: 'IBAT启治基线', method: '家长日常估读', org: '林妈妈代记' },
        { metricKey: 'XANTHOMA_BURDEN_GRADE', date: '2025-09-10', value: 2, unit: '级', carePhase: 'IBAT启治基线', method: '门诊与家长记录', org: '林妈妈代记' },
        { metricKey: 'IBAT_ADHERENCE_PCT', date: '2025-09-10', value: 100, unit: '%', carePhase: '首周启动', method: '服药打卡', org: '林妈妈代记' },
        { metricKey: 'DAILY_STOOL_FREQ', date: '2025-09-10', value: 3.5, unit: '次/天', carePhase: '首周启动', method: '排便日记', org: '林妈妈代记' },
        { metricKey: 'BRISTOL_STOOL_TYPE', date: '2025-09-10', value: 6, unit: '型', carePhase: '首周启动', method: 'Bristol比对', org: '林妈妈代记' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2025-09-10', value: 0.62, unit: 'μmol/L', carePhase: 'IBAT启治基线', method: 'HPLC液相色谱', org: '国家儿童医学中心检验科' },
        { metricKey: 'VITAMIN_25OHD', date: '2025-09-10', value: 18.4, unit: 'ng/mL', carePhase: 'IBAT启治基线', method: '化学发光法', org: '国家儿童医学中心检验科' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2025-09-10', value: 4.1, unit: 'mg/L', carePhase: 'IBAT启治基线', method: 'HPLC液相色谱', org: '国家儿童医学中心检验科' },
        { metricKey: 'INR_VITK', date: '2025-09-10', value: 1.24, unit: '比值', carePhase: 'IBAT启治基线', method: '凝固法', org: '国家儿童医学中心检验科' },
        { metricKey: 'FAT_SOLUBLE_VITAMIN_GRADE', date: '2025-09-10', value: 2, unit: '级', carePhase: 'IBAT启治基线', method: '报告区间核对', org: '营养门诊记录' },
        { metricKey: 'HEIGHT_CM', date: '2025-09-10', value: 82.5, unit: 'cm', carePhase: '2岁2个月（站位身高）', method: '儿保站位身高仪', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2025-09-10', value: 10.40, unit: 'kg', carePhase: '2岁2个月', method: '儿保电子秤', org: '儿保门诊' },
        { metricKey: 'HAZ_ZSCORE', date: '2025-09-10', value: -2.10, unit: 'SD', carePhase: '2岁2个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'WAZ_ZSCORE', date: '2025-09-10', value: -1.95, unit: 'SD', carePhase: '2岁2个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'LPA_PEAK_VEL', date: '2025-09-10', value: 2.15, unit: 'm/s', carePhase: '心脏超声基线', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'RPA_PEAK_VEL', date: '2025-09-10', value: 1.45, unit: 'm/s', carePhase: '心脏超声基线', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'ALT', date: '2025-09-10', value: 148, unit: 'U/L', carePhase: 'IBAT启治基线', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'AST', date: '2025-09-10', value: 136, unit: 'U/L', carePhase: 'IBAT启治基线', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'PLATELET_COUNT', date: '2025-09-10', value: 285, unit: '×10⁹/L', carePhase: 'IBAT启治基线', method: '血常规阻抗法', org: '国家儿童医学中心检验科' },
        { metricKey: 'SPLEEN_SPAN_CM', date: '2025-09-10', value: 7.2, unit: 'cm', carePhase: '腹部超声基线', method: '腹部B超', org: '超声科' },
        { metricKey: 'SERUM_CREATININE', date: '2025-09-10', value: 28.0, unit: 'μmol/L', carePhase: 'IBAT启治基线', method: '酶法肌酐', org: '国家儿童医学中心检验科' },
        { metricKey: 'SPINE_COBB_ANGLE', date: '2025-09-10', value: 4.0, unit: '°', carePhase: '脊柱X线基线', method: '脊柱全长正侧位片', org: '小儿骨科' },
        { metricKey: 'DAILY_CALORIE_INTAKE', date: '2025-09-10', value: 132, unit: 'kcal/kg/d', carePhase: 'MCT强化期', method: '3日膳食回顾', org: '临床营养科' },
        { metricKey: 'PARENT_SLEEP_HOURS', date: '2025-09-10', value: 4.0, unit: '小时/夜', carePhase: 'IBAT启治基线', method: '家长睡眠日记', org: '林妈妈代记' },

        /* 2025-12-15 */
        { metricKey: 'SBA', date: '2025-12-15', value: 128, unit: 'μmol/L', carePhase: 'IBAT第12周', method: '循环酶法', org: '国家儿童医学中心检验科' },
        { metricKey: 'TBIL', date: '2025-12-15', value: 96.5, unit: 'μmol/L', carePhase: 'IBAT第12周', method: '重氮法', org: '国家儿童医学中心检验科' },
        { metricKey: 'DBIL', date: '2025-12-15', value: 74.2, unit: 'μmol/L', carePhase: 'IBAT第12周', method: '重氮法', org: '国家儿童医学中心检验科' },
        { metricKey: 'GGT', date: '2025-12-15', value: 286, unit: 'U/L', carePhase: 'IBAT第12周', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'ITCHRO_CAREGIVER_GRADE', date: '2025-12-15', value: 3, unit: '级', carePhase: 'IBAT第12周', method: '家长代记观察', org: '林妈妈代记' },
        { metricKey: 'NIGHT_SCRATCH_WAKES', date: '2025-12-15', value: 3, unit: '次/夜', carePhase: 'IBAT第12周', method: '家长夜间记录', org: '林妈妈代记' },
        { metricKey: 'SCRATCH_MINUTES', date: '2025-12-15', value: 85, unit: '分钟/天', carePhase: 'IBAT第12周', method: '家长日常估读', org: '林妈妈代记' },
        { metricKey: 'XANTHOMA_BURDEN_GRADE', date: '2025-12-15', value: 2, unit: '级', carePhase: 'IBAT第12周', method: '门诊与家长记录', org: '林妈妈代记' },
        { metricKey: 'IBAT_ADHERENCE_PCT', date: '2025-12-15', value: 96, unit: '%', carePhase: 'IBAT第12周', method: '服药打卡', org: '林妈妈代记' },
        { metricKey: 'DAILY_STOOL_FREQ', date: '2025-12-15', value: 2.5, unit: '次/天', carePhase: 'IBAT第12周', method: '排便日记', org: '林妈妈代记' },
        { metricKey: 'BRISTOL_STOOL_TYPE', date: '2025-12-15', value: 5, unit: '型', carePhase: 'IBAT第12周', method: 'Bristol比对', org: '林妈妈代记' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2025-12-15', value: 0.78, unit: 'μmol/L', carePhase: 'IBAT第12周', method: 'HPLC液相色谱', org: '国家儿童医学中心检验科' },
        { metricKey: 'VITAMIN_25OHD', date: '2025-12-15', value: 24.6, unit: 'ng/mL', carePhase: 'IBAT第12周', method: '化学发光法', org: '国家儿童医学中心检验科' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2025-12-15', value: 5.4, unit: 'mg/L', carePhase: 'IBAT第12周', method: 'HPLC液相色谱', org: '国家儿童医学中心检验科' },
        { metricKey: 'INR_VITK', date: '2025-12-15', value: 1.12, unit: '比值', carePhase: 'IBAT第12周', method: '凝固法', org: '国家儿童医学中心检验科' },
        { metricKey: 'FAT_SOLUBLE_VITAMIN_GRADE', date: '2025-12-15', value: 1, unit: '级', carePhase: 'IBAT第12周', method: '报告区间核对', org: '营养门诊记录' },
        { metricKey: 'HEIGHT_CM', date: '2025-12-15', value: 85.0, unit: 'cm', carePhase: '2岁5个月（站位身高）', method: '儿保站位身高仪', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2025-12-15', value: 11.15, unit: 'kg', carePhase: '2岁5个月', method: '儿保电子秤', org: '儿保门诊' },
        { metricKey: 'HAZ_ZSCORE', date: '2025-12-15', value: -1.88, unit: 'SD', carePhase: '2岁5个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'WAZ_ZSCORE', date: '2025-12-15', value: -1.72, unit: 'SD', carePhase: '2岁5个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'ALT', date: '2025-12-15', value: 124, unit: 'U/L', carePhase: 'IBAT第12周', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'AST', date: '2025-12-15', value: 112, unit: 'U/L', carePhase: 'IBAT第12周', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'PLATELET_COUNT', date: '2025-12-15', value: 276, unit: '×10⁹/L', carePhase: 'IBAT第12周', method: '血常规阻抗法', org: '国家儿童医学中心检验科' },
        { metricKey: 'DAILY_CALORIE_INTAKE', date: '2025-12-15', value: 136, unit: 'kcal/kg/d', carePhase: 'MCT强化期', method: '3日膳食回顾', org: '临床营养科' },
        { metricKey: 'PARENT_SLEEP_HOURS', date: '2025-12-15', value: 5.5, unit: '小时/夜', carePhase: 'IBAT第12周', method: '家长睡眠日记', org: '林妈妈代记' },

        /* 2026-05-20 */
        { metricKey: 'SBA', date: '2026-05-20', value: 92, unit: 'μmol/L', carePhase: 'IBAT满8个月', method: '循环酶法', org: '国家儿童医学中心检验科' },
        { metricKey: 'TBIL', date: '2026-05-20', value: 74.0, unit: 'μmol/L', carePhase: 'IBAT满8个月', method: '重氮法', org: '国家儿童医学中心检验科' },
        { metricKey: 'DBIL', date: '2026-05-20', value: 55.8, unit: 'μmol/L', carePhase: 'IBAT满8个月', method: '重氮法', org: '国家儿童医学中心检验科' },
        { metricKey: 'GGT', date: '2026-05-20', value: 238, unit: 'U/L', carePhase: 'IBAT满8个月', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'ITCHRO_CAREGIVER_GRADE', date: '2026-05-20', value: 2, unit: '级', carePhase: 'IBAT满8个月', method: '家长代记观察', org: '林妈妈代记' },
        { metricKey: 'NIGHT_SCRATCH_WAKES', date: '2026-05-20', value: 2, unit: '次/夜', carePhase: 'IBAT满8个月', method: '家长夜间记录', org: '林妈妈代记' },
        { metricKey: 'SCRATCH_MINUTES', date: '2026-05-20', value: 50, unit: '分钟/天', carePhase: 'IBAT满8个月', method: '家长日常估读', org: '林妈妈代记' },
        { metricKey: 'XANTHOMA_BURDEN_GRADE', date: '2026-05-20', value: 1, unit: '级', carePhase: 'IBAT满8个月', method: '门诊与家长记录', org: '林妈妈代记' },
        { metricKey: 'IBAT_ADHERENCE_PCT', date: '2026-05-20', value: 98, unit: '%', carePhase: 'IBAT满8个月', method: '服药打卡', org: '林妈妈代记' },
        { metricKey: 'DAILY_STOOL_FREQ', date: '2026-05-20', value: 2.0, unit: '次/天', carePhase: 'IBAT满8个月', method: '排便日记', org: '林妈妈代记' },
        { metricKey: 'BRISTOL_STOOL_TYPE', date: '2026-05-20', value: 4, unit: '型', carePhase: 'IBAT满8个月', method: 'Bristol比对', org: '林妈妈代记' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2026-05-20', value: 0.94, unit: 'μmol/L', carePhase: 'IBAT满8个月', method: 'HPLC液相色谱', org: '国家儿童医学中心检验科' },
        { metricKey: 'VITAMIN_25OHD', date: '2026-05-20', value: 31.2, unit: 'ng/mL', carePhase: 'IBAT满8个月', method: '化学发光法', org: '国家儿童医学中心检验科' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2026-05-20', value: 6.8, unit: 'mg/L', carePhase: 'IBAT满8个月', method: 'HPLC液相色谱', org: '国家儿童医学中心检验科' },
        { metricKey: 'INR_VITK', date: '2026-05-20', value: 1.04, unit: '比值', carePhase: 'IBAT满8个月', method: '凝固法', org: '国家儿童医学中心检验科' },
        { metricKey: 'FAT_SOLUBLE_VITAMIN_GRADE', date: '2026-05-20', value: 0, unit: '级', carePhase: 'IBAT满8个月', method: '报告区间核对', org: '营养门诊记录' },
        { metricKey: 'HEIGHT_CM', date: '2026-05-20', value: 89.2, unit: 'cm', carePhase: '2岁10个月（站位身高）', method: '儿保站位身高仪', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2026-05-20', value: 12.30, unit: 'kg', carePhase: '2岁10个月', method: '儿保电子秤', org: '儿保门诊' },
        { metricKey: 'HAZ_ZSCORE', date: '2026-05-20', value: -1.68, unit: 'SD', carePhase: '2岁10个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'WAZ_ZSCORE', date: '2026-05-20', value: -1.48, unit: 'SD', carePhase: '2岁10个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'LPA_PEAK_VEL', date: '2026-05-20', value: 2.10, unit: 'm/s', carePhase: '心脏超声复查', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'RPA_PEAK_VEL', date: '2026-05-20', value: 1.40, unit: 'm/s', carePhase: '心脏超声复查', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'ALT', date: '2026-05-20', value: 106, unit: 'U/L', carePhase: 'IBAT满8个月', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'AST', date: '2026-05-20', value: 94, unit: 'U/L', carePhase: 'IBAT满8个月', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'PLATELET_COUNT', date: '2026-05-20', value: 272, unit: '×10⁹/L', carePhase: 'IBAT满8个月', method: '血常规阻抗法', org: '国家儿童医学中心检验科' },
        { metricKey: 'SPLEEN_SPAN_CM', date: '2026-05-20', value: 7.4, unit: 'cm', carePhase: '腹部超声复查', method: '腹部B超', org: '超声科' },
        { metricKey: 'SERUM_CREATININE', date: '2026-05-20', value: 29.5, unit: 'μmol/L', carePhase: 'IBAT满8个月', method: '酶法肌酐', org: '国家儿童医学中心检验科' },
        { metricKey: 'DAILY_CALORIE_INTAKE', date: '2026-05-20', value: 135, unit: 'kcal/kg/d', carePhase: 'MCT强化期', method: '3日膳食回顾', org: '临床营养科' },
        { metricKey: 'PARENT_SLEEP_HOURS', date: '2026-05-20', value: 6.5, unit: '小时/夜', carePhase: 'IBAT满8个月', method: '家长睡眠日记', org: '林妈妈代记' },

        /* 2026-11-20 */
        { metricKey: 'SBA', date: '2026-11-20', value: 74, unit: 'μmol/L', carePhase: 'IBAT满14个月', method: '循环酶法', org: '国家儿童医学中心检验科' },
        { metricKey: 'TBIL', date: '2026-11-20', value: 62.0, unit: 'μmol/L', carePhase: 'IBAT满14个月', method: '重氮法', org: '国家儿童医学中心检验科' },
        { metricKey: 'DBIL', date: '2026-11-20', value: 46.5, unit: 'μmol/L', carePhase: 'IBAT满14个月', method: '重氮法', org: '国家儿童医学中心检验科' },
        { metricKey: 'GGT', date: '2026-11-20', value: 212, unit: 'U/L', carePhase: 'IBAT满14个月', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'ITCHRO_CAREGIVER_GRADE', date: '2026-11-20', value: 2, unit: '级', carePhase: 'IBAT满14个月', method: '家长代记观察', org: '林妈妈代记' },
        { metricKey: 'NIGHT_SCRATCH_WAKES', date: '2026-11-20', value: 1, unit: '次/夜', carePhase: 'IBAT满14个月', method: '家长夜间记录', org: '林妈妈代记' },
        { metricKey: 'SCRATCH_MINUTES', date: '2026-11-20', value: 35, unit: '分钟/天', carePhase: 'IBAT满14个月', method: '家长日常估读', org: '林妈妈代记' },
        { metricKey: 'XANTHOMA_BURDEN_GRADE', date: '2026-11-20', value: 1, unit: '级', carePhase: 'IBAT满14个月', method: '门诊与家长记录', org: '林妈妈代记' },
        { metricKey: 'IBAT_ADHERENCE_PCT', date: '2026-11-20', value: 98, unit: '%', carePhase: 'IBAT满14个月', method: '服药打卡', org: '林妈妈代记' },
        { metricKey: 'DAILY_STOOL_FREQ', date: '2026-11-20', value: 2.0, unit: '次/天', carePhase: 'IBAT满14个月', method: '排便日记', org: '林妈妈代记' },
        { metricKey: 'BRISTOL_STOOL_TYPE', date: '2026-11-20', value: 4, unit: '型', carePhase: 'IBAT满14个月', method: 'Bristol比对', org: '林妈妈代记' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2026-11-20', value: 1.05, unit: 'μmol/L', carePhase: 'IBAT满14个月', method: 'HPLC液相色谱', org: '国家儿童医学中心检验科' },
        { metricKey: 'VITAMIN_25OHD', date: '2026-11-20', value: 34.8, unit: 'ng/mL', carePhase: 'IBAT满14个月', method: '化学发光法', org: '国家儿童医学中心检验科' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2026-11-20', value: 7.6, unit: 'mg/L', carePhase: 'IBAT满14个月', method: 'HPLC液相色谱', org: '国家儿童医学中心检验科' },
        { metricKey: 'INR_VITK', date: '2026-11-20', value: 1.01, unit: '比值', carePhase: 'IBAT满14个月', method: '凝固法', org: '国家儿童医学中心检验科' },
        { metricKey: 'FAT_SOLUBLE_VITAMIN_GRADE', date: '2026-11-20', value: 0, unit: '级', carePhase: 'IBAT满14个月', method: '报告区间核对', org: '营养门诊记录' },
        { metricKey: 'HEIGHT_CM', date: '2026-11-20', value: 93.8, unit: 'cm', carePhase: '3岁4个月（站位身高）', method: '儿保站位身高仪', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2026-11-20', value: 13.50, unit: 'kg', carePhase: '3岁4个月', method: '儿保电子秤', org: '儿保门诊' },
        { metricKey: 'HAZ_ZSCORE', date: '2026-11-20', value: -1.50, unit: 'SD', carePhase: '3岁4个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'WAZ_ZSCORE', date: '2026-11-20', value: -1.32, unit: 'SD', carePhase: '3岁4个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'LPA_PEAK_VEL', date: '2026-11-20', value: 2.08, unit: 'm/s', carePhase: '心脏超声年度复查', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'RPA_PEAK_VEL', date: '2026-11-20', value: 1.38, unit: 'm/s', carePhase: '心脏超声年度复查', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'ALT', date: '2026-11-20', value: 96, unit: 'U/L', carePhase: 'IBAT满14个月', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'AST', date: '2026-11-20', value: 84, unit: 'U/L', carePhase: 'IBAT满14个月', method: '速率法', org: '国家儿童医学中心检验科' },
        { metricKey: 'PLATELET_COUNT', date: '2026-11-20', value: 268, unit: '×10⁹/L', carePhase: 'IBAT满14个月', method: '血常规阻抗法', org: '国家儿童医学中心检验科' },
        { metricKey: 'SPLEEN_SPAN_CM', date: '2026-11-20', value: 7.5, unit: 'cm', carePhase: '腹部超声复查', method: '腹部B超', org: '超声科' },
        { metricKey: 'SERUM_CREATININE', date: '2026-11-20', value: 31.0, unit: 'μmol/L', carePhase: 'IBAT满14个月', method: '酶法肌酐', org: '国家儿童医学中心检验科' },
        { metricKey: 'SPINE_COBB_ANGLE', date: '2026-11-20', value: 4.5, unit: '°', carePhase: '脊柱年度复查', method: '脊柱全长正侧位片', org: '小儿骨科' },
        { metricKey: 'DAILY_CALORIE_INTAKE', date: '2026-11-20', value: 134, unit: 'kcal/kg/d', carePhase: 'MCT强化期', method: '3日膳食回顾', org: '临床营养科' },
        { metricKey: 'PARENT_SLEEP_HOURS', date: '2026-11-20', value: 7.0, unit: '小时/夜', carePhase: 'IBAT满14个月', method: '家长睡眠日记', org: '林妈妈代记' }
      ],
      cardiacVascularScreens: [
        {
          screenedOn: '2026-11-20',
          trackKind: 'cardiac_echo',
          lpaPeakVelMs: 2.08,
          rpaPeakVelMs: 1.38,
          rvPressureNote: '心脏超声报告原文：左肺动脉（LPA）起始部内径略细，收缩期峰值流速 2.08 m/s（压差约 17 mmHg，较前次 2.10 m/s 相仿）；右心室收缩功能正常，未见室间隔缺损。',
          vascularMraNote: '血管轨道备注：患儿当前 3 岁 4 个月，神经内科与罕见病门诊记录待满 4–5 岁且无需深镇静时安排头颅 MRA 基线筛查。',
          nextDueNote: '2027-05 小儿心脏科复查超声心动图；头颅 MRA 待满 4 岁后与专科医生确认。',
          org: '国家儿童医学中心 · 小儿心脏科'
        }
      ],
      spineRenalEyeScreens: [
        {
          screenedOn: '2026-11-20',
          organTrack: 'spine_renal_eye',
          spineCobbAngleDeg: 4.5,
          butterflyVertebraNote: '脊柱轨道原文：胸腰段正侧位 X 线片示 T7 椎体轻度前缘凹陷，未见典型矢状裂蝴蝶椎；Cobb 角 4.5°。',
          scrUmol: 31.0,
          renalUltrasoundNote: '肾脏轨道原文：双肾大小形态正常，皮髓质分界清晰，集合系统未见分离；尿常规尿蛋白阴性，血肌酐 31.0 μmol/L。',
          posteriorEmbryotoxonNote: '眼科轨道原文：双眼裂隙灯下可见典型后胚胎环（posterior embryotoxon），角膜透明，眼底视盘边界清，未见视盘玻璃膜疣。',
          nextDueNote: '脊柱、泌尿系超声与眼科裂隙灯每 12 个月定期随访（下一次 2027-11）。',
          org: '国家儿童医学中心 · 骨科 / 肾脏科 / 眼科'
        }
      ],
      growthNutritionLogs: [
        {
          measuredOn: '2025-03-18',
          heightMode: '卧位身长（2岁前独立可比组）',
          heightCm: 77.2,
          weightKg: 9.10,
          hazZscore: -2.25,
          wazZscore: -2.10,
          dailyCalorieKcalKg: 125,
          fatSolubleVitaminGrade: 2,
          mctFeedingNote: '1岁8个月确诊时采用卧位量床测量身长（不与 2 岁后站位身高跨方式连线）；启动高能量配方 + MCT 营养强化。',
          vitaminAdekNote: '基线 25(OH)D 与维生素 A 偏低（2 级），营养门诊开具脂溶性维生素 A/D/E/K 补充处方。',
          org: '临床营养科与儿保门诊'
        },
        {
          measuredOn: '2026-11-20',
          heightMode: '站位身高（2岁后独立可比组）',
          heightCm: 93.8,
          weightKg: 13.50,
          hazZscore: -1.50,
          wazZscore: -1.32,
          dailyCalorieKcalKg: 134,
          fatSolubleVitaminGrade: 0,
          mctFeedingNote: '3岁4个月站位身高 93.8 cm（HAZ 由 -2.10 追赶至 -1.50 SD），三餐主食添加 MCT 油 + 睡前高热卡配方奶 250 mL。',
          vitaminAdekNote: '复查 VitA 1.05 μmol/L、25(OH)D 34.8 ng/mL、VitE 7.6 mg/L、INR 1.01，四项均在参考区间内（0 级）。',
          org: '临床营养科与儿保门诊'
        }
      ],
      portalHypertensionLogs: [
        {
          loggedOn: '2026-11-20',
          altUl: 96,
          astUl: 84,
          pltCount: 268,
          spleenSpanCm: 7.5,
          inrVal: 1.01,
          portalEchoNote: '腹部多普勒超声原文：肝脏包膜尚光整，门静脉主干内径 5.2 mm，向肝血流速度 22 cm/s；脾脏长径 7.5 cm，肋下未触及肿大。',
          transplantEvalNote: '小儿肝病门诊记录原文：当前胆汁淤积与瘙痒在现有方案下平稳随访，继续每 3–6 个月监测门静脉超声与血小板计数。',
          org: '国家儿童医学中心 · 小儿肝病科'
        }
      ],
      meds: [
        { name: '氯马昔巴特口服溶液（Maralixibat · 家长照处方抄录）', schedule: '每日晨起餐前 30 分钟口服 1 次（按体重处方刻度量取，以处方为准）', since: '2025-09-12', note: 'IBAT 抑制剂类别 · 小儿肝病科处方' },
        { name: '熊去氧胆酸口服混悬液（家长照处方抄录）', schedule: '每日分早晚 2 次随餐口服（具体剂量以处方为准）', since: '2025-03-18', note: '利胆支持类别 · 小儿肝病科处方' },
        { name: '维生素 D3 滴剂 + 维生素 A/E/K 补充制剂', schedule: '按营养与肝病门诊处方每日随餐补充', since: '2025-04-01', note: '脂溶性维生素补充 · 营养科与肝病科联合随访' }
      ],
      visitPrep: [
        { kind: 'question', content: '孩子体重从 12.3 kg 长到 13.5 kg，当前氯马昔巴特口服溶液的处方刻度是否需要在本次门诊复核？', sourceRef: '生长体重变化与处方核对', addedOn: '2026-11-22', answeredOn: null, selectedForExport: true },
        { kind: 'question', content: '近期 sBA 74 μmol/L、夜间抓挠醒来 1 次/夜，肘部还有少量扁平黄瘤，下次生化与脂溶性维生素复查间隔仍是 3 个月吗？', sourceRef: 'sBA 与 ItchRO(Obs) 随访', addedOn: '2026-11-24', answeredOn: null, selectedForExport: true },
        { kind: 'checklist', content: '小杰明年满 4 岁，头颅 MRA 血管筛查是否可以在下一次多学科门诊预约非镇静检查？', sourceRef: '共病筛查血管轨道', addedOn: '2026-11-25', answeredOn: null, selectedForExport: true }
      ],
      feelings: [
        {
          kind: 'night_care_fatigue',
          notedOn: '2026-11-21',
          topic: '夜间陪护终于能睡整觉后的百感交集（仅林妈妈本机可见）',
          body: '去年刚确诊时小杰每晚抓醒五六次，我抱着他整宿不敢合眼，看到基因报告上 JAG1 移码变异那行字时整个人都在发抖。现在夜里只醒一次，我也能连续睡上 7 个小时了，希望明年上幼儿园一切顺利。',
          author: '林妈妈（代记家长）',
          private: true
        }
      ],
      reports: [
        { reportKey: 'REP-A1', title: 'JAG1 全外显子组测序与亲代 Sanger 验证报告', kind: '基因检测报告', reportedOn: '2025-03-18', sourceState: '原件已登记', keyFinding: 'JAG1 20p12.2 c.1485_1486del 杂合移码变异（新生变异 de novo）。' },
        { reportKey: 'REP-A2', title: '2026-11 生化全套、空腹总胆汁酸 sBA 与脂溶性维生素报告', kind: '胆汁酸与肝功生化', reportedOn: '2026-11-20', sourceState: '原件已登记', keyFinding: 'sBA 74 μmol/L，TBIL 62.0 μmol/L，DBIL 46.5 μmol/L，GGT 212 U/L，25(OH)D 34.8 ng/mL，INR 1.01。' },
        { reportKey: 'REP-A3', title: '小儿心脏彩色多普勒超声（外周肺动脉流速随访）', kind: '心脏超声', reportedOn: '2026-11-20', sourceState: '原件已登记', keyFinding: '左肺动脉分支峰值流速 2.08 m/s，右肺动脉 1.38 m/s，右室收缩功能正常。' }
      ],
      docs: [
        { name: '2025-03-18_林小杰_JAG1基因检测与家系验证报告.pdf', docType: '基因检测原件', docDate: '2025-03-18', state: '已核对' },
        { name: '2026-11-20_林小杰_空腹总胆汁酸sBA与脂溶性维生素化验单.pdf', docType: '检验报告原件', docDate: '2026-11-20', state: '已登记' },
        { name: '2026-11-20_林小杰_小儿心脏超声与腹部门脉超声报告.pdf', docType: '影像报告原件', docDate: '2026-11-20', state: '已登记' }
      ],
      hospitals: [
        { name: '国家儿童医学中心（复旦大学附属儿科医院）', dept: '小儿肝病科 / 罕见病多学科门诊', contact: '周四上午小儿肝病专科门诊（林妈妈备注）' },
        { name: '国家儿童医学中心（复旦大学附属儿科医院）', dept: '小儿心血管中心 / 临床营养科', contact: '每半年复查肺动脉超声与生长营养评估' }
      ],
      savedTrials: [
        {
          nctId: 'NCT05543187',
          recordId: 'CTGOV:NCT05543187',
          snapshotDate: '2026-11-28',
          tierLabel: '字段都对得上',
          matchedCount: 4,
          checkedCount: 4,
          unknownCount: 1,
          statusNote: '登记状态，未核实（中国多中心 ALGS 真实世界与生长营养随访队列）'
        }
      ]
    },

    /* ==================== 画像 B：苏小诺 ==================== */
    {
      id: 'profile-b',
      name: '苏小诺',
      ageYears: 7,
      isDemo: true,
      tag: '7岁8个月 · NOTCH2 1p13 错义变异（ALGS 2型）· 奥德昔巴特长期随访 · 苏爸爸代记',
      headline: '苏爸爸代记：2岁6个月确诊 ALGS 2 型（NOTCH2 基因杂合错义变异），小学二年级在读；长期随访奥德昔巴特胶囊 + 熊去氧胆酸 + 脂溶性维生素 D/E/K；sBA 稳定于 52 μmol/L，ItchRO(Obs) 1 级，黄瘤已消退（0 级），五项共病（含蝴蝶椎 Cobb 角 12.0°、轻度肾实质回声改变、头颅 MRA）年度记录完整。',
      anchorDate: '2021-09-15',
      anchorLabel: '确诊与多学科长程随访起点',
      actionPlan: '【罕见病多学科联合门诊（MDT）医嘱原话照录】继续按处方每日随早餐口服奥德昔巴特胶囊及熊去氧胆酸、脂溶性维生素补充；每 6 个月复查肝功、sBA、脂溶性维生素、血常规（关注血小板 182×10⁹/L）及腹部超声（关注脾肋下 1.5 cm 与门静脉流速）；每 12 个月复查脊柱全长正侧位片（蝴蝶椎 Cobb 角 12.0°）及小儿肾脏科尿微量白蛋白/血肌酐。体育课避免剧烈碰撞，按骨科与肝病科说明执行。',
      dashKeys: ['SBA', 'ITCHRO_CAREGIVER_GRADE', 'SPINE_COBB_ANGLE', 'PLATELET_COUNT'],
      alagilleRecord: {
        specimenDate: '2021-09-15',
        geneSymbolText: 'NOTCH2（1p13.2-p12 · ALGS 2 型，OMIM #610205）',
        variantVerbatimText: '基因报告原文摘录：检出 NOTCH2 基因 EGF 样重复结构域杂合错义变异 c.1283G>A (p.Cys428Tyr)，符合 2025 GALA NOTCH2 特异变异分类指引记录（家长照报告原文抄录）。',
        inheritanceOriginText: '家系验证原文：父亲携带相同杂合变异（父亲仅幼年轻度高 GGT，无明显临床症状），符合常染色体显性遗传伴表现度差异。',
        bileDuctPaucityText: '临床诊断记录原文：慢性高 GGT 胆汁淤积 + 胸椎蝴蝶椎 + 轻度右肺动脉分支流速增快 + 双眼后胚胎环 + NOTCH2 致病性变异。',
        fiveFeaturesText: '五项主要特征与肾脏受累记录原文：① 慢性胆汁淤积（sBA 52–68 μmol/L） · ② 心脏（右肺动脉分支流速 1.75 m/s） · ③ 骨骼（T8/T10 蝴蝶椎，Cobb 角 12.0°） · ④ 眼科（双眼后胚胎环，矫正视力 1.0/1.0） · ⑤ 肾脏（双肾实质回声轻度增强，SCr 48.0 μmol/L，eGFR 正常范围）。',
        caregiverProxyText: '代记主体：苏爸爸（患儿父亲）负责五项共病年度日历、学校体育课沟通与化验单建档；孩子可在家长引导下描述白天在校是否瘙痒。',
        reportOrg: '北京罕见病多学科诊疗中心 · 儿科消化与遗传门诊',
        reportRef: 'ALGS-NOTCH2-20210915-08',
        subtypeLabel: 'NOTCH2 杂合错义变异 · ALGS 2 型（苏爸爸代记）'
      },
      itchroXanthomaLogs: [
        {
          observedOn: '2025-05-12',
          timepointLabel: '2025 春季随访',
          itchroCaregiverGrade: 2,
          nightScratchWakes: 2,
          scratchMinutes: 45,
          xanthomaBurdenGrade: 1,
          sbaPairedVal: 68,
          tbilPairedVal: 46.0,
          skinSleepCareNote: '苏爸爸代记：换季干燥时晚间睡前抓挠背部与小腿，夜醒 2 次；手背原有细小扁平黄瘤（1 级）逐渐变淡。',
          recorderOrg: '苏爸爸周记录 + 同日生化报告并置'
        },
        {
          observedOn: '2025-11-18',
          timepointLabel: '2025 秋季 MDT 随访',
          itchroCaregiverGrade: 1,
          nightScratchWakes: 1,
          scratchMinutes: 25,
          xanthomaBurdenGrade: 0,
          sbaPairedVal: 60,
          tbilPairedVal: 42.5,
          skinSleepCareNote: '苏爸爸代记：夜间基本能一觉到天亮，偶有 1 次翻身轻抓；手背黄瘤已完全平复消退（0 级）。',
          recorderOrg: '苏爸爸周记录 + 同日生化报告并置'
        },
        {
          observedOn: '2026-05-15',
          timepointLabel: '2026 春季随访',
          itchroCaregiverGrade: 1,
          nightScratchWakes: 0,
          scratchMinutes: 20,
          xanthomaBurdenGrade: 0,
          sbaPairedVal: 55,
          tbilPairedVal: 39.8,
          skinSleepCareNote: '苏爸爸代记：在校上课注意力集中，无明显白天抓挠，夜间 0 次抓醒；全身无新发黄瘤（0 级）。',
          recorderOrg: '苏爸爸周记录 + 同日生化报告并置'
        },
        {
          observedOn: '2026-11-14',
          timepointLabel: '2026 年度 MDT 随访',
          itchroCaregiverGrade: 1,
          nightScratchWakes: 0,
          scratchMinutes: 15,
          xanthomaBurdenGrade: 0,
          sbaPairedVal: 52,
          tbilPairedVal: 38.0,
          skinSleepCareNote: '苏爸爸代记：冬季坚持每日润肤乳护理，仅洗澡后偶有轻度揉搓（1 级），睡眠安稳，黄瘤 0 级。',
          recorderOrg: '苏爸爸周记录 + 同日生化报告并置'
        }
      ],
      treatments: [
        {
          courseKind: 'udca_choleretic_support',
          title: '熊去氧胆酸胶囊（照处方抄录）',
          regimenText: '处方医嘱原文：每日早晚两次随餐口服，具体剂量以门诊处方为准。',
          startDate: '2021-09-15',
          endDate: null,
          adherencePct: 99,
          dailyStoolFreq: 1.0,
          bristolType: 4,
          giToleranceNote: '长期服用耐受平稳。',
          statusText: '在用中',
          org: '北京罕见病多学科诊疗中心'
        },
        {
          courseKind: 'ibat_odevixibat_capsule',
          title: '奥德昔巴特胶囊（Odevixibat · IBAT 抑制剂）',
          regimenText: '处方医嘱原文：每日早晨随早餐口服 1 次（整粒吞服或撒入软食，具体剂量以处方为准）。',
          startDate: '2024-03-10',
          endDate: null,
          adherencePct: 98,
          dailyStoolFreq: 1.5,
          bristolType: 4,
          giToleranceNote: '随早餐服用耐受良好，大便每日 1–2 次成形软便（Bristol 4 型），无腹痛或稀便。',
          statusText: '在用中',
          org: '北京罕见病多学科诊疗中心'
        },
        {
          courseKind: 'fat_soluble_vitamin_adek',
          title: '脂溶性维生素 D / E / K 维持补充与学校加餐',
          regimenText: '营养门诊医嘱原文：经口三餐 + 学校课间高蛋白加餐，按处方补充维生素 D、E、K（以处方为准）。',
          startDate: '2022-01-10',
          endDate: null,
          adherencePct: 97,
          dailyStoolFreq: 1.5,
          bristolType: 4,
          giToleranceNote: '学校午餐进食约 30 分钟，无挑食或呕吐。',
          statusText: '在用中',
          org: '临床营养科门诊'
        }
      ],
      labs: [
        /* 2025-05-12 */
        { metricKey: 'SBA', date: '2025-05-12', value: 68, unit: 'μmol/L', carePhase: '2025春季随访', method: '循环酶法', org: '北京罕见病中心检验科' },
        { metricKey: 'TBIL', date: '2025-05-12', value: 46.0, unit: 'μmol/L', carePhase: '2025春季随访', method: '重氮法', org: '北京罕见病中心检验科' },
        { metricKey: 'DBIL', date: '2025-05-12', value: 33.2, unit: 'μmol/L', carePhase: '2025春季随访', method: '重氮法', org: '北京罕见病中心检验科' },
        { metricKey: 'GGT', date: '2025-05-12', value: 184, unit: 'U/L', carePhase: '2025春季随访', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'ITCHRO_CAREGIVER_GRADE', date: '2025-05-12', value: 2, unit: '级', carePhase: '2025春季随访', method: '家长代记观察', org: '苏爸爸代记' },
        { metricKey: 'NIGHT_SCRATCH_WAKES', date: '2025-05-12', value: 2, unit: '次/夜', carePhase: '2025春季随访', method: '家长夜间记录', org: '苏爸爸代记' },
        { metricKey: 'SCRATCH_MINUTES', date: '2025-05-12', value: 45, unit: '分钟/天', carePhase: '2025春季随访', method: '家长日常估读', org: '苏爸爸代记' },
        { metricKey: 'XANTHOMA_BURDEN_GRADE', date: '2025-05-12', value: 1, unit: '级', carePhase: '2025春季随访', method: '门诊与家长记录', org: '苏爸爸代记' },
        { metricKey: 'IBAT_ADHERENCE_PCT', date: '2025-05-12', value: 97, unit: '%', carePhase: '2025春季随访', method: '服药打卡', org: '苏爸爸代记' },
        { metricKey: 'DAILY_STOOL_FREQ', date: '2025-05-12', value: 1.5, unit: '次/天', carePhase: '2025春季随访', method: '排便日记', org: '苏爸爸代记' },
        { metricKey: 'BRISTOL_STOOL_TYPE', date: '2025-05-12', value: 4, unit: '型', carePhase: '2025春季随访', method: 'Bristol比对', org: '苏爸爸代记' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2025-05-12', value: 1.12, unit: 'μmol/L', carePhase: '2025春季随访', method: 'HPLC液相色谱', org: '北京罕见病中心检验科' },
        { metricKey: 'VITAMIN_25OHD', date: '2025-05-12', value: 28.5, unit: 'ng/mL', carePhase: '2025春季随访', method: '化学发光法', org: '北京罕见病中心检验科' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2025-05-12', value: 8.2, unit: 'mg/L', carePhase: '2025春季随访', method: 'HPLC液相色谱', org: '北京罕见病中心检验科' },
        { metricKey: 'INR_VITK', date: '2025-05-12', value: 1.05, unit: '比值', carePhase: '2025春季随访', method: '凝固法', org: '北京罕见病中心检验科' },
        { metricKey: 'FAT_SOLUBLE_VITAMIN_GRADE', date: '2025-05-12', value: 1, unit: '级', carePhase: '2025春季随访', method: '报告区间核对', org: '营养门诊记录' },
        { metricKey: 'HEIGHT_CM', date: '2025-05-12', value: 114.2, unit: 'cm', carePhase: '6岁2个月（站位身高）', method: '门诊站位身高仪', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2025-05-12', value: 19.10, unit: 'kg', carePhase: '6岁2个月', method: '门诊电子秤', org: '儿保门诊' },
        { metricKey: 'HAZ_ZSCORE', date: '2025-05-12', value: -1.42, unit: 'SD', carePhase: '6岁2个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'WAZ_ZSCORE', date: '2025-05-12', value: -1.25, unit: 'SD', carePhase: '6岁2个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'LPA_PEAK_VEL', date: '2025-05-12', value: 1.32, unit: 'm/s', carePhase: '2025春季随访', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'RPA_PEAK_VEL', date: '2025-05-12', value: 1.78, unit: 'm/s', carePhase: '2025春季随访', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'ALT', date: '2025-05-12', value: 68, unit: 'U/L', carePhase: '2025春季随访', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'AST', date: '2025-05-12', value: 62, unit: 'U/L', carePhase: '2025春季随访', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'PLATELET_COUNT', date: '2025-05-12', value: 196, unit: '×10⁹/L', carePhase: '2025春季随访', method: '血常规阻抗法', org: '北京罕见病中心检验科' },
        { metricKey: 'SPLEEN_SPAN_CM', date: '2025-05-12', value: 9.8, unit: 'cm', carePhase: '2025春季随访', method: '腹部B超', org: '超声科' },
        { metricKey: 'SERUM_CREATININE', date: '2025-05-12', value: 45.0, unit: 'μmol/L', carePhase: '2025春季随访', method: '酶法肌酐', org: '北京罕见病中心检验科' },
        { metricKey: 'SPINE_COBB_ANGLE', date: '2025-05-12', value: 11.5, unit: '°', carePhase: '2025春季随访', method: '脊柱全长正侧位片', org: '骨科' },
        { metricKey: 'DAILY_CALORIE_INTAKE', date: '2025-05-12', value: 118, unit: 'kcal/kg/d', carePhase: '学龄期营养', method: '3日膳食回顾', org: '临床营养科' },
        { metricKey: 'PARENT_SLEEP_HOURS', date: '2025-05-12', value: 6.8, unit: '小时/夜', carePhase: '2025春季随访', method: '家长睡眠日记', org: '苏爸爸代记' },

        /* 2025-11-18 */
        { metricKey: 'SBA', date: '2025-11-18', value: 60, unit: 'μmol/L', carePhase: '2025秋季MDT', method: '循环酶法', org: '北京罕见病中心检验科' },
        { metricKey: 'TBIL', date: '2025-11-18', value: 42.5, unit: 'μmol/L', carePhase: '2025秋季MDT', method: '重氮法', org: '北京罕见病中心检验科' },
        { metricKey: 'DBIL', date: '2025-11-18', value: 30.1, unit: 'μmol/L', carePhase: '2025秋季MDT', method: '重氮法', org: '北京罕见病中心检验科' },
        { metricKey: 'GGT', date: '2025-11-18', value: 168, unit: 'U/L', carePhase: '2025秋季MDT', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'ITCHRO_CAREGIVER_GRADE', date: '2025-11-18', value: 1, unit: '级', carePhase: '2025秋季MDT', method: '家长代记观察', org: '苏爸爸代记' },
        { metricKey: 'NIGHT_SCRATCH_WAKES', date: '2025-11-18', value: 1, unit: '次/夜', carePhase: '2025秋季MDT', method: '家长夜间记录', org: '苏爸爸代记' },
        { metricKey: 'SCRATCH_MINUTES', date: '2025-11-18', value: 25, unit: '分钟/天', carePhase: '2025秋季MDT', method: '家长日常估读', org: '苏爸爸代记' },
        { metricKey: 'XANTHOMA_BURDEN_GRADE', date: '2025-11-18', value: 0, unit: '级', carePhase: '2025秋季MDT', method: '门诊与家长记录', org: '苏爸爸代记' },
        { metricKey: 'IBAT_ADHERENCE_PCT', date: '2025-11-18', value: 98, unit: '%', carePhase: '2025秋季MDT', method: '服药打卡', org: '苏爸爸代记' },
        { metricKey: 'DAILY_STOOL_FREQ', date: '2025-11-18', value: 1.5, unit: '次/天', carePhase: '2025秋季MDT', method: '排便日记', org: '苏爸爸代记' },
        { metricKey: 'BRISTOL_STOOL_TYPE', date: '2025-11-18', value: 4, unit: '型', carePhase: '2025秋季MDT', method: 'Bristol比对', org: '苏爸爸代记' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2025-11-18', value: 1.18, unit: 'μmol/L', carePhase: '2025秋季MDT', method: 'HPLC液相色谱', org: '北京罕见病中心检验科' },
        { metricKey: 'VITAMIN_25OHD', date: '2025-11-18', value: 33.4, unit: 'ng/mL', carePhase: '2025秋季MDT', method: '化学发光法', org: '北京罕见病中心检验科' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2025-11-18', value: 8.9, unit: 'mg/L', carePhase: '2025秋季MDT', method: 'HPLC液相色谱', org: '北京罕见病中心检验科' },
        { metricKey: 'INR_VITK', date: '2025-11-18', value: 1.02, unit: '比值', carePhase: '2025秋季MDT', method: '凝固法', org: '北京罕见病中心检验科' },
        { metricKey: 'FAT_SOLUBLE_VITAMIN_GRADE', date: '2025-11-18', value: 0, unit: '级', carePhase: '2025秋季MDT', method: '报告区间核对', org: '营养门诊记录' },
        { metricKey: 'HEIGHT_CM', date: '2025-11-18', value: 117.0, unit: 'cm', carePhase: '6岁8个月（站位身高）', method: '门诊站位身高仪', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2025-11-18', value: 20.20, unit: 'kg', carePhase: '6岁8个月', method: '门诊电子秤', org: '儿保门诊' },
        { metricKey: 'HAZ_ZSCORE', date: '2025-11-18', value: -1.36, unit: 'SD', carePhase: '6岁8个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'WAZ_ZSCORE', date: '2025-11-18', value: -1.18, unit: 'SD', carePhase: '6岁8个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'ALT', date: '2025-11-18', value: 62, unit: 'U/L', carePhase: '2025秋季MDT', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'AST', date: '2025-11-18', value: 56, unit: 'U/L', carePhase: '2025秋季MDT', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'PLATELET_COUNT', date: '2025-11-18', value: 188, unit: '×10⁹/L', carePhase: '2025秋季MDT', method: '血常规阻抗法', org: '北京罕见病中心检验科' },
        { metricKey: 'SPLEEN_SPAN_CM', date: '2025-11-18', value: 10.0, unit: 'cm', carePhase: '2025秋季MDT', method: '腹部B超', org: '超声科' },
        { metricKey: 'SERUM_CREATININE', date: '2025-11-18', value: 46.5, unit: 'μmol/L', carePhase: '2025秋季MDT', method: '酶法肌酐', org: '北京罕见病中心检验科' },
        { metricKey: 'DAILY_CALORIE_INTAKE', date: '2025-11-18', value: 120, unit: 'kcal/kg/d', carePhase: '学龄期营养', method: '3日膳食回顾', org: '临床营养科' },
        { metricKey: 'PARENT_SLEEP_HOURS', date: '2025-11-18', value: 7.4, unit: '小时/夜', carePhase: '2025秋季MDT', method: '家长睡眠日记', org: '苏爸爸代记' },

        /* 2026-05-15 */
        { metricKey: 'SBA', date: '2026-05-15', value: 55, unit: 'μmol/L', carePhase: '2026春季随访', method: '循环酶法', org: '北京罕见病中心检验科' },
        { metricKey: 'TBIL', date: '2026-05-15', value: 39.8, unit: 'μmol/L', carePhase: '2026春季随访', method: '重氮法', org: '北京罕见病中心检验科' },
        { metricKey: 'DBIL', date: '2026-05-15', value: 27.6, unit: 'μmol/L', carePhase: '2026春季随访', method: '重氮法', org: '北京罕见病中心检验科' },
        { metricKey: 'GGT', date: '2026-05-15', value: 156, unit: 'U/L', carePhase: '2026春季随访', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'ITCHRO_CAREGIVER_GRADE', date: '2026-05-15', value: 1, unit: '级', carePhase: '2026春季随访', method: '家长代记观察', org: '苏爸爸代记' },
        { metricKey: 'NIGHT_SCRATCH_WAKES', date: '2026-05-15', value: 0, unit: '次/夜', carePhase: '2026春季随访', method: '家长夜间记录', org: '苏爸爸代记' },
        { metricKey: 'SCRATCH_MINUTES', date: '2026-05-15', value: 20, unit: '分钟/天', carePhase: '2026春季随访', method: '家长日常估读', org: '苏爸爸代记' },
        { metricKey: 'XANTHOMA_BURDEN_GRADE', date: '2026-05-15', value: 0, unit: '级', carePhase: '2026春季随访', method: '门诊与家长记录', org: '苏爸爸代记' },
        { metricKey: 'IBAT_ADHERENCE_PCT', date: '2026-05-15', value: 99, unit: '%', carePhase: '2026春季随访', method: '服药打卡', org: '苏爸爸代记' },
        { metricKey: 'DAILY_STOOL_FREQ', date: '2026-05-15', value: 1.5, unit: '次/天', carePhase: '2026春季随访', method: '排便日记', org: '苏爸爸代记' },
        { metricKey: 'BRISTOL_STOOL_TYPE', date: '2026-05-15', value: 4, unit: '型', carePhase: '2026春季随访', method: 'Bristol比对', org: '苏爸爸代记' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2026-05-15', value: 1.21, unit: 'μmol/L', carePhase: '2026春季随访', method: 'HPLC液相色谱', org: '北京罕见病中心检验科' },
        { metricKey: 'VITAMIN_25OHD', date: '2026-05-15', value: 35.0, unit: 'ng/mL', carePhase: '2026春季随访', method: '化学发光法', org: '北京罕见病中心检验科' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2026-05-15', value: 9.1, unit: 'mg/L', carePhase: '2026春季随访', method: 'HPLC液相色谱', org: '北京罕见病中心检验科' },
        { metricKey: 'INR_VITK', date: '2026-05-15', value: 1.01, unit: '比值', carePhase: '2026春季随访', method: '凝固法', org: '北京罕见病中心检验科' },
        { metricKey: 'FAT_SOLUBLE_VITAMIN_GRADE', date: '2026-05-15', value: 0, unit: '级', carePhase: '2026春季随访', method: '报告区间核对', org: '营养门诊记录' },
        { metricKey: 'HEIGHT_CM', date: '2026-05-15', value: 119.8, unit: 'cm', carePhase: '7岁2个月（站位身高）', method: '门诊站位身高仪', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2026-05-15', value: 21.30, unit: 'kg', carePhase: '7岁2个月', method: '门诊电子秤', org: '儿保门诊' },
        { metricKey: 'HAZ_ZSCORE', date: '2026-05-15', value: -1.33, unit: 'SD', carePhase: '7岁2个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'WAZ_ZSCORE', date: '2026-05-15', value: -1.14, unit: 'SD', carePhase: '7岁2个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'LPA_PEAK_VEL', date: '2026-05-15', value: 1.30, unit: 'm/s', carePhase: '2026春季随访', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'RPA_PEAK_VEL', date: '2026-05-15', value: 1.76, unit: 'm/s', carePhase: '2026春季随访', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'ALT', date: '2026-05-15', value: 58, unit: 'U/L', carePhase: '2026春季随访', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'AST', date: '2026-05-15', value: 52, unit: 'U/L', carePhase: '2026春季随访', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'PLATELET_COUNT', date: '2026-05-15', value: 185, unit: '×10⁹/L', carePhase: '2026春季随访', method: '血常规阻抗法', org: '北京罕见病中心检验科' },
        { metricKey: 'SPLEEN_SPAN_CM', date: '2026-05-15', value: 10.1, unit: 'cm', carePhase: '2026春季随访', method: '腹部B超', org: '超声科' },
        { metricKey: 'SERUM_CREATININE', date: '2026-05-15', value: 47.0, unit: 'μmol/L', carePhase: '2026春季随访', method: '酶法肌酐', org: '北京罕见病中心检验科' },
        { metricKey: 'SPINE_COBB_ANGLE', date: '2026-05-15', value: 12.0, unit: '°', carePhase: '2026春季随访', method: '脊柱全长正侧位片', org: '骨科' },
        { metricKey: 'DAILY_CALORIE_INTAKE', date: '2026-05-15', value: 119, unit: 'kcal/kg/d', carePhase: '学龄期营养', method: '3日膳食回顾', org: '临床营养科' },
        { metricKey: 'PARENT_SLEEP_HOURS', date: '2026-05-15', value: 7.6, unit: '小时/夜', carePhase: '2026春季随访', method: '家长睡眠日记', org: '苏爸爸代记' },

        /* 2026-11-14 */
        { metricKey: 'SBA', date: '2026-11-14', value: 52, unit: 'μmol/L', carePhase: '2026年度MDT', method: '循环酶法', org: '北京罕见病中心检验科' },
        { metricKey: 'TBIL', date: '2026-11-14', value: 38.0, unit: 'μmol/L', carePhase: '2026年度MDT', method: '重氮法', org: '北京罕见病中心检验科' },
        { metricKey: 'DBIL', date: '2026-11-14', value: 26.2, unit: 'μmol/L', carePhase: '2026年度MDT', method: '重氮法', org: '北京罕见病中心检验科' },
        { metricKey: 'GGT', date: '2026-11-14', value: 149, unit: 'U/L', carePhase: '2026年度MDT', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'ITCHRO_CAREGIVER_GRADE', date: '2026-11-14', value: 1, unit: '级', carePhase: '2026年度MDT', method: '家长代记观察', org: '苏爸爸代记' },
        { metricKey: 'NIGHT_SCRATCH_WAKES', date: '2026-11-14', value: 0, unit: '次/夜', carePhase: '2026年度MDT', method: '家长夜间记录', org: '苏爸爸代记' },
        { metricKey: 'SCRATCH_MINUTES', date: '2026-11-14', value: 15, unit: '分钟/天', carePhase: '2026年度MDT', method: '家长日常估读', org: '苏爸爸代记' },
        { metricKey: 'XANTHOMA_BURDEN_GRADE', date: '2026-11-14', value: 0, unit: '级', carePhase: '2026年度MDT', method: '门诊与家长记录', org: '苏爸爸代记' },
        { metricKey: 'IBAT_ADHERENCE_PCT', date: '2026-11-14', value: 98, unit: '%', carePhase: '2026年度MDT', method: '服药打卡', org: '苏爸爸代记' },
        { metricKey: 'DAILY_STOOL_FREQ', date: '2026-11-14', value: 1.5, unit: '次/天', carePhase: '2026年度MDT', method: '排便日记', org: '苏爸爸代记' },
        { metricKey: 'BRISTOL_STOOL_TYPE', date: '2026-11-14', value: 4, unit: '型', carePhase: '2026年度MDT', method: 'Bristol比对', org: '苏爸爸代记' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2026-11-14', value: 1.24, unit: 'μmol/L', carePhase: '2026年度MDT', method: 'HPLC液相色谱', org: '北京罕见病中心检验科' },
        { metricKey: 'VITAMIN_25OHD', date: '2026-11-14', value: 36.2, unit: 'ng/mL', carePhase: '2026年度MDT', method: '化学发光法', org: '北京罕见病中心检验科' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2026-11-14', value: 9.4, unit: 'mg/L', carePhase: '2026年度MDT', method: 'HPLC液相色谱', org: '北京罕见病中心检验科' },
        { metricKey: 'INR_VITK', date: '2026-11-14', value: 1.00, unit: '比值', carePhase: '2026年度MDT', method: '凝固法', org: '北京罕见病中心检验科' },
        { metricKey: 'FAT_SOLUBLE_VITAMIN_GRADE', date: '2026-11-14', value: 0, unit: '级', carePhase: '2026年度MDT', method: '报告区间核对', org: '营养门诊记录' },
        { metricKey: 'HEIGHT_CM', date: '2026-11-14', value: 122.6, unit: 'cm', carePhase: '7岁8个月（站位身高）', method: '门诊站位身高仪', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2026-11-14', value: 22.40, unit: 'kg', carePhase: '7岁8个月', method: '门诊电子秤', org: '儿保门诊' },
        { metricKey: 'HAZ_ZSCORE', date: '2026-11-14', value: -1.30, unit: 'SD', carePhase: '7岁8个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'WAZ_ZSCORE', date: '2026-11-14', value: -1.10, unit: 'SD', carePhase: '7岁8个月', method: 'WHO生长标准', org: '儿保门诊' },
        { metricKey: 'LPA_PEAK_VEL', date: '2026-11-14', value: 1.28, unit: 'm/s', carePhase: '2026年度MDT', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'RPA_PEAK_VEL', date: '2026-11-14', value: 1.75, unit: 'm/s', carePhase: '2026年度MDT', method: '多普勒超声心动图', org: '小儿心脏科' },
        { metricKey: 'ALT', date: '2026-11-14', value: 55, unit: 'U/L', carePhase: '2026年度MDT', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'AST', date: '2026-11-14', value: 49, unit: 'U/L', carePhase: '2026年度MDT', method: '速率法', org: '北京罕见病中心检验科' },
        { metricKey: 'PLATELET_COUNT', date: '2026-11-14', value: 182, unit: '×10⁹/L', carePhase: '2026年度MDT', method: '血常规阻抗法', org: '北京罕见病中心检验科' },
        { metricKey: 'SPLEEN_SPAN_CM', date: '2026-11-14', value: 10.2, unit: 'cm', carePhase: '2026年度MDT', method: '腹部B超', org: '超声科' },
        { metricKey: 'SERUM_CREATININE', date: '2026-11-14', value: 48.0, unit: 'μmol/L', carePhase: '2026年度MDT', method: '酶法肌酐', org: '北京罕见病中心检验科' },
        { metricKey: 'SPINE_COBB_ANGLE', date: '2026-11-14', value: 12.0, unit: '°', carePhase: '2026年度MDT', method: '脊柱全长正侧位片', org: '骨科' },
        { metricKey: 'DAILY_CALORIE_INTAKE', date: '2026-11-14', value: 118, unit: 'kcal/kg/d', carePhase: '学龄期营养', method: '3日膳食回顾', org: '临床营养科' },
        { metricKey: 'PARENT_SLEEP_HOURS', date: '2026-11-14', value: 7.8, unit: '小时/夜', carePhase: '2026年度MDT', method: '家长睡眠日记', org: '苏爸爸代记' }
      ],
      cardiacVascularScreens: [
        {
          screenedOn: '2026-11-14',
          trackKind: 'cardiac_vascular_combined',
          lpaPeakVelMs: 1.28,
          rpaPeakVelMs: 1.75,
          rvPressureNote: '心脏超声报告原文：右肺动脉（RPA）分支轻度流速增快（1.75 m/s，较前相仿），左肺动脉 1.28 m/s；左右心室形态及收缩功能正常。',
          vascularMraNote: '头颅 MRA 与腹主动脉超声原文（2026-08-10）：脑底动脉环（Willis 环）走行自然，未见颅内动脉瘤或烟雾样血管改变；腹主动脉及双肾动脉血流信号正常。',
          nextDueNote: '心脏超声每 12 个月复查（2027-11）；头颅 MRA 按神经内科安排每 24–36 个月随访。',
          org: '北京罕见病多学科诊疗中心 · 心内科 / 影像科'
        }
      ],
      spineRenalEyeScreens: [
        {
          screenedOn: '2026-11-14',
          organTrack: 'spine_renal_eye',
          spineCobbAngleDeg: 12.0,
          butterflyVertebraNote: '脊柱轨道原文：T8、T10 椎体呈典型矢状裂蝴蝶椎改变，胸腰段轻度姿势性侧弯 Cobb 角 12.0°（较半年前 12.0° 无进展）；双能 X 线骨密度 Z 值 -0.9。',
          scrUmol: 48.0,
          renalUltrasoundNote: '肾脏轨道原文：双肾皮质回声轻度增强，未见肾积水或结石；血清肌酐 48.0 μmol/L，尿常规及尿 β2-微球蛋白在参考区间内。',
          posteriorEmbryotoxonNote: '眼科轨道原文：双眼后胚胎环可见，眼压正常，视力矫正后 1.0/1.0。',
          nextDueNote: '骨科脊柱 X 线与小儿肾脏科、眼科均定于 2027-05 / 2027-11 年度随访。',
          org: '北京罕见病多学科诊疗中心 · 骨科 / 肾脏科 / 眼科'
        }
      ],
      growthNutritionLogs: [
        {
          measuredOn: '2025-11-18',
          heightMode: '站位身高（门诊身高仪）',
          heightCm: 117.0,
          weightKg: 20.20,
          hazZscore: -1.36,
          wazZscore: -1.18,
          dailyCalorieKcalKg: 120,
          fatSolubleVitaminGrade: 0,
          mctFeedingNote: '6岁8个月站位身高 117.0 cm；经口三餐 + 学校加餐，无需额外鼻饲或胃造瘘。',
          vitaminAdekNote: 'VitA 1.18 μmol/L、25(OH)D 33.4 ng/mL、VitE 8.9 mg/L、INR 1.02（0 级）。',
          org: '儿保与临床营养门诊'
        },
        {
          measuredOn: '2026-11-14',
          heightMode: '站位身高（门诊身高仪）',
          heightCm: 122.6,
          weightKg: 22.40,
          hazZscore: -1.30,
          wazZscore: -1.10,
          dailyCalorieKcalKg: 118,
          fatSolubleVitaminGrade: 0,
          mctFeedingNote: '7岁8个月站位身高 122.6 cm（年增长 5.6 cm，HAZ -1.30 SD）；学校午餐与家庭晚餐营养均衡。',
          vitaminAdekNote: 'VitA 1.24 μmol/L、25(OH)D 36.2 ng/mL、VitE 9.4 mg/L、INR 1.00，全部达标（0 级）。',
          org: '儿保与临床营养门诊'
        }
      ],
      portalHypertensionLogs: [
        {
          loggedOn: '2026-11-14',
          altUl: 55,
          astUl: 49,
          pltCount: 182,
          spleenSpanCm: 10.2,
          inrVal: 1.00,
          portalEchoNote: '腹部超声与弹性成像原文：肝脏实质回声稍粗，脾脏长径 10.2 cm（肋下约 1.5 cm），门静脉主干内径 7.0 mm、流速 19 cm/s；肝脏硬度 LSM 7.8 kPa。',
          transplantEvalNote: 'MDT 门诊记录原文：合成功能（白蛋白、INR）正常，血小板 182×10⁹/L，继续每 6 个月超声与血常规监测脾脏及门脉血流。',
          org: '北京罕见病多学科诊疗中心 · 肝病科'
        }
      ],
      meds: [
        { name: '奥德昔巴特胶囊（Odevixibat · 家长照处方抄录）', schedule: '每日早餐时口服 1 次（具体毫克数以处方原件为准）', since: '2024-03-10', note: 'IBAT 抑制剂类别 · 罕见病 MDT 门诊处方' },
        { name: '熊去氧胆酸胶囊（家长照处方抄录）', schedule: '每日分早晚 2 次口服（具体剂量以处方为准）', since: '2021-09-15', note: '利胆支持类别 · 肝病科处方' },
        { name: '维生素 D3 + 维生素 E + 维生素 K 补充剂', schedule: '按营养门诊医嘱每日随餐口服', since: '2022-01-10', note: '脂溶性维生素维持补充' }
      ],
      visitPrep: [
        { kind: 'question', content: '小诺目前脾脏长径 10.2 cm（肋下 1.5 cm）、血小板 182×10⁹/L，体育课的跑步和跳绳活动范围按哪一条标准执行最稳妥？', sourceRef: '门脉高压与学校体育活动沟通', addedOn: '2026-11-16', answeredOn: null, selectedForExport: true },
        { kind: 'question', content: '脊柱 T8/T10 蝴蝶椎 Cobb 角连续两次均为 12.0°，明年进入快速生长期前是否需要缩短骨科拍片间隔？', sourceRef: '脊柱共病轨道 Cobb 角随访', addedOn: '2026-11-18', answeredOn: null, selectedForExport: true },
        { kind: 'checklist', content: '双肾皮质回声轻度增强、血肌酐 48.0 μmol/L，下次复查除尿常规外是否继续加测尿微量白蛋白/肌酐比值（ACR）？', sourceRef: '肾脏共病轨道随访', addedOn: '2026-11-20', answeredOn: null, selectedForExport: true }
      ],
      feelings: [
        {
          kind: 'school_social',
          notedOn: '2026-11-15',
          topic: '小诺上小学二年级后的学校体育课沟通心路（仅苏爸爸本机可见）',
          body: '以前最怕老师和同学问孩子为什么比同龄人瘦小、为什么总挠痒。今年黄瘤消退后孩子自信多了，上周家长会跟班主任和体育老师坦诚沟通了避免腹部剧烈冲撞的注意事项，老师非常体谅。',
          author: '苏爸爸（代记家长）',
          private: true
        }
      ],
      reports: [
        { reportKey: 'REP-B1', title: 'NOTCH2 基因检测与父亲携带验证报告', kind: '基因检测报告', reportedOn: '2021-09-15', sourceState: '原件已登记', keyFinding: 'NOTCH2 1p13 c.1283G>A (p.Cys428Tyr) 杂合错义变异（父源遗传）。' },
        { reportKey: 'REP-B2', title: '2026-11 年度 MDT 生化、sBA、脂溶性维生素与凝血报告', kind: '胆汁酸与肝功生化', reportedOn: '2026-11-14', sourceState: '原件已登记', keyFinding: 'sBA 52 μmol/L，TBIL 38.0 μmol/L，GGT 149 U/L，PLT 182×10⁹/L，SCr 48.0 μmol/L，25(OH)D 36.2 ng/mL。' },
        { reportKey: 'REP-B3', title: '脊柱全长正侧位 X 线（蝴蝶椎 Cobb 角）与头颅 MRA 报告', kind: '脊柱X线与血管影像', reportedOn: '2026-11-14', sourceState: '原件已登记', keyFinding: 'T8/T10 蝴蝶椎，Cobb 角 12.0°；头颅 MRA 未见动脉瘤。' }
      ],
      docs: [
        { name: '2021-09-15_苏小诺_NOTCH2基因测序与家系报告.pdf', docType: '基因检测原件', docDate: '2021-09-15', state: '已核对' },
        { name: '2026-11-14_苏小诺_年度MDT生化胆汁酸与血常规报告.pdf', docType: '检验报告原件', docDate: '2026-11-14', state: '已登记' },
        { name: '2026-11-14_苏小诺_脊柱正侧位Cobb角与腹部门脉超声报告.pdf', docType: '影像报告原件', docDate: '2026-11-14', state: '已登记' }
      ],
      hospitals: [
        { name: '北京罕见病多学科诊疗中心', dept: '儿科消化肝病 / 医学遗传科 / 临床营养科', contact: '每半年多学科联合随访（苏爸爸备注）' },
        { name: '北京罕见病多学科诊疗中心', dept: '小儿骨科 / 小儿肾脏科 / 小儿心内科', contact: '年度五项共病独立轨道复查' }
      ],
      savedTrials: [
        {
          nctId: 'NCT03890211',
          recordId: 'CTGOV:NCT03890211',
          snapshotDate: '2026-11-28',
          tierLabel: '字段都对得上',
          matchedCount: 4,
          checkedCount: 4,
          unknownCount: 1,
          statusNote: '登记状态，未核实（GALA 国际多中心 JAG1/NOTCH2 自然史登记研究）'
        }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
  global.ALGS_DEMO = global.DEMO_DATA
})(typeof window !== 'undefined' ? window : globalThis)
