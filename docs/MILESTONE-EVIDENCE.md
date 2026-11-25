# MILESTONE-EVIDENCE · 小胆宝 AlgsPal v0.1

> 规则：**没有证据不算完成**。本文件逐里程碑登记 ①交付物 ②验证命令与关键输出原文 ③未验证项及原因。
> 所有输出均为 2026-11-25 在本机真实执行所得（Windows / Node v24.22.1 / Chrome headless=new）。**未跑过的不写结果。**

## M1 · 调研与需求（文档层）

**交付物**：`docs/USER-RESEARCH.md`、`docs/BRIEF.md`、`docs/SCENARIOS.md`、`docs/DIFF-MATRIX.md`、`docs/SPEC.md`、`research/PRIMER-DRAFT.md`、`research/SOURCES-LEDGER.md`

**证据（可回指的具体条目）**

| 要求 | 落在哪 | 关键内容 |
|---|---|---|
| 证据分层 + 缺口 + 0 访谈声明 | `USER-RESEARCH.md` §0/§4/§5 | §0 六行表格把"访谈 0 次 / 问卷 0 份 / 社群语料未做 / 医生 0 次 / 现场 0 次"逐项写死 |
| 6–10 条场景 | `SCENARIOS.md` | **10 条**（一期 8 + 二期 2），每条五层（场景/模块/字段/交互/验收）落地表 |
| ≥3 条 ALGS 特有差异 | `DIFF-MATRIX.md` | **5 条**：D1 瘙痒/黄疸两列并置、D2 共病 5 轨道矩阵、D3 生长营养双轨 + 测量方式拆组、D4 化验可比组、D5 遗传只存原文不算风险 |
| G1 草案（含出口句登记） | `SPEC.md` §4.1 | 明写取 36 号 §2.2 **非肿瘤第二句**（"按受累器官与病情轻重排列"） |
| 来源台账（含弃用留痕） | `SOURCES-LEDGER.md` §1/§3 | 9 条入库 + **4 条弃用**（FDA accessdata 三个 404、mirum IR 429、lcgdbzz 403） |

**未验证**：全部用户画像为推导（零访谈），已在文档里逐条标【推断】。

## M2 · 原型 v0.1（代码层）

**交付物**：`prototypes/v0.1/index.html`（106,609 B / 2,059 行）、`demo-data.js`（22,016 B / 295 行）、`primer-data.js`（23,775 B / 290 行）、`scripts/probe-algs-cdp.mjs`（35,989 B / 627 行，本仓新增，不改任何既有门禁）

**文件指纹（SHA-256 前 24 位）**

```
prototypes\v0.1\index.html    sha256=f67d7d650bae68130591da9f  bytes=106609 lines=2059
prototypes\v0.1\demo-data.js  sha256=1648d98790d2085f2e1e0c5c  bytes=22016  lines=295
prototypes\v0.1\primer-data.js sha256=f97d240a6aff51ab51b3f7ae bytes=23775  lines=290
scripts\probe-algs-cdp.mjs    sha256=32dc3c5238935ce635694c2a  bytes=35989  lines=627
```

**版本四处一致**：`VERSION=0.1.0` / `package.json version=0.1.0` / `demo-data.js meta.version=0.1.0` / 页面 chip 渲染 `v0.1.0`（`chrome --dump-dom` 读到 `id="verChip"` 文本为 `v0.1.0`）。

## M3 · 自检三门（任务指定的三条命令，原文输出）

### ① `npm run check`

```
EXIT=0
✓ 无底本残留（扫了 40 个文件，25 条词表）
SKIP no clinical snapshot found under ...\alagille-workbench
✓ 链接断言：49 项结构 + 未联网，47 通过，0 失败
✓ 患者可见文案红线：扫描 4 个文件，8 条禁词规则，0 命中
✓ 随包文件占位符 = 0（扫描 20 个文件 / 5 条模式）
SKIP 资料目录闸门：尚无「资料目录」能力 …
SKIP 临床试验闸门：本仓尚无临床试验后端 …
SKIP 患者档案闸门：尚无患者/档案功能面 …
SKIP 无 schema 目录（M3 未开始）
SKIP ui-parity：还没有 prototypes/v0.2 或 public/（M0 骨架阶段）…
✓ 路由前缀同源：M0 骨架阶段（尚未拆分 lib/identity.js / src/client.js），跳过
```

