# Schema 冻结契约（小杰宝 AlagillePal · 阿拉杰里综合征 · 罕见病 R3 #05）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`2a4dc2e65b2ed9ac6103b01e6dc4f0ec27f02d1e6f64940006fa955b9331f872`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何主观判断类、综合评分推算类或入选资格类列名；JAG1/NOTCH2 基因检测原文、小叶间胆管稀少病理与五项主要特征仅原话照录。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
