# 青年诗词网

一个纯静态的中文古诗词站点：唐诗、宋词、元曲与诗人名鉴，含站内检索、作品全文、点赞收藏、读后留言与深浅色主题。

**技术组成：HTML5 + CSS3 + 原生 JavaScript，零框架、零依赖、零构建。**

- 线上地址：<https://minecraft86837.github.io/PoetryYouth/>
- 源码仓库：<https://github.com/Minecraft86837/PoetryYouth>

---

## 一、怎么打开

两种方式都行，效果一样：

1. **直接双击 `index.html`**（推荐先用这个，最简单）。
   所有资源都是相对路径，脚本用普通 `<script src>` 加载，所以 `file://` 协议下能正常工作。
2. 想更接近线上环境，在项目目录里起一个本地服务：

   ```bash
   python -m http.server 8788
   ```

   然后访问 <http://127.0.0.1:8788/index.html>。

> 为什么不用 `fetch("poems.json")`？因为在 `file://` 下浏览器会用同源策略拦掉 fetch 请求，数据拿不到，页面就是空白。详见下文「几个关键取舍」。

---

## 二、目录结构

```text
PoetryYouth/
├── index.html            首页：轮播 + 搜索 + 精选推荐 + 评论区
├── tangshi.html          唐诗（8 首）
├── songci.html           宋词（6 首）
├── yuanqu.html           元曲（6 首）
├── shiren.html           诗人名鉴（15 位，按朝代分组）
├── login.html            登录（前端校验演示）
├── register.html         注册（前端校验演示）
├── css/
│   └── main.css          全站唯一样式文件（分 13 段，有注释目录）
├── data/
│   └── poems.js          诗词 + 诗人 + 轮播数据（数据层，与代码分离）
├── videos/
│   └── poem-film.mp4     首页视频（文件名约定；文件缺失时显示占位说明）
├── images/               预留：配图与底纹放这里（见提示词文件）
└── js/
    ├── main.js           入口：按 body[data-page] 分发初始化
    └── modules/
        ├── storage.js    localStorage 封装（统一前缀、异常兜底）
        ├── ui.js         通用工具：选择器、转义、提示、导航、返回顶部
        ├── theme.js      深浅色主题
        ├── carousel.js   首页轮播
        ├── render.js     卡片渲染、全文弹层、推荐、诗人列表
        ├── search.js     站内检索
        ├── comments.js   评论区
        └── auth.js       登录 / 注册校验
```

---

## 三、功能一览

| 功能 | 在哪生效 | 说明 |
| --- | --- | --- |
| 横幅轮播 | 首页 | 4 张，5.2 秒自动切换；圆点、左右箭头、键盘方向键、触摸滑动；鼠标悬停与标签页切到后台时暂停。背景为 CSS 绘制的三层远山（`clip-path`），不依赖图片 |
| 诗词影像 | 首页 | 本地 MP4 播放器；文件不存在时自动换成"视频待接入"占位，不会留一个坏掉的播放框 |
| 站内检索 | 首页 | 按标题、作者、正文匹配，可叠加体裁筛选；边打字边搜（260ms 防抖）；命中词高亮 |
| 精选推荐 | 首页 | 每次随机抽 6 首，保证三个体裁各至少一首，并按唐、宋、元轮换排列 |
| 作品全文 | 所有卡片 | 原生 `<dialog>` 弹层，Esc / 点遮罩 / 点 × 关闭 |
| 点赞、收藏 | 所有卡片 | 存在 `localStorage`，刷新不丢 |
| 读后留言 | 首页 + 四个内容页 | 按页面隔离；可删除；刷新保留 |
| 诗人名鉴 | 诗人页 | 按朝代分组，显示每位诗人被收录篇数，可跳转到对应体裁页 |
| 返回顶部 | 全站 | 滚动超过 320px 出现 |
| 深浅色主题 | 全站 | 首次跟随系统，手动切换后记住选择 |
| 表单校验 | 登录、注册 | 必填、长度、两次密码一致、邮箱格式；失焦即校验 |
| 头像预览 | 注册页 | 本地 `URL.createObjectURL` 预览，不涉及上传 |

---

## 四、几个关键取舍（答辩/写报告时能直接讲）

### 1. 数据用 `data/poems.js`，不用 `poems.json`

