const STORAGE_KEY = "tech-blog.posts.v1";
const THEME_KEY = "tech-blog.theme.v1";
const PUBLISHED_DATA_URL = "data/posts.json";
const HANDLE_DB_NAME = "tech-blog.file-handles.v1";
const HANDLE_STORE_NAME = "handles";
const LIBRARY_HANDLE_KEY = "library";

const seedPosts = [
  {
    id: "tinytorch-tensor-lifecycle",
    title: "TinyTorch 张量生命周期笔记",
    category: "源码阅读",
    series: "TinyTorch 深读",
    status: "持续更新",
    date: "2026-06-12",
    readTime: 8,
    tags: ["C++", "Tensor", "Autograd", "Memory"],
    summary: "从 Storage、TensorImpl、Tensor 三层切入，梳理一个张量从构造、共享存储到参与反向传播的路径。",
    body: `
## 入口
TinyTorch 的张量抽象可以拆成三层：底层内存、元信息对象、用户可见句柄。

## 生命周期
- \`Storage\` 管理原始数据和释放策略。
- \`TensorImpl\` 保存 shape、stride、dtype、device 等元信息。
- \`Tensor\` 作为轻量句柄在 API 之间传递。

## 需要继续追踪
- 拷贝构造是否只共享 \`TensorImpl\`。
- view 类操作是否复用同一块 \`Storage\`。
- AutogradMeta 的创建时机。

\`\`\`cpp
Tensor a = randn({2, 3});
Tensor b = a.reshape({3, 2});
auto c = b.sum();
c.backward();
\`\`\`

## 小结
先看所有权，再看元信息，再看梯度边。这样读张量代码时不会在 API 表层绕圈。
`
  },
  {
    id: "cuda-operator-debug-checklist",
    title: "CUDA 算子排查清单",
    category: "调试清单",
    series: "高性能计算",
    status: "已整理",
    date: "2026-06-08",
    readTime: 6,
    tags: ["CUDA", "Kernel", "Profiler"],
    summary: "把维度、内存访问、同步点、数值误差和性能剖析拆成可重复执行的检查步骤。",
    body: `
## 维度
- grid 和 block 是否覆盖全部元素。
- 边界判断是否和 flatten 逻辑一致。
- shape broadcast 是否已经在 CPU 侧规范化。

## 内存访问
- 连续访存优先。
- 避免非必要的 host-device 往返。
- 先确认 correctness，再做 shared memory 优化。

## 工具
\`\`\`bash
ncu --set full ./example
compute-sanitizer ./example
\`\`\`

## 经验
性能问题先看访存，再看 occupancy。数值问题先锁定最小输入，再对齐 CPU 参考实现。
`
  },
  {
    id: "training-log-template",
    title: "模型训练日志模板",
    category: "实验记录",
    series: "训练系统",
    status: "已整理",
    date: "2026-05-31",
    readTime: 5,
    tags: ["ML", "Experiment", "Reproducibility"],
    summary: "记录一次训练时必须保留的上下文：数据、代码版本、参数、指标曲线、异常和下一步判断。",
    body: `
## 基础信息
- 数据集版本
- 代码提交号
- 训练命令
- 随机种子
- 机器与 GPU 型号

## 指标
关注训练集和验证集的分叉位置。只看最终分数很容易漏掉过拟合和数据泄漏。

## 复盘
每次实验结束写三句话：做了什么，观察到什么，下一次改什么。
`
  },
  {
    id: "script-to-reproducible-pipeline",
    title: "从脚本到可复现流水线",
    category: "工程实践",
    series: "研发效率",
    status: "草稿",
    date: "2026-05-19",
    readTime: 7,
    tags: ["Build", "CI", "Workflow"],
    summary: "把临时脚本拆成参数、输入输出、日志、缓存和 CI 入口，让一次性工作变成团队资产。",
    body: `
## 判断标准
脚本被第二个人使用时，就要开始考虑可复现性。

## 改造顺序
- 参数集中到配置层。
- 输入输出路径显式化。
- 运行日志结构化。
- 中间产物可缓存。
- CI 中保留最小验证样例。

## 风险
不要一开始就做平台化。先让脚本稳定、可查、可重跑。
`
  },
  {
    id: "attention-paper-notes",
    title: "注意力机制读书笔记",
    category: "论文笔记",
    series: "深度学习基础",
    status: "已整理",
    date: "2026-04-27",
    readTime: 9,
    tags: ["Transformer", "Attention", "Paper"],
    summary: "从 query、key、value 的角色出发，把缩放点积注意力和多头注意力的直觉连到公式。",
    body: `
## 直觉
Query 表示当前位置想找什么，Key 表示每个位置能被怎样匹配，Value 表示匹配后取回的信息。

## 公式
\`\`\`text
Attention(Q, K, V) = softmax(QK^T / sqrt(d_k))V
\`\`\`

## 多头
多头注意力不是简单增加参数量，而是允许模型在不同子空间里学习不同关系。

## 记录
读论文时把每个符号都翻译成一句自然语言，公式就会从墙变成路。
`
  }
];

