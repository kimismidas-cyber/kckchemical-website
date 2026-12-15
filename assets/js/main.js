(function () {
  "use strict";
  var doc = document.documentElement;
  var lang = doc.lang && doc.lang.indexOf("ko") === 0 ? "ko" : "en";

  /* Mobile menu */
  var btn = document.querySelector(".menu-btn");
  if (btn) {
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
        document.body.classList.remove("menu-open");
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    });
  }

  /* Reveal on scroll (content stays visible if unsupported) */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && items.length) {
    doc.classList.add("js");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () { items.forEach(function (el) { el.classList.add("in"); }); }, 2500);
  }

  /* Product filter */
  var grid = document.querySelector("[data-product-grid]");
  if (grid) {
    var state = { resin: "all", reinf: "all" };
    var cards = grid.querySelectorAll(".card");
    var blocks = grid.querySelectorAll(".resin-block");
    var countEl = document.querySelector("[data-count]");
    var emptyEl = document.querySelector("[data-empty]");
    var chips = document.querySelectorAll(".chip[data-filter]");

    function apply() {
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (state.resin === "all" || c.dataset.resin === state.resin) &&
                 (state.reinf === "all" || c.dataset.reinf === state.reinf);
        c.hidden = !ok;
        if (ok) shown++;
      });
      blocks.forEach(function (b) {
        b.hidden = !b.querySelector(".card:not([hidden])");
      });
      chips.forEach(function (ch) {
        ch.setAttribute("aria-pressed", state[ch.dataset.filter] === ch.dataset.value ? "true" : "false");
      });
      if (countEl) countEl.textContent = lang === "ko" ? shown + "개 소재 카테고리" : shown + (shown === 1 ? " material category" : " material categories");
      if (emptyEl) emptyEl.hidden = shown !== 0;
    }
    chips.forEach(function (ch) {
      ch.addEventListener("click", function () {
        state[ch.dataset.filter] = ch.dataset.value;
        apply();
      });
    });
    var reset = document.querySelector("[data-reset]");
    if (reset) reset.addEventListener("click", function () { state.resin = "all"; state.reinf = "all"; apply(); });
    var h = (location.hash || "").replace("#", "").toLowerCase();
    var valid = ["pa6", "pa66", "pa46", "ppa", "tpu"];
    if (valid.indexOf(h) > -1) state.resin = h;
    apply();
  }

  /* Inquiry form -> mailto */
  var form = document.querySelector("[data-inquiry]");
  if (form) {
    var status = form.querySelector(".form-status");
    var T = lang === "ko" ? {
      required: "필수 입력 항목입니다.",
      email: "올바른 이메일 주소를 입력해 주세요.",
      consent: "개인정보 수집·이용에 동의해 주세요.",
      fix: "입력 내용을 확인해 주세요.",
      ok: "메일 작성 창을 열었습니다. 메일 앱에서 내용을 확인한 뒤 전송해 주세요. 창이 열리지 않으면 admin@kckchemical.com 으로 직접 보내 주시기 바랍니다.",
      subject: "[홈페이지 문의] ",
      labels: { name: "성명", company: "회사명", email: "이메일", phone: "연락처", material: "관심 소재", quantity: "예상 수량", message: "문의 내용" },
      consentLine: "개인정보 수집·이용 동의: 동의함"
    } : {
      required: "This field is required.",
      email: "Please enter a valid email address.",
      consent: "Please agree to the collection and use of personal information.",
      fix: "Please check the highlighted fields.",
      ok: "Your email app has been opened with the inquiry. Please review and send it. If nothing opened, write to admin@kckchemical.com directly.",
      subject: "[Website inquiry] ",
      labels: { name: "Name", company: "Company", email: "Email", phone: "Phone", material: "Material of interest", quantity: "Estimated quantity", message: "Message" },
      consentLine: "Consent to collection and use of personal information: Agreed"
    };

    function setErr(field, msg) {
      var el = form.querySelector('[name="' + field + '"]');
      var err = form.querySelector('[data-err="' + field + '"]');
      if (el) el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg || "";
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements;
      var ok = true;
      ["name", "company", "email", "message"].forEach(function (k) {
        var v = (f[k].value || "").trim();
        if (!v) { setErr(k, T.required); ok = false; } else setErr(k, "");
      });
      var em = (f.email.value || "").trim();
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { setErr("email", T.email); ok = false; }
      var consentErr = form.querySelector('[data-err="consent"]');
      if (!f.consent.checked) { consentErr.textContent = T.consent; ok = false; } else consentErr.textContent = "";

      if (!ok) {
        status.className = "form-status show bad";
        status.textContent = T.fix;
        var first = form.querySelector('[aria-invalid="true"]') || (!f.consent.checked ? f.consent : null);
        if (first) first.focus();
        return;
      }
      var L = T.labels;
      var lines = [];
      ["name", "company", "email", "phone", "material", "quantity"].forEach(function (k) {
        var v = (f[k].value || "").trim();
        lines.push(L[k] + ": " + (v || "-"));
      });
      lines.push("", L.message + ":", f.message.value.trim(), "", T.consentLine);
      var subject = T.subject + f.company.value.trim() + (f.material.value ? " / " + f.material.value : "");
      var href = "mailto:admin@kckchemical.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\r\n"));
      status.className = "form-status show ok";
      status.textContent = T.ok;
      window.location.href = href;
    });
    form.querySelectorAll("input, textarea, select").forEach(function (el) {
      el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") setErr(el.name, ""); });
    });
  }
})();
