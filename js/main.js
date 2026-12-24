/**
 * main.js —— 入口
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 七个页面共用同一套脚本，靠 <body data-page="..."> 决定这一页该初始化哪些功能。
 * 这样做的好处：
 *   - 页面之间新增/删除功能不用改 HTML 里的脚本清单
 *   - 每个模块自己先检查依赖的元素在不在，缺元素就安静退出，不会报错
 *
 * 注意脚本的加载顺序：本文件必须放在所有模块之后，
 * 因为它在执行时要读取 window.PY 上的各个模块。
 */
(function (global) {
  "use strict";

  var doc = global.document;
  var PY = global.PY;

  /**
   * 首页视频的占位守卫。
   *
   * 成片是外部生成的，可能还没放进 videos/。文件缺失时浏览器会在播放器
   * 位置留一个空白框（或者一个坏掉的控件），很难看。这里监听加载失败，
   * 把播放器换成一段说明文字。
   *
   * 为什么监听 <source> 的 error：video 自身只在"内部出错"时触发 error，
   * 而 source 找不到文件属于"没有可用源"，事件挂在 source 上才接得住。
   */
  function initVideoGuard() {
    var video = doc.getElementById("poem-video");
    var fallback = doc.getElementById("video-fallback");
    if (!video || !fallback) {
      return;
    }

    function showFallback() {
      video.hidden = true;
      fallback.hidden = false;
    }

    /** 元数据正常加载出来，说明文件在，把播放器显示回来 */
    function showVideo() {
      video.hidden = false;
      fallback.hidden = true;
    }

    // 加载成功 → 恢复播放器（这条是校正：万一先被判过失败，也能自己回来）
    video.addEventListener("loadedmetadata", showVideo);
    video.addEventListener("canplay", showVideo);

    // 真正出错 → 显示占位（video 自身出错 + source 找不到文件）
    video.addEventListener("error", showFallback);
    var source = video.querySelector("source");
    if (source) {
      source.addEventListener("error", showFallback);
    }

    /*
     * 兜底判断只看 networkState，不能按时间猜。
     * 上一版是「1.2 秒后 readyState 仍为 0 就当文件不存在」，
     * 结果 3.9MB 的视频还在取元数据就被判成缺失，播放器被藏起来再也回不来。
     * networkState === 3 是 NETWORK_NO_SOURCE，只有真的找不到源才会到这个值；
     * 正在加载是 2（LOADING），不会误判。
     */
    global.setTimeout(function () {
      if (video.networkState === 3 && video.readyState === 0) {
        showFallback();
      }
    }, 3000);
  }

  function boot() {
    // 数据没加载上就别往下走了，直接告诉用户在控制台看原因
    if (!Array.isArray(global.POEMS)) {
      if (global.console && global.console.error) {
        global.console.error("[青年诗词网] 诗词数据未加载，请检查 data/poems.js 是否引入成功。");
      }
      return;
    }

    var page = doc.body.getAttribute("data-page") || "";

    // ---- 全站通用 ----
    PY.ui.initNavToggle();
    PY.ui.initBackTop();
    PY.theme.init();

    // ---- 按页面分发 ----
    PY.render.init();     // 先绑定卡片上的点赞/收藏/全文事件（委托在 document 上）

    if (page === "home") {
      PY.carousel.init();
      initVideoGuard();
      PY.render.renderFeatured();
      PY.search.init();
    } else if (page === "genre") {
      PY.render.initGenrePage();
    } else if (page === "poets") {
      PY.render.initPoetsPage();
    } else if (page === "login") {
      PY.auth.initLogin();
    } else if (page === "register") {
      PY.auth.initRegister();
    }

    // 评论区首页与四个内容页都有，统一处理
    PY.comments.initAll();
  }

  // 脚本放在 body 末尾，正常情况 DOM 已经就绪；
  // 这里再判一次状态，防止以后有人把 script 挪到 head 里导致取不到元素。
  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