const state = {
  posts: seedPosts,
  view: "library",
  query: "",
  category: "全部",
  status: "全部",
  tag: "",
  sort: "date-desc",
  selectedPostId: "",
  libraryFileHandle: null,
  libraryFileName: "",
  fileAccessSupported: false
};

const els = {
  body: document.body,
  searchInput: document.querySelector("#searchInput"),
  themeToggle: document.querySelector("#themeToggle"),
  coverMetrics: document.querySelector("#coverMetrics"),
  categoryFilters: document.querySelector("#categoryFilters"),
  articleList: document.querySelector("#articleList"),
  tagCloud: document.querySelector("#tagCloud"),
  seriesList: document.querySelector("#seriesList"),
  topicBoard: document.querySelector("#topicBoard"),
  articleMeta: document.querySelector("#articleMeta"),
  articleContent: document.querySelector("#articleContent"),
  toc: document.querySelector("#toc"),
  statusFilter: document.querySelector("#statusFilter"),
  sortSelect: document.querySelector("#sortSelect"),
  focusTopic: document.querySelector("#focusTopic"),
  focusCount: document.querySelector("#focusCount"),
  editorForm: document.querySelector("#editorForm"),
  postSelect: document.querySelector("#postSelect"),
  postTitle: document.querySelector("#postTitle"),
  postCategory: document.querySelector("#postCategory"),
  postSeries: document.querySelector("#postSeries"),
  postTags: document.querySelector("#postTags"),
  postStatus: document.querySelector("#postStatus"),
  postDate: document.querySelector("#postDate"),
  postSummary: document.querySelector("#postSummary"),
  postBody: document.querySelector("#postBody"),
  categoryOptions: document.querySelector("#categoryOptions"),
  newPostButton: document.querySelector("#newPostButton"),
  openLibraryButton: document.querySelector("#openLibraryButton"),
  saveLocalButton: document.querySelector("#saveLocalButton"),
  saveAsButton: document.querySelector("#saveAsButton"),
  deleteButton: document.querySelector("#deleteButton"),
  exportButton: document.querySelector("#exportButton"),
  importButton: document.querySelector("#importButton"),
  importInput: document.querySelector("#importInput"),
  storageStatus: document.querySelector("#storageStatus"),
  toast: document.querySelector("#toast")
};

init();

async function init() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") document.documentElement.dataset.theme = "dark";

  bindEvents();
  state.posts = await loadInitialPosts();
  render();
  loadPostIntoEditor(state.posts[0]?.id || "");
  initFileAccess();
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) {
      switchView(viewLink.dataset.viewLink);
      return;
    }

    const articleButton = event.target.closest("[data-open-post]");
    if (articleButton) {
      openArticle(articleButton.dataset.openPost);
      return;
    }

    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton) {
      state.category = categoryButton.dataset.category;
      state.tag = "";
      renderLibrary();
      return;
    }

    const tagButton = event.target.closest("[data-tag]");
    if (tagButton) {
      state.tag = state.tag === tagButton.dataset.tag ? "" : tagButton.dataset.tag;
      renderLibrary();
    }
  });

  els.searchInput.addEventListener("input", (event) => {
    state.query = event.target.value.trim().toLowerCase();
    renderLibrary();
  });

  els.statusFilter.addEventListener("change", (event) => {
    state.status = event.target.value;
    renderLibrary();
  });

  els.sortSelect.addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderLibrary();
  });

  els.themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme === "dark" ? "dark" : "";
    localStorage.setItem(THEME_KEY, nextTheme);
  });

  els.postSelect.addEventListener("change", (event) => loadPostIntoEditor(event.target.value));
  els.newPostButton.addEventListener("click", clearEditor);
  els.deleteButton.addEventListener("click", deleteSelectedPost);
  els.openLibraryButton.addEventListener("click", openLocalLibrary);
  els.saveLocalButton.addEventListener("click", saveCurrentLibraryToLocalFile);
  els.saveAsButton.addEventListener("click", saveLibraryAs);
  els.exportButton.addEventListener("click", exportPosts);
  els.importButton.addEventListener("click", () => els.importInput.click());
  els.importInput.addEventListener("change", importPosts);
  els.editorForm.addEventListener("submit", saveEditorPost);
}

