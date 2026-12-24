/**
 * ui.js —— 与具体业务无关的通用界面工具
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 放在这里的都是「好几个页面都要用」的东西：
 *   选择器简写、HTML 转义、表单错误提示、消息条、导航折叠、返回顶部。
 * 业务相关的（轮播、搜索、评论）各自独立成文件，不塞在这里。
 */
(function (global) {
  "use strict";

  var doc = global.document;

  /** 取单个元素，等价于 document.querySelector，但名字短 */
  function qs(selector, scope) {
    return (scope || doc).querySelector(selector);
  }

  /** 取元素列表，返回真数组，方便直接用 forEach / map */
  function qsa(selector, scope) {
    return Array.prototype.slice.call((scope || doc).querySelectorAll(selector));
  }

  /**
   * HTML 转义。
   *
   * 为什么必须做：页面用 innerHTML 拼字符串渲染内容时，如果内容里带 < 或 &，
   * 浏览器会当成标签解析，轻则版面错乱，重则被注入脚本（XSS）。
   * 评论内容是用户自己输入的，属于不可信数据，拼进 HTML 之前一律先转义。
   */
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[ch];
    });
  }

  /** 把正则里的特殊字符转义，用于「按用户输入的关键词做替换」 */
  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /**
   * 在已经转义过的文本里高亮关键词。
   * 先转义再替换，顺序不能反：反了的话关键词里含 < 就会破坏标签结构。
   */
  function highlight(escapedText, keyword) {
    if (!keyword) {
      return escapedText;
    }
    var pattern = new RegExp(escapeRegExp(escapeHtml(keyword)), "gi");
    return escapedText.replace(pattern, function (match) {
      return "<mark>" + match + "</mark>";
    });
  }

  /**
   * 补零，把 9 变成 "09"。
   * 日期时间显示时需要，否则会出现 2026-1-5 8:3 这种难看的格式。
   */
  function pad2(num) {
    return String(num).padStart(2, "0");
  }

  /** 生成本地时间戳文本：2026-12-23 21:57 */
  function nowText(date) {
    var d = date || new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) +
      " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  /* ---------------- 表单字段的校验提示 ---------------- */

  /**
   * 在字段下方显示一条错误提示，并给输入框加上错误样式。
   * 如果该字段已经有提示节点就复用，避免重复插入。
   */
  function showFieldError(input, text) {
    if (!input) {
      return;
    }
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");

    var tip = input.nextElementSibling;
    if (!tip || !tip.classList || !tip.classList.contains("field-error")) {
      tip = doc.createElement("span");
      tip.className = "field-error";
      input.insertAdjacentElement("afterend", tip);
    }
    tip.textContent = text || "请填写此项";
  }

  /** 清掉字段的错误样式与提示节点 */
  function clearFieldError(input) {
    if (!input) {
      return;
    }
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");

    var tip = input.nextElementSibling;
    if (tip && tip.classList && tip.classList.contains("field-error")) {
      tip.remove();
    }
  }

  /**
   * 给字段绑定「失焦时为空就提示，一输入就清除」的行为。
   * 这是最省事的即时反馈方式：用户还没提交就能知道漏了哪一项。
   */
  function bindRequired(input) {
    if (!input) {
      return;
    }
    input.addEventListener("blur", function () {
      if (input.value.trim() === "") {
        showFieldError(input);
      } else {
        clearFieldError(input);
      }
    });
    input.addEventListener("input", function () {
      if (input.value.trim() !== "") {
        clearFieldError(input);
      }
    });
  }

  /* ---------------- 顶部消息条 ---------------- */

  /**
   * 在指定元素里写一条提示，若干毫秒后自动清空。
   * 只清空自己写进去的那条：如果这期间被别的提示覆盖了，就不动它。
   */
  function setMessage(el, text, type, duration) {
    if (!el) {
      return;
    }
    el.textContent = text;
    el.className = "form-msg" + (type ? " " + type : "");

    if (duration) {
      var current = text;
      global.setTimeout(function () {
        if (el.textContent === current) {
          el.textContent = "";
          el.className = "form-msg";
        }
      }, duration);
    }
  }

  /* ---------------- 移动端导航折叠 ---------------- */

  /**
   * 窄屏下把导航收进汉堡按钮。
   * 宽屏时 CSS 会把 .nav 强制显示成横向，这里的 is-open 类不起作用，
   * 所以不需要监听窗口尺寸变化去重置状态。
   */
  function initNavToggle() {
    var toggle = qs("#nav-toggle");
    var nav = qs("#site-nav");
    if (!toggle || !nav) {
      return;
    }

    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "收起导航" : "展开导航");
    });

    // 点导航里的链接之后自动收起，否则页面跳转了菜单还开着会很怪
    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------------- 返回顶部 ---------------- */

  /**
   * 返回顶部按钮不写在 HTML 里，由脚本创建。
   * 好处是七个页面不用各复制一遍按钮结构，改样式也只改一处。
   */
  function initBackTop() {
    var btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "back-top";
    btn.setAttribute("aria-label", "返回顶部");
    btn.textContent = "↑";
    doc.body.appendChild(btn);

    btn.addEventListener("click", function () {
      global.scrollTo({ top: 0, behavior: "smooth" });
    });

    // 滚动监听做了节流：每帧最多判断一次，避免一次滚动触发几十次回调
    var ticking = false;
    global.addEventListener("scroll", function () {
      if (ticking) {
        return;
      }
      ticking = true;
      global.requestAnimationFrame(function () {
        btn.classList.toggle("is-show", global.scrollY > 320);
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------- 防抖 ---------------- */

  /**
   * 防抖：事件停下来的 wait 毫秒后才真正执行。
   * 搜索框的 input 事件每敲一个字都会触发，直接查一次库太浪费，
   * 用防抖可以等用户停手再查。
   */
  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var context = this;
      var args = arguments;
      global.clearTimeout(timer);
      timer = global.setTimeout(function () {
        fn.apply(context, args);
      }, wait);
    };
  }

  global.PY = global.PY || {};
  global.PY.ui = {
    qs: qs,
    qsa: qsa,
    escapeHtml: escapeHtml,
    highlight: highlight,
    nowText: nowText,
    showFieldError: showFieldError,
    clearFieldError: clearFieldError,
    bindRequired: bindRequired,
    setMessage: setMessage,
    initNavToggle: initNavToggle,
    initBackTop: initBackTop,
    debounce: debounce
  };
})(window);
