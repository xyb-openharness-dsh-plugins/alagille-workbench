/* 小胆宝 AlgsPal · 阿拉杰里综合征（ALGS）家长工作台 · 原型 v0.1
 * 疾病概要数据（window.DISEASE_PRIMER）—— 36 号四段固定，顺序不可变。
 * ------------------------------------------------------------------
 * 三层信息边界（docs/36-DISEASE-PRIMER.md §2.2）：本概要整体属第 ② 层（解释）。
 *   - 不生成一句针对个人的判断；
 *   - 治疗全景只写「手段类别」，不写具体药名、剂量、疗程、疗效排序、手术指征；
 *   - 非肿瘤慢性病口径（36 号 §2.2 登记的第二句）：
 *     手段按「受累器官与病情轻重」排列，不伪造病期与线序；本台在 docs/SPEC.md §4 登记了取第二句。
 *   - 「选哪一个」的固定出口原话照抄在 landscape.exit 与 landscape.points 两处，
 *     因为闸门 L13 只扫描 intro / points / groups，渲染层用 exit。
 *
 * 发展趋势（36 号 §2.3）只写已发生的事实，每条带日期或版本号；
 * 本文件不复抄禁用词表，避免扫描器把注释也判红。
 *
 * 来源采集方式：2026-11-25 逐条检索并打开核对；哪条没拿到原件，就在 sources 里写
 * original:false + secondaryUrl + note，不假装看过。
 * 溯源台账见 research/SOURCES-LEDGER.md，正文草稿见 research/PRIMER-DRAFT.md。
 * ------------------------------------------------------------------
 */