async function loadInitialPosts() {
  const cachedPosts = loadCachedPosts();
  if (cachedPosts) return cachedPosts;
  return loadPublishedPosts();
}

function loadCachedPosts() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function loadPublishedPosts() {
  try {
    const response = await fetch(PUBLISHED_DATA_URL, { cache: "no-store" });
    if (!response.ok) throw new Error("Cannot load published posts");
    const payload = await response.json();
    const posts = normalizeLibraryPosts(payload);
    return posts.length ? posts : seedPosts;
  } catch {
    return seedPosts;
  }
}

async function persistPosts(options = {}) {
  persistPostsToCache();
  if (options.writeFile) {
    await writeLibraryIfPossible();
  }
}

function persistPostsToCache() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.posts));
  } catch {
    showToast("浏览器缓存空间不足，请保存到本地资料库文件");
  }
}

async function initFileAccess() {
  state.fileAccessSupported =
    typeof window.showOpenFilePicker === "function" && typeof window.showSaveFilePicker === "function";

  if (!state.fileAccessSupported) {
    updateStorageStatus("当前浏览器不支持直接写入本地文件，可继续使用导入/导出备份。");
    els.openLibraryButton.disabled = true;
    els.saveAsButton.disabled = true;
    return;
  }

  const storedHandle = await getStoredLibraryFileHandle();
  if (storedHandle) {
    state.libraryFileHandle = storedHandle;
    state.libraryFileName = storedHandle.name || "已绑定资料库";
  }
  updateStorageStatus();
}

function updateStorageStatus(message = "") {
  if (message) {
    els.storageStatus.textContent = message;
    return;
  }

  if (state.libraryFileHandle) {
    els.storageStatus.textContent = `已绑定：${state.libraryFileName}。保存文章时会同步写入这个本地资料库文件。`;
    return;
  }

  if (state.fileAccessSupported) {
    els.storageStatus.textContent = "未绑定本地文件。点击“保存到本地”或“另存资料库”后，后续保存文章会自动同步。";
  } else {
    els.storageStatus.textContent = "当前浏览器不支持直接写入本地文件，可继续使用导入/导出备份。";
  }
}

async function openLocalLibrary() {
  if (!state.fileAccessSupported) {
    showToast("当前浏览器不支持直接打开本地资料库文件");
    return;
  }

  try {
    const [handle] = await window.showOpenFilePicker({
      multiple: false,
      types: getLibraryFileTypes()
    });
    const file = await handle.getFile();
    const text = await file.text();
    const parsed = JSON.parse(text || "[]");
    state.posts = normalizeLibraryPosts(parsed);
    state.selectedPostId = "";
    state.libraryFileHandle = handle;
    state.libraryFileName = handle.name || "tech-blog-library.json";
    await storeLibraryFileHandle(handle);
    persistPostsToCache();
    render();
    loadPostIntoEditor(state.posts[0]?.id || "");
    updateStorageStatus();
    showToast("资料库已打开");
  } catch (error) {
    if (error?.name !== "AbortError") showToast("打开资料库失败，请检查 JSON 格式");
  }
}

async function saveCurrentLibraryToLocalFile() {
  if (!state.fileAccessSupported) {
    exportPosts();
    showToast("当前浏览器不支持直接写文件，已改为导出 JSON");
    return;
  }

  if (!state.libraryFileHandle) {
    await saveLibraryAs();
    return;
  }

  await writeLibraryIfPossible(true);
}

