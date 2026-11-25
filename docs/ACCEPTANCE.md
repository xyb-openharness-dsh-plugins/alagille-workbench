# 验收记录 · 小胆宝 AlgsPal（ALGS 家长工作台）

> 版本 **0.1.0**（`VERSION` / `package.json` / `demo-data.js` 三处一致）
> 验收日期：2026-11-25 ｜ 验收环境：Windows 10（i5-10200H / 64 GB）/ Node v24.22.1 / Chrome（headless=new，本机安装）
> **本文件只记录我实际跑过的**。没跑的写"未验证"并给原因，不用"应当可用"顶替。

## 0. 环境与版本

| 项 | 值 |
|---|---|
| 代码版本 | **本目录不是 git 仓库**（`git status` → `fatal: not a git repository`），因此没有 commit/hash；本轮也**未获授权**做 commit / push |
| 包名称 / 版本 | `@xyb-community/alagille-workbench` / `0.1.0` |
| tgz / SHA-256 | **未打包、未安装**（本轮只做原型，不走装机） |
| Desktop 版本 / OS / 架构 | **未接入**：未在 DSH Desktop 里加载过 |
| 安装入口 / 实际 profile | 不适用（未安装） |
| Agent 是否运行在目标 Desktop 内 | 否（本会话跑在 DSH CLI/子代理侧） |
| 原型指纹 | `index.html` sha256 前 24 位 `f67d7d650bae68130591da9f`（106,609 B / 2,059 行） |

## 1. 分层验收（一层绿不等于下一层绿）

| 层 | 结论 | 证据 |
|---|---|---|
| L1 静态 / 语法 / 包合同 | **通过** | `npm run check` → **EXIT=0**（20 个随包文件占位符 0；患者可见文案扫描 4 文件 8 条规则 0 命中；链接断言 49 项结构 47 通过 0 失败） |
| L2 家族一致性（audit:loop） | **通过（含 6 项 skip）** | `npm run audit:loop` → **EXIT=0**，**15 pass / 6 skip / 0 fail**；skip 逐条写原因（见 §3） |
| L3 原型浏览器行为 | **通过** | `node scripts/probe-algs-cdp.mjs` → **EXIT=0**，**55/55**；`chrome --headless=new --dump-dom` → **EXIT=0**，DOM 119,492 字符 |
| L4 家族 conformance（`npm run audit`） | **失败：28/38 通过 · 8 失败 · 2 待人工** | 8 条失败**全部**是 M2/M3/M5 里程碑项；**同族样板 `rett-workbench` 跑同一脚本也是 28/38 + 完全相同的 8 条**（见 §3） |
| L5 打包 / 装机 / Desktop 加载 | **未验证** | 未打包、未安装；本轮未获授权做装机 |
| L6 业务闭环（真实数据、真实用户） | **未验证** | 零访谈（`USER-RESEARCH.md` §0）；无真实病历数据（且不该有） |

## 2. 交付物验收（本轮 13 件）

| # | 交付物 | 状态 | 证据 |
|---|---|---|---|
| 1 | `docs/USER-RESEARCH.md` | 完成 | 含 **§0 零访谈声明**、三层证据分级、7 条缺口 |
| 2 | `docs/BRIEF.md` | 完成 | 一期范围 M0–M6、不做清单 9 条、成功判据 AC1–AC11 |
| 3 | `docs/SCENARIOS.md` | 完成 | **10 条**（一期 8 + 二期 2），逐条五层落地表 |
| 4 | `docs/DIFF-MATRIX.md` | 完成 | **5 条差异**（D1 瘙痒/黄疸分离、D2 共病矩阵、D3 生长营养双轨 + D4 化验可比组、D5 遗传不算风险） |
| 5 | `docs/SPEC.md` | 完成（G1 草案，未签） | 边界清单 B1–B8；**§4.1 登记出口句取"非肿瘤第二句"** |
| 6 | `research/PRIMER-DRAFT.md` | 完成 | 36 号四段草稿 + 写作改稿留痕 5 条 |
| 7 | `research/SOURCES-LEDGER.md` | 完成 | 9 条入库来源逐条实测；**4 条弃用候选**（404/403/429）留痕 |
| 8 | `prototypes/v0.1/index.html` | 完成 | 单文件 106,609 B；`file://` 直开；import=0 / fetch=0 / 外链=0（CDP B4） |
| 9 | `prototypes/v0.1/demo-data.js` | 完成 | 两套合成档案 A/B；8 个指标；3 组目录 |
| 10 | `prototypes/v0.1/primer-data.js` | 完成 | 四段 id 齐全；landscape 有 `points` + `exit`（L13 绿） |
| 11 | `docs/PROTOTYPE-REVIEW.md` | 完成（**G2 未签**） | §2 确认矩阵全为"待确认"；§5 偏差 D1–D7 |
| 12 | `docs/MILESTONE-EVIDENCE.md` | 完成 | 命令原文 + 逐条断言输出 |
| 13 | `docs/ACCEPTANCE.md`（本文件）+ `README.md` `## 疾病概要` | 完成 | README 四段小标题与 `primer-data.js` 同源。注：`check-conformance.mjs` **只打印 ✗/! 行**，✓ 行不显示，所以 `primer/README`、`primer/数据`、`primer/入口` 三条无法从输出里逐条抄；间接证据 = 本轮 conformance 从"缺 primer 数据/入口/README"变为 **28/38**，与同样具备这三项的 `rett-workbench` 完全同分同失败项 |

