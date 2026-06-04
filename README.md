# MOOC 数据分析与管理系统

这是一个基于 React、Ant Design、Node.js、Express 和 MySQL 的课程数据分析与管理系统。

系统用于展示和管理本地 MySQL 数据库 `mooc` 中的两张表：

- `courses_clean`：课程数据表
- `comments_clean`：评论数据表

前端负责页面展示、图表分析和增删改查操作；后端负责连接 MySQL，并向前端提供 API。

## 功能

- 数据分析首页：展示课程总数、评论总数、评分、参与人数、学校排行和评分分布。
- 问题分析页：展示报告中的 6 个分析问题、结论和对应图表。
- 课程数据页：查询、新增、编辑、删除课程数据。
- 评论数据页：查询、新增、编辑、删除评论数据。
- 字段配置页：展示前端已映射的 MySQL 字段。
- 分析结论页：说明系统当前数据来源和连接方式。

## 项目结构

```txt
.
├─ src/                 # React 前端代码
├─ public/              # 静态资源和报告图片
├─ mooc-backend/        # Node.js + Express 后端
├─ package.json         # 前端依赖和命令
└─ README.md
```

## 前端启动

在项目根目录执行：

```bash
npm install
npm run dev
```

前端访问地址：

```txt
http://127.0.0.1:5173
```

## 后端启动

进入后端目录：

```bash
cd mooc-backend
npm install
npm start
```

后端 API 地址：

```txt
http://127.0.0.1:3001
```

测试接口：

```txt
http://127.0.0.1:3001/api/test
```

## 数据库配置

后端通过 `mooc-backend/.env` 读取数据库配置。该文件不会提交到 Git 仓库，因为里面包含数据库密码。

示例：

```env
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=mooc
PORT=3001
```

## API 接口

课程接口：

```txt
GET    /api/courses
POST   /api/courses
PUT    /api/courses/:id
DELETE /api/courses/:id
```

评论接口：

```txt
GET    /api/comments
POST   /api/comments
PUT    /api/comments/:id
DELETE /api/comments/:id
```

统计接口：

```txt
GET /api/dashboard/summary
```

## 常用命令

前端检查：

```bash
npm test
npm run lint
npm run build
```

后端测试：

```bash
cd mooc-backend
npm test
```

## GitHub

远程仓库：

```txt
https://github.com/uchi-57/mooc-data-system
```

更新代码后可以执行：

```bash
git add .
git commit -m "说明这次改了什么"
git push
```