async function saveLibraryAs() {
  if (!state.fileAccessSupported) {
    exportPosts();
    showToast("当前浏览器不支持直接写文件，已改为导出 JSON");
    return;
  }

  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: "tech-blog-library.json",
      types: getLibraryFileTypes()
    });
    state.libraryFileHandle = handle;
    state.libraryFileName = handle.name || "tech-blog-library.json";
    await storeLibraryFileHandle(handle);
    await writeLibraryIfPossible(true);
  } catch (error) {
    if (error?.name !== "AbortError") showToast("保存本地资料库失败");
  }
}

async function writeLibraryIfPossible(showSuccess = false) {
  if (!state.libraryFileHandle) return false;

  try {
    const hasPermission = await verifyFilePermission(state.libraryFileHandle, "readwrite");
    if (!hasPermission) {
      showToast("没有本地资料库写入权限");
      return false;
    }
    await writeLibraryToHandle(state.libraryFileHandle);
    updateStorageStatus();
    if (showSuccess) showToast("已保存到本地资料库");
    return true;
  } catch {
    showToast("写入本地资料库失败，请尝试另存资料库");
    return false;
  }
}

async function writeLibraryToHandle(handle) {
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(buildLibraryPayload(), null, 2));
  await writable.close();
}

function buildLibraryPayload() {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    posts: state.posts
  };
}

function normalizeLibraryPosts(value) {
  const rawPosts = Array.isArray(value) ? value : value?.posts;
  if (!Array.isArray(rawPosts)) throw new Error("Invalid library file");
  return rawPosts.map(normalizePost).filter(Boolean);
}

function getLibraryFileTypes() {
  return [
    {
      description: "Tech Blog JSON",
      accept: {
        "application/json": [".json"]
      }
    }
  ];
}

async function verifyFilePermission(handle, mode) {
  if (!handle.queryPermission || !handle.requestPermission) return true;
  const options = { mode };
  if ((await handle.queryPermission(options)) === "granted") return true;
  return (await handle.requestPermission(options)) === "granted";
}

