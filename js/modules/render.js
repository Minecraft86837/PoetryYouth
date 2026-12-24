/**
 * render.js —— 把数据变成页面上看得见的节点
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 本文件负责三块渲染：
 *   1. 诗词卡片（首页精选、体裁页列表、搜索结果都复用它）
 *   2. 作品全文弹层（用原生 <dialog>，不需要任何弹窗库）
 *   3. 诗人名鉴的卡片列表
 *
 * 所有拼进 innerHTML 的文本都经过 PY.ui.escapeHtml 转义。
 */
(function (global) {
  "use strict";

  var doc = global.document;
  var ui = global.PY.ui;
  var storage = global.PY.storage;

  var STATS_KEY = "stats";

  var GENRE_NAME = {
    tangshi: "唐诗",
    songci: "宋词",
    yuanqu: "元曲"
  };

  /** 体裁 → 对应页面文件名 */
  var GENRE_PAGE = {
    tangshi: "tangshi.html",
    songci: "songci.html",
    yuanqu: "yuanqu.html"
  };

  /* ---------------- 点赞 / 收藏的本地状态 ---------------- */

  /**
   * 存储结构（存在 py:stats 这一个键里）：
   * {
   *   "huanghelou": { count: 3, liked: true, saved: false },
   *   "jingyesi":   { count: 0, liked: false, saved: true }
   * }
   * count 是点赞总数，liked / saved 是「本机用户是否已点 / 已藏」。
   */
  function readAllStats() {
    var all = storage.load(STATS_KEY, {});
    if (!all || typeof all !== "object" || Array.isArray(all)) {
      return {};
    }
    return all;
  }

  function getStat(id) {
    var all = readAllStats();
    var item = all[id];
    return {
      count: item && typeof item.count === "number" ? item.count : 0,
      liked: !!(item && item.liked),
      saved: !!(item && item.saved)
    };
  }

  function putStat(id, patch) {
    var all = readAllStats();
    var current = all[id] || { count: 0, liked: false, saved: false };
    all[id] = {
      count: typeof patch.count === "number" ? patch.count : current.count,
      liked: typeof patch.liked === "boolean" ? patch.liked : current.liked,
      saved: typeof patch.saved === "boolean" ? patch.saved : current.saved
    };
    storage.save(STATS_KEY, all);
    return all[id];
  }

  /* ---------------- 卡片 ---------------- */

  /** 取正文第一句作为摘要，太长就截断 */
  function excerptOf(poem) {
    var text = poem.stanzas[0].join("");
    return text.length > 52 ? text.slice(0, 52) + "……" : text;
  }

  /**
   * 生成一张诗词卡片的 HTML 字符串。
   * @param {object} poem
   * @param {boolean} highlightMode 为 true 时对 title/author 做关键词高亮（搜索用）
   * @param {string}  keyword
   */
  function poemCardHTML(poem, highlightMode, keyword) {
    var esc = ui.escapeHtml;
    var stat = getStat(poem.id);

    var title = esc(poem.title);
    var author = esc(poem.author);
    if (highlightMode && keyword) {
      title = ui.highlight(title, keyword);
      author = ui.highlight(author, keyword);
    }

    var tagClass = poem.genre === "songci" ? "tag teal" : "tag";

    return '' +
      '<article class="poem-card" data-poem-id="' + esc(poem.id) + '">' +
        '<span class="' + tagClass + '">' + esc(poem.dynasty) + '</span>' +
        '<h3>' + title + '</h3>' +
        '<p class="meta">' + author + ' · ' + esc(GENRE_NAME[poem.genre] || "诗词") + '</p>' +
        '<p class="excerpt">' + esc(excerptOf(poem)) + '</p>' +
        '<div class="actions">' +
          '<button class="icon-btn' + (stat.liked ? " is-on" : "") + '" type="button" ' +
            'data-act="like" aria-pressed="' + (stat.liked ? "true" : "false") + '" ' +
            'aria-label="点赞，当前 ' + stat.count + ' 次">' +
            '<span aria-hidden="true">' + (stat.liked ? "♥" : "♡") + '</span>' +
            '<span class="like-num">' + stat.count + '</span>' +
          '</button>' +
          '<button class="icon-btn' + (stat.saved ? " is-on" : "") + '" type="button" ' +
            'data-act="save" aria-pressed="' + (stat.saved ? "true" : "false") + '">' +
            '<span aria-hidden="true">' + (stat.saved ? "★" : "☆") + '</span>' +
            '<span class="save-text">' + (stat.saved ? "已藏" : "收藏") + '</span>' +
          '</button>' +
          '<button class="read" type="button" data-act="open">阅读全文 →</button>' +
        '</div>' +
      '</article>';
  }

  /** 把一组诗词渲染进某个容器 */
  function renderCards(container, list, highlightMode, keyword) {
    if (!container) {
      return;
    }
    if (!list || list.length === 0) {
      container.innerHTML = '';
      return;
    }
    container.innerHTML = list.map(function (poem) {
      return poemCardHTML(poem, highlightMode, keyword);
    }).join("");
  }

  /**
   * 局部刷新一张卡片的按钮状态。
   * 不重建整个列表，是为了让点击反馈立刻出现、且不打断滚动位置。
   */
  function refreshCardUI(card, id) {
    if (!card) {
      return;
    }
    var stat = getStat(id);

    var likeBtn = card.querySelector('[data-act="like"]');
    if (likeBtn) {
      likeBtn.classList.toggle("is-on", stat.liked);
      likeBtn.setAttribute("aria-pressed", stat.liked ? "true" : "false");
      likeBtn.setAttribute("aria-label", "点赞，当前 " + stat.count + " 次");
      likeBtn.querySelector("span[aria-hidden]").textContent = stat.liked ? "♥" : "♡";
      likeBtn.querySelector(".like-num").textContent = stat.count;
    }

    var saveBtn = card.querySelector('[data-act="save"]');
    if (saveBtn) {
      saveBtn.classList.toggle("is-on", stat.saved);
      saveBtn.setAttribute("aria-pressed", stat.saved ? "true" : "false");
      saveBtn.querySelector("span[aria-hidden]").textContent = stat.saved ? "★" : "☆";
      saveBtn.querySelector(".save-text").textContent = stat.saved ? "已藏" : "收藏";
    }
  }

  /* ---------------- 全文弹层 ---------------- */

  var dialog = null;

  /** 第一次用到时才创建 dialog，避免每个页面都多一个空节点 */
  function ensureDialog() {
    if (dialog) {
      return dialog;
    }
    dialog = doc.createElement("dialog");
    dialog.className = "poem-dialog";
    dialog.setAttribute("aria-label", "作品全文");
    dialog.innerHTML =
      '<div class="dialog-head">' +
        '<span class="dialog-label">作品全文</span>' +
        '<button class="dialog-close" type="button" aria-label="关闭">×</button>' +
      '</div>' +
      '<div class="dialog-body"></div>';
    doc.body.appendChild(dialog);

    dialog.querySelector(".dialog-close").addEventListener("click", function () {
      dialog.close();
    });

    // 点击遮罩关闭：遮罩上的点击事件，target 就是 dialog 本身
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    return dialog;
  }

  /** 打开某首诗的全文 */
  function openPoem(id) {
    var poem = (global.POEMS || []).filter(function (item) {
      return item.id === id;
    })[0];
    if (!poem) {
      return;
    }

    var esc = ui.escapeHtml;
    // 副标题只写「朝代 · 作者」。体裁在卡片右上角的标签里已经标过，
    // 这里再写一遍会出现「唐 · 李白 · 唐诗」这种重复。
    var html = '' +
      '<h2 class="poem-title">' + esc(poem.title) + '</h2>' +
      '<p class="poem-by">' + esc(poem.dynasty) + ' · ' + esc(poem.author) + '</p>';

    poem.stanzas.forEach(function (stanza) {
      html += '<div class="stanza">';
      stanza.forEach(function (line) {
        html += '<p class="line">' + esc(line) + '</p>';
      });
      html += '</div>';
    });

    html += '<p class="note">' + esc(poem.note) + '</p>';

    var dlg = ensureDialog();
    dlg.querySelector(".dialog-body").innerHTML = html;
    dlg.showModal();
  }

  /* ---------------- 卡片的统一事件处理 ---------------- */

  /**
   * 用事件委托挂在 document 上：
   * 卡片是脚本动态生成的，逐个绑定监听会随着重渲染而失效；
   * 挂在外层只在渲染一次，任何后加的卡片都能被接住。
   */
  function bindCardEvents() {
    doc.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-act]");
      if (!btn) {
        return;
      }
      var card = btn.closest("[data-poem-id]");
      if (!card) {
        return;
      }
      var id = card.getAttribute("data-poem-id");
      var act = btn.getAttribute("data-act");

      if (act === "open") {
        openPoem(id);
        return;
      }

      var stat = getStat(id);

      if (act === "like") {
        stat = putStat(id, {
          count: stat.liked ? Math.max(0, stat.count - 1) : stat.count + 1,
          liked: !stat.liked
        });
      } else if (act === "save") {
        stat = putStat(id, { saved: !stat.saved });
      }

      refreshCardUI(card, id);
    });
  }

  /* ---------------- 首页精选 ---------------- */

  /** Fisher-Yates 洗牌，原地打乱后返回同一数组 */
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  /**
   * 挑几首做推荐。
   * 规则：先保证每个体裁各出一首，剩下的从其余作品里随机补足，最后整体再打乱。
   * 这样点「换一批」时既不会全变成同一个朝代，也不会总是那几首。
   */
  function pickFeatured(total) {
    var poems = global.POEMS || [];
    var buckets = {};
    poems.forEach(function (poem) {
      if (!buckets[poem.genre]) {
        buckets[poem.genre] = [];
      }
      buckets[poem.genre].push(poem);
    });

    var picked = [];
    Object.keys(buckets).forEach(function (genre) {
      var list = shuffle(buckets[genre].slice());
      if (list[0]) {
        picked.push(list[0]);
      }
    });

    var rest = shuffle(poems.filter(function (poem) {
      return picked.indexOf(poem) === -1;
    }));

    while (picked.length < total && rest.length > 0) {
      picked.push(rest.shift());
    }

    /*
     * 最后按体裁轮流取，而不是整体打乱。
     * 只保证「每个体裁至少一首」还不够：整体打乱后可能出现第一行三张
     * 全是宋词，读者一眼看去会以为推荐偏科。轮流排列后顺序是
     * 唐、宋、元、唐、宋、元，视觉上更均衡。
     */
    var order = ["tangshi", "songci", "yuanqu"];
    var queues = order.map(function (genre) {
      return shuffle(picked.filter(function (poem) {
        return poem.genre === genre;
      }));
    });

    var result = [];
    var guard = 0;
    while (result.length < picked.length && guard < 100) {
      for (var i = 0; i < queues.length; i++) {
        if (queues[i].length > 0) {
          result.push(queues[i].shift());
        }
      }
      guard++;
    }

    return result.slice(0, total);
  }

  function renderFeatured() {
    var grid = doc.getElementById("featured-grid");
    if (!grid) {
      return;
    }
    renderCards(grid, pickFeatured(6), false, "");

    var shuffleBtn = doc.getElementById("shuffle-featured");
    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", function () {
        renderCards(grid, pickFeatured(6), false, "");
      });
    }
  }

  /* ---------------- 体裁页 ---------------- */

  function initGenrePage() {
    var genre = doc.body.getAttribute("data-genre");
    var grid = doc.getElementById("poem-grid");
    var bar = doc.getElementById("filter-bar");
    var countEl = doc.getElementById("list-count");
    if (!genre || !grid) {
      return;
    }

    var all = (global.POEMS || []).filter(function (poem) {
      return poem.genre === genre;
    });

    var activeAuthor = "all";

    function apply() {
      var list = activeAuthor === "all"
        ? all
        : all.filter(function (poem) {
            return poem.author === activeAuthor;
          });

      renderCards(grid, list, false, "");

      if (countEl) {
        countEl.textContent = "共 " + list.length + " 首" +
          (activeAuthor === "all" ? "" : "（作者：" + activeAuthor + "）");
      }
    }

    // 生成筛选按钮：全部 + 每位作者
    if (bar) {
      var authors = [];
      all.forEach(function (poem) {
        if (authors.indexOf(poem.author) === -1) {
          authors.push(poem.author);
        }
      });

      var buttons = [{ label: "全部", value: "all" }].concat(
        authors.map(function (name) {
          return { label: name, value: name };
        })
      );

      bar.innerHTML = buttons.map(function (item) {
        return '<button type="button" data-author="' + ui.escapeHtml(item.value) + '" ' +
          'aria-pressed="' + (item.value === "all" ? "true" : "false") + '">' +
          ui.escapeHtml(item.label) + '</button>';
      }).join("");

      bar.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-author]");
        if (!btn) {
          return;
        }
        activeAuthor = btn.getAttribute("data-author");

        ui.qsa("[data-author]", bar).forEach(function (node) {
          node.setAttribute("aria-pressed", node === btn ? "true" : "false");
        });

        apply();
      });
    }

    apply();
  }

  /* ---------------- 诗人名鉴 ---------------- */

  function initPoetsPage() {
    var host = doc.getElementById("poet-sections");
    if (!host) {
      return;
    }

    var poems = global.POEMS || [];
    var poets = global.POETS || [];
    var esc = ui.escapeHtml;

    // 统计每位诗人被收录了几首
    var counts = {};
    poems.forEach(function (poem) {
      counts[poem.author] = (counts[poem.author] || 0) + 1;
    });

    // 按朝代分组，顺序固定为唐、宋、元
    var order = [
      { dynasty: "唐", genre: "tangshi", mark: "壹" },
      { dynasty: "宋", genre: "songci", mark: "贰" },
      { dynasty: "元", genre: "yuanqu", mark: "叁" }
    ];

    var html = "";

    order.forEach(function (group) {
      var members = poets.filter(function (poet) {
        return poet.dynasty === group.dynasty;
      });
      if (members.length === 0) {
        return;
      }

      html += '<div class="section-head">' +
        '<span class="mark" aria-hidden="true">' + group.mark + '</span>' +
        '<h2>' + esc(group.dynasty) + '代作者</h2>' +
        '<span class="sub">' + members.length + ' 位</span>' +
        '</div>';

      html += '<div class="poet-grid" style="margin-bottom:44px">';

      members.forEach(function (poet) {
        var count = counts[poet.name] || 0;
        var cardClass = "poet-card" + (group.genre === "songci" ? " teal" : "");
        var firstChar = poet.name.charAt(0);
        // 有称号就写「诗仙 · 唐」，没有就只写「唐代」，
        // 否则会出现「唐代 · 唐」这种重复
        var epithet = poet.title ? poet.title + " · " + poet.dynasty : poet.dynasty + "代";

        html += '<article class="' + cardClass + '">' +
          '<div class="head">' +
            '<div class="avatar" aria-hidden="true">' + esc(firstChar) + '</div>' +
            '<div>' +
              '<div class="name">' + esc(poet.name) + '</div>' +
              '<div class="epithet">' + esc(epithet) + '</div>' +
            '</div>' +
          '</div>' +
          '<p class="bio">' + esc(poet.bio) + '</p>' +
          '<div class="foot">' +
            '<span>本站收录 <span class="count">' + count + '</span> 篇</span>' +
            '<a href="' + esc(GENRE_PAGE[poet.genre]) + '" style="margin-left:auto">浏览' +
              esc(GENRE_NAME[poet.genre]) + ' →</a>' +
          '</div>' +
        '</article>';
      });

      html += '</div>';
    });

    host.innerHTML = html;
  }

  global.PY = global.PY || {};
  global.PY.render = {
    init: function () {
      bindCardEvents();
    },
    renderCards: renderCards,
    poemCardHTML: poemCardHTML,
    openPoem: openPoem,
    renderFeatured: renderFeatured,
    initGenrePage: initGenrePage,
    initPoetsPage: initPoetsPage,
    GENRE_NAME: GENRE_NAME
  };
})(window);
