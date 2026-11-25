# SPEC · 小胆宝 AlgsPal（阿拉杰里综合征家长工作台）

> 状态：**G1 草案（未签认）** ｜ 版本 v0.1 ｜ 2026-11-25
> 上游：`docs/BRIEF.md`、`docs/USER-RESEARCH.md`、`docs/SCENARIOS.md`、`docs/DIFF-MATRIX.md`
> 下游：`prototypes/v0.1/`（已交付）、`docs/PROTOTYPE-REVIEW.md`（G2 待签）
> 本 SPEC 不替代用户确认；原型与本文冲突时以原型为准并回改本文。

## 1. 目标与非目标

**目标（一期）**：让 ALGS 患儿家长能在同一处完成五件事——
① 记录家长可观察的瘙痒与化验数值（**并置，不合并**）；
② 记录生长测量与喂养营养（**双轨，测量方式拆组**）；
③ 查看五项共病筛查各自的状态（**独立轨道，无总评**）；
④ 维护"照处方抄录"的用药台账与复诊准备清单；
⑤ 打开一份**只做解释**的疾病概要（四段 + 固定出口）。

**非目标（一期不做，且界面不占位）**：诊断/分型/预后、病情分级与任何合成分、用药建议与剂量换算、
云端同步与账号、导出分享、学校说明材料生成、真实病历数据、遗传风险计算。

## 2. 用户与主体模型

| 概念 | 定义 | 一期实现 |
|---|---|---|
| 主体 `subject` | 患儿（本台由家长代记） | 两套合成档案 A / B，`demo-data.js` → `profiles[]` |
| 代记者 `recorder` | 家长本人 | 一期只有单一代记者，不做多用户 |
| 转发/告知对象 | 医生（只读纸质/屏幕） | 一期只做"复诊准备清单"这种可照着念的产物 |

## 3. 信息架构

```
看板（home）
├── 状态卡（36 号 §2.6 四件：eyebrow / 第 N 天 / 现状行 / 出口按钮排）
│   └── 出口：①「看瘙痒与黄疸记录」②「疾病概要：阿拉杰里综合征是什么？」（第二个是 primer 的第二入口）
├── 看板提醒（表达面 / 指标面 两列并置；第三块是筛查状态，明确不是"总评"）
├── 常用入口（共病筛查 / 复诊准备整页 / 一图秀整页）
├── 一图秀（多指标时间轴，≤4 条线）
└── 指标卡（按 3 个类别分组，与一图秀同一目录）
页签
├── ① 瘙痒与黄疸：两列并置 + 该两组的指标卡
├── ② 生长与营养：双轨（测量面 / 喂养面）+ 生长指标卡
├── ③ 共病筛查：5 轨道矩阵 → 每轨道整页详情
├── ④ 用药与复诊准备：用药台账 + 复诊清单（整页）
└── ⑤ 疾病概要：四段摘要 + 整页（primer 模块，第三入口）
```

## 4. 边界清单（信息三层，逐条可测）

本台整体只做**第 ① 层（记录）与第 ② 层（解释）**，**第 ③ 层（判断）一句都不生成**。

| # | 不做 | 具体到界面 |
|---|---|---|
| B1 | 不诊断、不分型、不解读基因 | 基因只存"家长抄录的原文"（`matchedGene`），不生成结论；无 `diagnosis` 字段 |
| B2 | 不做病情分级 / 活动度 / 合成分 | 无 `severity` / `score` / `overall` / `grade` 字段；共病页明写"本台没有『整体严重不严重』这一列" |
| B3 | 不做预后、生存期、"会不会好" | 全站无此类文案（禁词闸门扫 4 个患者可见面文件 0 命中） |
| B4 | 不做因果推断 | 瘙痒列与化验列并置，中间无"因为/由于/导致"；一图秀只写"同时发生了什么" |
| B5 | 不做用药建议、剂量换算、加减量 | `meds[].recordedAs` 固定写"以处方为准"；页面写"不计算、不换算、不提示加量或减量" |
| B6 | 不做治疗选择 | 疾病概要治疗全景段末尾固定出口（见 §4.1） |
| B7 | 不做瘙痒量表打分 | 只记可观察事实（醒来次数 / 抓挠时长 / 抓痕 / 睡眠），不引入 0–10 分或轻中重 |
| B8 | 不做单位换算、不做"正常/异常"判定 | 化验只存数值 + 单位说明 + 方法；参考区间不落库 |