async function openHandleStore() {
  if (typeof indexedDB === "undefined") return null;
  return new Promise((resolve) => {
    const request = indexedDB.open(HANDLE_DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(HANDLE_STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  });
}

async function getStoredLibraryFileHandle() {
  const db = await openHandleStore();
  if (!db) return null;
  return new Promise((resolve) => {
    const request = db.transaction(HANDLE_STORE_NAME, "readonly").objectStore(HANDLE_STORE_NAME).get(LIBRARY_HANDLE_KEY);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => resolve(null);
  });
}

async function storeLibraryFileHandle(handle) {
  const db = await openHandleStore();
  if (!db) return;
  return new Promise((resolve) => {
    const request = db.transaction(HANDLE_STORE_NAME, "readwrite").objectStore(HANDLE_STORE_NAME).put(handle, LIBRARY_HANDLE_KEY);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
  });
}

function render() {
  renderChrome();
  renderLibrary();
  renderTopics();
  renderEditorOptions();
}

function renderChrome() {
  const categories = groupBy(state.posts, "category");
  const tags = unique(state.posts.flatMap((post) => post.tags)).length;
  const totalReadTime = state.posts.reduce((sum, post) => sum + Number(post.readTime || 0), 0);
  const topCategory = [...categories.entries()].sort((a, b) => b[1].length - a[1].length)[0];

  els.coverMetrics.innerHTML = [
    metricTemplate(state.posts.length, "文章"),
    metricTemplate(categories.size, "分类"),
    metricTemplate(tags, "标签"),
    metricTemplate(totalReadTime, "分钟")
  ].join("");

  els.focusTopic.textContent = topCategory?.[0] || "暂无";
  els.focusCount.textContent = `${topCategory?.[1].length || 0} 篇笔记`;
}

function renderLibrary() {
  const categories = ["全部", ...unique(state.posts.map((post) => post.category))];
  els.categoryFilters.innerHTML = categories
    .map((category) => {
      const active = state.category === category ? " active" : "";
      return `<button class="filter-chip${active}" type="button" data-category="${escapeAttr(category)}">${escapeHtml(category)}</button>`;
    })
    .join("");

  const posts = getFilteredPosts();
  els.articleList.innerHTML = posts.length
    ? posts.map(articleCardTemplate).join("")
    : `<div class="empty-state">没有匹配的文章</div>`;

  renderTagCloud();
  renderSeriesList();
  renderEditorOptions();
  renderChrome();
}

function getFilteredPosts() {
  const q = state.query;
  const posts = state.posts.filter((post) => {
    const queryText = [post.title, post.summary, post.category, post.series, post.status, post.tags.join(" ")]
      .join(" ")
      .toLowerCase();
    const matchesQuery = !q || queryText.includes(q);
    const matchesCategory = state.category === "全部" || post.category === state.category;
    const matchesStatus = state.status === "全部" || post.status === state.status;
    const matchesTag = !state.tag || post.tags.includes(state.tag);
    return matchesQuery && matchesCategory && matchesStatus && matchesTag;
  });

  return posts.sort((a, b) => {
    if (state.sort === "date-asc") return a.date.localeCompare(b.date);
    if (state.sort === "readTime") return Number(b.readTime) - Number(a.readTime);
    if (state.sort === "title") return a.title.localeCompare(b.title, "zh-CN");
    return b.date.localeCompare(a.date);
  });
}

function renderTagCloud() {
  const tags = unique(state.posts.flatMap((post) => post.tags));
  els.tagCloud.innerHTML = tags
    .map((tag) => {
      const active = state.tag === tag ? " active" : "";
      const count = state.posts.filter((post) => post.tags.includes(tag)).length;
      return `<button class="tag-pill${active}" type="button" data-tag="${escapeAttr(tag)}">${escapeHtml(tag)} · ${count}</button>`;
    })
    .join("");
}

function renderSeriesList() {
  const series = [...groupBy(state.posts, "series").entries()].filter(([name]) => name);
  const max = Math.max(1, ...series.map(([, posts]) => posts.length));
  els.seriesList.innerHTML = series
    .sort((a, b) => b[1].length - a[1].length)
    .map(([name, posts]) => {
      const width = Math.round((posts.length / max) * 100);
      return `
        <div class="series-item">
          <div>
            <strong>${escapeHtml(name)}</strong>
            <small>${posts.length} 篇</small>
          </div>
          <div class="series-progress" aria-label="${escapeAttr(name)} ${posts.length} 篇">
            <span style="width:${width}%"></span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderTopics() {
  const grouped = [...groupBy(state.posts, "category").entries()];
  els.topicBoard.innerHTML = grouped
    .map(([category, posts]) => {
      const tagCount = unique(posts.flatMap((post) => post.tags)).length;
      return `
        <section class="topic-section">
          <div class="topic-row">
            <h3>${escapeHtml(category)}</h3>
            <span class="topic-stat">${posts.length} 篇 / ${tagCount} 个标签</span>
          </div>
          <div class="topic-posts">
            ${posts
              .sort((a, b) => b.date.localeCompare(a.date))
              .map(
                (post) => `
                  <article class="mini-post">
                    <div>
                      <small>${escapeHtml(post.series || "未归入专题")}</small>
                      <h4>${escapeHtml(post.title)}</h4>
                      <small>${formatDate(post.date)} · ${post.readTime} 分钟</small>
                    </div>
                    <button class="read-link" type="button" data-open-post="${escapeAttr(post.id)}">打开</button>
                  </article>
                `
              )
              .join("")}
          </div>
        </section>
      `;
    })
    .join("");
}

function renderEditorOptions() {
  els.postSelect.innerHTML = [
    `<option value="">选择文章</option>`,
    ...state.posts
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((post) => `<option value="${escapeAttr(post.id)}">${escapeHtml(post.title)}</option>`)
  ].join("");

  els.categoryOptions.innerHTML = unique(state.posts.map((post) => post.category))
    .map((category) => `<option value="${escapeAttr(category)}"></option>`)
    .join("");

  if (state.selectedPostId) els.postSelect.value = state.selectedPostId;
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll(".view").forEach((node) => {
    node.classList.toggle("active", node.dataset.view === view);
  });
  document.querySelectorAll(".nav-item").forEach((node) => {
    node.classList.toggle("active", node.dataset.viewLink === view);
  });
  if (view === "topics") renderTopics();
  if (view === "editor") renderEditorOptions();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openArticle(id) {
  const post = state.posts.find((item) => item.id === id);
  if (!post) return;

  const statusClass = post.status === "草稿" ? "draft" : post.status === "持续更新" ? "live" : "";
  els.articleMeta.innerHTML = `
    <span class="status ${statusClass}">${escapeHtml(post.status)}</span>
    <h2>${escapeHtml(post.title)}</h2>
    <p>${escapeHtml(post.summary)}</p>
    <div class="article-meta-row">
      <small>${formatDate(post.date)}</small>
      <small>${escapeHtml(post.category)}</small>
      <small>${escapeHtml(post.series || "未归入专题")}</small>
      <small>${post.readTime} 分钟</small>
    </div>
    <div class="tag-row">
      ${post.tags.map((tag) => `<span class="tag-pill">${escapeHtml(tag)}</span>`).join("")}
    </div>
  `;

  const html = markdownToHtml(post.body);
  els.articleContent.innerHTML = html.content;
  els.toc.innerHTML = html.toc.length
    ? html.toc.map((item) => `<a href="#${item.id}">${escapeHtml(item.title)}</a>`).join("")
    : `<span class="empty-state">暂无目录</span>`;

  switchView("article");
}

function loadPostIntoEditor(id) {
  state.selectedPostId = id;
  const post = state.posts.find((item) => item.id === id);
  if (!post) {
    clearEditor();
    return;
  }

  els.postSelect.value = post.id;
  els.postTitle.value = post.title;
  els.postCategory.value = post.category;
  els.postSeries.value = post.series || "";
  els.postTags.value = post.tags.join(", ");
  els.postStatus.value = post.status;
  els.postDate.value = post.date;
  els.postSummary.value = post.summary;
  els.postBody.value = post.body.trim();
}

function clearEditor() {
  state.selectedPostId = "";
  els.editorForm.reset();
  els.postSelect.value = "";
  els.postDate.value = new Date().toISOString().slice(0, 10);
  els.postStatus.value = "草稿";
  els.postBody.value = "## 背景\n\n## 关键记录\n\n## 后续\n";
}

async function saveEditorPost(event) {
  event.preventDefault();
  const title = els.postTitle.value.trim();
  const body = els.postBody.value.trim();
  const category = els.postCategory.value.trim();
  const summary = els.postSummary.value.trim();
  if (!title || !body || !category || !summary) {
    showToast("标题、分类、摘要和正文不能为空");
    return;
  }

  const existing = state.posts.find((post) => post.id === state.selectedPostId);
  const nextPost = {
    id: existing?.id || slugify(title),
    title,
    category,
    series: els.postSeries.value.trim(),
    status: els.postStatus.value,
    date: els.postDate.value || new Date().toISOString().slice(0, 10),
    readTime: estimateReadTime(body),
    tags: els.postTags.value
      .split(/[,，]/)
      .map((tag) => tag.trim())
      .filter(Boolean),
    summary,
    body
  };

  if (existing) {
    state.posts = state.posts.map((post) => (post.id === existing.id ? nextPost : post));
  } else {
    state.posts = [nextPost, ...state.posts];
    state.selectedPostId = nextPost.id;
  }

  await persistPosts({ writeFile: Boolean(state.libraryFileHandle) });
  render();
  loadPostIntoEditor(nextPost.id);
  showToast(state.libraryFileHandle ? "文章已保存并同步到本地资料库" : "文章已保存到浏览器缓存");
}

async function deleteSelectedPost() {
  if (!state.selectedPostId) {
    showToast("请选择要删除的文章");
    return;
  }
  const post = state.posts.find((item) => item.id === state.selectedPostId);
  const confirmed = window.confirm(`删除《${post?.title || "当前文章"}》？`);
  if (!confirmed) return;
  state.posts = state.posts.filter((item) => item.id !== state.selectedPostId);
  state.selectedPostId = "";
  await persistPosts({ writeFile: Boolean(state.libraryFileHandle) });
  render();
  clearEditor();
  showToast(state.libraryFileHandle ? "文章已删除并同步到本地资料库" : "文章已删除");
}

function exportPosts() {
  const blob = new Blob([JSON.stringify(state.posts, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `tech-blog-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function importPosts(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      state.posts = normalizeLibraryPosts(parsed);
      state.selectedPostId = "";
      await persistPosts({ writeFile: Boolean(state.libraryFileHandle) });
      render();
      clearEditor();
      showToast(state.libraryFileHandle ? "导入完成并同步到本地资料库" : "导入完成");
    } catch {
      showToast("导入文件格式不正确");
    } finally {
      els.importInput.value = "";
    }
  };
  reader.readAsText(file);
}

function normalizePost(post) {
  if (!post || !post.title || !post.body) return null;
  return {
    id: post.id || slugify(post.title),
    title: String(post.title),
    category: String(post.category || "未分类"),
    series: String(post.series || ""),
    status: ["已整理", "持续更新", "草稿"].includes(post.status) ? post.status : "草稿",
    date: String(post.date || new Date().toISOString().slice(0, 10)),
    readTime: Number(post.readTime || estimateReadTime(post.body)),
    tags: Array.isArray(post.tags) ? post.tags.map(String) : [],
    summary: String(post.summary || ""),
    body: String(post.body)
  };
}

function articleCardTemplate(post) {
  const statusClass = post.status === "草稿" ? "draft" : post.status === "持续更新" ? "live" : "";
  return `
    <article class="article-card">
      <div>
        <div class="card-top">
          <small>${escapeHtml(post.category)}</small>
          <span class="status ${statusClass}">${escapeHtml(post.status)}</span>
        </div>
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.summary)}</p>
      </div>
      <div class="tag-row">
        ${post.tags
          .map((tag) => {
            const active = state.tag === tag ? " active" : "";
            return `<button class="tag-pill${active}" type="button" data-tag="${escapeAttr(tag)}">${escapeHtml(tag)}</button>`;
          })
          .join("")}
      </div>
      <div class="card-bottom">
        <small>${formatDate(post.date)} · ${post.readTime} 分钟</small>
        <button class="read-link" type="button" data-open-post="${escapeAttr(post.id)}">打开</button>
      </div>
    </article>
  `;
}

function markdownToHtml(markdown) {
  const lines = markdown.trim().split(/\r?\n/);
  const toc = [];
  const html = [];
  let inCode = false;
  let codeBuffer = [];
  let listBuffer = [];

  const flushList = () => {
    if (!listBuffer.length) return;
    html.push(`<ul>${listBuffer.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`);
    listBuffer = [];
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trimEnd();
    if (line.startsWith("```")) {
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
        codeBuffer = [];
        inCode = false;
      } else {
        flushList();
        inCode = true;
      }
      return;
    }

    if (inCode) {
      codeBuffer.push(rawLine);
      return;
    }

    if (!line.trim()) {
      flushList();
      return;
    }

    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flushList();
      const level = heading[1].length;
      const title = heading[2].trim();
      const id = slugify(title);
      if (level === 2) toc.push({ id, title });
      html.push(`<h${level} id="${id}">${escapeHtml(title)}</h${level}>`);
      return;
    }

    const listItem = line.match(/^-\s+(.+)$/);
    if (listItem) {
      listBuffer.push(listItem[1]);
      return;
    }

    flushList();
    html.push(`<p>${inlineMarkdown(line)}</p>`);
  });

  flushList();
  if (inCode) html.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
  return { content: html.join(""), toc };
}

function inlineMarkdown(value) {
  return escapeHtml(value).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function metricTemplate(value, label) {
  return `
    <div class="metric">
      <strong>${escapeHtml(String(value))}</strong>
      <span>${escapeHtml(label)}</span>
    </div>
  `;
}

function groupBy(items, key) {
  return items.reduce((map, item) => {
    const value = item[key] || "未分类";
    if (!map.has(value)) map.set(value, []);
    map.get(value).push(item);
    return map;
  }, new Map());
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function estimateReadTime(text) {
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = text.replace(/[\u4e00-\u9fa5]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil((chineseChars + words * 3) / 450));
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function slugify(value) {
  const base = String(value)
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\w\u4e00-\u9fa5-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || `post-${Date.now()}`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    els.toast.classList.remove("show");
  }, 2200);
}
