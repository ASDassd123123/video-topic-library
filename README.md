# 各大平台视频选题库（开源）

> 覆盖 **抖音 / B站 / 小红书 / 视频号 / 快手** 的短视频选题素材库，支持按平台、分类、标签、状态筛选与关键词搜索，内置一批可直接参考的示例选题，并附后台管理页面。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D16-green.svg)](#快速开始)

## ✨ 功能

- **多平台选题**：一份选题同时标注适用平台，方便按分发渠道挑选。
- **多维筛选**：按平台、分类、标签、拍摄状态组合过滤，关键词搜索标题 / 切入点 / 标签。
- **后台管理**：新增、编辑、删除选题，改动实时写入数据文件。
- **零依赖运行**：后端仅使用 Node 内置模块，无需 `npm install`，clone 下来即可启动。
- **响应式界面**：电脑大屏与手机端均可浏览，卡片与宽表自适应。

## 📂 目录结构

```
video-topic-library/
├── data/
│   └── topics.json          # 内置示例选题（数据持久化）
├── public/
│   ├── index.html           # 前台选题浏览页
│   ├── admin.html           # 后台管理页
│   ├── css/style.css        # 全局样式
│   └── js/
│       ├── app.js           # 前台逻辑
│       └── admin.js          # 后台逻辑
├── server/
│   └── index.js             # 后端服务 + REST API + 静态托管
├── docs/
│   └── CONTRIBUTING.md      # 贡献指南与字段说明
├── package.json
├── LICENSE
└── README.md
```

## 🚀 快速开始

环境要求：Node.js 16 及以上。

```bash
# 1. 克隆仓库
git clone https://github.com/ASDassd123123/video-topic-library.git
cd video-topic-library

# 2. 启动（无需安装依赖）
node server/index.js
```

打开浏览器访问：

- 前台选题库：<http://localhost:3000>
- 后台管理：<http://localhost:3000/admin.html>

也可以使用 npm 脚本：

```bash
npm start
```

## 🔌 API 一览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/topics` | 查询选题，支持 `platform`、`category`、`tag`、`status`、`q` 参数 |
| GET | `/api/topics/:id` | 获取单条选题详情 |
| GET | `/api/meta` | 返回平台、分类、标签等可选枚举 |
| POST | `/api/topics` | 新增选题（自动生成 id） |
| PUT | `/api/topics/:id` | 编辑选题 |
| DELETE | `/api/topics/:id` | 删除选题 |

查询示例：

```bash
# 查 B站上的知识科普类选题
curl "http://localhost:3000/api/topics?platform=B站&category=知识科普"

# 关键词搜索「新能源汽车」
curl "http://localhost:3000/api/topics?q=新能源汽车"
```

## 🗂️ 选题字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | string | 唯一编号，后端自动生成 |
| `title` | string | 选题标题 |
| `platforms` | string[] | 适用平台 |
| `category` | string | 分类（知识科普 / 教程干货 / 专业展示 / 招生宣传 / 人物故事 / 剧情vlog / 热点挑战 / 行业解读） |
| `tags` | string[] | 标签 |
| `summary` | string | 选题切入点 / 一句话说明 |
| `angle` | string | 建议拍法 / 脚本方向 |
| `duration` | string | 建议时长 |
| `difficulty` | string | 难度：简单 / 中等 / 较难 |
| `status` | string | 待拍摄 / 已拍摄 |
| `author` | string | 提交人（可选） |
| `createdAt` | string | 创建日期 `YYYY-MM-DD` |

完整字段定义见 [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)。

## 🧩 可扩展方向

- 接入 SQLite / MySQL 等数据库，支持更大数据量与多人协作。
- 增加选题收藏、评分、发布排期日历与数据统计看板。
- 按账号定位（如职教招生、专业科普）内置更多垂类选题模板。
- 配合 GitHub Pages 或静态部署，提供纯前端只读版本。

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源，可自由使用、修改与分发，请保留原始版权声明。

## 🤝 贡献

欢迎补充选题与完善功能，详见 [贡献指南](docs/CONTRIBUTING.md)。