## 3. 家族一致性明细（`npm run audit:loop` 与 `npm run audit`）

**audit:loop（EXIT=0，15 pass / 6 skip / 0 fail）**，skip 逐条原因：

| skip 项 | 原因（脚本原文摘要） | 是否需要本轮处理 |
|---|---|---|
| `data-dir` | 尚无「资料目录」能力（pickDirectory / setDataRoot / `/root` 写入端点皆无） | 否，M0 骨架阶段 |
| `patient-create` | 尚无患者/档案功能面（无创建入口、无 `/profiles` 路由、无建表） | 否，M3 |
| `schema-words` | 无 `schema/` 目录（M3 未开始） | 否，M3 |
| `trial-chain` | 本仓无临床试验后端且 `research/` 无试验快照 | 否，本项目不做试验匹配 |
| `trial-snapshot` | `no clinical snapshot found` | 否，同上 |
| `ui-parity` | 还没有 `prototypes/v0.2` 或 `public/` | 否，M5 |

**conformance（`npm run audit`：EXIT=1，28/38 通过 · 8 失败 · 2 待人工）**——8 条失败与同族样板完全一致：

| 失败项 | 归属 | 结合证据 |
|---|---|---|
| `version/lib` 缺 `lib/version.js` | 脚手架结构（M2） | `rett-workbench` 同项失败 |
| `panel/单一来源` 缺 `lib/layout.js` | 脚手架结构（M2） | `rett-workbench` 同项失败 |
| `panel/customFrame` 无 `customFrame: true` | 同上 | `rett-workbench` 同项失败 |
| `check/单测` 检查链缺 `node --test` | 脚手架 `package.json`（本轮不许改门禁链） | `rett-workbench` 同项失败 |
| `docs/DEV-PLAN` | 文档（本轮 13 件之外） | `rett-workbench` 同项失败 |
| `docs/强约束` 缺 `DEV-REQUIREMENTS-<日期>.md` | 文档（同上） | `rett-workbench` 同项失败 |
| `ui/外壳入口` 界面只在 `prototypes/v0.1` | M5（G2 签认后才提升 `public/`） | `rett-workbench` 同项失败 |
| `ui/外壳自绘` `lib/client.js` 自绘卡片且无 UI_ENTRY | M5 | `rett-workbench` 同项失败 |

> **我没有为了让 `npm run audit` 变绿去动 `scripts/`、`lib/`、`package.json` 检查链**——那是脚手架与后续里程碑的活，而且本轮任务明确禁止改门禁。
> 结论按实写：**conformance 未通过，8 条失败全部为里程碑项且与同族样板一致**。

## 4. 通用验收矩阵（模板 ID 逐条结论）

