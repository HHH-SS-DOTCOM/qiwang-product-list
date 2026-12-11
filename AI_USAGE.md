# AI 使用说明

记录本项目开发过程中使用的 AI 工具、主要提示词以及对 AI 生成结果的手动修改。

## 1. 使用的工具

- AI 编程助手：用于生成初始项目骨架、Express 路由、Vue 组件及文档初稿。
- Node.js / npm / curl：用于本地安装依赖、初始化 SQLite 数据库和验证接口返回。
- 浏览器开发者工具与无头浏览器：用于核对页面布局、Network 请求、弹窗交互和异常状态展示。

## 2. 关键 Prompt

### 目录与数据库边界

> 生成一个前后端分离项目结构，根目录下平级放置 `frontend/`、`backend/`、`database/`。SQLite 数据库放在 `database/products.db`，不要放进 `backend/` 内部。后端连接数据库时基于 `__dirname` 计算路径并支持 `DB_PATH` 覆盖，表不存在或无数据时自动执行 `database/init.sql`。

### 表结构与接口约定

> 设计 `products` 表，包含 `id`、`name`、`code`、`category`、`summary`、`description`、`highlights`、`target_users`、`icon_type`、`created_at` 字段。`database/init.sql` 使用 `CREATE TABLE IF NOT EXISTS` 和 `INSERT OR IGNORE` 写入 3 条产品数据。实现 `GET /api/products`、`GET /api/products/:id` 和 `GET /api/health`，其中 `highlights` 出库时解析为数组。

### 前端页面与状态处理

> 用 Vue 3 + Vite + Tailwind CSS 实现产品列表页，所有产品信息必须从 `GET /api/products` 读取，前端不写产品文案也不写本地假数据兜底。需要包含加载骨架屏、请求失败重试态、空数据态，以及点击卡片后的详情弹窗（支持 ESC 和点击遮罩关闭）。

## 3. 对 AI 产出的修改

1. **移除前端本地兜底数据**：初版代码在接口请求 `catch` 中加入了默认产品数组作为兜底，违反“产品数据不能写在前端”的要求且会掩盖接口异常。改为请求失败直接进入错误态并提供重试按钮。
2. **修复骨架屏渐变动画不可见问题**：初版 CSS 使用 `background-repeat: no-repeat` 配合位移动画，导致渐变块移出容器后骨架条呈现空白。补充了底色并改为 `background-repeat: repeat-x`。
3. **区分请求超时与组件卸载取消**：初版把所有 `AbortError` 统一显示为连接失败。修改 `frontend/src/api/product.js` 和 `App.vue`，区分超时和主动取消，组件卸载取消时不再触发错误态。
4. **修正单端口模式下的 SPA 回落路由**：初版使用 `app.get('*', ...)` 返回 `index.html`，会把不存在的 `/api/*` 请求也返回成 HTML。改为正则 `app.get(/^\/(?!api\/).*/, ...)`，确保未匹配的 API 路径正常返回 JSON 格式的 404。
5. **修正 `DB_PATH` 相对路径基准与 `--inspect` 只读逻辑**：初版 `db.js` 使用 `path.resolve(process.env.DB_PATH)`，在 `backend/` 目录下启用相对路径会指向错误位置；改为 `path.resolve(REPO_ROOT, process.env.DB_PATH)`。同时将 `seed.js --inspect` 改为严格只读打开，避免检查命令误创建或修改数据库文件。
6. **处理依赖兼容与锁文件可移植性**：
   - 将 `better-sqlite3` 升级至 `^12.11.1` 以兼容 Node 20~24 预编译包，避免本地运行报 ABI 版本不匹配。
   - 使用官方 npm 源重生成 `package-lock.json`，去掉镜像源地址和平台裁剪问题，并在 `package.json` 中补充 `allowScripts` 配置以兼容 npm 11+。
7. **调整视觉配色与页面文案**：将第二张卡片默认的蓝紫渐变改为更贴合工业软件风格的琥珀色，去掉页面中多余的调试标签和技术栈说明文案，卡片底部改为展示接口返回的适用对象。
8. **核对产品业务内容**：按包装印刷行业实际业务校对了 3 款产品的介绍、特性标签与适用对象，删除 AI 自行补充的未经核实的数据指标。

## 4. 验收记录

- 数据库：`cd backend && npm run db:inspect` 确认 `database/products.db` 包含 3 条产品记录。
- 接口：`GET /api/products` 返回 `200`、`code=0`、`total=3`、`highlights` 为数组；`GET /api/health` 返回 `connected`。
- 前端数据来源：检索 `frontend/src` 与 `frontend/index.html` 中产品名称及代号，命中数为 0；浏览器 Network 仅发起一次 `GET /api/products`。
- 响应式与交互：桌面端（1440px）与移动端（390px）均无横向滚动，卡片等高，弹窗展示完整字段且支持 ESC 关闭，控制台无报错。