### 4.1 疾病概要的固定出口（36 号 §2.2 登记口径，**本项目取第二句**）

ALGS 属**非肿瘤慢性病**（无病期、无线序）。治疗全景段末尾原话照抄：

> 以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。

- 写入位置：`primer-data.js` → `sections[landscape].exit` **与** `sections[landscape].points[0]`（双写，因为闸门 L13 只扫 `intro / points / groups`）；
- 闸门：`node scripts/check-primer-links.mjs` 的 **L13** 同时断言"原话关键词齐"与"排列口径在登记表内"；
- 配套约束（36 号 §2.2 对非肿瘤病种）：治疗全景只写**手段类别**，不写具体药名、剂量、疗程、疗效排序、手术指征。
  药名只允许出现在「发展趋势」段作为**监管批件的已发生事实**（如 2021-09-29 FDA 首次批准），且必须带日期与来源。

## 5. 数据模型（候选，待 G2 后细化）

**分层原则**：事实层不跟页签走；页面只读"读模型"；派生的展示值（差值、归一化坐标）只算不存。

### 5.1 事实层（entities）

| 实体 | 关键字段 | 一期载体 |
|---|---|---|
| `subject` | `id`, `displayName`(化名), `anchorDate`, `ageLabel`, `matchedGeneRaw` | `profiles[]` |
| `pruritusObservation` | `id`, `date`, `nightWakes`, `scratchMinutes`, `excoriation`, `sleepAffected`, `source` | `profiles[].itch.pruritus[]` |
| `labReport` | `id`, `date`, `tbil`, `dbil`, `tba`, `ggt`, `alt`, `ast`, `lab`, `unitNote`, `method` | `profiles[].itch.labs[]` |
| `growthMeasure` | `id`, `date`, `height`, `heightMode`, `weight`, `scale` | `profiles[].growth.measures[]` |
| `nutritionRecord` | `id`, `date`, `feeding`, `fortify`, `mct`, `vitamins`, `mealMinutes`, `vomit` | `profiles[].growth.nutrition[]` |
| `screeningTrack` | `id`(cardiac/spine/renal/eye/vascular), `status`, `lastDate`, `nextDue`, `place`, `what`, `interval`, `findingRaw` | `profiles[].screening[]` |
| `medicationRecord` | `id`, `nameRaw`, `since`, `form`, `recordedAs`, `purposeRaw`, `prescriber`, `status` | `profiles[].meds[]` |
| `visitPrep` | `nextDate`, `dept`, `bring[]`, `questions[]`, `lastVisit{date, summaryRaw}` | `profiles[].visitPrep` |
| `careEvent` | `id`, `date`, `lane`(drug/exam/visit), `label`, `kind` | `events[profileId][]` |

**刻意缺失的字段**（有意的，不是漏）：`severity` / `score` / `grade` / `diagnosis` / `risk` / `dose` / `recommendation` / `conclusion`。
这八类一旦出现在数据结构里，就等于把第 ③ 层判断偷偷存进了事实层；`check-wording.mjs` 的「判定列」规则会拦其中的键名写法。

### 5.2 读模型（派生，不落库）

| 读模型 | 从哪来 | 给谁用 |
|---|---|---|
| `metricSeries(code)` | 事实层按指标代码取数；`height` 按 `heightMode` 再分组 | 指标卡、一图秀 |
| `metricGroups[]` | 静态目录（`demo-data.js` → `metricGroups`） | 指标卡与一图秀**共用**，保证组名/顺序/项数一致 |
| `dashboardAlerts` | 表达面与指标面各自的最新一条 | 看板两列并置（只有一侧时不弹提醒） |
| `screeningMatrix` | 5 条 `screeningTrack` 直接映射 | 共病页（无聚合） |
| 归一化坐标 / 差值文本 | 读取时算（全期 min–max；`changeMode` 决定绝对量或百分比） | 图表与卡面，**不存** |

