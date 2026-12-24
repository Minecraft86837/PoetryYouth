/**
 * storage.js —— localStorage 的统一封装
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 不直接调用 localStorage 的原因有三条：
 *   1. localStorage 只能存字符串，存对象要先 JSON.stringify、读出来要 JSON.parse，
 *      这层转换写两遍很容易漏，统一封起来就不用了。
 *   2. 浏览器在隐私模式或用户禁用存储时，读写会直接抛异常。
 *      如果不捕获，一个点赞就能让整页脚本停住。这里全部用 try/catch 兜住。
 *   3. 键名统一加前缀，避免和同一域名下其他页面（比如同主机的别的作业）冲突。
 */
(function (global) {
  "use strict";

  // 所有键都加这个前缀，清理时也好辨认
  var PREFIX = "py:";

  /**
   * 读取并反序列化。
   * @param {string} key      业务键名，不含前缀
   * @param {*}      fallback 读不到或解析失败时返回的默认值
   */
  function load(key, fallback) {
    try {
      var raw = global.localStorage.getItem(PREFIX + key);
      if (raw === null) {
        return fallback;
      }
      return JSON.parse(raw);
    } catch (error) {
      // JSON 坏了、存储被禁用，都走这里，安静地退回默认值
      return fallback;
    }
  }

  /**
   * 序列化并写入。
   * @returns {boolean} 是否写入成功
   */
  function save(key, value) {
    try {
      global.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  /** 删除单个键 */
  function remove(key) {
    try {
      global.localStorage.removeItem(PREFIX + key);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * 探测本地存储是否真正可用。
   * 有些浏览器的隐私模式下 localStorage 存在但一写就抛异常，
   * 所以必须实际写一次再删掉才能确认。
   */
  function available() {
    try {
      var probe = PREFIX + "__probe__";
      global.localStorage.setItem(probe, "1");
      global.localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  }

  global.PY = global.PY || {};
  global.PY.storage = {
    load: load,
    save: save,
    remove: remove,
    available: available,
    PREFIX: PREFIX
  };
})(window);