| ID | 层级 | 操作和预期 | 真实结果 | 证据 | 结论 |
|---|---|---|---|---|---|
| ACC-00 | 静态 | `dsh-wb-cli audit` 无 fail | 未跑该 CLI（本机未装）；等价脚本 `node scripts/check-conformance.mjs .` 跑出 8 fail（均为里程碑项，见 §3） | `npm run audit` | **失败（已知，见 §3）** |
| ACC-01 | 静态 | 语法/包合同/清单 | `node --check dsh/index.js`、`node --check lib/client.js`、`check-workbench-package.mjs` 全过 | `npm run check` EXIT=0 | **通过** |
| ACC-02 | 集成 | 代表业务链与迁移/主体隔离 | 原型层：两套档案切换整页联动不串档（CDP S1/S2）；**无业务后端** | CDP S1/S2 | **部分（仅原型层）** |
| ACC-03 | 包 | 从 tgz 安装，版本/hash 一致 | 未打包未安装 | — | **未验证** |
| ACC-04 | UI | 已安装列表→左侧入口→业务页 | 未接入 Desktop | — | **未验证** |
| ACC-05 | UI | 无会话可用、所选布局、原生会话 | 未接入 | — | **未验证** |
| ACC-06 | UI | 一级/二级页与配置弹窗逐项对照 | 原型层：6 页签 + 6 个整页路由全部可开（CDP N1/A1–A10） | CDP | **部分（原型层通过）** |
| ACC-07 | UI | 窄容器/大字/翻面/趋势/键盘 | 390 与 1440 零横向溢出；3 档字号；翻面 rect 不变；趋势单点不连线；Tab 可达（原生 button） | CDP W1/W2、T2、M5–M9、R1–R3 | **通过（Chromium 下）** |
| ACC-08 | 跨页 | 单一事实新增后各页一致 | 原型层：指标目录单一源（`metricGroups`+`metrics`），指标卡与一图秀同源；切档案后各页同步 | CDP S1、M1 | **通过（原型层）** |
| ACC-09 | 文件 | 预览/解析/确认/导出真实格式 | **一期不做导入导出** | — | **不适用** |
| ACC-10 | 外部 | API/MCP/cron 链路 | **零外部请求**（CDP B4：全部请求 file:// 或 data:） | CDP B4 | **不适用（有意零外链）** |
| ACC-11 | UI | UI 确认版本与实际实现对应 | 版本 chip = `v0.1.0`，三处版本一致；指纹见 §0 | `chrome --dump-dom`、`check-version-literal` | **通过** |
| ACC-12 | — | 重启恢复记录 | 原型无持久化（设置只在内存） | — | **未验证** |
| ACC-13 | — | 纠正/删除后缓存失效、主体隔离 | 原型无缓存层；档案切换隔离已验证 | CDP S1/S2 | **部分** |
| ACC-14 | — | 可选记忆服务离线 | 未接记忆服务 | — | **不适用** |
| ACC-15 | — | 资料目录/会话双状态 | 未实现 | — | **未验证** |
| ACC-16 | — | 快速切换丢弃旧状态 | 切档案清空翻面状态（CDP S2） | CDP S2 | **通过（原型层）** |
| ACC-17 | — | 渐进披露、错误不隐藏 | 设置面板可展开；空态文案区分"尚无记录" | 原型人工查看 | **部分（未做用户测试）** |
| ACC-18 | — | 外部字段来源/时效可追溯 | 每条化验/筛查带来源与日期；疾病概要每条来源带 `kind` 与页码状态 | `SOURCES-LEDGER.md`、CDP P8 | **通过（原型层）** |
| ACC-19 | — | 长列表滚到中段标题仍可见 | 整页视图顶栏 `sticky`；表格 `th` sticky | 原型人工查看 | **通过（原型层）** |
| ACC-20–ACC-31 | — | 设置/凭据/发布/原生 Agent 面板 | 未接入 Desktop；无凭据；未发布；未接原生面板 | — | **未验证 / 不适用** |

## 5. 限制与需要用户完成的事

1. **G2 签认**：`docs/PROTOTYPE-REVIEW.md` §6 空着，需要开发者（或家长代表）当场点一遍再签。
2. **医学措辞审校**：疾病概要四段的事实性表述由我负责，**没有医生过目**。
3. **装机验收**（ACC-03–ACC-05）：需要 DSH Desktop 环境，且要到 M5 把界面提升到 `public/` 之后才有意义。
4. **空窗口空态（C3）未实测**：两套档案造不出自然空窗口（`PROTOTYPE-REVIEW.md` D1）。
5. **真实设备未测**：只测 Chromium 桌面 + CDP 模拟 390/1440；Safari / iOS / 安卓 / 读屏软件未测。
