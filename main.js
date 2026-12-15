/* Huicai Printing — interactions (vanilla JS, no dependencies) */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------------- Header scroll state ---------------- */
  var header = $(".site-header");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- Mobile navigation ---------------- */
  var toggle = $(".nav-toggle");
  if (toggle) {
    var closeMenu = function () {
      document.documentElement.classList.remove("nav-open");
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", function () {
      var open = !document.body.classList.contains("nav-open");
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".mobile-menu a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* ---------------- Reveal on scroll ---------------- */
  var revealEls = $$(".reveal");
  if (revealEls.length && "IntersectionObserver" in window) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------------- FAQ: close siblings ---------------- */
  $$(".faq").forEach(function (group) {
    var items = $$("details", group);
    items.forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });

  /* ---------------- Live design preview ---------------- */
  var book = $("#previewBook");
  if (book) {
    var bindGroup = function (attr, apply) {
      var btns = $$("[" + attr + "]", $("#designer") || document);
      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          btns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
          apply(btn.getAttribute(attr));
        });
      });
    };
    bindGroup("data-cover", function (v) { book.style.setProperty("--cover", v); });
    bindGroup("data-coil", function (v) { book.style.setProperty("--coil", v); });
    bindGroup("data-motif", function (v) {
      book.setAttribute("data-motif", v);
      $$(".preview-motif svg", book).forEach(function (s) {
        s.style.display = s.getAttribute("data-svg") === v ? "block" : "none";
      });
    });
    bindGroup("data-elastic", function (v) { book.setAttribute("data-elastic", v); });
  }

  /* ---------------- Copy to clipboard helpers ---------------- */
  var copyText = function (text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); document.body.removeChild(ta); resolve();
      } catch (err) { reject(err); }
    });
  };
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-copy");
      copyText(val).then(function () {
        var old = btn.getAttribute("data-label") || btn.textContent;
        btn.setAttribute("data-label", old);
        if (btn.classList.contains("cc-copy")) {
          btn.textContent = "Copied!";
          setTimeout(function () { btn.textContent = old; }, 1800);
        }
      }).catch(function () {});
    });
  });

  /* ---------------- Quote builder ---------------- */
  var form = $("#quoteForm");
  if (form) {
    var FORMATS = {
      planner: ["Weekly planner", "Daily planner", "Monthly planner", "Academic / student planner", "Teacher lesson planner", "Budget & goal planner", "Undated planner", "Not sure yet — help me choose"],
      calendar: ["Wall calendar", "Desk / tent calendar", "Mini calendar card", "Poster calendar", "Photo calendar", "Countdown / advent calendar", "Not sure yet — help me choose"],
      notebook: ["Hardcover journal", "Vegan leather notebook", "Softcover notebook", "Spiral notebook", "Pocket notebook (A6)", "Corporate gift set", "Not sure yet — help me choose"],
      other: ["Custom box / packaging", "Sticker sheets", "Notepad / sticky notes", "Mixed gift set", "Something else"]
    };
    var SIZES = {
      planner: ["A5 — 148 × 210 mm", "B5 — 176 × 250 mm", "A4 — 210 × 297 mm", '6 × 9 in — 152 × 229 mm', '7 × 9 in — 178 × 229 mm', '8.5 × 11 in — 216 × 279 mm', "Custom size"],
      calendar: ["A4 — 210 × 297 mm", "A3 — 297 × 420 mm", "A2 — 420 × 594 mm", '8.5 × 11 in', '11 × 17 in', '8 × 8 in square', '12 × 12 in square', "A5 desk size — 148 × 210 mm", "Custom size"],
      notebook: ["A6 — 105 × 148 mm", "A5 — 148 × 210 mm", "B5 — 176 × 250 mm", "A4 — 210 × 297 mm", '8.5 × 11 in — 216 × 279 mm', "Custom size"],
      other: ["Standard size", "Custom size", "Not sure yet"]
    };
    var fmtSel = $("#qFormat"), sizeSel = $("#qSize");
    var fill = function (sel, list) {
      if (!sel) return;
      sel.innerHTML = "";
      list.forEach(function (item) {
        var o = document.createElement("option");
        o.textContent = item; sel.appendChild(o);
      });
    };
    var currentProduct = function () {
      var c = form.querySelector('input[name="product"]:checked');
      return c ? c.value : "planner";
    };
    var syncProduct = function () {
      var p = currentProduct();
      fill(fmtSel, FORMATS[p] || FORMATS.other);
      fill(sizeSel, SIZES[p] || SIZES.other);
      update();
    };

    var summary = $("#qSummary");
    var msg = $("#qMsg");
    var LABELS = {
      name: "Name", email: "Email", company: "Company", country: "Country",
      qFormat: "Product type", qSize: "Size", qQty: "Quantity", qCover: "Cover", qBinding: "Binding",
      qFinish: "Finishing", qDate: "Target date", qArtwork: "Artwork"
    };
    var PRODUCT_NAMES = { planner: "Custom planner", calendar: "Custom calendar", notebook: "Notebook / journal", other: "Other / custom print" };

    var getState = function () {
      var state = {};
      Object.keys(LABELS).forEach(function (k) {
        var el = form.elements[k];
        if (!el) return;
        var v = (el.value || "").trim();
        if (k === "qQty" && v) v = Number(v).toLocaleString("en-US") + " pcs";
        if (k === "qDate" && v) {
          var d = new Date(v + "T00:00:00");
          if (!isNaN(d)) v = d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
        }
        if (v) state[LABELS[k]] = v;
      });
      var extra = form.elements["message"] ? form.elements["message"].value.trim() : "";
      if (extra) state["Notes"] = extra;
      var ordered = { "Product": PRODUCT_NAMES[currentProduct()] };
      Object.keys(state).forEach(function (k) { ordered[k] = state[k]; });
      return ordered;
    };

    var buildText = function (state, forWhatsApp) {
      var lines = [];
      if (forWhatsApp) {
        lines.push("Hello Huicai Printing, I'd like a quote:");
        lines.push("");
      } else {
        lines.push("Hello Huicai Printing team,");
        lines.push("");
        lines.push("I'd like a quotation for the project below. Please send pricing, lead time and the next steps.");
        lines.push("");
      }
      lines.push("PROJECT SUMMARY");
      Object.keys(state).forEach(function (k) { lines.push("- " + k + ": " + state[k]); });
      if (!forWhatsApp) {
        lines.push("");
        lines.push("Thank you,");
        lines.push(state["Name"] || "");
      }
      return lines.join("\n");
    };

    var update = function () {
      var state = getState();
      var keys = Object.keys(state);
      if (!summary) return;
      if (!keys.length) { summary.innerHTML = '<li><span class="summary-empty">Your selections will appear here as you fill in the form.</span></li>'; return; }
      summary.innerHTML = "";
      keys.forEach(function (k) {
        var li = document.createElement("li");
        var b = document.createElement("b"); b.textContent = k;
        var s = document.createElement("span"); s.textContent = state[k];
        li.appendChild(b); li.appendChild(s); summary.appendChild(li);
      });
    };

    $$('input[name="product"]', form).forEach(function (r) {
      r.addEventListener("change", function () { syncProduct(); msg.textContent = ""; });
    });
    form.addEventListener("input", function () { update(); msg.textContent = ""; msg.classList.remove("show"); });
    form.addEventListener("change", function () { update(); });

    var validate = function () {
      var name = form.elements["name"].value.trim();
      var email = form.elements["email"].value.trim();
      if (!name || !email || email.indexOf("@") < 1) {
        msg.textContent = "Please add your name and email first, so our team can reply to you.";
        msg.classList.add("show");
        (name ? form.elements["email"] : form.elements["name"]).focus();
        return false;
      }
      return true;
    };

    var qEmail = $("#qEmail");
    if (qEmail) qEmail.addEventListener("click", function () {
      if (!validate()) return;
      var state = getState();
      var subject = "Quote request: " + state["Product"] + (state["Company"] ? " — " + state["Company"] : "");
      var href = "mailto:luna@huicaiprinting.cn?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(buildText(state, false));
      window.location.href = href;
      msg.textContent = "Opening your email app with the inquiry filled in — just press Send.";
      msg.classList.add("show");
    });

    var qWhats = $("#qWhats");
    if (qWhats) qWhats.addEventListener("click", function () {
      var state = getState();
      var href = "https://wa.me/8615360847977?text=" + encodeURIComponent(buildText(state, true));
      window.open(href, "_blank", "noopener");
    });

    var qCopy = $("#qCopy");
    if (qCopy) qCopy.addEventListener("click", function () {
      var state = getState();
      copyText(buildText(state, false)).then(function () {
        msg.textContent = "Inquiry copied — paste it into WeChat, WhatsApp or an email to luna@huicaiprinting.cn.";
        msg.classList.add("show");
      }).catch(function () {
        msg.textContent = "Copy was blocked by your browser. Please select the text and copy manually.";
        msg.classList.add("show");
      });
    });

    syncProduct();
  }
})();