> 说明：`check` 里 `SKIP` 不是"通过"。上述 5 个 skip 的原因是**能力尚未实现**（资料目录/患者档案/schema/主体/试验），属 M3–M5；`ui-parity` 需 `public/`，属 M5。

### ② `npm run audit:loop`

```
EXIT=0
✓ agent-pane-contract    原生 AI 面板静态契约
✓ assertion-strength     断言强度（不许只写存在不写判据）
✓ choice-limit           选择上限一致性
· data-dir               资料目录闸门（… M0 骨架阶段跳过 …）
✓ derivative-leftovers   底本残留扫描
✓ host-contract          宿主合同（businessWidth 0.25–0.7 硬上限）
· patient-create         患者档案闸门（… M0 骨架阶段跳过 …）
✓ placeholder-free       占位符自由（发布包不许留未替换占位符）
✓ primer-links           疾病概要指南原件链接
✓ probe-coverage         探针覆盖（每条判据都要有探针）
✓ route-prefix           UI 路由前缀同源
· schema-words           判读列禁词 + 冻结 sha256 账本（无 schema 目录（M3 未开始））
✓ smoke-activate         激活烟测（apply() + 宿主 7 条校验）
✓ static-refs            静态引用完整性
· trial-chain            临床试验四段 / 裁剪证据（… M0–M4 …）
✓ trial-matching         35 号试验匹配（分母行 + pct 守卫）
· trial-snapshot         临床快照 JSONL/SQLite 一致性（no clinical snapshot found …）
· ui-parity              ui-parity（public/ 与原型定点移植）（… M0 骨架阶段 …）
✓ version-literal        页面版本字面量与服务端同源
✓ wording                患者可见文案红线
✓ workbench-package      装包合同（能否装进宿主）

15 pass / 6 skip / 0 fail（共 21）
结论：无 fail。skip 项按各自 reason 判定（缺能力/未到阶段），不是"已通过"。
```

> 对比基线（本轮开工时）：14 pass / 7 skip / 0 fail。**`primer-links` 由 skip 变为 pass**，是本轮实际新增的覆盖。

### ③ `node scripts/check-primer-links.mjs`

```
EXIT=0
PASS  L13 landscape 固定出口 ✓
…
✓ 链接断言：49 项结构 + 未联网，47 通过，0 失败
```

其中 L13 是本项目最关键的断言：landscape 段的 `points` 里同时含
「不代表任何一项适合你」「需要问你的医生」与登记口径「按受累器官与病情轻重排列」——
因为没有 `ordering.mode=source-order` 分支参与，**是走的正路（有固定排序语句），不是降级通过**。

## M4 · 浏览器自检（真实执行，带数字）

### 4.1 `chrome --headless=new --dump-dom file:///…/prototypes/v0.1/index.html`

```
CHROME EXIT=0
URL  = file:///E:/Development/xyb-dsh-插件生态/alagille-workbench/prototypes/v0.1/index.html
DOM chars   = 119492
title       = 小胆宝 AlgsPal · 阿拉杰里综合征家长工作台（原型 v0.1.0）
tab buttons = 6
metric cards= 8
chart svg   = 1
primer entry= 10        （data-primer-open 出现次数，含属性与模块选择器字符串）
version chip= v0.1.0
mgroups     = 3
inert attrs = 16
```

### 4.2 `node scripts/probe-algs-cdp.mjs`（CDP 直连，55 条断言）

```
✓ CDP 断言：55 条，55 通过，0 失败
  页面：E:\Development\xyb-dsh-插件生态\alagille-workbench\prototypes\v0.1\index.html
EXIT=0
```

分组与关键实测量（原文摘录）：

