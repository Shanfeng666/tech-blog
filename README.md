# 技术手账

一个静态个人技术博客站点，用来记录、分类、归档和整理技术内容。它不需要 npm、不需要数据库，直接用浏览器就能运行。

## 启动方式

方式一：直接双击打开 `index.html`。

方式二：在当前目录运行本地服务：

```bash
python -m http.server 4173 --bind 127.0.0.1
```

然后访问：

```text
http://127.0.0.1:4173/
```

如果要使用“直接保存到本地资料库文件”，推荐用 Chrome 或 Edge，并优先通过本地服务访问。

## 文件作用

- `index.html`：页面结构，包含导航、文章库、专题归档、文章阅读页、写作台和本地资料库操作区。
- `styles.css`：页面样式，负责布局、响应式适配、浅色/深色主题、文章卡片和编辑表单。
- `app.js`：核心逻辑和默认数据，负责文章渲染、搜索筛选、分类归纳、写作保存、本地资料库读写、导入导出。
- `assets/knowledge-cover.png`：首页封面图。
- `README.md`：当前说明文档。

## 功能模块

- 文章库：展示全部文章，支持关键词搜索、分类筛选、状态筛选、排序和标签筛选。
- 专题归档：按分类组织文章，用来快速回顾某一类技术内容。
- 文章阅读页：展示文章正文、元信息、标签和自动目录。
- 写作台：新增、编辑、删除文章，自动估算阅读时间。
- 本地资料库：绑定一个 JSON 文件，之后保存文章可直接同步到这个本地文件。
- 导入/导出：保留 JSON 导入导出能力，适合迁移、备份、跨浏览器使用。
- 主题切换：右上角按钮可切换浅色/深色主题。

## 数据在哪里

默认文章数据在 `app.js` 的 `seedPosts` 数组里。

运行后，你在页面里新增或编辑的文章会先写入浏览器缓存：

```text
localStorage key: tech-blog.posts.v1
```

如果你绑定了本地资料库文件，数据还会写入你选择的 JSON 文件。资料库文件格式如下：

```json
{
  "version": 1,
  "updatedAt": "2026-06-12T00:00:00.000Z",
  "posts": []
}
```

导入功能兼容两种格式：上面的资料库格式，或者旧版的纯文章数组格式。

## 日常使用流程

首次使用：

1. 打开网站。
2. 进入“写作台”。
3. 点击“保存到本地”或“另存资料库”。
4. 选择一个本地 JSON 文件，例如 `tech-blog-library.json`。
5. 之后点击“保存文章”，文章会同时保存到浏览器缓存和这个本地资料库文件。

继续写作：

1. 进入“写作台”。
2. 在“编辑文章”下拉框选择已有文章，或者点击“新稿”。
3. 填写标题、分类、专题、标签、状态、摘要和正文。
4. 点击“保存文章”。

打开已有资料库：

1. 进入“写作台”。
2. 点击“打开资料库”。
3. 选择之前保存的 `tech-blog-library.json`。
4. 页面会加载文件里的文章，并将其设为当前资料库。

备份或迁移：

- 点击“导出”可以下载当前文章 JSON。
- 点击“导入”可以导入之前导出的 JSON。
- 导入/导出不会被本地资料库功能替代，它们适合做额外备份。

## 数据多了怎么管理

当前最推荐的管理方式是：

- 浏览器缓存只作为快速恢复和临时缓存。
- 本地资料库 JSON 作为长期主数据源。
- 定期用“导出”生成备份文件。
- 图片、附件、大型代码压缩包不要直接塞进正文，放到 `assets/` 或其他文件夹里，在正文里写相对路径链接。

当文章越来越多时，建议按这些字段保持规范：

- `category`：大类，例如“源码阅读”“工程实践”“论文笔记”。
- `series`：专题，例如“TinyTorch 深读”“训练系统”。
- `tags`：细粒度关键词，例如“CUDA”“Autograd”“Profiler”。
- `status`：整理状态，例如“草稿”“持续更新”“已整理”。

这样即使文章数量增长，搜索、筛选和归档也仍然清楚。几百篇以内，单个 JSON 资料库很轻便；如果以后增长到几千篇或包含大量长文，可以再升级成“每篇文章一个 Markdown/JSON 文件 + 索引文件”的结构。

## 部署到 GitHub Pages

推荐把 `tech-blog` 目录里的内容作为一个独立仓库的根目录上传到 GitHub。也就是说，GitHub 仓库根目录应直接包含：

```text
index.html
styles.css
app.js
README.md
.nojekyll
assets/
data/
```

不要把整个 `E:\newbuild` 作为网站仓库上传，否则 GitHub Pages 的根目录不会直接找到 `index.html`。

### 第一次部署

1. 在 GitHub 新建一个仓库，例如 `tech-blog`。
2. 在本地执行：

```bash
cd E:\newbuild\tech-blog
git init
git add .
git commit -m "Deploy tech blog"
git branch -M main
git remote add origin https://github.com/<你的用户名>/tech-blog.git
git push -u origin main
```

3. 打开 GitHub 仓库页面。
4. 进入 `Settings` -> `Pages`。
5. `Build and deployment` 选择 `Deploy from a branch`。
6. `Branch` 选择 `main`，目录选择 `/root`，然后保存。
7. 等待 GitHub Pages 部署完成。

### 如何访问

如果仓库名是 `tech-blog`，访问地址通常是：

```text
https://<你的用户名>.github.io/tech-blog/
```

如果你把仓库命名为 `<你的用户名>.github.io`，它会变成用户主页站点，访问地址通常是：

```text
https://<你的用户名>.github.io/
```

项目站点推荐使用第一种：`https://<你的用户名>.github.io/tech-blog/`。

## 每次怎么更新内容

线上站点的公开文章来自：

```text
data/posts.json
```

推荐更新流程：

1. 本地启动网站：

```bash
cd E:\newbuild\tech-blog
python -m http.server 4173 --bind 127.0.0.1
```

2. 访问：

```text
http://127.0.0.1:4173/
```

3. 进入“写作台”。
4. 点击“打开资料库”，选择 `E:\newbuild\tech-blog\data\posts.json`。
5. 新增或编辑文章。
6. 点击“保存文章”，内容会写回 `data/posts.json`。
7. 提交并推送：

```bash
git add data/posts.json
git commit -m "Update blog posts"
git push
```

8. 等待 GitHub Pages 自动重新部署。

如果你改了页面样式或功能，也一起提交对应文件：

```bash
git add index.html styles.css app.js README.md assets data
git commit -m "Update site"
git push
```

注意：在 GitHub Pages 线上页面里点击“保存文章”只会写到你当前电脑选择的本地文件，不会自动提交到 GitHub。要让别人访问到新内容，必须把更新后的 `data/posts.json` push 到 GitHub 仓库。
