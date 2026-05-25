# Post Editor · 自媒体多版本对比工具

一个为自媒体写作者打造的「历史版本对比」工具。包含两个子项目：

- `post-history` — Java 17 + Spring Boot 3 + MySQL 的后端，记录每一次文章正文与图片链接的改动。
- `post-editor` — React 18 + Vite 前端，提供编辑器与并排差异对比页面。

> 红色 = 已删除的文字；绿色 = 新增的文字。

## 目录结构

```
.
├── post-history/   # Java 后端
└── post-editor/    # React 前端
```

## 一、启动后端（post-history）

### 1. 准备 MySQL

```sql
CREATE DATABASE post_history
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;
```

数据库连接配置在 [application.yml](post-history/src/main/resources/application.yml) 中，默认：

```
url:      jdbc:mysql://localhost:3306/post_history
username: root
password: root
```

如果本地账号密码不同，修改 `application.yml` 对应字段即可。Hibernate 会自动建表
（`ddl-auto: update`），无需手动执行 `schema.sql`。

### 2. 运行

需要本机装有 JDK 17+ 和 Maven 3.8+。

```bash
cd post-history
mvn spring-boot:run
```

服务启动在 http://localhost:8080 。

### 3. 主要 API

| 方法 | 路径 | 说明 |
| ---- | ---- | ---- |
| GET  | `/api/articles` | 列出所有文章（带版本数） |
| POST | `/api/articles` | 创建文章（同时保存首个版本） |
| GET  | `/api/articles/{id}` | 获取文章元信息 |
| POST | `/api/articles/{id}/versions` | 追加新版本 |
| GET  | `/api/articles/{id}/versions` | 列出所有版本 |
| GET  | `/api/articles/versions/{versionId}` | 获取指定版本 |

请求体示例：

```json
{
  "title": "我的第一篇文章",
  "content": "今天的天气真好，我们去公园散步吧。",
  "summary": "一次轻松的散步",
  "images": [
    { "url": "https://example.com/a.jpg", "caption": "公园", "position": 0 }
  ]
}
```

## 二、启动前端（post-editor）

需要 Node.js 18+。

```bash
cd post-editor
npm install
npm run dev
```

打开 http://localhost:5173 。

Vite 开发服务器已配置代理，所有 `/api/**` 请求将转发到 `http://localhost:8080`，
因此无需额外处理跨域。

### 页面

- `/`          文章列表首页，可进入编辑器或对比页
- `/editor`    新建文章
- `/editor/:id` 编辑/保存新版本（侧栏显示历史版本与图片链接）
- `/compare/:id` 选择两个版本并排对比：
  - 左侧下拉选择「旧版本」，右侧选择「新版本」
  - 中间表格两列并排展示，删除的文字标红，新增的文字标绿
  - 下方显示两个版本各自的图片链接与缩略图

## 三、工作流示例

1. 打开首页 → 点击「新建文章」。
2. 输入标题、正文、可选的图片链接后点「创建文章」。
3. 继续修改正文后点「保存新版本」，侧栏会累计新的版本条目。
4. 点「版本对比」进入对比页，下拉选择任意两个时间点，即可看到并排差异。
