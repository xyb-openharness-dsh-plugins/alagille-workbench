/* 小胆宝 AlgsPal · 阿拉杰里综合征（ALGS）家长工作台 · 原型 v0.1
 * 演示数据（window.ALGS_DEMO）—— 全部为虚构合成档案，不含任何真实病历。
 * ------------------------------------------------------------------
 * 两套合成档案（docs/AGENTS 硬要求）：
 *   A · 婴儿期刚确诊：记录少、多项筛查「尚未记录」，用来看新患者路径不空白。
 *   B · 学龄长期随访：记录多、五项共病各自有随访日期，用来看长档案不塌结构。
 *
 * 边界（docs/SPEC.md §4）：
 *   - 只记录「看到/测到/医生说过」的事实，不做分级、不做因果、不给处置；
 *   - 瘙痒是家长可观察的表达面（夜间醒来次数、抓挠时长、皮肤抓痕），
 *     黄疸是化验面（胆红素、胆汁酸、GGT）。两列并置，不写「因为 A 所以 B」；
 *   - 共病筛查五项各自独立轨道，不存在「病情总评」字段；
 *   - 用药条目是家长照处方抄录的记录，不是用药建议；剂量与调整以处方与医生说明为准。
 * ------------------------------------------------------------------
 */
window.ALGS_DEMO = {
  meta: {
    brand: '小胆宝 AlgsPal',
    disease: '阿拉杰里综合征',
    diseaseEn: 'Alagille syndrome（ALGS；JAG1 / NOTCH2 相关）',
    version: '0.1.0',
    updated: '2026-11-25',
    demo: true,
    demoNote: '本文件全部为虚构演示数据，用于确认界面与信息结构，不可用于任何个人判断。'
  },

  /* ---------- 指标目录（指标卡与一图秀共用同一份；组名/顺序/项数必须一致） ---------- */
  metricGroups: [
    { id: 'itch', label: '瘙痒（家长观察）', note: '家长能直接看到的行为与睡眠影响，不是化验值。' },
    { id: 'cholestasis', label: '胆汁淤积相关化验', note: '来自化验单，单位与方法见每条记录来源。' },
    { id: 'growth', label: '生长', note: '身长与身高是两种测量方式，不跨方式连线。' }
  ],

  metrics: [
    { code: 'nightwake', group: 'itch', name: '夜间因抓挠醒来', unit: '次/夜', digits: 0, kind: 'obs',
      howto: '家长夜间记录：孩子因抓挠醒来的次数。', changeMode: 'abs' },
    { code: 'scratch', group: 'itch', name: '抓挠时长（家长估计）', unit: '分钟/天', digits: 0, kind: 'obs',
      howto: '白天与夜间合计的抓挠时长，家长估读。', changeMode: 'abs' },
    { code: 'tbil', group: 'cholestasis', name: '总胆红素', unit: 'μmol/L', digits: 0, kind: 'lab',
      howto: '血清总胆红素，来自生化报告。', changeMode: 'pct' },
    { code: 'dbil', group: 'cholestasis', name: '直接胆红素', unit: 'μmol/L', digits: 0, kind: 'lab',
      howto: '血清直接（结合）胆红素。', changeMode: 'pct' },
    { code: 'tba', group: 'cholestasis', name: '血清总胆汁酸', unit: 'μmol/L', digits: 0, kind: 'lab',
      howto: '空腹血清总胆汁酸。', changeMode: 'pct' },
    { code: 'ggt', group: 'cholestasis', name: 'GGT（γ-谷氨酰转移酶）', unit: 'U/L', digits: 0, kind: 'lab',
      howto: '来自生化报告的 GGT。', changeMode: 'pct' },
    { code: 'height', group: 'growth', name: '身长／身高', unit: 'cm', digits: 1, kind: 'growth',
      howto: '2 岁前卧位身长，2 岁后站位身高；两种方式拆成两条可比组。', changeMode: 'abs' },
    { code: 'weight', group: 'growth', name: '体重', unit: 'kg', digits: 2, kind: 'growth',
      howto: '同一台秤、同一时段称量为可比组；换秤或换时段另起一组。', changeMode: 'abs' }
  ],

  /* ---------- 两套档案 ---------- */
  profiles: [
    {
      id: 'A',
      label: '档案 A · 婴儿期刚确诊',
      name: '小满（化名）',
      ageLabel: '1 岁 3 个月',
      anchorLabel: '确诊后',
      anchorDate: '2026-07-02',
      daysSinceAnchor: 146,
      nextVisit: { date: '2026-12-18', dept: '小儿消化科', what: '复诊' },
      matchedGene: 'JAG1（家长抄录自基因报告原文，报告编号已隐去）',
      demo: true,
      careTeam: ['小儿消化科', '小儿心脏科', '遗传咨询'],
      /* ① 瘙痒与黄疸：两列并置 */
      itch: {
        pruritus: [
          { id: 'A-p1', date: '2026-09-12', nightWakes: 4, scratchMinutes: 90, excoriation: '有（小腿、前臂内侧）',
            sleepAffected: '是', note: '家长记录：夜间需抱起安抚两次', source: '家长夜间观察表（虚构）' },
          { id: 'A-p2', date: '2026-10-15', nightWakes: 3, scratchMinutes: 70, excoriation: '有（小腿）',
            sleepAffected: '是', note: '家长记录：更换睡衣后抓挠减少', source: '家长夜间观察表（虚构）' },
          { id: 'A-p3', date: '2026-11-20', nightWakes: 2, scratchMinutes: 60, excoriation: '轻微（小腿）',
            sleepAffected: '部分是', note: '家长记录：夜间醒来 2 次，能自行再入睡', source: '家长夜间观察表（虚构）' }
        ],
        labs: [
          { id: 'A-l1', date: '2026-09-12', tbil: 128, dbil: 96, tba: 168, ggt: 312, alt: 156, ast: 132,
            lab: '演示医院 · 生化全套', unitNote: 'μmol/L（胆红素、胆汁酸）· U/L（酶）', method: '同一仪器同一方法' },
          { id: 'A-l2', date: '2026-10-15', tbil: 112, dbil: 84, tba: 142, ggt: 268, alt: 128, ast: 104,
            lab: '演示医院 · 生化全套', unitNote: '同上', method: '同一仪器同一方法' },
          { id: 'A-l3', date: '2026-11-20', tbil: 96, dbil: 71, tba: 118, ggt: 224, alt: 102, ast: 88,
            lab: '演示医院 · 生化全套', unitNote: '同上', method: '同一仪器同一方法' }
        ]
      },
      /* ② 生长与营养：双轨 */
      growth: {
        measures: [
          { id: 'A-g1', date: '2026-07-02', height: 71.0, heightMode: '卧位身长', weight: 7.90, scale: '儿科门诊婴儿秤', note: '确诊时' },
          { id: 'A-g2', date: '2026-09-12', height: 73.5, heightMode: '卧位身长', weight: 8.35, scale: '儿科门诊婴儿秤', note: '' },
          { id: 'A-g3', date: '2026-11-20', height: 76.0, heightMode: '卧位身长', weight: 8.70, scale: '儿科门诊婴儿秤', note: '' }
        ],
        nutrition: [
          { id: 'A-n1', date: '2026-07-02', feeding: '母乳 + 配方奶', fortify: '否', mct: '未使用',
            vitamins: '维生素 D 滴剂（家长记录）', mealMinutes: 35, vomit: '偶有', note: '确诊时营养评估记录' },
          { id: 'A-n2', date: '2026-09-12', feeding: '配方奶（热量强化）+ 辅食', fortify: '是（按营养师给的冲调比例）', mct: '部分替换',
            vitamins: '维生素 D、维生素 K（家长记录）', mealMinutes: 40, vomit: '每周 1–2 次', note: '' },
          { id: 'A-n3', date: '2026-11-20', feeding: '配方奶（热量强化）+ 三餐辅食', fortify: '是（同上）', mct: '部分替换',
            vitamins: '维生素 D、维生素 K、复合维生素（家长记录）', mealMinutes: 45, vomit: '每周 1 次', note: '进食时间偏长，家长自记' }
        ]
      },
      /* ③ 共病筛查：五项独立轨道 */
      screening: [
        { id: 'cardiac', label: '心脏', what: '心脏超声 + 心电图', interval: '按心内科安排',
          status: 'done', lastDate: '2026-08-20', place: '小儿心脏科',
          findingRaw: '报告原文摘录：外周肺动脉分支血流速度增快；左肺动脉内径偏细。',
          nextDue: '2027-02（建议复查处为医生当时口头说明，家长转记）', note: '' },
        { id: 'spine', label: '脊柱', what: '脊柱正侧位 X 线', interval: '按骨科安排',
          status: 'todo', lastDate: '', place: '',
          findingRaw: '', nextDue: '尚未安排（家长待问）', note: '本档案尚无影像记录' },
        { id: 'renal', label: '肾脏', what: '泌尿系超声 + 血肌酐 + 尿常规', interval: '每 6–12 个月',
          status: 'done', lastDate: '2026-08-20', place: '小儿肾脏科',
          findingRaw: '报告原文摘录：双肾大小对称，皮髓分界清；血肌酐在报告参考区间内。',
          nextDue: '2027-02', note: '' },
        { id: 'eye', label: '眼科', what: '裂隙灯检查（后胚胎环等）', interval: '每 12 个月',
          status: 'done', lastDate: '2026-09-05', place: '眼科',
          findingRaw: '报告原文摘录：双眼后胚胎环可见；眼底未见异常。',
          nextDue: '2027-09', note: '' },
        { id: 'vascular', label: '血管', what: '头颅 MRA / 主动脉影像（按医生安排）', interval: '按专科安排',
          status: 'todo', lastDate: '', place: '',
          findingRaw: '', nextDue: '尚未安排（家长待问）', note: '本档案尚无血管影像记录' }
      ],
      /* ④ 用药与复诊准备 */
      meds: [
        { id: 'A-m1', name: '熊去氧胆酸（家长照处方抄录）', since: '2026-07-02', form: '口服',
          recordedAs: '处方原文：按体重计算，具体以处方为准', purposeRaw: '处方/医嘱原文未抄全', prescriber: '小儿消化科', status: '在服' },
        { id: 'A-m2', name: '氯马昔巴特口服溶液（家长照处方抄录）', since: '2026-07-20', form: '口服，每日一次',
          recordedAs: '处方原文：按体重计算，具体以处方为准', purposeRaw: '处方/医嘱原文：胆汁淤积性瘙痒', prescriber: '小儿消化科', status: '在服' },
        { id: 'A-m3', name: '维生素 D 滴剂', since: '2026-07-02', form: '口服',
          recordedAs: '家长记录（非处方条目）', purposeRaw: '营养补充，来源为营养门诊建议原文', prescriber: '营养门诊', status: '在服' }
      ],
      visitPrep: {
        nextDate: '2026-12-18',
        dept: '小儿消化科',
        bring: ['最近三次生化报告原件', '家长夜间观察表（9–11 月）', '身高体重记录', '在服药物清单（含处方照片）'],
        questions: [
          '这次复查需要抽哪些项目？空腹要求是什么？',
          '孩子夜里抓挠醒来 2 次，这个变化要不要在这次门诊说？',
          '脊柱和血管两项还没做，是不是这次门诊可以一起安排？'
        ],
        lastVisit: { date: '2026-09-12', summaryRaw: '门诊记录原文摘录：继续现有方案，3 个月后复查生化与生长指标。' }
      }
    },

    {
      id: 'B',
      label: '档案 B · 学龄长期随访',
      name: '小舟（化名）',
      ageLabel: '8 岁 2 个月',
      anchorLabel: '确诊后',
      anchorDate: '2019-03-14',
      daysSinceAnchor: 2813,
      nextVisit: { date: '2026-12-02', dept: '罕见病多学科门诊', what: '年度随访' },
      matchedGene: 'JAG1（家长抄录自基因报告原文）',
      demo: true,
      careTeam: ['小儿消化科', '小儿心脏科', '骨科', '眼科', '小儿肾脏科', '营养门诊'],
      itch: {
        pruritus: [
          { id: 'B-p1', date: '2025-03-20', nightWakes: 3, scratchMinutes: 120, excoriation: '有（四肢、背部）', sleepAffected: '是', note: '家长记录：开学季加重', source: '家长周记录（虚构）' },
          { id: 'B-p2', date: '2025-07-10', nightWakes: 4, scratchMinutes: 140, excoriation: '有（四肢）', sleepAffected: '是', note: '家长记录：夏季出汗后抓挠增多', source: '家长周记录（虚构）' },
          { id: 'B-p3', date: '2026-01-15', nightWakes: 2, scratchMinutes: 95, excoriation: '有（小腿）', sleepAffected: '是', note: '', source: '家长周记录（虚构）' },
          { id: 'B-p4', date: '2026-05-08', nightWakes: 2, scratchMinutes: 80, excoriation: '轻微', sleepAffected: '部分是', note: '家长记录：在学校能自己说「很痒」', source: '家长周记录（虚构）' },
          { id: 'B-p5', date: '2026-09-03', nightWakes: 1, scratchMinutes: 60, excoriation: '轻微', sleepAffected: '否', note: '家长记录：夜间基本能连续睡', source: '家长周记录（虚构）' },
          { id: 'B-p6', date: '2026-11-12', nightWakes: 1, scratchMinutes: 55, excoriation: '轻微', sleepAffected: '否', note: '', source: '家长周记录（虚构）' }
        ],
        labs: [
          { id: 'B-l1', date: '2025-03-20', tbil: 84, dbil: 62, tba: 132, ggt: 246, alt: 96, ast: 78, lab: '演示医院 · 生化全套', unitNote: 'μmol/L · U/L', method: '同一仪器同一方法' },
          { id: 'B-l2', date: '2025-07-10', tbil: 78, dbil: 58, tba: 128, ggt: 232, alt: 92, ast: 74, lab: '演示医院 · 生化全套', unitNote: '同上', method: '同一仪器同一方法' },
          { id: 'B-l3', date: '2026-01-15', tbil: 66, dbil: 48, tba: 104, ggt: 198, alt: 78, ast: 66, lab: '演示医院 · 生化全套', unitNote: '同上', method: '同一仪器同一方法' },
          { id: 'B-l4', date: '2026-05-08', tbil: 58, dbil: 42, tba: 92, ggt: 176, alt: 70, ast: 60, lab: '演示医院 · 生化全套', unitNote: '同上', method: '同一仪器同一方法' },
          { id: 'B-l5', date: '2026-09-03', tbil: 52, dbil: 38, tba: 84, ggt: 162, alt: 64, ast: 55, lab: '演示医院 · 生化全套', unitNote: '同上', method: '同一仪器同一方法' },
          { id: 'B-l6', date: '2026-11-12', tbil: 49, dbil: 35, tba: 78, ggt: 155, alt: 60, ast: 52, lab: '演示医院 · 生化全套', unitNote: '同上', method: '同一仪器同一方法' }
        ]
      },
      growth: {
        measures: [
          { id: 'B-g1', date: '2024-06-12', height: 112.0, heightMode: '站位身高', weight: 18.20, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g2', date: '2024-12-05', height: 114.5, heightMode: '站位身高', weight: 19.00, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g3', date: '2025-06-18', height: 117.0, heightMode: '站位身高', weight: 19.90, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g4', date: '2025-12-10', height: 119.5, heightMode: '站位身高', weight: 20.60, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g5', date: '2026-06-24', height: 122.0, heightMode: '站位身高', weight: 21.40, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g6', date: '2026-11-12', height: 124.0, heightMode: '站位身高', weight: 22.10, scale: '门诊身高体重仪', note: '' },
          /* 测量方式变化 → 单独一条可比组，不与站位身高连线 */
          { id: 'B-g7', date: '2026-11-12', height: 122.5, heightMode: '卧位身长', weight: 22.10, scale: '住院床旁测量', note: '同日住院床旁测量，方式不同，单独成组' }
        ],
        nutrition: [
          { id: 'B-n1', date: '2025-06-18', feeding: '经口三餐 + 课间加餐', fortify: '否', mct: '未使用', vitamins: '维生素 D、维生素 E（家长记录）', mealMinutes: 30, vomit: '无', note: '' },
          { id: 'B-n2', date: '2026-01-15', feeding: '经口三餐 + 加餐（学校配餐）', fortify: '否', mct: '未使用', vitamins: '维生素 D、维生素 E、维生素 K（家长记录）', mealMinutes: 30, vomit: '无', note: '' },
          { id: 'B-n3', date: '2026-11-12', feeding: '经口三餐 + 加餐', fortify: '否', mct: '未使用', vitamins: '维生素 D、维生素 E、维生素 K（家长记录）', mealMinutes: 35, vomit: '无', note: '家长记录：午餐在学校，进食时长按家庭餐估读' }
        ]
      },
      screening: [
        { id: 'cardiac', label: '心脏', what: '心脏超声 + 心电图', interval: '每 12 个月',
          status: 'done', lastDate: '2026-10-22', place: '小儿心脏科',
          findingRaw: '报告原文摘录：外周肺动脉分支血流速度增快（较前相仿）；右心室收缩功能正常范围。',
          nextDue: '2027-10', note: '' },
        { id: 'spine', label: '脊柱', what: '脊柱正侧位 X 线', interval: '每 12 个月（含 Cobb 角测量）',
          status: 'done', lastDate: '2026-04-16', place: '骨科',
          findingRaw: '报告原文摘录：胸腰段椎体形态欠规则，可见蝴蝶椎改变；Cobb 角 11°。',
          nextDue: '2027-04', note: '家长记录：体育课按骨科当时说明执行' },
        { id: 'renal', label: '肾脏', what: '泌尿系超声 + 血肌酐 + 尿常规', interval: '每 12 个月',
          status: 'done', lastDate: '2026-09-03', place: '小儿肾脏科',
          findingRaw: '报告原文摘录：双肾大小形态可，集合系统未见分离；尿常规未见蛋白。',
          nextDue: '2027-09', note: '' },
        { id: 'eye', label: '眼科', what: '裂隙灯检查 + 眼底', interval: '每 12 个月',
          status: 'done', lastDate: '2026-08-11', place: '眼科',
          findingRaw: '报告原文摘录：双眼后胚胎环可见；视力矫正后 1.0/1.0。',
          nextDue: '2027-08', note: '' },
        { id: 'vascular', label: '血管', what: '头颅 MRA / 主动脉影像', interval: '按专科安排（本档案为每 24 个月）',
          status: 'done', lastDate: '2025-11-06', place: '影像科 + 神经内科会诊',
          findingRaw: '报告原文摘录：颅内动脉未见明确动脉瘤；腹主动脉形态可。',
          nextDue: '2027-11', note: '' }
      ],
      meds: [
        { id: 'B-m1', name: '熊去氧胆酸（家长照处方抄录）', since: '2019-03-20', form: '口服',
          recordedAs: '处方原文：按体重计算，具体以处方为准', purposeRaw: '处方/医嘱原文未抄全', prescriber: '小儿消化科', status: '在服' },
        { id: 'B-m2', name: '氯马昔巴特口服溶液（家长照处方抄录）', since: '2023-08-15', form: '口服，每日一次',
          recordedAs: '处方原文：按体重计算，具体以处方为准', purposeRaw: '处方/医嘱原文：胆汁淤积性瘙痒', prescriber: '小儿消化科', status: '在服' },
        { id: 'B-m3', name: '维生素 E、维生素 K（家长记录）', since: '2020-05-06', form: '口服',
          recordedAs: '家长记录（营养门诊建议原文）', purposeRaw: '脂溶性维生素补充', prescriber: '营养门诊', status: '在服' }
      ],
      visitPrep: {
        nextDate: '2026-12-02',
        dept: '罕见病多学科门诊',
        bring: ['本年度全部化验单', '心脏超声、脊柱 X 线、MRA 报告原件', '学校体检身高体重记录', '在服药物清单'],
        questions: [
          '脊柱 Cobb 角 11°，下次拍片间隔是否仍是 12 个月？',
          '今年要不要在校医那边留一份说明？需要哪些内容？',
          '血管影像上次是 2025-11，下一次是否按 24 个月安排？'
        ],
        lastVisit: { date: '2026-09-03', summaryRaw: '门诊记录原文摘录：继续随访；营养与生长按上次方案执行。' }
      }
    }
  ],

  /* ---------- 治疗与检查事件（一图秀的治疗条；只作时间参照） ---------- */
  events: {
    A: [
      { id: 'A-e1', date: '2026-07-02', lane: 'visit', label: '确诊门诊', kind: 'milestone' },
      { id: 'A-e2', date: '2026-07-20', lane: 'drug', label: '开始 IBAT 抑制剂类别用药（家长记录）', kind: 'drug' },
      { id: 'A-e3', date: '2026-08-20', lane: 'exam', label: '心脏超声 / 泌尿系超声', kind: 'exam' },
      { id: 'A-e4', date: '2026-09-05', lane: 'exam', label: '眼科裂隙灯', kind: 'exam' }
    ],
    B: [
      { id: 'B-e1', date: '2019-03-14', lane: 'visit', label: '确诊门诊', kind: 'milestone' },
      { id: 'B-e2', date: '2023-08-15', lane: 'drug', label: '开始 IBAT 抑制剂类别用药（家长记录）', kind: 'drug' },
      { id: 'B-e3', date: '2025-11-06', lane: 'exam', label: '头颅 MRA / 主动脉影像', kind: 'exam' },
      { id: 'B-e4', date: '2026-04-16', lane: 'exam', label: '脊柱 X 线', kind: 'exam' },
      { id: 'B-e5', date: '2026-10-22', lane: 'exam', label: '心脏超声', kind: 'exam' }
    ]
  },

  /* ---------- 看板提醒：表达面与指标面两列并置，不写因果、不写处置 ---------- */
  alerts: {
    A: [
      { id: 'A-a1', side: 'express', title: '表达面（家长观察）',
        text: '最近一次记录：夜间因抓挠醒来 2 次/夜，抓挠约 60 分钟/天（家长估计）。',
        since: '2026-11-20' },
      { id: 'A-a2', side: 'metric', title: '指标面（化验）',
        text: '最近一次：总胆红素 96 μmol/L、血清总胆汁酸 118 μmol/L（同一份生化报告）。',
        since: '2026-11-20' },
      { id: 'A-a3', side: 'screen', title: '筛查状态',
        text: '五项共病筛查里，脊柱与血管两项在本档案中尚无记录；其余三项有日期与报告原文摘录。',
        since: '' }
    ],
    B: [
      { id: 'B-a1', side: 'express', title: '表达面（家长观察）',
        text: '最近一次记录：夜间因抓挠醒来 1 次/夜，抓挠约 55 分钟/天（家长估计）。',
        since: '2026-11-12' },
      { id: 'B-a2', side: 'metric', title: '指标面（化验）',
        text: '最近一次：总胆红素 49 μmol/L、血清总胆汁酸 78 μmol/L（同一份生化报告）。',
        since: '2026-11-12' },
      { id: 'B-a3', side: 'screen', title: '筛查状态',
        text: '五项筛查都有记录；最近一项为心脏超声 2026-10-22，最早待复查的是脊柱 2027-04。',
        since: '' }
    ]
  },

  /* ---------- 设置默认值 ---------- */
  settings: {
    themes: [
      { id: 'warm', label: '暖纸古蓝（默认）' },
      { id: 'night', label: '夜墨' },
      { id: 'celadon', label: '青瓷' }
    ],
    fontSteps: [
      { id: 'std', label: '标准', tz: 1 },
      { id: 'lg', label: '大字', tz: 1.15 },
      { id: 'xl', label: '特大字', tz: 1.32 }
    ],
    defaultTheme: 'warm',
    defaultFont: 'std',
    defaultReduceMotion: false
  }
};
