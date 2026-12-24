/**
 * auth.js —— 登录页与注册页的前端校验
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 必须说清楚：这里没有后端。
 * 表单提交事件被 preventDefault 拦下，数据不会发往任何地方，
 * 「登录成功」「注册成功」只是一条界面提示。
 * 真正接后端时，这一层校验要保留（用于即时反馈），
 * 但服务端必须再做一遍，前端校验永远不算安全边界。
 */
(function (global) {
  "use strict";

  var doc = global.document;
  var ui = global.PY.ui;

  /**
   * 邮箱格式：本地部分 + @ + 域名 + 点 + 顶级域。
   * 比「包含 @ 就算对」严格，但仍然只是粗筛，
   * 真正合法的邮箱地址只有发信才能验证。
   */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var USERNAME_MIN = 2;
  var USERNAME_MAX = 16;
  var PASSWORD_MIN = 6;

  /* ---------------- 登录 ---------------- */

  function initLogin() {
    var form = doc.getElementById("login-form");
    if (!form) {
      return;
    }

    var userInput = doc.getElementById("login-user");
    var passInput = doc.getElementById("login-pass");
    var msg = doc.getElementById("login-msg");

    // 失焦即提示，边填边改
    ui.bindRequired(userInput);
    ui.bindRequired(passInput);

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      ui.clearFieldError(userInput);
      ui.clearFieldError(passInput);

      var user = userInput.value.trim();
      var pass = passInput.value;

      if (user === "") {
        ui.showFieldError(userInput, "请填写用户名");
        userInput.focus();
        ui.setMessage(msg, "请先补齐必填项", "err");
        return;
      }
      if (pass === "") {
        ui.showFieldError(passInput, "请填写密码");
        passInput.focus();
        ui.setMessage(msg, "请先补齐必填项", "err");
        return;
      }

      // 走到这里说明前端校验通过——注意，还没有任何"验证"发生过
      ui.setMessage(msg, "登录成功！（演示，未连接后端）", "ok", 3200);
    });

    form.addEventListener("reset", function () {
      ui.clearFieldError(userInput);
      ui.clearFieldError(passInput);
      ui.setMessage(msg, "", null, 0);
    });
  }

  /* ---------------- 注册 ---------------- */

  function initRegister() {
    var form = doc.getElementById("register-form");
    if (!form) {
      return;
    }

    var userInput = doc.getElementById("reg-user");
    var passInput = doc.getElementById("reg-pass");
    var pass2Input = doc.getElementById("reg-pass2");
    var mailInput = doc.getElementById("reg-mail");
    var avatarInput = doc.getElementById("reg-avatar");
    var preview = doc.getElementById("avatar-preview");
    var msg = doc.getElementById("register-msg");

    ui.bindRequired(userInput);
    ui.bindRequired(passInput);
    ui.bindRequired(pass2Input);
    ui.bindRequired(mailInput);

    /* ---- 各项的单独校验，返回错误文字，通过则返回空串 ---- */

    function checkUser() {
      var value = userInput.value.trim();
      if (value === "") {
        return "请填写用户名";
      }
      if (value.length < USERNAME_MIN || value.length > USERNAME_MAX) {
        return "用户名需 " + USERNAME_MIN + " 至 " + USERNAME_MAX + " 个字符";
      }
      return "";
    }

    function checkPass() {
      var value = passInput.value;
      if (value === "") {
        return "请填写密码";
      }
      if (value.length < PASSWORD_MIN) {
        return "密码至少 " + PASSWORD_MIN + " 位";
      }
      return "";
    }

    function checkPass2() {
      var value = pass2Input.value;
      if (value === "") {
        return "请再次输入密码";
      }
      if (value !== passInput.value) {
        return "两次输入的密码不一致";
      }
      return "";
    }

    function checkMail() {
      var value = mailInput.value.trim();
      if (value === "") {
        return "请填写邮箱";
      }
      if (!EMAIL_RE.test(value)) {
        return "邮箱格式不正确，例如 name@example.com";
      }
      return "";
    }

    /** 失焦时校验单个字段；空着不报错，交给提交时统一提示 */
    function bindLiveCheck(input, checker) {
      input.addEventListener("blur", function () {
        if (input.value === "") {
          return;
        }
        var error = checker();
        if (error) {
          ui.showFieldError(input, error);
        } else {
          ui.clearFieldError(input);
        }
      });
      input.addEventListener("input", function () {
        // 已经红着的字段，用户一动就重新判断，错了继续红、对了立刻恢复
        if (input.classList.contains("is-invalid")) {
          var error = checker();
          if (error) {
            ui.showFieldError(input, error);
          } else {
            ui.clearFieldError(input);
          }
        }
      });
    }

    bindLiveCheck(userInput, checkUser);
    bindLiveCheck(passInput, checkPass);
    bindLiveCheck(pass2Input, checkPass2);
    bindLiveCheck(mailInput, checkMail);

    // 改密码后，确认密码的提示要跟着失效，否则会停在旧结论上
    passInput.addEventListener("input", function () {
      if (pass2Input.value !== "" && !pass2Input.classList.contains("is-invalid")) {
        if (checkPass2()) {
          ui.clearFieldError(pass2Input);
        }
      }
    });

    /* ---- 头像本地预览 ---- */

    var lastObjectUrl = null;

    if (avatarInput && preview) {
      avatarInput.addEventListener("change", function () {
        var file = avatarInput.files && avatarInput.files[0];

        // 清掉上一次生成的地址，否则会一直占着内存不释放
        if (lastObjectUrl) {
          global.URL.revokeObjectURL(lastObjectUrl);
          lastObjectUrl = null;
        }

        if (!file) {
          preview.hidden = true;
          preview.removeAttribute("src");
          return;
        }

        if (/^image\//.test(file.type) === false) {
          ui.showFieldError(avatarInput, "请选择图片文件");
          preview.hidden = true;
          avatarInput.value = "";
          return;
        }

        if (file.size > 2 * 1024 * 1024) {
          ui.showFieldError(avatarInput, "图片请小于 2MB");
          preview.hidden = true;
          avatarInput.value = "";
          return;
        }

        ui.clearFieldError(avatarInput);
        lastObjectUrl = global.URL.createObjectURL(file);
        preview.src = lastObjectUrl;
        preview.hidden = false;
        preview.alt = "头像预览";
      });
    }

    /* ---- 提交 ---- */

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      // 五个字段一起校验，把所有问题一次列出来，
      // 而不是"改一个报一个"，让用户来回点五次
      var checks = [
        { input: userInput, error: checkUser() },
        { input: passInput, error: checkPass() },
        { input: pass2Input, error: checkPass2() },
        { input: mailInput, error: checkMail() }
      ];

      var firstInvalid = null;

      checks.forEach(function (item) {
        if (item.error) {
          ui.showFieldError(item.input, item.error);
          if (!firstInvalid) {
            firstInvalid = item.input;
          }
        } else {
          ui.clearFieldError(item.input);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        ui.setMessage(msg, "还有 " + checks.filter(function (i) { return i.error; }).length + " 项需要修改", "err");
        return;
      }

      ui.setMessage(msg, "注册成功！（演示，未连接后端）", "ok", 3400);
    });

    form.addEventListener("reset", function () {
      [userInput, passInput, pass2Input, mailInput, avatarInput].forEach(function (input) {
        ui.clearFieldError(input);
      });
      if (preview) {
        preview.hidden = true;
        preview.removeAttribute("src");
      }
      if (lastObjectUrl) {
        global.URL.revokeObjectURL(lastObjectUrl);
        lastObjectUrl = null;
      }
      ui.setMessage(msg, "", null, 0);
    });
  }

  global.PY = global.PY || {};
  global.PY.auth = {
    initLogin: initLogin,
    initRegister: initRegister
  };
})(window);
