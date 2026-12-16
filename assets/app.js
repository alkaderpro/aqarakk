/* عقارك — بحث وفلترة وترتيب + معرض الصور */
(function () {
  "use strict";

  function norm(s) {
    return (s || "")
      .toString()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06f0); })
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ---------- كتالوج الوحدات ---------- */
  var grid = document.getElementById("grid");
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
    var empty = document.getElementById("empty");
    var countEl = document.getElementById("count");
    var qEl = document.getElementById("q");
    var sortEl = document.getElementById("sort");
    var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
    var state = { q: "", type: "all", sort: "newest" };

    cards.forEach(function (c) {
      c.dataset.hay = norm(c.dataset.search || "");
    });

    function apply() {
      var tokens = norm(state.q).split(" ").filter(Boolean);
      var shown = 0;
      cards.forEach(function (c) {
        var okType = state.type === "all" || c.dataset.type === state.type;
        var hay = c.dataset.hay;
        var okQ = tokens.every(function (t) { return hay.indexOf(t) !== -1; });
        var show = okType && okQ;
        c.hidden = !show;
        if (show) shown++;
      });

      var sorted = cards.slice().sort(function (a, b) {
        if (state.sort === "cheap") return +a.dataset.price - +b.dataset.price;
        if (state.sort === "expensive") return +b.dataset.price - +a.dataset.price;
        return +b.dataset.order - +a.dataset.order;
      });
      sorted.forEach(function (c) { grid.insertBefore(c, empty); });

      if (countEl) countEl.innerHTML = "<b>" + shown + "</b> وحدة";
      if (empty) empty.hidden = shown !== 0;
    }

    if (qEl) {
      qEl.addEventListener("input", function () { state.q = qEl.value; apply(); });
    }
    if (sortEl) {
      sortEl.addEventListener("change", function () { state.sort = sortEl.value; apply(); });
    }
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.type = chip.dataset.type;
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", c === chip ? "true" : "false");
        });
        apply();
      });
    });
    apply();
  }

  /* ---------- معرض الصور ---------- */
  var mainImg = document.getElementById("main-img");
  if (mainImg) {
    var thumbs = Array.prototype.slice.call(document.querySelectorAll(".g-thumb"));
    var lb = document.getElementById("lightbox");
    var lbImg = document.getElementById("lb-img");
    var lbCount = document.getElementById("lb-count");
    var current = 0;

    function pick(i) {
      current = (i + thumbs.length) % thumbs.length;
      var t = thumbs[current];
      mainImg.src = t.dataset.src;
      mainImg.alt = t.dataset.alt;
      thumbs.forEach(function (x, k) {
        x.setAttribute("aria-current", k === current ? "true" : "false");
      });
    }

    function showLb(i) {
      pick(i);
      lbImg.src = thumbs[current].dataset.src;
      lbImg.alt = thumbs[current].dataset.alt;
      lbCount.textContent = (current + 1) + " / " + thumbs.length;
      lb.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function hideLb() {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    thumbs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(i); });
    });
    mainImg.addEventListener("click", function () { showLb(current); });
    var zoomBtn = document.getElementById("zoom-btn");
    if (zoomBtn) zoomBtn.addEventListener("click", function () { showLb(current); });

    document.getElementById("lb-close").addEventListener("click", hideLb);
    document.getElementById("lb-next").addEventListener("click", function () { showLb(current + 1); });
    document.getElementById("lb-prev").addEventListener("click", function () { showLb(current - 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) hideLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") hideLb();
      if (e.key === "ArrowLeft") showLb(current + 1);
      if (e.key === "ArrowRight") showLb(current - 1);
    });

    /* ضيف لينك الصفحة لرسالة واتساب */
    if (location.protocol === "http:" || location.protocol === "https:") {
      var btns = document.querySelectorAll(".btn-wa");
      Array.prototype.forEach.call(btns, function (b) {
        b.href = b.href + encodeURIComponent("\n" + location.href);
      });
    }
  }
})();