window.DISEASE_PRIMER = {
  brand: '小胆宝 AlgsPal（品牌占位名）',
  name: '阿拉杰里综合征',
  en: 'Alagille syndrome（ALGS；JAG1 / NOTCH2 相关，OMIM #118450）',
  updated: '2026-11-25',

  sections: [
    /* ---------- ① 定义 ---------- */
    {
      id: 'definition',
      title: '定义',
      intro:
        '阿拉杰里综合征（Alagille syndrome，ALGS）是一种常染色体显性遗传的多系统疾病，'
        + '由 NOTCH 信号通路成分的致病性变异引起，最常累及肝脏与胆管、心脏与血管、骨骼、眼和肾脏。'
        + '它的特点是同一个家庭里表现差别可以很大：外显率降低、表现度差异明显，因此'
        + '「携带同一个变异」不等于「出现同一套表现」。',
      points: [
        '命名与编号：Alagille syndrome，缩写 ALGS，OMIM #118450；旧称 Alagille–Watson 综合征、'
          + 'arteriohepatic dysplasia（肝动脉发育不良）。两个基因分别对应 ALGS 1 型（JAG1，20p12.2）'
          + '与 ALGS 2 型（NOTCH2，1p13）。',
        '临床诊断口径（文献描述，不是本台的判断）：肝活检见小叶间胆管稀少（bile duct paucity），'
          + '并且满足五项主要特征中的至少三项——慢性胆汁淤积、心脏结构异常、椎体异常、'
          + '眼后胚胎环（posterior embryotoxon）、特征性面容；若已有一级亲属确诊，'
          + '则一项主要特征即可支持临床诊断。',
        '分子检出情况（GALA 多中心队列，n=952）：JAG1 变异占 94.7%（902 例）、NOTCH2 占 3.6%（34 例）、'
          + '两个基因均未检出者 1.7%（16 例，但这 16 例都满足临床标准且有肝脏受累）。'
          + '较早的综述口径是 JAG1 变异约 90% 再加 5–7% 的 JAG1 缺失，NOTCH2 约 1%。',
        '发生率有两个口径并存：按多系统受累估计约 1/30,000–1/50,000；较早按「新生儿肝病」统计的口径是 1/70,000。'
          + '后者被认为偏低，因为它没有计入表现轻微或未就诊的人。',
        '遗传方式：常染色体显性。约 50–70% 为新生（de novo）变异，约 30–50% 遗传自一方；'
          + '已报道生殖腺嵌合与体细胞嵌合，所以「父母没问题」不能直接推出「不会遗传给下一个孩子」。',
        '系统受累频率（不同队列区间不同，这里给区间而不是单一数字）：心脏结构异常 90–97%'
          + '（以外周肺动脉狭窄最常见，法洛四联症 7–16%）、眼后胚胎环 78–89%、'
          + '椎体异常（蝴蝶椎、半椎体）33–93%、肾脏受累约 40%、特征性面容 20–97%。',
        '肝脏：慢性胆汁淤积是标志性表现，多数在新生儿期或生后 3 个月内被发现；'
          + '不同队列报告最终接受肝移植的比例为约 15%–47%，区间跨度大是因为入组人群与随访年限不同。',
        '血管：可发生颅内动脉瘤、中主动脉综合征等血管病变；这类问题通常靠影像随访发现，'
          + '不是靠家长观察能判断的，因此本台只记录「做没做、哪天做、报告原文写了什么」。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '86 个罕见病病种诊疗指南（2025 年版）· 阿拉杰里综合征（目录第 5 项，起始页 22）',
          version: '2025-06-17 印发 / 2025-07-10 公开发布', original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 5 项；正文起始页 22' },
        { org: 'NCBI GeneReviews', doc: 'Alagille Syndrome（NBK1273）',
          version: '2000-05-19 首版；2024-01-04 更新（更新日期据二次来源引注）', original: true, kind: 'fulltext',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1273/', page: '页码待核' },
        { org: 'Saleh M / Kamath BM / Chitayat D', doc: 'Alagille syndrome: clinical perspectives（Appl Clin Genet 2016;9:75-82）',
          version: '2016', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4935120/', page: '页码待核' },
        { org: 'Turnpenny PD / Ellard S', doc: 'Alagille syndrome: pathogenesis, diagnosis and management（Eur J Hum Genet 2012;20:251-257）',
          version: '2012', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3283172/', page: '页码待核' },
        { org: 'Vandriel SM 等（GALA 队列）', doc: 'Phenotypic Divergence of JAG1- and NOTCH2-Associated Alagille Syndrome & Disease-Specific NOTCH2 Variant Classification Guidelines（Liver Int 2025;45(9):e70251）',
          version: '2025-09', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12312628/', page: '页码待核' }
      ]
    },

    /* ---------- ② 医学资料规范和指南情况 ---------- */
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro:
        '本台里出现的「该记什么、该在什么时候复查」，都应能追到下面某一份文件。'
        + '没拿到原件的行，在表里如实标出来并给可点的二次来源；只给检索入口的，不写成「已取得」。'
        + '表格里的「本台用途」写的是这一行支撑本台哪一块内容，不是对文件本身的评价。',
      table: {
        head: ['机构 / 出处', '文件', '版本 / 年份', '原件', '本台的用途'],
        rows: [
          ['国家卫生健康委（医政司）',
            '86 个罕见病病种诊疗指南（2025 年版）· 阿拉杰里综合征（目录第 5 项，起始页 22）',
            '2025-06-17 印发；2025-07-10 公开发布（国卫办医政函〔2025〕252 号）',
            { text: '原件已取得 · 打开官方 PDF ↗', kind: 'pdf',
              url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf' },
            '国内诊疗与随访口径的并列引用；「疾病概要」四段的国内依据'],
          ['NCBI GeneReviews',
            'Alagille Syndrome（NBK1273）',
            '2000-05-19 首版；2024-01-04 更新（据二次来源引注）',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://www.ncbi.nlm.nih.gov/books/NBK1273/' },
            '自然史、遗传方式与多系统表现的背景'],
          ['Saleh M / Kamath BM / Chitayat D',
            'Alagille syndrome: clinical perspectives（Appl Clin Genet 2016;9:75-82）',
            '2016',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4935120/' },
            '五项主要特征与临床诊断口径的出处'],
          ['Turnpenny PD / Ellard S',
            'Alagille syndrome: pathogenesis, diagnosis and management（Eur J Hum Genet 2012;20:251-257）',
            '2012',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3283172/' },
            '基因分布与 1/70,000 发生率口径的出处'],
          ['Vandriel SM 等（GALA 队列）',
            'Phenotypic Divergence of JAG1- and NOTCH2-Associated Alagille Syndrome（Liver Int 2025;45(9):e70251）',
            '2025-09',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12312628/' },
            'JAG1 / NOTCH2 比例与 952 例队列数字的出处；「发展趋势」第 4 条的出处'],
          ['StatPearls（NCBI Bookshelf）',
            'Alagille Syndrome（NBK507827）',
            '更新日期待核',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://www.ncbi.nlm.nih.gov/books/NBK507827/' },
            '系统受累概览的旁证；更新日期未核实，故不引用其版本表述'],
          ['Drugs（期刊）· Maralixibat: First Approval',
            'Maralixibat: First Approval（Drugs 2022；PMC8748361）',
            '2022',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8748361/' },
            '仅用于「发展趋势」段 FDA 首次批准日期这一条事实'],
          ['北海康成（企业公告）',
            'NMPA 批准氯马昔巴特口服溶液用于 1 岁及以上 ALGS 患者胆汁淤积性瘙痒（企业新闻稿）',
            '2023-06-01',
            { text: '未取得原件，据二次来源 ↗', original: false,
              secondaryUrl: 'https://www.canbridgepharma.com/en/media-news/press-release/20230601' },
            '仅用于「发展趋势」段中国批准这一条事实；NMPA 批件原件本台未取得'],
          ['北海康成（企业公告）',
            'NMPA 将适用人群扩展至 3 月龄及以上（企业新闻稿）',
            '2024-05-21',
            { text: '未取得原件，据二次来源 ↗', original: false,
              secondaryUrl: 'https://www.canbridgepharma.com/en/media-news/press-release/20240521' },
            '仅用于「发展趋势」段人群扩展这一条事实']
        ]
      },
      points: [
        '指南给的是「通常怎么做」，不是「你该怎么做」；本台引用时一律带机构、文件名与版本/年份。',
        '同一份文件换版本，条目会变。所以本台的引用都标版本；标不出原件的，写「未取得原件，据二次来源」。',
        '本台不做「哪份指南更好」的比较，只说明它在本文里被用来支撑哪一句。',
        '国家卫健委 2025 年版那本 86 个病种的指南是一份合订 PDF（约 15.6 MB），'
          + '阿拉杰里综合征在目录里是第 5 项、正文从第 22 页开始——本台引用时按这个位置标注。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '86 个罕见病病种诊疗指南（2025 年版）· 阿拉杰里综合征', version: '2025-06-17 印发',
          original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 5 项；正文起始页 22' },
        { org: 'NCBI GeneReviews', doc: 'Alagille Syndrome（NBK1273）', version: '2024-01-04 更新（据二次来源引注）',
          original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1273/', page: '页码待核' },
        { org: 'Saleh M 等', doc: 'Alagille syndrome: clinical perspectives', version: '2016', original: true,
          kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4935120/', page: '页码待核' }
      ]
    },

    /* ---------- ③ 目前治疗全景概要 ---------- */
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      arrangement: '按受累器官与病情轻重排列',
      intro:
        '下面按「受累器官」分组，列出指南与文献里出现过的手段**类别**。'
        + '这是「世上大致有哪些办法」的地图：不含具体药名、剂量、疗程与手术指征，'
        + '也不排先后优劣——那些属于处方与医生判断。同一个孩子在同一个时期可能同时用到几组里的内容，'
        + '这不是「选一条路」，而是「几条线同时管」。',
      groups: [
        { label: '胆汁淤积与瘙痒',
          points: [
            '利胆类对症用药（类别）：指南把改善胆汁淤积的对症药物列为一类手段，具体品种、剂量与是否使用由医生按肝功能与年龄决定。',
            '胆汁酸肠肝循环干预（IBAT 抑制剂这一类别）：通过减少回肠对胆汁酸的再吸收来降低血清胆汁酸水平，属处方药类别；适应人群、起始时机与监测由医生判断。',
            '皮肤与睡眠的非药物措施：润肤、降温、剪短指甲、棉质衣物、卧室环境调整等，属家长可执行的照护类别，不需要处方。',
            '瘙痒强度的记录方式：本台只记录家长能观察到的事实（夜间醒来次数、抓挠时长、皮肤抓痕），不替代医生使用的量表。'
          ] },
        { label: '营养与生长',
          points: [
            '热量强化：提高奶方或食物的能量密度，由营养师给出冲调比例，属营养支持类别。',
            '中链脂肪（MCT）部分替换：改善脂肪吸收的一类膳食调整，用多少、替换到什么程度由营养团队定。',
            '脂溶性维生素补充：维生素 A / D / E / K 的补充与监测属随访条目，具体剂型与剂量以处方与营养门诊意见为准。',
            '喂养方式与进食时长评估：进食时间过长、呛咳、体重增长偏慢都属于需要评估的信号，评估由专业人员做。',
            '经口不足时的管饲路径（含胃造瘘）：指南把它列为部分孩子的营养路径，何时进入这一步由多学科团队与家庭共同决定。'
          ] },
        { label: '肝脏与门脉高压',
          points: [
            '肝病进展的随访：肝功能、胆汁酸、凝血与影像的定期复查，属随访类别。',
            '门脉高压相关并发症的评估与处理路径：指南把脾大、食管胃底静脉曲张等列为需要专科评估的情形。',
            '肝移植评估：指南把肝移植列为部分患者的治疗路径（用于胆汁淤积与瘙痒难以控制、或肝功能失代偿等情形）；评估时机与指征属移植团队判断。'
          ] },
        { label: '心脏与血管',
          points: [
            '先天性心脏结构异常的评估与随访：心脏超声与心电图属定期随访类别，间隔由心内科按具体畸形决定。',
            '必要时的心导管、外科或介入路径：属专科手术/介入类别，本台不写指征。',
            '血管影像随访：颅内动脉瘤与中主动脉综合征等血管病变靠 MRA / 主动脉影像随访发现，属影像随访类别。'
          ] },
        { label: '骨骼与脊柱',
          points: [
            '脊柱影像随访：X 线（含 Cobb 角测量）用于观察椎体形态与弯曲程度，属影像随访类别。',
            '支具与外科评估路径：弯曲程度到某个范围后进入骨科评估，具体阈值由骨科医生判断。',
            '骨密度与骨折风险：长期胆汁淤积与营养因素相关，属随访条目。'
          ] },
        { label: '肾脏与泌尿',
          points: [
            '泌尿系超声 + 血肌酐 + 尿常规：属定期筛查类别，用于发现结构异常与肾功能变化。',
            '肾小管功能相关检查：出现相应表现时由肾脏科安排。'
          ] },
        { label: '眼、听力与发育',
          points: [
            '眼科裂隙灯与眼底检查：后胚胎环属结构体征，通常不影响视力，但仍按随访条目定期查。',
            '听力与发育评估：按儿科/康复科安排，属筛查与评估类别。'
          ] },
        { label: '遗传咨询与家庭',
          points: [
            '遗传咨询与家族成员筛查：常染色体显性遗传且有外显率降低，家族成员的评估路径由遗传咨询门诊给出。',
            '生育相关的遗传学选项：属遗传咨询范畴，本台不展开具体方案。'
          ] }
      ],
      exit: '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      /* L13 只扫 intro / points / groups：这一条把「排序口径 + 患者安全出口」放进判据可见的字段里，
         而不是只活在渲染层。exit 与这条同时存在于数据里，是刻意的重复。 */
      points: [
        '以上手段按受累器官与病情轻重排列（来源：国家卫健委《86 个罕见病病种诊疗指南（2025 年版）》阿拉杰里综合征部分；GeneReviews 与 Saleh 等综述）；不代表任何一项适合你，选哪一个这一句需要问你的医生。',
        '本段只写类别：不列具体药名、剂量、疗程与手术指征。哪一项在什么情况下用，属于处方与医生判断。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '86 个罕见病病种诊疗指南（2025 年版）· 阿拉杰里综合征', version: '2025-06-17 印发',
          original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '正文起始页 22' },
        { org: 'NCBI GeneReviews', doc: 'Alagille Syndrome（NBK1273）', version: '2024-01-04 更新（据二次来源引注）',
          original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1273/', page: '页码待核' },
        { org: 'Turnpenny PD / Ellard S', doc: 'Alagille syndrome: pathogenesis, diagnosis and management',
          version: '2012', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3283172/', page: '页码待核' }
      ]
    },

    /* ---------- ④ 发展趋势（只写已发生的事实，每条带日期或版本号） ---------- */
    {
      id: 'trend',
      title: '发展趋势',
      intro:
        '这一段只登记「已经发生的事」：目录与指南的版本更替、监管批件、分类体系更新。'
        + '每条都带日期或版本号；没拿到原件的，写清是据二次来源。不写预测、不写推荐、不评价好坏。',
      points: [
        '2023-09：国家卫生健康委发布《第二批罕见病目录》，新增 86 个病种，阿拉杰里综合征在列；'
          + '2025 年版的 86 个病种诊疗指南即按这份目录逐病种编写。'
          + '（目录本身的原件本台未取得，本条据企业公告的表述与 2025 指南的目录范围对照）',
        '2025-06-17：国家卫生健康委办公厅印发《86 个罕见病病种诊疗指南（2025 年版）》（国卫办医政函〔2025〕252 号），'
          + '2025-07-10 在官网公开发布；阿拉杰里综合征是该合订本目录第 5 项，正文起始页 22。',
        '2021-09-29：美国 FDA 首次批准 maralixibat 口服溶液，'
          + '适应症为 1 岁及以上阿拉杰里综合征患者的胆汁淤积性瘙痒；这是该适应症首个获 FDA 批准的药物。'
          + '（据 Drugs 期刊 Maralixibat: First Approval 记录；FDA 原始批件页面本台未取得）',
        '2023-06-01：中国 NMPA 批准氯马昔巴特口服溶液（同一种成分）用于 1 岁及以上阿拉杰里综合征患者的胆汁淤积性瘙痒；'
          + '2024-05-21 适用人群扩展至 3 月龄及以上。两条均据企业公告，NMPA 批件原件本台未取得。',
        '2025-04-14：美国 FDA 批准同成分的片剂剂型（此前为口服溶液）。据行业媒体报道，FDA 原始批件本台未取得。',
        '2025-09：Liver Int 发表 GALA 多中心队列 952 例的 JAG1 / NOTCH2 表型分化研究，'
          + '并给出针对 NOTCH2 相关变异的分类指引，属基因变异分类体系的更新。',
        '2024-01-04：NCBI GeneReviews 的 Alagille Syndrome 条目更新（首版 2000-05-19）；'
          + '更新日期据二次来源引注，本台未取得该条目的版本页原件。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '86 个罕见病病种诊疗指南（2025 年版）· 阿拉杰里综合征', version: '2025-06-17 印发 / 2025-07-10 发布',
          original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 5 项；正文起始页 22' },
        { org: 'Drugs（期刊）· Maralixibat: First Approval', doc: 'Maralixibat: First Approval（PMC8748361）',
          version: '2022', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8748361/', page: '页码待核' },
        { org: 'Vandriel SM 等（GALA 队列）',
          doc: 'Phenotypic Divergence of JAG1- and NOTCH2-Associated Alagille Syndrome & Disease-Specific NOTCH2 Variant Classification Guidelines（Liver Int 2025;45(9):e70251）',
          version: '2025-09', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12312628/', page: '页码待核' },
        { org: '北海康成（企业公告）', doc: 'NMPA 批准氯马昔巴特口服溶液（1 岁及以上）', version: '2023-06-01',
          original: false, secondaryUrl: 'https://www.canbridgepharma.com/en/media-news/press-release/20230601',
          note: '未取得原件，据二次来源（企业新闻稿）；NMPA 批件原件本台未取得' },
        { org: '北海康成（企业公告）', doc: 'NMPA 适用人群扩展至 3 月龄及以上', version: '2024-05-21',
          original: false, secondaryUrl: 'https://www.canbridgepharma.com/en/media-news/press-release/20240521',
          note: '未取得原件，据二次来源（企业新闻稿）' }
      ]
    }
  ]
};
