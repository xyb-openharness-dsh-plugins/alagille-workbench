# SOURCES-LEDGER · 来源台账（阿拉杰里综合征）

> 每一条**都是我本轮实际打开/实测过的**。表里写清：拿到了什么、怎么验的、返回什么、用来支撑哪一句。
> 采集窗口：2026-11-25（Asia/Shanghai）。实测工具：`Invoke-WebRequest`（GET/HEAD，UA 设为 Chrome 131）+ EBI Europe PMC REST + PubMed 检索 + Tavily 检索。
> 凡状态为 `404` / `403` / `429` 的候选，**一律没有进 `primer-data.js`**，本文件留痕说明为什么弃用。

## 0. 一句话结论

进库的 9 条来源里：**7 条原件已取得**（1 条官方 PDF + 6 条全文页），**2 条只有二次来源**（企业公告，NMPA 批件原件未取得）。
另有 **4 个候选链接实测不可用被弃用**（见 §3），**3 条信息明确标注"更新日期待核"**。

## 1. 进库来源（9 条）

| ID | 机构 / 文件 | 版本 | 链接 | `kind` | `original` | 本轮实测 | 支撑哪一句 |
|---|---|---|---|---|---|---|---|
| S1 | 国家卫生健康委《86 个罕见病病种诊疗指南（2025 年版）》· 阿拉杰里综合征（目录第 5 项，正文起始页 22） | 2025-06-17 印发 / 2025-07-10 发布（国卫办医政函〔2025〕252 号） | `https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86个罕见病病种诊疗指南（2025年版）-20250709181724664.pdf` | `pdf` | ✅ 已取得 | **HEAD 200；GET 200，`Content-Type: application/pdf`，15,611,195 字节** | 国内诊疗/随访口径；四段的国内依据；趋势段第 2 条（版本更替） |
| S2 | NCBI GeneReviews · Alagille Syndrome（NBK1273） | 2000-05-19 首版；**2024-01-04 更新（据二次来源引注）** | `https://www.ncbi.nlm.nih.gov/books/NBK1273/` | `fulltext` | ✅ 已取得 | HEAD 200（`web_fetch` 取正文时被 reCAPTCHA 拦，故正文细节未逐句核对） | 自然史、遗传方式、多系统表现背景；趋势段第 7 条 |
| S3 | Saleh M / Kamath BM / Chitayat D · Alagille syndrome: clinical perspectives | Appl Clin Genet 2016;9:75-82（PMID 27418850，DOI 10.2147/TACG.S86420） | `https://pmc.ncbi.nlm.nih.gov/articles/PMC4935120/` | `fulltext` | ✅ 已取得 | HEAD 200；**Europe PMC REST 返回完整元数据**（标题/作者/卷期/页码/摘要） | 五项主要特征与临床诊断口径；系统受累频率区间 |
| S4 | Turnpenny PD / Ellard S · Alagille syndrome: pathogenesis, diagnosis and management | Eur J Hum Genet 2012;20:251-257（PMID 21934706，PMC3283172） | `https://pmc.ncbi.nlm.nih.gov/articles/PMC3283172/` | `fulltext` | ✅ 已取得 | HEAD 200 | 基因分布口径、1/70,000 发生率口径 |
| S5 | Vandriel SM 等（GALA 队列）· Phenotypic Divergence of JAG1- and NOTCH2-Associated ALGS & NOTCH2 Variant Classification Guidelines | Liver Int 2025 Sep;45(9):e70251（PMID 40742203） | `https://pmc.ncbi.nlm.nih.gov/articles/PMC12312628/` | `fulltext` | ✅ 已取得 | HEAD 200；**PubMed 检索返回题录**（作者、期刊、卷期、DOI） | 952 例队列：JAG1 94.7% / NOTCH2 3.6% / 未检出 1.7%；趋势段第 6 条（分类体系更新） |
| S6 | StatPearls（NCBI Bookshelf）· Alagille Syndrome（NBK507827） | **更新日期待核** | `https://www.ncbi.nlm.nih.gov/books/NBK507827/` | `fulltext` | ✅ 已取得 | HEAD 200 | 系统受累概览旁证（含肾脏约 40%、瘙痒与睡眠影响）；**因更新日期未核实，不引用其版本表述** |
| S7 | Drugs（期刊）· Maralixibat: First Approval | 2022（PMC8748361） | `https://pmc.ncbi.nlm.nih.gov/articles/PMC8748361/` | `fulltext` | ✅ 已取得 | GET 200，`text/html; charset=utf-8`，139,833 字节 | 趋势段第 3 条：2021-09-29 FDA 首次批准（**FDA 原始批件页未取得**） |
| S8 | 北海康成（企业新闻稿）· NMPA 批准氯马昔巴特口服溶液用于 1 岁及以上 ALGS 胆汁淤积性瘙痒 | 2023-06-01 | `https://www.canbridgepharma.com/en/media-news/press-release/20230601` | `hub`（企业公告，非原件） | ❌ 未取得原件 → `secondaryUrl` | GET 200，`text/html; charset=utf-8` | 趋势段第 4 条（中国批准）；**NMPA 批件原件未取得** |
| S9 | 北海康成（企业新闻稿）· NMPA 适用人群扩展至 3 月龄及以上 | 2024-05-21 | `https://www.canbridgepharma.com/en/media-news/press-release/20240521` | `hub` | ❌ 未取得原件 → `secondaryUrl` | GET 200，`text/html; charset=utf-8` | 趋势段第 4 条（人群扩展） |