`fetch()` 在 `file://` 下会被同源策略拦截，双击打开就白屏。改成 `.js` 文件用 `<script src>` 引入，浏览器按普通脚本加载，不经过 CORS 检查。

代价是数据以 `window.POEMS` 的形式挂在全局，不够"干净"。真正的线上项目用 `fetch` + 构建工具，或者干脆上框架。这里优先保证"双击就能看"。

### 2. 不用 `type="module"`

ES Module 在 `file://` 下同样会被 CORS 拦（模块脚本要走跨源检查）。所以所有脚本按顺序用普通 `<script>` 引入，模块之间通过 `window.PY` 这一个命名空间通信。

### 3. 每个模块自己检查依赖元素是否存在

七个页面共用同一套脚本。每个模块开头先 `getElementById` 取元素，取不到就 `return`，不会在缺少该功能的页面上抛错。这是七个页面能共用一份 `main.js` 的前提。

### 4. 事件委托挂在 `document` 上

卡片是脚本动态生成的，并且会随「换一批」「筛选」「搜索」反复重建。如果在每张卡片上单独绑监听，重建一次就全丢了。所以点赞、收藏、阅读全文三个动作统一委托到 `document`，用 `event.target.closest("[data-act]")` 找按钮。

### 5. 拼进 `innerHTML` 的内容一律先转义

评论内容是用户输入的。`ui.escapeHtml()` 把 `& < > " '` 转成实体，再拼进 HTML；搜索高亮也是"先转义再替换关键词"，顺序不能反，否则关键词里带 `<` 会破坏标签结构。

---

## 五、`localStorage` 里存了什么

统一前缀 `py:`：

| 键 | 内容 |
| --- | --- |
| `py:theme` | `"dark"` 或 `"light"` |
| `py:stats` | `{ "<诗id>": { count, liked, saved } }` 点赞数与状态 |
| `py:comments:index` | 首页的评论数组 |
| `py:comments:tangshi` | 唐诗页的评论数组（其余页面同理） |

写入前都 `JSON.stringify`，读取时 `JSON.parse` 并用 `try/catch` 兜住 —— 隐私模式下 `localStorage` 会直接抛异常，不兜的话一个点赞就能让整页脚本停住。

---

## 六、已知边界

- **没有后端**。登录、注册只是前端校验演示，提交后只显示一条提示，不发任何请求、不保存账号。页面上已经写明了这一点。
- **数据只在本机**。清除浏览器数据、换浏览器、换设备，评论与点赞都会消失。
- **诗词数据写死在 `data/poems.js`**。新增作品要改这个文件，不用改渲染代码。
- **浏览器要求**。用到了 `color-mix()`、`clamp()`、`<dialog>`、`:focus-visible`，需要 2023 年之后的浏览器（Chrome 111+ / Safari 16.2+ / Firefox 113+）。旧浏览器下颜色会退化成默认值或弹层不可用。
- **未做自动化测试**。验证靠手工点击 + 一组一次性脚本（数据完整性、页面引用、DOM id、搜索匹配、推荐顺序）。

---

## 七、踩过的坑（调试记录）

1. **`img { display: block }` 让 `hidden` 属性失效**。
   注册页的头像预览框加了 `hidden`，但 CSS 里的 `img { display: block }` 属于作者样式，优先级高于浏览器默认的 `[hidden] { display: none }`，结果未选择图片时也露出一个空心圆。修法是显式写一条 `[hidden] { display: none !important; }`。

2. **form.reset() 会触发 reset 事件，顺序不对会把提示清掉**。
   评论提交后先 `form.reset()` 再显示「留言已发表」，如果反过来，reset 监听里清空提示会把刚写的那句冲掉。

3. **搜索关键词要在转义之后再替换**。
   先 `escapeHtml` 再 `replace`，而不是反过来 —— 否则关键词里含 `<` 时会把标签结构搞乱。

4. **`URL.createObjectURL` 用完要 `revokeObjectURL`**。
   每次换头像都生成一个新地址，不释放会一直占内存。注册页在 change 和 reset 两处都释放了。

