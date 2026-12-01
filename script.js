(function () {
  "use strict";

  var doc = document;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  /* ---------- page-load sequence ---------- */
  $$(".split .w").forEach(function (w, i) { w.style.setProperty("--i", i); });
  function start() { doc.body.classList.remove("is-loading"); }
  if (reduce) { start(); } else { setTimeout(start, 250); }

  /* ---------- statement words ---------- */
  var st = $("#statement");
  var words = [];
  if (st) {
    var parts = st.textContent.trim().split(/\s+/);
    st.setAttribute("aria-label", parts.join(" "));
    st.textContent = "";
    parts.forEach(function (p, i) {
      var s = doc.createElement("span");
      s.className = "sw";
      s.setAttribute("aria-hidden", "true");
      s.textContent = p + (i < parts.length - 1 ? " " : "");
      st.appendChild(s);
      words.push(s);
    });
    if (reduce) words.forEach(function (w) { w.classList.add("on"); });
  }

  /* ---------- scroll reveal ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    var targets = $$(".sec-head, .feature-copy, .diagram, .tl-item, .proj-copy, .proj-media, .card, .steps li, .contact h2, .contact > p, .contact .actions, .links");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (t, i) {
      t.classList.add("rv");
      t.style.setProperty("--rd", ((i % 3) * 0.08) + "s");
      io.observe(t);
    });
  } else {
    $$(".tl-item").forEach(function (t) { t.classList.add("lit"); });
  }

  /* ---------- scroll-linked: progress, statement, timeline, nav ---------- */
  var progress = $("#progress");
  var tlFill = $("#tl-fill");
  var timeline = $("#timeline");
  var ticking = false;

  function onScroll() {
    var h = doc.documentElement;
    var max = h.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";

    if (st && !reduce) {
      var r = st.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      p = Math.max(0, Math.min(1, p));
      var n = Math.round(p * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle("on", i < n);
    }

    if (timeline && tlFill) {
      var tr = timeline.getBoundingClientRect();
      var tp = (window.innerHeight * 0.6 - tr.top) / tr.height;
      tp = Math.max(0, Math.min(1, tp));
      tlFill.style.height = (tp * 100) + "%";
      $$(".tl-item", timeline).forEach(function (it) {
        var ir = it.getBoundingClientRect();
        it.classList.toggle("lit", ir.top < window.innerHeight * 0.6);
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  var navLinks = $$(".nav nav a");
  if ("IntersectionObserver" in window) {
    var secs = ["work", "projects", "skills", "journey", "contact"].map(function (id) { return doc.getElementById(id); }).filter(Boolean);
    var no = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-nav") === e.target.id); });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    secs.forEach(function (s) { no.observe(s); });
  }

  /* ---------- hero parallax ---------- */
  var stage = $("#stage");
  if (stage && finePointer && !reduce) {
    var hero = stage.parentNode;
    var layers = $$("[data-depth]", stage);
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!running) { running = true; requestAnimationFrame(loop); }
    });
    var loop = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      layers.forEach(function (l) {
        var d = parseFloat(l.getAttribute("data-depth"));
        l.style.translate = (-cx * d) + "px " + (-cy * d) + "px";
      });
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(loop); else running = false;
    };
  }

  /* ---------- cursor ---------- */
  var cur = $("#cursor");
  if (cur && finePointer && !reduce) {
    var px = 0, py = 0, mx = 0, my = 0, cOn = false;
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!cur.classList.contains("show")) cur.classList.add("show");
      if (!cOn) { cOn = true; requestAnimationFrame(cl); }
    });
    var cl = function () {
      px += (mx - px) * 0.2; py += (my - py) * 0.2;
      cur.style.transform = "translate(" + px + "px," + py + "px)";
      if (Math.abs(mx - px) > 0.3 || Math.abs(my - py) > 0.3) requestAnimationFrame(cl); else cOn = false;
    };
    doc.addEventListener("mouseover", function (e) {
      var t = e.target.closest && e.target.closest("a, button, .company, .tilt");
      cur.classList.toggle("big", !!t);
    });
    doc.addEventListener("mouseleave", function () { cur.classList.remove("show"); });
  }

  /* ---------- tilt and spotlight ---------- */
  if (finePointer && !reduce) {
    $$(".tilt").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", (x * 100) + "%");
        el.style.setProperty("--my", (y * 100) + "%");
        el.style.transform = "perspective(1100px) rotateX(" + ((0.5 - y) * 5) + "deg) rotateY(" + ((x - 0.5) * 6) + "deg) translateY(-3px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
    $$(".magnet").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3) + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- project galleries ---------- */
  $$("[data-gallery]").forEach(function (g) {
    var imgs = $$(".shots img", g);
    var tabs = $$(".thumbs button", g);
    var idx = 0;
    function show(i) {
      idx = i;
      imgs.forEach(function (im, k) { im.classList.toggle("on", k === i); });
      tabs.forEach(function (t, k) { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var n = (idx + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
          show(n); tabs[n].focus();
        }
      });
    });
    show(0);
  });

  /* ---------- tenant diagram ---------- */
  var svg = $("#tenant-svg");
  var note = $("#tenant-note");
  if (svg && note) {
    var defaultNote = note.textContent;
    var names = { a: "Company A", b: "Company B", c: "Company C" };
    var picked = null;
    var setPick = function (key) {
      picked = key;
      svg.classList.remove("has-pick", "pick-a", "pick-b", "pick-c");
      $$(".company", svg).forEach(function (g) {
        g.setAttribute("aria-pressed", String(g.getAttribute("data-t") === key));
      });
      if (key) {
        svg.classList.add("has-pick", "pick-" + key);
        note.textContent = names[key] + "'s data lives only in Database " + key.toUpperCase() + ", kept separate from every other company.";
      } else {
        note.textContent = defaultNote;
      }
    };
    $$(".company", svg).forEach(function (g) {
      var key = g.getAttribute("data-t");
      g.addEventListener("click", function () { setPick(picked === key ? null : key); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPick(picked === key ? null : key); }
      });
    });
  }

  /* ---------- copy email ---------- */
  var copyBtn = $(".copy");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.getAttribute("data-copy");
      var old = copyBtn.textContent;
      var done = function (msg) {
        copyBtn.textContent = msg;
        setTimeout(function () { copyBtn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done("Copied"); }, function () { done("Select the address above"); });
      } else {
        done("Select the address above");
      }
    });
  }
})();