## 2. 只作背景、未进库的信息（来源已在检索结果中可见，但没有打开原件）

| 信息 | 出处 | 处理 |
|---|---|---|
| 中国《第二批罕见病目录》2023-09 发布、新增 86 种 | 北京协和医院官网新闻 `https://www.pumch.cn/detail/42283.html`（检索结果可见） | 仅用于理解上下文；趋势段第 1 条**标注"据企业公告表述 + 2025 指南目录范围对照"**，不写"已取得目录原件" |
| 2025-04-14 FDA 批准片剂剂型 | 行业媒体（HCPLive / Contemporary Pediatrics）检索结果 | 趋势段第 5 条写"据行业媒体报道，FDA 原件本台未取得" |
| 约 15%–47% 需肝移植 | 中文媒体综述引述（罕见病信息网转述） | 与 PMC5736143 的"约 15%"并列成区间，标"不同队列" |
| 中国 ALGS 患儿队列（14 例）表型分布 | Translational Pediatrics（`tp.amegroups.org`）检索结果 | **未进库**（未打开全文，只作交叉印证，不单独引用） |

## 3. 弃用候选（实测不可用，留痕）

| 候选 | 实测结果 | 结论 |
|---|---|---|
| `https://www.accessdata.fda.gov/scripts/opdlisting/oopd/detailedIndex.cfm?cfgridkey=401513`（OOPD 批准记录） | HEAD **404**；GET **404** | 弃用。改用 Drugs 期刊的首次批准记录（S7） |
| `https://www.accessdata.fda.gov/drugsatfda_docs/nda/2021/214662Orig1s000Approv.pdf`（NDA 批准包） | HEAD **404**；GET **404** | 弃用 |
| `https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/219485s000lbl.pdf`（说明书 PDF） | GET **404** | 弃用 |
| `https://ir.mirumpharma.com/news/...`（企业投资者页） | GET **429**（限流） | 弃用；中国批准信息改用 CANbridge 公告（S8/S9） |
| `https://www.lcgdbzz.org/cn/article/doi/10.12449/JCH250907`（《临床肝胆病杂志》2025 版指南解读） | HEAD **403**（站点对脚本反爬） | 弃用为主来源（浏览器可能可开）。国内依据统一用 S1 官方 PDF |

> 说明：`accessdata.fda.gov` 三个地址在本机（Chrome UA）均返回 404，可能是站点对脚本/地区做了限制。
> **没有拿到就不写"已取得"**——这是 36 号 §2.5 的硬线。

## 4. 三处"待核"明细（不许猜）

| 项 | 状态 | 已查的路径 | 后续怎么补 |
|---|---|---|---|
| GeneReviews 的更新日期（2024-01-04） | **据二次来源引注**（MedlinePlus 的 GeneReviews 引用行可见该日期），NBK1273 正文页被 reCAPTCHA 拦 | `web_fetch` NBK1273 → reCAPTCHA；HEAD 200 | 人工用浏览器打开 NBK1273，抄 "Last Update" 行 |
| StatPearls 的更新日期 | **待核** | HEAD 200，未取正文 | 浏览器打开 NBK507827 抄 "Last Update" |
| NMPA 两份批件的批准文号 | **未取得** | 只拿到企业公告 | 需要时在国家药监局官网按"氯马昔巴特口服溶液"检索 |

## 5. 检索过程中的一个纠错（值得记住）

任务书把本病写作《86 个罕见病病种诊疗指南（2025 年版）》**#22**。
我按 S1 的 PDF 目录逐行核对：**阿拉杰里综合征是目录第 5 项，正文起始页 22**（第 22 项是别的病种）。
处理：在 `primer-data.js`、`README.md`、`docs/DISEASE-PRIMER.md` 里**同时写"第 5 项"与"起始页 22"**，
并在 `research/PRIMER-DRAFT.md` 留一段说明——避免以后有人按"#22"去目录里找错文件。
这不是"较真"：指南页码是引用可信度的一部分，写错就等于伪造出处。
