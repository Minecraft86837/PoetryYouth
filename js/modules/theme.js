/**
 * theme.js —— 深浅色主题切换
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 三件事：
 *   1. 首次进入时定主题：本地存过就用存的，没存过就跟随系统偏好。
 *   2. 点按钮切换，并写回本地。
 *   3. 用户没手动选过时，系统主题变了要跟着变。
 *
 * 主题写在 <html data-theme="dark"> 上，CSS 靠这个属性切换变量。
 * 为什么不写在 body 上：<html> 覆盖整个文档，连 body 之外的滚动条区域也能照顾到。
 */
(function (global) {
  "use strict";

  var doc = global.document;
  var STORAGE_KEY = "theme";
  var root = doc.documentElement;
  var media = global.matchMedia ? global.matchMedia("(prefers-color-scheme: dark)") : null;

  /** 系统当前是不是暗色 */
  function systemPrefersDark() {
    return !!(media && media.matches);
  }

  /** 应用主题，并同步按钮的图标与说明 */
  function apply(theme) {
    root.setAttribute("data-theme", theme);

    var btn = doc.getElementById("theme-toggle");
    if (btn) {
      var isDark = theme === "dark";
      btn.textContent = isDark ? "☀" : "☾";
      btn.setAttribute("aria-label", isDark ? "切换到浅色主题" : "切换到深色主题");
      btn.setAttribute("title", isDark ? "切换到浅色主题" : "切换到深色主题");
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
  }

  function init() {
    // 本地有记录就优先用记录，没有就问系统
    var saved = global.PY.storage.load(STORAGE_KEY, null);
    var theme = saved === "dark" || saved === "light"
      ? saved
      : (systemPrefersDark() ? "dark" : "light");

    apply(theme);

    var btn = doc.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        apply(next);
        global.PY.storage.save(STORAGE_KEY, next);
      });
    }

    // 用户从没手动选过时，跟随系统变化
    if (media && media.addEventListener) {
      media.addEventListener("change", function (event) {
        var saved = global.PY.storage.load(STORAGE_KEY, null);
        if (saved !== "dark" && saved !== "light") {
          apply(event.matches ? "dark" : "light");
        }
      });
    }
  }

  global.PY = global.PY || {};
  global.PY.theme = { init: init };
})(window);