5. **CSS 自定义属性里的 `url()` 按"样式表位置"解析，不是按元素位置**。
   最初想用 JS 给每张幻灯写 `style.setProperty("--slide-image", 'url("images/hero-tang.jpg")')`，
   结果浏览器跑去请求 `/css/images/hero-tang.jpg`，四个 404，轮播全是空白。
   因为 `main.css` 在 `css/` 下，`var()` 里的相对路径跟着样式表走。
   修法：JS 只打 `data-img` 属性，`url()` 统一写在样式表里（`../images/...`）。

6. **配图压字不要靠"整张压白"，要局部柔光**。
   一开始把幻灯遮罩整体调厚，图就被冲淡了；调薄，元曲那张的枯树正好压在副标题上，字就糊。
   最后是"整张薄遮罩 + 文字区一圈径向柔光"（`.slide-inner::before`），
   图保持清晰，字也清楚。

7. **`python -m http.server` 不支持 HTTP Range，视频会一直转圈**。
   浏览器播放 mp4 时会发 `Range: bytes=0-`，正常服务器要回 `206 Partial Content`；
   Python 自带的 `http.server` 一律回 `200` 全量，Chrome 拿不到分段数据，
   元数据读不出来，播放器就停在 0:00 转圈。
   **这跟视频文件本身无关**，换成 GitHub Pages、Nginx、或者任何支持 Range 的服务器就正常。
   本地想验证视频，用项目外的 `_dev_server.js`（Node，带 206 支持）：
   `node _dev_server.js . 8789`。
   或者最简单：直接双击 `index.html` 用 `file://` 打开，本地文件没有 Range 问题。

8. **别用"等 N 秒还是没数据就判定失败"来探测文件存在**。
   视频守卫最初写成「1.2 秒后 `readyState` 仍为 0 就显示占位」，
   结果 3.9MB 的视频还在取元数据时就被判成缺失，播放器被藏起来再也回不来。
   正确做法是看 `networkState`：`3`（`NETWORK_NO_SOURCE`）才是真的找不到源，
   `2`（`LOADING`）说明还在加载，不能当失败；同时监听 `loadedmetadata` 做反向校正。

9. **深浅色主题的对比度必须算，不能靠眼看**。
   最初只做了一套变量覆盖，看起来"能用"，实测按 WCAG 一算，
   亮色 5 项、暗色 6 项不达标：控件边框只有 1.2–1.4:1（标准 3:1），
   弱化文字 3.4–4.3:1（标准 4.5:1）。输入框在两种主题下几乎看不出边界。
   解法是把"装饰线"和"控件边界"拆成两个变量：
   `--line` 保持柔和（分隔线、卡片描边），`--line-strong` 给输入框和描边按钮（≥3:1）。
   弱化文字 `--ink-faint` 一并加深/提亮到 4.5:1 以上。
   以后加新组件，先查它用的是哪个色，别默认套 `--line`。

---

## 八、后续可以怎么改

- 诗词数据挪到后端接口，登录注册接真实账号体系，评论与点赞入库
- 把 `data/poems.js` 换成 `fetch("poems.json")`（要配部署环境，不能再双击打开）
- 为纯函数（搜索匹配、推荐排序、邮箱正则）补单元测试
- 给 `main.css` 引用的文件加内容哈希或用 `?v=` 版本号，避免改动后浏览器读旧缓存

---

## 九、许可证

本项目采用 **GNU General Public License v3.0（GPL-3.0）**，全文见 [LICENSE](LICENSE)。

```
Copyright (C) 2026 Minecraft86837

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.
```

**用白话讲，这比 MIT 严格得多：**

- 你可以用、改、发布，但**改完之后如果要发布，必须也用 GPL-3.0 开源**，不能偷偷改成闭源
- 可以收费发布，但拿到的人同样有权免费再分发
- **不能**把这个项目并进闭源商业产品
- 必须保留版权声明与许可证声明，并随附 LICENSE 全文
- 代码按"现状"提供，不提供任何担保

一句话对比：**MIT 是"随便用，留个名"；GPL 是"用了我的，你的修改也得开源"。**

**适用范围：**

GPL-3.0 覆盖**代码**（HTML / CSS / JavaScript / 数据结构）。`images/` 下的 6 张配图与 `videos/` 下的视频由 AI 工具生成、用于本课程实践展示，不随代码一并授权，需要使用时请自行确认来源与授权。
