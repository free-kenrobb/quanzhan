# 全栈任务管理 (quanzhan)

一个简洁的全栈任务管理 Web 应用，使用 Node.js + Express 后端和原生 HTML/CSS/JS 前端构建。

A clean full-stack task management web application built with a Node.js + Express backend and a plain HTML/CSS/JS frontend.

## 项目结构 (Project Structure)

```
quanzhan/
├── backend/              # 后端 Node.js/Express API
│   ├── server.js         # 主服务入口
│   ├── package.json
│   └── test/
│       └── api.test.js   # API 测试
├── frontend/             # 前端静态文件
│   ├── index.html        # 主页面
│   ├── style.css         # 样式表
│   └── app.js            # 前端逻辑
├── package.json
└── README.md
```

## 功能特性 (Features)

- ✅ 创建、查看、更新、删除任务（完整 CRUD）
- ✅ 标记任务完成 / 未完成
- ✅ 内联编辑任务标题
- ✅ 按状态过滤（全部 / 未完成 / 已完成）
- ✅ 一键清除所有已完成任务
- ✅ RESTful JSON API

## 快速开始 (Quick Start)

### 安装依赖 (Install Dependencies)

```bash
cd backend
npm install
```

### 启动后端 (Start Backend)

```bash
npm start
# 或 cd backend && node server.js
# API 运行于 http://localhost:3000
```

### 打开前端 (Open Frontend)

在浏览器中直接打开 `frontend/index.html`，或使用任意静态文件服务器：

```bash
# 示例：使用 Python
cd frontend
python3 -m http.server 8080
# 访问 http://localhost:8080
```

## API 端点 (API Endpoints)

| 方法   | 路径               | 说明         |
|--------|--------------------|--------------|
| GET    | `/api/tasks`       | 获取所有任务 |
| GET    | `/api/tasks/:id`   | 获取单个任务 |
| POST   | `/api/tasks`       | 创建新任务   |
| PUT    | `/api/tasks/:id`   | 更新任务     |
| DELETE | `/api/tasks/:id`   | 删除任务     |
| GET    | `/api/health`      | 服务健康检查 |

## 运行测试 (Run Tests)

```bash
npm test
# 或 cd backend && npm test
```

## 技术栈 (Tech Stack)

- **后端**: Node.js, Express, CORS
- **前端**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **数据存储**: 内存存储（In-memory）
