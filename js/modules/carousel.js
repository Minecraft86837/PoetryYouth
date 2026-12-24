/**
 * carousel.js —— 首页轮播
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 幻灯内容不写死在 HTML 里，而是读 data/poems.js 的 SLIDES，
 * 这样以后加一张幻灯只需改数据，不动结构。
 *
 * 处理了几个容易被忽略的点：
 *   - 鼠标停在轮播上时暂停，移开继续（否则刚看到一半就跳走）
 *   - 浏览器标签页切到后台时暂停（后台计时是不必要的开销）
 *   - 键盘左右方向键可以切换（只在轮播获得焦点时响应）
 *   - 系统开了「减少动态效果」就不自动播放
 *   - 支持触摸左右滑动
 */
(function (global) {
  "use strict";

  var doc = global.document;
  var AUTO_MS = 5200;   // 自动切换间隔

  var slides = [];
  var dots = [];
  var current = 0;
  var timer = null;
  var track = null;
  var dotsBox = null;

  /** 按索引显示某一张幻灯，同时更新圆点状态与无障碍属性 */
  function goTo(next) {
    if (slides.length === 0) {
      return;
    }
    // 取模让索引永远落在合法范围，负数也能正确回绕
    current = ((next % slides.length) + slides.length) % slides.length;

    slides.forEach(function (slide, i) {
      var active = i === current;
      slide.classList.toggle("is-active", active);
      // 非当前幻灯对屏幕阅读器隐藏，避免一次性读出全部内容
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });

    dots.forEach(function (dot, i) {
      dot.setAttribute("aria-selected", i === current ? "true" : "false");
      dot.setAttribute("tabindex", i === current ? "0" : "-1");
    });
  }

  function next() {
    goTo(current + 1);
  }

  function prev() {
    goTo(current - 1);
  }

  /** 停表；重复调用安全 */
  function stop() {
    if (timer !== null) {
      global.clearInterval(timer);
      timer = null;
    }
  }

  /** 起表；先停再起，避免出现两个计时器同时跑 */
  function start() {
    stop();
    // 只有一张幻灯时没必要自动播放
    if (slides.length < 2) {
      return;
    }
    // 用户要求减少动态效果时，不自动播放
    var reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      return;
    }
    timer = global.setInterval(next, AUTO_MS);
  }

  /** 用户手动操作后重新计时，避免刚点完就自动跳走 */
  function restart() {
    stop();
    start();
  }

  /** 根据 SLIDES 生成幻灯与圆点 */
  function build() {
    track = doc.getElementById("hero-track");
    dotsBox = doc.getElementById("hero-dots");
    if (!track || !dotsBox || !Array.isArray(global.SLIDES) || global.SLIDES.length === 0) {
      return false;
    }

    var total = global.SLIDES.length;

    global.SLIDES.forEach(function (data, i) {
      // ---- 幻灯本体 ----
      var slide = doc.createElement("article");
      slide.className = "slide" + (i === 0 ? " is-active" : "");
      slide.setAttribute("role", "group");
      slide.setAttribute("aria-roledescription", "幻灯");
      slide.setAttribute("aria-label", (i + 1) + " / " + total);
      // 把主色写进内联变量，CSS 里用 var(--accent-slide) 取用
      slide.style.setProperty("--accent-slide", data.accent);
      // 配图：这里只把文件名交给 CSS，真正的 url() 写在样式表里。
      // 原因：自定义属性里的相对路径是按「样式表所在位置」解析的，
      // 如果在内联样式里写 url("images/xxx.jpg")，浏览器会去 /css/images/ 找，必然 404。
      if (data.image) {
        var imageKey = data.image.split("/").pop().replace(/\.jpg$/i, "");
        slide.setAttribute("data-img", imageKey);
      }

      // 这里的文本来自本地数据文件，不是用户输入；仍统一走转义，保持习惯一致
      var esc = global.PY.ui.escapeHtml;
      slide.innerHTML =
        '<div class="slide-inner">' +
          '<span class="kicker">' + esc(data.kicker) + '</span>' +
          '<h1>' + esc(data.title) + '</h1>' +
          '<p class="subtitle">' + esc(data.subtitle) + '</p>' +
          '<a class="enter" href="' + esc(data.href) + '">进入阅读</a>' +
        '</div>';

      track.appendChild(slide);
      slides.push(slide);

      // ---- 对应的圆点 ----
      var dot = doc.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "第 " + (i + 1) + " 张：" + data.title);
      dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
      dot.setAttribute("tabindex", i === 0 ? "0" : "-1");
      dot.addEventListener("click", function () {
        goTo(i);
        restart();
      });
      dotsBox.appendChild(dot);
      dots.push(dot);
    });

    return true;
  }

  function bind() {
    var prevBtn = doc.getElementById("hero-prev");
    var nextBtn = doc.getElementById("hero-next");
    var hero = doc.getElementById("hero");

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        prev();
        restart();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        next();
        restart();
      });
    }

    if (hero) {
      // 鼠标进入暂停，离开恢复
      hero.addEventListener("mouseenter", stop);
      hero.addEventListener("mouseleave", start);
      // 触摸设备上 mouseenter 不一定触发，用 touchstart 补一次暂停
      hero.addEventListener("touchstart", stop, { passive: true });
      hero.addEventListener("touchend", start, { passive: true });

      // 触摸滑动切换
      var startX = 0;
      var startY = 0;
      var swiping = false;

      hero.addEventListener("touchstart", function (event) {
        var t = event.touches[0];
        startX = t.clientX;
        startY = t.clientY;
        swiping = true;
      }, { passive: true });

      hero.addEventListener("touchend", function (event) {
        if (!swiping) {
          return;
        }
        swiping = false;
        var t = event.changedTouches[0];
        var dx = t.clientX - startX;
        var dy = t.clientY - startY;
        // 横向位移超过 45px 且明显大于纵向位移，才认定是翻页手势
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) {
            next();
          } else {
            prev();
          }
          restart();
        }
      }, { passive: true });

      // 键盘：左右方向键切换
      hero.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") {
          prev();
          restart();
          event.preventDefault();
        } else if (event.key === "ArrowRight") {
          next();
          restart();
          event.preventDefault();
        }
      });
      hero.setAttribute("tabindex", "0");
    }

    // 标签页切到后台时停，切回来再走
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) {
        stop();
      } else {
        start();
      }
    });
  }

  function init() {
    if (!build()) {
      return;   // 非首页或数据缺失，安静退出
    }
    bind();
    start();
  }

  global.PY = global.PY || {};
  global.PY.carousel = { init: init };
})(window);
