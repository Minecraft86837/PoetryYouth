/**
 * search.js —— 首页站内检索
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 数据量只有二十首，直接在内存里用 filter 遍历即可，不需要任何索引结构。
 * 搜索范围：标题、作者、正文全部句子；另外可以叠加体裁筛选。
 */
(function (global) {
  "use strict";

  var doc = global.document;
  var ui = global.PY.ui;

  var IDLE_HINT = '试试搜索「李白」「明月」「秋思」，或按体裁筛选。';

  /** 把一首诗的所有句子拼成一段，便于做包含判断 */
  function fullText(poem) {
    return poem.stanzas.map(function (stanza) {
      return stanza.join("");
    }).join("");
  }

  /**
   * 执行检索。
   * @param {string} keyword 去空格并转小写后的关键词
   * @param {string} genre   "all" 或具体体裁
   */
  function search(keyword, genre) {
    var poems = global.POEMS || [];

    return poems.filter(function (poem) {
      // 先过体裁这一关，能筛掉一大半
      if (genre !== "all" && poem.genre !== genre) {
        return false;
      }
      if (keyword === "") {
        return true;
      }
      return poem.title.toLowerCase().indexOf(keyword) !== -1 ||
        poem.author.toLowerCase().indexOf(keyword) !== -1 ||
        fullText(poem).toLowerCase().indexOf(keyword) !== -1;
    });
  }

  function render(list, keyword) {
    var box = doc.getElementById("search-result");
    if (!box) {
      return;
    }

    var esc = ui.escapeHtml;

    if (keyword === "") {
      box.innerHTML = '<p class="hint">' + IDLE_HINT + '</p>';
      return;
    }

    if (list.length === 0) {
      box.innerHTML = '<p class="hint">没有找到与「' + esc(keyword) + '」相关的作品，换个词试试。</p>';
      return;
    }

    box.innerHTML =
      '<p class="hint">找到 <strong>' + list.length + '</strong> 首相关作品：</p>' +
      '<div class="poem-grid" style="margin-top:16px"></div>';

    global.PY.render.renderCards(box.querySelector(".poem-grid"), list, true, keyword);
  }

  function init() {
    var form = doc.getElementById("search-form");
    var input = doc.getElementById("search-input");
    var genreSelect = doc.getElementById("search-genre");
    if (!form || !input) {
      return;
    }

    function run() {
      var keyword = input.value.trim().toLowerCase();
      var genre = genreSelect ? genreSelect.value : "all";
      render(search(keyword, genre), keyword);
    }

    // 提交时执行（按回车或点按钮都会触发 submit）
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      run();
    });

    // 边打字边搜，但要等用户停手 260 毫秒，避免每敲一个字都重排一次 DOM
    input.addEventListener("input", ui.debounce(run, 260));

    // 切换体裁时立即重搜
    if (genreSelect) {
      genreSelect.addEventListener("change", run);
    }
  }

  global.PY = global.PY || {};
  global.PY.search = { init: init };
})(window);
