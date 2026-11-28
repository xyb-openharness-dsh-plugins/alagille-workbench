# DEV-PLAN · 小杰宝 AlagillePal（阿拉杰里综合征 R3 #05 家长代记工作台 · Issue #136 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级工作台全量落地
> **上游继承**：保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[SPEC.md](./SPEC.md)、[SCHEMA.md](./SCHEMA.md)）与 `prototypes/v0.1/` 原型精华（三层信息边界、表达面与指标面两列并置、共病独立轨道无总评、测量方式拆组、疾病概要四段同源）。
> **生产基线**：对齐 `vte-workbench` 架构（25 张 SQLite 表 · 9 大指标分组 ≥22 项指标 · 双患儿家长代记 Demo 画像 · `npm test` 16/16 + `npm run check` 25/25）。

---

## 1. 核心工程标识与边界约定

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'alagille'` | `/api/alagille/*` 全部后端路由前缀 |
| `PLUGIN_ID` | `'alagille-main'` | DSH 插件注册主 ID（`dsh/index.js`） |
| `DB_FILE` | `'alagille_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.ALAGILLE_APP` | 全局命名空间 | 前端单页应用挂载对象 |
| 品牌名称 | **小杰宝 AlagillePal** | 兼容既有 `prototypes/v0.1` 小胆宝概念，统一面向患儿家长代记主体 |

### 家长代记视角与三层信息边界（继承 `docs/SPEC.md §4`）
1. **代记主体（Caregiver-Proxy）**：患儿不直接操作界面，由家长（如林妈妈、苏爸爸）代记日常观察、处方抄录与检查报告原文。
2. **只做第 ① 层（记录）与第 ② 层（解释），零第 ③ 层（判断）**：
   - **JAG1 / NOTCH2 基因档案**：仅抄录基因检测报告原文（变异位点、遗传方式、亲代验证状态），不做致病性重分类或临床分型推断。
   - **胆汁淤积与瘙痒两列并置**：左列为家长可观察的 ItchRO(Obs) 瘙痒观察（夜间醒来次数、抓挠时长、抓痕、黄瘤负荷），右列为化验数值（sBA、TBIL、DBIL、GGT、ALT/AST），**严禁写入因果推断**。
   - **IBAT 抑制剂照处方抄录**：记录氯马昔巴特（Maralixibat）/ 奥德昔巴特（Odevixibat）起始日期、剂型、处方频次与腹泻/腹痛胃肠道耐受观察，不做剂量换算或加减量建议。
   - **多系统共病独立轨道**：心脏（外周肺动脉狭窄/法洛四联症）、脊柱（蝴蝶椎/Cobb 角）、肾脏、眼科（后胚胎环）、血管/门脉高压各自独立追踪，**不设任何综合严重度总评字段**。
   - **生长发育测量方式拆组**：2 岁前卧位身长与 2 岁后站位身高拆分可比组，配合 WHO/中国标准 Z-score 事实记录。

---

## 2. 9 大指标分组与 ≥22 项指标规格（`METRIC_GROUPS` + `METRIC_DEFS`）

全站指标卡（3D 翻面卡）与一图秀（多指标时间轴）共享同一份 `METRIC_GROUPS` 与 `METRIC_DEFS`：

| 组别 Key | 组名 | 包含指标 Key（共 24 项，含 3 项 `chartMode: 'dots'`） | 临床与家长代记说明 |
|---|---|---|---|
| `1. cholestasis_labs` | 1. 胆汁淤积核心生化（sBA/TBIL/GGT） | `SBA` (μmol/L, curve)、`TBIL` (μmol/L, curve)、`DBIL` (μmol/L, curve)、`GGT` (U/L, curve) | 血清总胆汁酸、总/直接胆红素、GGT 动态追踪 |
| `2. itch_xanthoma_obs` | 2. ItchRO(Obs) 瘙痒与黄瘤负荷 | `ITCHRO_CAREGIVER_GRADE` (级 0–4, **`dots`**)、`NIGHT_SCRATCH_WAKES` (次/夜, curve)、`SCRATCH_MINUTES` (分钟/天, curve)、`XANTHOMA_BURDEN_GRADE` (级 0–3, **`dots`**) | 家长代记 ItchRO(Obs) 观察分级与皮肤黄瘤消退追踪 |
| `3. ibat_gi_tolerance` | 3. IBAT 抑制剂依从性与腹泻耐受 | `IBAT_ADHERENCE_PCT` (%, curve)、`DAILY_STOOL_FREQ` (次/天, curve)、`BRISTOL_STOOL_TYPE` (型 1–7, curve) | 氯马昔巴特/奥德昔巴特服药依从率及大便次数/性状耐受 |
| `4. fat_soluble_vitamins` | 4. 脂溶性维生素 A/D/E/K 监测 | `VITAMIN_A_LEVEL` (μmol/L, curve)、`VITAMIN_25OHD` (ng/mL, curve)、`VITAMIN_E_LEVEL` (mg/L, curve)、`INR_VITK` (INR, curve)、`FAT_SOLUBLE_VITAMIN_GRADE` (级 0–3, **`dots`**) | 胆汁淤积导致的 A/D/E/K 吸收障碍监测与达标状态 |
| `5. growth_z_score` | 5. 生长发育与营养 Z-score | `HEIGHT_CM` (cm, curve)、`WEIGHT_KG` (kg, curve)、`HAZ_ZSCORE` (SD, curve)、`WAZ_ZSCORE` (SD, curve) | 区分卧位身长/站位身高可比组，追踪身高/体重年龄别 Z-score |
| `6. cardiac_pulmonary` | 6. 肺动脉狭窄与心脏超声随访 | `LPA_PEAK_VEL` (m/s, curve)、`RPA_PEAK_VEL` (m/s, curve) | 外周肺动脉（左/右肺动脉分支）峰值流速与压差随访 |
| `7. liver_portal_htn` | 7. 肝细胞损伤与门脉高压监测 | `ALT` (U/L, curve)、`AST` (U/L, curve)、`PLATELET_COUNT` (×10⁹/L, curve)、`SPLEEN_SPAN_CM` (cm, curve) | 转氨酶与血小板/脾脏大小（门脉高压早期信号） |
| `8. renal_bone_screen` | 8. 肾功能与骨骼脊柱随访 | `SERUM_CREATININE` (μmol/L, curve)、`SPINE_COBB_ANGLE` (° , curve) | 血肌酐与脊柱正侧位片 Cobb 角追踪 |
| `9. nutrition_sleep_qol` | 9. 喂养热卡与家庭睡眠影响 | `DAILY_CALORIE_INTAKE` (kcal/kg/d, curve)、`PARENT_SLEEP_HOURS` (小时/夜, curve) | MCT 配方/高热卡强化喂养与照护者夜间连续睡眠时长 |

> **3 项强制 `chartMode: 'dots'` 离散散点指标**：
> 1. `ITCHRO_CAREGIVER_GRADE`：0=无抓挠 · 1=偶有轻度揉搓 · 2=每日可见抓挠 · 3=影响入睡/夜醒 · 4=皮肤破损伴明显睡眠剥夺
> 2. `XANTHOMA_BURDEN_GRADE`：0=无黄瘤 · 1=指关节/肘膝少量扁平黄瘤 · 2=多部位结节状黄瘤 · 3=广泛融合影响活动/抓破
> 3. `FAT_SOLUBLE_VITAMIN_GRADE`：0=A/D/E/K 均在目标区间 · 1=单项偏低需强化 · 2=多项偏低 · 3=伴凝血 INR 延长或干眼/佝偻征象

---

## 3. 25 张 SQLite 表结构规划（0 主观判断列）

严格遵循 `vte-workbench` 25 表范式与 `docs/SCHEMA.md` 规范，**绝不设立 `severity` / `score` / `overall` / `diagnosis` / `risk` / `recommendation` 等第 ③ 层主观判断列**：

1. `subjects` — 患儿档案主表（含化名、出生年月、确诊日期、代记家长称谓、`matched_gene_raw`）
2. `section_titles` — 看板/页签自定义标题配置
3. `metric_defs` — 指标目录定义表（与 `METRIC_DEFS` 同步）
4. `metric_group_titles` — 9 大指标分组目录表
5. `lab_results` — 通用与胆汁淤积/维生素/肝肾化验结果表（sBA、TBIL、DBIL、GGT、ALT、AST、Vit A/D/E、INR、Cr、PLT）
6. `alagille_genetic_profiles` — JAG1 / NOTCH2 基因检测档案表（基因、变异位点原文、外显子、遗传来源、亲代验证状态）
7. `ibat_medication_logs` — IBAT 抑制剂（氯马昔巴特/奥德昔巴特）服药与胃肠道/腹泻耐受记录表
8. `itchro_xanthoma_logs` — ItchRO(Obs) 家长代记瘙痒观察与黄瘤分布/负荷记录表
9. `cardiac_vascular_screens` — 心脏超声（外周肺动脉流速、法洛四联症修补状态）与头颅/主动脉血管影像随访表
10. `spine_renal_eye_screens` — 脊柱（蝴蝶椎、Cobb 角）、肾脏超声、眼科（后胚胎环）共病独立随访表
11. `growth_nutrition_logs` — 身长/身高（区分 `height_mode`）、体重、Z-score 及 MCT/热量强化喂养记录表
12. `portal_hypertension_logs` — 门脉高压随访表（超声脾脏大小、门静脉流速、胃镜/食管静脉曲张筛查原文）
13. `feelings_logs` — 家长每日照护感受与夜间睡眠/情绪事实记录表
14. `visit_prep_items` — 复诊准备清单表（携带材料、待问医生问题、上次门诊原文摘要）
15. `trials_matches` — ALGS 临床试验与新药拓展适应症匹配追踪表（如 IBAT 抑制剂长期扩展、新型胆汁酸调节试验）
16. `viewpoints` — 临床指南与科普观点卡片表（NHC 2025 指南第 5 项、GeneReviews NBK1273、GALA 队列）
17. `reports` — 复诊前一键整理报告快照表
18. `hospitals` — 罕见病/儿科消化/心外就诊医院与主诊团队台账表（含 POI/地址）
19. `documents` — 本地化验单、基因报告、超声/X 线原始文件索引表
20. `meds` — 照处方抄录的在服药物台账表（熊去氧胆酸、IBAT 抑制剂、脂溶性维生素 A/D/E/K）
21. `profile_facts` — 患儿结构化基线事实键值表
22. `import_batches` — 文档解析导入批次表
23. `import_candidates` — 解析候选事实表
24. `import_conflicts` — 导入冲突待家长核对表
25. `app_setting` — 应用设置表（主题、字号、减少动效、当前激活患儿 ID）

---

## 4. 双患儿家长代记 Demo 画像规格

| 维度 | 画像 A：**林小杰**（婴儿期–幼儿期确诊 · IBAT 起始与追赶） | 画像 B：**苏小诺**（学龄期长期多系统随访 · 共病与营养管理） |
|---|---|---|
| **患儿基本信息** | 男，3 岁 4 个月（确诊 1 年 8 个月），代记者：林妈妈 | 女，7 岁 8 个月（确诊 5 年 2 个月），代记者：苏爸爸 |
| **基因档案** | `JAG1` 20p12.2 杂合移码变异（ALGS 1 型，新生变异 de novo） | `NOTCH2` 1p13 杂合错义变异（ALGS 2 型，父源遗传/轻表型） |
| **核心用药与耐受** | 氯马昔巴特口服溶液（每日一次）+ 熊去氧胆酸 + Vit A/D/E/K；记录初期轻度稀便（Bristol 6 型）后逐步耐受 | 奥德昔巴特胶囊（随早餐）+ 熊去氧胆酸 + Vit D/E/K；依从性 >95%，无明显腹泻 |
| **胆汁淤积与瘙痒** | sBA 由 186 → 74 μmol/L，TBIL 由 134 → 62 μmol/L；ItchRO(Obs) 由 4 级降至 2 级，夜间醒来由 5 次降至 1–2 次；肘部少量黄瘤（1 级） | sBA 稳定于 52–68 μmol/L，TBIL 38–46 μmol/L；ItchRO(Obs) 1 级，黄瘤已消退（0 级） |
| **生长与营养** | 曾用高热卡 + MCT 配方奶，现过渡至强化辅食；站位身高 Z-score -2.1 → -1.5 SD（追赶中） | 经口三餐 + 课间加餐；站位身高 Z-score -1.3 SD，体重 Z-score -1.1 SD |
| **共病独立轨道** | 心脏：轻度外周肺动脉狭窄（LPA 2.1 m/s）；眼科：双眼后胚胎环；脊柱/肾脏：已查均稳定；血管：待满 4 岁评估 | 心脏：右肺动脉轻度流速增快（1.8 m/s）；脊柱：胸腰段蝴蝶椎，Cobb 角 12°；肾脏：轻度肾实质回声增强；血管：MRA 未见动脉瘤 |
| **门脉高压与复诊** | 脾脏未触及肿大，PLT 268×10⁹/L；下次复诊：小儿消化科 + 营养门诊 | 脾脏肋下 1.5 cm，PLT 182×10⁹/L；下次复诊：罕见病多学科联合门诊（MDT） |

---

## 5. M3–M7 实施与验收里程碑

1. **M3（Schema & Seed）**：落地 `schema/0001_initial.sql` 与 `schema/schema.sql`（25 表 0 主观判断列），`lib/db.mjs` 自动建库与双患儿（林小杰、苏小诺）种子注入。
2. **M4（后端与插件契约）**：完成 `dsh/index.js`（`PLUGIN_ID = 'alagille-main'`、`API_PREFIX = 'alagille'`）、`lib/client.js`、`lib/layout.js`、`lib/privacy.mjs`。
3. **M5（前端单页工作台）**：完整迁移并重构 `public/`（看板、9 大指标 3D 翻面卡、一图秀含 3 项 `dots` 散点、瘙痒/化验并置、基因与 IBAT 耐受台账、共病 5 轨道、生长 Z-score、复诊准备与疾病概要）。
4. **M6（测试与门禁）**：迁移 `test/*.test.mjs`（16/16 PASS）与 `npm run check`（25/25 PASS，含 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs` 前置双门禁）。
5. **M7（视觉实渲验收）**：运行 `scripts/capture-shots.mjs` 生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` 并人工审阅。
