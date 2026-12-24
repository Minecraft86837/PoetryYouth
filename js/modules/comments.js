/**
 * comments.js —— 评论区
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 每个页面各有一份评论，互不相通。
 * 做法是用「页面文件名」拼成存储键，例如：
 *   首页      → py:comments:index
 *   唐诗页    → py:comments:tangshi
 * 这样同一个浏览器里打开不同页面，看到的就是各自的列表。
 *
 * 评论内容属于用户输入，渲染前必须转义，否则可能被注入脚本。
 */
(function (global) {
  "use strict";

  var doc = global.document;
  var ui = global.PY.ui;
  var storage = global.PY.storage;

  /** 首次进入某页时预置的两条示例评论，让空页面不至于太冷清 */
  var SEED = [
    { name: "过路读者", text: "这几首选得有眼光，读着很顺。", time: "" },
    { name: "文学社同学", text: "希望能多收几首中晚唐的作品。", time: "" }
  ];

  /** 当前页面标识：index / tangshi / songci ... */
  function currentPageKey() {
    var file = global.location.pathname.split("/").pop() || "index.html";
    return file.replace(/\.html?$/i, "") || "index";
  }

  function storageKey() {
    return "comments:" + currentPageKey();
  }

  /**
   * 读取本页评论。
   * 存的是数组，若读到的不是数组（被外部改坏、或第一次访问），
   * 就退回示例数据。
   */
  function readComments() {
    var saved = storage.load(storageKey(), null);
    if (Array.isArray(saved)) {
      return saved;
    }
    return SEED.slice();
  }

  function writeComments(list) {
    return storage.save(storageKey(), list);
  }

  /** 生成评论区骨架（表单 + 列表），每个 [data-comment-root] 一份 */
  function buildSkeleton(root, idPrefix) {
    var esc = ui.escapeHtml;
    root.innerHTML = '' +
      '<form class="comment-form" novalidate>' +
        '<div class="row">' +
          '<label for="' + idPrefix + '-name">昵称</label>' +
          '<div class="control">' +
            '<input id="' + idPrefix + '-name" type="text" name="name" ' +
              'maxlength="20" placeholder="怎么称呼你（最多 20 字）" autocomplete="nickname">' +
          '</div>' +
        '</div>' +
        '<div class="row">' +
          '<label for="' + idPrefix + '-text">留言</label>' +
          '<div class="control">' +
            '<textarea id="' + idPrefix + '-text" name="text" rows="4" maxlength="300" ' +
              'placeholder="写下你读到这一页时的想法（最多 300 字）"></textarea>' +
          '</div>' +
        '</div>' +
        '<div class="footer">' +
          '<button class="btn" type="submit">发表留言</button>' +
          '<button class="btn ghost" type="reset">清空</button>' +
          '<span class="comment-hint" role="status" aria-live="polite"></span>' +
        '</div>' +
      '</form>' +
      '<div class="comment-list"></div>';

    var form = root.querySelector(".comment-form");
    var nameInput = root.querySelector('input[name="name"]');
    var textInput = root.querySelector('textarea[name="text"]');
    var hint = root.querySelector(".comment-hint");
    var listBox = root.querySelector(".comment-list");

    var comments = readComments();

    /** 把 comments 数组渲染成卡片列表 */
    function renderList() {
      var esc = ui.escapeHtml;

      if (comments.length === 0) {
        listBox.innerHTML = '<p class="comment-empty">还没有留言，来写第一条吧。</p>';
        return;
      }

      listBox.innerHTML = comments.map(function (item, index) {
        return '' +
          '<article class="comment-item" data-index="' + index + '">' +
            '<div class="who">' +
              '<span>' + esc(item.name) + '</span>' +
              (item.time ? '<time>' + esc(item.time) + '</time>' : '') +
              '<button class="remove" type="button" data-remove="' + index + '" ' +
                'aria-label="删除这条留言" title="删除">×</button>' +
            '</div>' +
            '<p class="text">' + esc(item.text) + '</p>' +
          '</article>';
      }).join("");
    }

    function showHint(text, type) {
      var current = text;
      hint.textContent = text;
      hint.className = "comment-hint" + (type ? " " + type : "");
      if (text) {
        global.setTimeout(function () {
          if (hint.textContent === current) {
            hint.textContent = "";
            hint.className = "comment-hint";
          }
        }, 2600);
      }
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = nameInput.value.trim();
      var text = textInput.value.trim();

      ui.clearFieldError(nameInput);
      ui.clearFieldError(textInput);

      // 两项都校验完再返回，避免用户改完一项又被另一项拦住
      var invalid = false;
      if (name === "") {
        ui.showFieldError(nameInput, "请填写昵称");
        invalid = true;
      }
      if (text === "") {
        ui.showFieldError(textInput, "留言内容不能为空");
        invalid = true;
      }
      if (invalid) {
        (name === "" ? nameInput : textInput).focus();
        return;
      }

      // 新留言放在最前面
      comments.unshift({ name: name, text: text, time: ui.nowText() });

      if (!writeComments(comments)) {
        showHint("当前浏览器不允许保存数据，留言只在本次显示", "err");
        renderList();
        return;
      }

      renderList();
      form.reset();
      showHint("留言已发表", "ok");
    });

    // 「清空」按钮：除了表格字段，还要清掉可能残留的红框提示
    form.addEventListener("reset", function () {
      ui.clearFieldError(nameInput);
      ui.clearFieldError(textInput);
      hint.textContent = "";
      hint.className = "comment-hint";
    });

    // 删除单条留言
    listBox.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-remove]");
      if (!btn) {
        return;
      }
      var index = Number(btn.getAttribute("data-remove"));
      if (isNaN(index) || index < 0 || index >= comments.length) {
        return;
      }
      comments.splice(index, 1);
      writeComments(comments);
      renderList();
      showHint("已删除", "ok");
    });

    renderList();

    // 本地存储完全不可用时，先告知用户，免得留言"消失"得莫名其妙
    if (!storage.available()) {
      showHint("当前浏览器禁用了本地存储，留言不会被保存", "err");
    }

    return { esc: esc };
  }

  function initAll() {
    var roots = ui.qsa("[data-comment-root]");
    roots.forEach(function (root, index) {
      // 同一页面理论上只有一份，仍然按序号生成唯一 id，防止将来出现多份时 id 冲突
      buildSkeleton(root, "comment-" + index);
    });
  }

  global.PY = global.PY || {};
  global.PY.comments = { initAll: initAll };
})(window);