### 5.3 演进走查（`docs/14-HTML-AND-DATA-CONTRACT.md` 要求）

| 变化 | 结果 |
|---|---|
| 把"瘙痒"页签拆成两个页签 | 事实不变，只是读模型换了呈现 → 不需要迁移 |
| 新增一个普通化验指标（如 ALP） | 只加 `metrics[]` 一条 + 事实字段 → 不建新表 |
| 单位从 μmol/L 换 mg/dL | 新起一条可比组（`unitNote` 变），旧点不重算 |
| 同一天两种测量方式 | 已按 `heightMode` 分组；不连线 |
| 两套档案切换 | 清空 UI 状态（翻面/筛选），事实各自独立 |
| 二期接多端同步 | 事实层带 `id`/`date`/`source`，可加 `revision` 而不改结构 |

## 6. 验收（G1 层，逐条可执行）

| ID | 判据 | 手段 | 现状 |
|---|---|---|---|
| AC1–AC11 | 见 `docs/BRIEF.md` §6 | `node scripts/probe-algs-cdp.mjs` | **55/55 通过**（见 `MILESTONE-EVIDENCE.md`） |
| AC12 | 疾病概要四段 + L1–L13 链接语义 | `node scripts/check-primer-links.mjs` | 49 项结构 / 47 通过 / 0 失败 |
| AC13 | 患者可见文案红线（8 条禁词） | `node scripts/check-wording.mjs .` | 扫 4 文件 0 命中 |
| AC14 | 家族合同与审计三态 | `npm run check`、`npm run audit:loop` | 见 `MILESTONE-EVIDENCE.md` §2 |
| AC15 | README `## 疾病概要` 四段与数据同源 | `check-conformance.mjs` 的 `primer/README` | 见 §7 |
| AC16 | 主题 ≥2 套 + 大字 + 减少动效（本批硬要求） | CDP T1–T3 | 通过（3 套 / 3 档 / 有效） |

## 7. 文档与唯一源约定

- **疾病概要唯一源** = `prototypes/v0.1/primer-data.js`（`window.DISEASE_PRIMER`，四段 id 固定 `definition/evidence/landscape/trend`）。
  README 的 `## 疾病概要` 是同一份内容的正文版，人工同步；标题必须与数据一致（`### 定义` / `### 医学资料规范和指南情况` / `### 目前治疗全景概要` / `### 发展趋势`）。
- 疾病概要**不**从 `demo-data.js` 复制内容（避免两份真相）。
- 指标目录唯一源 = `demo-data.js` → `metricGroups` + `metrics`；指标卡与一图秀都从这里读。

## 8. 风险与未决（G2 需拍板）

| # | 风险/未决 | 需要谁拍板 |
|---|---|---|
| R1 | 零访谈，模块优先级可能整体错位 | 开发者 + 家长代表 |
| R2 | 五项共病轨道是否要加"距上次多久"的徽章（现在只有日期，无任何"是否该复查"判断） | 开发者（加徽章容易滑成提醒，需界定"只显示距今天数，不判断该不该查"） |
| R3 | 「共病筛查」页是否允许家长手动新增第 6 条自定义轨道 | 产品 |
| R4 | 二期同步形态（导出文件 / 局域网 / 云端） | 产品 + 家长 |
| R5 | README 四段是否需要脚本从 primer-data 生成（现在人工同步） | 维护者 |
| R6 | 指标卡背面是否加"来源编号"（现在只有来源名称） | 产品 |

## 9. 二期候选（不排期）

多端同步与导出、跨年关键字检索、学校说明材料（需重新调研）、中文瘙痒量表（需先取得可信版本）、
随访间隔本地化（需地方指南证据）。