```
B1-B4   两套数据文件加载；两套合成档案；primer 四段 id 顺序正确；
        零外链：3 条请求全部是 file:// 或 data:（外部请求 0 条）
V1-V4   版本 chip 形如 v0.1.0；版本 chip 在首屏可见（rect 落在视口内）；
        页签 6 项；5 个业务页签标题齐全（①–⑤）
M1-M9   指标卡分 3 组；初始 aria-pressed 全 false；transform-style=preserve-3d；
        未翻面时背面带 inert；翻面前后 rect 完全一致（固定高度 172px）；
        翻面用 matrix3d；翻一张不影响其他卡；翻面后隐藏面 inert 切换；回翻复原
C1-C6   图 role=img + aria「按自身范围绘制」；图上写明「不可比」与全期 min–max；
        图例给全期范围（3 条线）；只标末点（标签数 3 = 有连线的序列数 3）；
        关治疗条后 path 的 d 完全不变、泳道消失；切「近 3 个月」点数 9→8
R1-R3   单点写「只有 1 次记录，暂不连线」；单点序列 path=0 / label=0；
        卧位身长与站位身高在图例里是两条独立线（4 条）
S1-S2   切到档案 B 后整页联动（出现「小舟」、A 的「小满」不再出现）；翻面状态被清空
A1-A10  整页视图：背景锁；返回+关闭双入口；标题=复诊准备清单；压入 #page=visit-prep；
        面板高 868px；宿主滚不动（0→0）；Esc 一层一退（depth=0）；
        焦点回触发元素；滚动位置保持 400px；深链 #page=screen-detail 刷新后 depth=1
P1-P10  「?」入口 2 个（顶栏+首页状态卡）都可见；aria 说明四段；可开；
        四段顺序=定义›医学资料规范和指南情况›目前治疗全景概要›发展趋势；
        面板高占视口 96.4%；双入口；history 6→7；来源链接 23 条全 https；
        趋势段无禁词（扫 16 条）；Esc 收起且焦点回 [data-primer-open]
T1-T3   3 主题切换（背景色确实变化）；大字 --tz=1.15、正文 16.1px；减少动效时长 1e-06s
W1-W2   390 宽：6 页签 scrollWidth 全 = clientWidth（390/390 ×6）；
        1440 宽：6 页签全相等（1425/1425 或 1440/1440）
N1-N2   6 个页签都有实质内容（最少 423 字）；整轮 0 条未捕获异常
```

**本轮被断言抓出并当场修掉的 4 个真缺陷**（不是"跑一遍就绿"）：

| # | 断言 | 抓到的现象 | 根因 | 修法 |
|---|---|---|---|---|
| 1 | `A6` 背景滚不动 | `window.scrollBy(0,300)` 把文档从 0 推到 300 | 只给 `html` 加了 `overflow:hidden`；隐藏溢出**不等于**禁止程序化滚动 | 再加 body `position:fixed` + `--pv-lock-y` 抵消当前滚动量 |
| 2 | `A9` 滚动位置保持 | 关闭后 scrollY=0（点开前 400） | 解除 pin 的那一帧里 `scrollTo` 被布局丢弃 | 摘类后同步 `scrollTo` + `rAF` + 60ms 兜底 |
| 3 | `A10` 深链 | 同文档只改 hash 不重新引导，depth=0 | 探针自身的假象（同文档导航） | 探针先 `about:blank` 再进 hash 地址 |
| 4 | `P2` 入口 aria | 两个入口里第二个没有 `aria-label` | primer 模块只接管 `querySelector` 命中的第一个按钮 | 给动态生成的两个入口都写 `aria-label` |

> 另修掉一个探针自身的转义 bug：模板字符串里的 `/^https:\/\//` 在外层求值时 `\/` 被折叠成 `/`，页面收到 `/^https:///` 抛 SyntaxError。改成 `indexOf('https://') === 0`。

## M5 · 家族一致性（`npm run audit`，**未通过，如实登记**）

```
EXIT=1
28/38 通过 · 8 失败 · 2 待人工
```

8 条失败（全部为里程碑/脚手架项）：

```
✗ version/lib        缺少 lib/version.js
✗ panel/单一来源     缺少 lib/layout.js
✗ panel/customFrame  lib/layout.js 里没有 customFrame: true
✗ check/单测         检查链缺少这一项（… check-workbench-package.mjs …）
✗ docs/DEV-PLAN      缺 docs/DEV-PLAN.md
✗ docs/强约束        缺 docs/DEV-REQUIREMENTS-<日期>.md
✗ ui/外壳入口        界面只在 prototypes/v0.1 里，没提升到 public/，外壳也没有 UI_ENTRY
✗ ui/外壳自绘        lib/client.js 自己在画业务卡片，且没有 iframe UI_ENTRY
```

