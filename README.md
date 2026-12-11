# 企望产品列表

前后端分离的产品列表应用，技术栈为 Vue 3 + Express + SQLite。页面展示的 3 款产品数据全部存储在 SQLite 数据库中，前端通过 `GET /api/products` 实时获取并渲染。

| 项目 | 说明 |
| --- | --- |
| 在线预览 | http://122.152.250.223:8091 |
| 源码仓库 | https://github.com/HHH-SS-DOTCOM/qiwang-product-list |
| 产品列表接口 | `GET /api/products` |
| 健康检查接口 | `GET /api/health` |

## 页面预览

| 列表页 | 详情弹窗 |
| --- | --- |
| ![列表页](docs/screenshot-list.png) | ![详情弹窗](docs/screenshot-detail.png) |

移动端视图（390px）：

![移动端](docs/screenshot-mobile.png)

## 技术栈

- 前端：Vue 3、Vite 6、Tailwind CSS 4
- 后端：Node.js 20+、Express 4
- 数据库：SQLite（`better-sqlite3`）

## 目录结构

```text
qiwang-product-list/
├── frontend/
│   ├── src/
│   │   ├── api/product.js
│   │   ├── components/
│   │   │   ├── ProductCard.vue
│   │   │   └── ProductModal.vue
│   │   ├── App.vue
│   │   ├── main.js
│   │   └── style.css
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/products.js
│   │   ├── app.js
│   │   ├── db.js
│   │   └── seed.js
│   ├── .env.example
│   └── package.json
├── database/
│   ├── init.sql
│   └── products.db
├── docs/
├── README.md
├── AI_USAGE.md
└── .gitignore
```

前端、后端、数据库三个目录彼此独立，数据库文件位于仓库根目录 `database/` 下，未放在 `backend/` 目录内部。

## 本地启动

环境要求：Node.js >= 20（已在 Node 20 / 22 / 24 下验证），npm >= 9。

### 1. 启动后端

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Windows PowerShell / CMD 可用 `copy .env.example .env` 代替 `cp`。生产模式运行 `npm start`。

后端默认监听 `4000` 端口，启动后可用以下命令验证：

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/products
```

### 2. 启动前端

新开一个终端窗口：

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

浏览器打开 `http://localhost:5173`。

`frontend/.env` 中的 `VITE_API_BASE_URL` 本地开发时保持为空即可，`vite.config.js` 会自动将 `/api` 请求代理到 `http://localhost:4000`。若后端端口不同，可通过环境变量 `BACKEND_ORIGIN` 指定代理目标。

### 3. 单端口运行（可选）

如果希望由后端统一托管前端静态文件：

```bash
cd frontend && npm install && npm run build
cd ../backend && npm install && npm start
```

后端检测到 `frontend/dist/index.html` 存在时，会自动托管静态资源，直接访问 `http://localhost:4000` 即可，前端请求走同源 `/api/products`。

## 数据库说明

- 数据库文件：`database/products.db`
- 初始化 SQL：`database/init.sql`
- 路径解析：`backend/src/db.js` 基于文件路径定位 `database/products.db`，不依赖启动命令所在目录；支持通过环境变量 `DB_PATH` 覆盖（相对路径以仓库根目录为基准）。
- 自动初始化：服务启动时如果 `products` 表不存在或记录数为 0，会自动执行 `database/init.sql` 建表并写入 3 条初始产品数据。

### 表结构（`products`）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | 主键 |
| `name` | TEXT NOT NULL | 产品名称 |
| `code` | TEXT NOT NULL UNIQUE | 产品代号 |
| `category` | TEXT NOT NULL | 产品分类 |
| `summary` | TEXT NOT NULL | 简介（卡片展示） |
| `description` | TEXT NOT NULL | 详细介绍（弹窗展示） |
| `highlights` | TEXT NOT NULL | 特性标签（JSON 字符串数组） |
| `target_users` | TEXT NOT NULL | 适用对象 |
| `icon_type` | TEXT NOT NULL | 图标类型（`erp` / `aps` / `paper`） |
| `created_at` | DATETIME | 创建时间（UTC） |

### 常用数据库命令

查看当前数据库记录（严格只读，不会修改库文件）：

```bash
cd backend && npm run db:inspect
```

或使用 `sqlite3` 命令行：

```bash
sqlite3 database/products.db "SELECT id, name, code FROM products;"
```

重建数据库：

```bash
rm database/products.db
cd backend && npm run seed
```

## 接口说明

### `GET /api/products`

返回全部产品列表，HTTP 200 示例：

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "企望WE企业管理软件",
      "code": "WE-ERP",
      "category": "互联网 ERP",
      "summary": "面向包装印刷企业的云端一体化管理平台，全流程精细化管控。",
      "description": "基于浏览器运行并支持云计算，免安装且支持 PC、平板、手机及 PDA 跨平台协同……",
      "highlights": ["浏览器免安装", "全流程精细化管理", "多终端PDA协同", "财务成本精准核算"],
      "target_users": "纸箱厂 / 纸板厂 / 彩盒厂 / 包装集团",
      "icon_type": "erp",
      "created_at": "2026-12-10 06:18:42"
    }
  ],
  "total": 3
}
```

### `GET /api/products/:id`

按 ID 查询单个产品。参数非法返回 `400`，未找到返回 `404`。

### `GET /api/health`

返回数据库连接状态与当前产品条数：

```json
{
  "status": "ok",
  "database": "connected",
  "products": 3,
  "uptime": 12,
  "timestamp": "2026-12-10T09:12:46.179Z"
}
```

### 错误响应

- 未匹配路由：`404 { "code": 404, "message": "接口不存在: ..." }`
- 服务端异常：`500 { "code": 500, "message": "服务器内部错误，请稍后重试" }`

## 部署说明

### 前后端分离部署

1. 后端（Render / Zeabur 等 Node 平台）：
   - Root Directory 留空（保持仓库根目录，避免读取不到上层的 `database/`）
   - Build Command：`cd backend && npm install`
   - Start Command：`node backend/src/app.js`
   - 环境变量：`PORT`（平台自动注入）、`CORS_ORIGIN`（前端域名，留空放行全部）、如需持久化磁盘可设 `DB_PATH`
2. 前端（Vercel 等静态平台）：
   - Root Directory：`frontend`
   - Build Command：`npm run build`
   - Output Directory：`dist`
   - 环境变量：`VITE_API_BASE_URL` 设为后端公网域名（末尾不带斜杠）

### 单机 / 单端口部署

先构建前端再启动后端即可通过同一端口同时提供页面与接口：

```bash
cd frontend && npm install && npm run build
cd ../backend && npm install && npm start
```

### 常见问题

- npm 11+ 安装 `better-sqlite3` 提示安装脚本被阻断：已在 `backend/package.json` 和 `frontend/package.json` 中配置 `allowScripts` 白名单。
- 修改 `VITE_API_BASE_URL` 后接口地址未生效：Vite 环境变量在构建期注入，修改后需重新执行 `npm run build` 或触发平台重新部署。