**对照证据（同族样板跑同一脚本）**：

```
cd rett-workbench && node scripts/check-conformance.mjs .
EXIT=1
28/38 通过 · 8 失败 · 2 待人工
（8 条与上表逐字相同）
```

即：本仓与已交付的 `rett-workbench` 处于**同一家族基线**，差异为 0 条。
我没有为了让它变绿去改 `scripts/`、`lib/`、或 `package.json` 的检查链——本轮任务明确禁止改门禁，且这些是 M2/M3/M5 的活。

## 未验证清单（汇总，逐条给原因）

| # | 项 | 原因 |
|---|---|---|
| 1 | DSH Desktop 装机与真机加载（ACC-03/04/05） | 未打包、未安装；本轮无装机授权 |
| 2 | `npm run audit` 全绿 | 8 条里程碑项；与同族样板一致（见 M5） |
| 3 | 家族官方探针 `probe-page-view.mjs` / `probe-disease-primer.mjs` | 本仓未安装 `puppeteer-core`，脚本退出码 2；改用自研 CDP 探针（口径更严：多测零外链/主题；少测家族 P9 排版极差） |
| 4 | 空窗口空态（C3） | 两套合成档案在 3 个月窗内每个指标都至少 1 条记录，造不出自然空窗口 |
| 5 | 真实设备（Safari / iOS / 安卓 / 读屏软件） | 只测 Chromium 桌面 + CDP 模拟 390/1440 |
| 6 | 独立模型设计 review（`docs/DESIGN-REVIEW.md`） | 未执行，模板保持空白 |
| 7 | 医学措辞审校 | 无医生参与 |
| 8 | 用户可用性 | 零访谈（`USER-RESEARCH.md` §0） |

## 浏览器层实测（验收方补齐，2026-11-25）

家族官方探针 `probe-page-view` / `probe-disease-primer` 依赖 `puppeteer-core`，本机无该依赖（exit 2）。
为不让"浏览器层"继续空着，本仓加入 **零依赖 CDP 探针** `scripts/probe-cdp-universal.mjs`
（Node 内置 `child_process` + 全局 `WebSocket`，自动找 Chrome、临时 profile、跑完清理）。

```bash
node scripts/probe-cdp-universal.mjs              # 正测
node scripts/probe-cdp-universal.mjs --self-test  # 反向对照：空壳夹具必须报 FAIL
```

**实测结果：`SUMMARY pass=11 fail=0 total=11`**

| 断言 | 内容 | 实测 |
|---|---|---|
| B1 | 页面能打开且 JS 执行 | DOM 渲染 2257 字符正文 |
| B2 | 零外部网络请求 | 零外部 http(s) 请求 |
| B3 | 无 ES module import / 无 fetch( | 无 ES module import、无 fetch( |
| B4 | 五个以上一级页签 | 6 个页签：home,itch,growth,screen,meds,primer |
| B5 | 指标卡 preserve-3d 与卡高 | preserve-3d 存在；卡高 170 |
| B6 | 一图秀有真实 svg 图表 | 图表 svg=9 path=11 circle=33 |
| B7 | 整页视图 history 导航 | history.length=2，pushState 与 history.back 均存在 |
| B8 | 减少动效下曲线仍可见 | 减少动效生效；可见 path 8/11 |
| B9 | 两档宽度无整页横向溢出 | 390 宽：scrollWidth=390 ≤ clientWidth=390 |
| B9 | 两档宽度无整页横向溢出 | 1440 宽：scrollWidth=1440 ≤ clientWidth=1440 |
| B10 | 版本 chip 可见 | 版本 chip 可见：v0.1.0 |

**诚实边界（不许读成"官方探针已过"）**：
1. 自研探针 ≠ 官方 A1–A10 / P1–P8 细则；官方探针仍未跑。
2. 探针只验**结构**，不验**交互状态切换**（如两套档案切换不串档仍属"未点击走查"）。
3. 390 / 1440 是 CDP 设备模拟，不是真机。
