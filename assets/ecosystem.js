/* /ecosystem: chapter rail, picture viewer and presentation mode.
   The presentation is built from the page's own [data-slide] sections, so there is nothing else to keep up to date. */
(function () {
  "use strict";
  var root = document.documentElement, body = document.body;
  var slides = Array.prototype.slice.call(document.querySelectorAll("[data-slide]"));
  var $ = function (s) { return document.querySelector(s); };
  root.classList.add("js");

  /* Labels that change on a date */
  var now = new Date();
  document.querySelectorAll("[data-on]").forEach(function (el) {
    var d = el.dataset.on.split("-");
    if (now >= new Date(+d[0], d[1] - 1, +d[2])) {
      el.textContent = el.dataset.then;
      el.classList.remove("st-soon"); el.classList.add("st-live");
    }
  });

  /* The catalog picture: show the marked space while the file is missing */
  var cat = $("[data-catalog]"), catImg = cat.querySelector("img");
  function missing() { cat.classList.add("is-empty"); fit(); }
  catImg.addEventListener("error", missing);
  catImg.addEventListener("load", function () { cat.classList.remove("is-empty"); fit(); });
  if (catImg.complete && !catImg.naturalWidth) missing();

  /* Picture viewer */
  var box = $("#box"), big = box.querySelector("img");
  document.querySelectorAll("[data-zoom]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      var s = b.querySelector("img"), r = s.getBoundingClientRect(), pan = big.parentNode;
      /* open big pictures at the spot that was tapped */
      var fx = e.clientX ? (e.clientX - r.left) / r.width : 0, fy = e.clientY ? (e.clientY - r.top) / r.height : 0;
      function aim() { pan.scrollLeft = fx * big.offsetWidth - pan.clientWidth / 2; pan.scrollTop = fy * big.offsetHeight - pan.clientHeight / 2; }
      big.onload = aim;
      big.src = s.dataset.full || s.currentSrc || s.src; big.alt = s.alt;
      box.classList.toggle("is-full", b.dataset.zoom === "full");
      box.showModal(); aim();
    });
  });
  box.querySelector("button").addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });

  /* Chapter rail follows the page */
  var rail = Array.prototype.slice.call(document.querySelectorAll(".rail [data-ch]")), chNow = 0;
  function mark() {
    if (presenting()) return;
    var y = innerHeight * .4, cur = slides[0];
    slides.forEach(function (s) { if (s.getBoundingClientRect().top <= y) cur = s; });
    if (cur.dataset.chapter === chNow) return;
    chNow = cur.dataset.chapter;
    rail.forEach(function (a) {
      var on = a.dataset.ch === chNow;
      if (on) {
        a.setAttribute("aria-current", "true");
        var l = a.parentNode;
        l.scrollTo({ left: a.offsetLeft - l.offsetLeft - 30, behavior: "smooth" });
      } else a.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", mark, { passive: true });

  /* Sections arrive gently */
  if ("IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); seen.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".prod__pic, .ask article, .trio article, .quad article, .founder__me").forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("rise"); seen.observe(el); }
    });
  }

  /* Presentation mode */
  var deck = $("#deck"), at = 0, back = null;
  var names = rail.map(function (a) { return a.textContent; });
  var chBox = $(".deck__ch"), sel = $("#goto"), num = $(".deck__n"), bar = $(".deck__rope i");
  var prev = $("[data-prev]"), next = $("[data-next]");
  function presenting() { return body.classList.contains("presenting"); }
  function firstOf(ch) { return slides.findIndex(function (s) { return s.dataset.chapter === String(ch); }); }

  names.forEach(function (n, i) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = n;
    b.addEventListener("click", function () { go(firstOf(i + 1)); });
    chBox.appendChild(b);
    var g = document.createElement("optgroup"); g.label = n;
    slides.forEach(function (s, k) {
      if (s.dataset.chapter !== String(i + 1)) return;
      var o = document.createElement("option"); o.value = k; o.textContent = (k + 1) + ". " + s.dataset.title; g.appendChild(o);
    });
    sel.appendChild(g);
  });
  sel.addEventListener("change", function () { go(+sel.value); });

  /* On big screens, size each slide to fill the room it has. Phones and tablets held upright scroll instead. */
  function fit() {
    if (!presenting()) return;
    var s = slides[at], el = s.querySelector(".slide__in");
    el.style.zoom = "";
    if (innerWidth < 861) return;
    var lo = .45, hi = 1.7;
    for (var i = 0; i < 9; i++) {
      var m = (lo + hi) / 2;
      el.style.zoom = m;
      if (s.scrollHeight <= s.clientHeight + 1 && s.scrollWidth <= s.clientWidth + 1) lo = m; else hi = m;
    }
    el.style.zoom = lo;
  }
  function setHash(h) { try { history.replaceState(null, "", h); } catch (e) { /* not allowed in some frames */ } }

  function go(i, quiet) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    var s = slides[i];
    s.style.setProperty("--from", i < at ? "-40px" : "40px");
    slides[at].classList.remove("is-on");
    at = i; s.classList.add("is-on"); s.scrollTop = 0;
    s.querySelectorAll("img[loading]").forEach(function (m) { m.loading = "eager"; });
    if (slides[i + 1]) slides[i + 1].querySelectorAll("img[loading]").forEach(function (m) { m.loading = "eager"; });
    fit();
    num.textContent = (i + 1) + " / " + slides.length;
    bar.style.transform = "scaleX(" + (i + 1) / slides.length + ")";
    prev.disabled = i === 0; next.disabled = i === slides.length - 1;
    sel.value = i;
    Array.prototype.forEach.call(chBox.children, function (b, k) {
      if (String(k + 1) === s.dataset.chapter) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    setHash("#slide-" + (i + 1));
    if (!quiet) { s.tabIndex = -1; s.focus({ preventScroll: true }); }
  }
  function start(i) {
    back = document.activeElement;
    body.classList.add("presenting"); deck.hidden = false;
    go(i);
  }
  function stop() {
    if (!presenting()) return;
    var s = slides[at];
    body.classList.remove("presenting"); deck.hidden = true;
    slides.forEach(function (x) { x.classList.remove("is-on"); x.querySelector(".slide__in").style.zoom = ""; });
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    setHash("#" + s.id);
    root.style.scrollBehavior = "auto"; s.scrollIntoView(); root.style.scrollBehavior = "";
    if (back && back.focus) back.focus({ preventScroll: true });
    chNow = 0; mark();
  }
  function current() {
    var y = innerHeight * .4, k = 0;
    slides.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) k = i; });
    return k;
  }
  document.querySelectorAll("[data-present]").forEach(function (b) {
    b.addEventListener("click", function () {
      start(current());
      /* Full screen where the browser allows it (iPhones don't); the deck fills the window either way */
      if (root.requestFullscreen) { var p = root.requestFullscreen(); if (p && p.catch) p.catch(function () {}); }
    });
  });
  var wasFull = false;
  document.addEventListener("fullscreenchange", function () {
    if (wasFull && !document.fullscreenElement) stop();
    wasFull = !!document.fullscreenElement;
  });
  prev.addEventListener("click", function () { go(at - 1); });
  next.addEventListener("click", function () { go(at + 1); });
  $("[data-exit]").addEventListener("click", stop);

  /* Links to a section inside the page move the deck instead */
  slides.forEach(function (s) {
    s.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || !presenting()) return;
      var k = slides.findIndex(function (x) { return "#" + x.id === a.getAttribute("href"); });
      if (k > -1) { e.preventDefault(); go(k); }
    });
  });

  addEventListener("keydown", function (e) {
    if (!presenting() || box.open || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target, onControl = t.closest && t.closest("a, button, select");
    if (t.tagName === "SELECT") return;
    var k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || (k === " " && !e.shiftKey && !onControl)) go(at + 1);
    else if (k === "ArrowLeft" || k === "PageUp" || (k === " " && e.shiftKey && !onControl)) go(at - 1);
    else if (k === "Home") go(0);
    else if (k === "End") go(slides.length - 1);
    else if (k >= "1" && k <= String(names.length)) go(firstOf(k));
    else if (k === "Escape") stop();
    else return;
    e.preventDefault();
  });

  /* Swipe */
  var x0 = null, y0 = 0;
  addEventListener("touchstart", function (e) { x0 = presenting() && !box.open && e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(at + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Auto: the deck turns its own pages */
  var auto = $("[data-auto]"), timer = 0;
  function play(on) {
    clearInterval(timer); timer = 0;
    auto.setAttribute("aria-pressed", String(on));
    if (on) timer = setInterval(function () {
      if (box.open || document.hidden) return;
      if (at === slides.length - 1) play(false); else go(at + 1, true);
    }, 13000);
  }
  auto.addEventListener("click", function () { play(!timer); });
  $("[data-exit]").addEventListener("click", function () { play(false); });

  /* The machine: pause it, and keep it still for people who ask for less motion */
  var mach = document.querySelectorAll(".mach"), pause = $("[data-pause]");
  function still(on) {
    mach.forEach(function (m) { if (on) { m.pauseAnimations(); m.setCurrentTime(4); } else m.unpauseAnimations(); });
    pause.setAttribute("aria-pressed", String(on)); pause.textContent = on ? "Start the machine" : "Pause";
  }
  pause.addEventListener("click", function () { still(pause.getAttribute("aria-pressed") !== "true"); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) still(true);

  /* Try my job: sample cards to approve or send back */
  var job = $("[data-try]"), card = job.querySelector(".try__card"), out = job.querySelector(".try__out"), jn = 0;
  var jobs = [["eBuilt.app", "A short video with Otto"], ["Insurance OS", "A lesson with Polly"], ["eBuilt.me", "A new wallpaper for the month"], ["eBuilt.me Kids", "A page to print and fold"]];
  function deal() { card.querySelector("span").textContent = jobs[jn][0]; card.querySelector("b").textContent = jobs[jn][1]; card.className = "try__card"; }
  function answer(yes) {
    if (card.className !== "try__card") return;
    card.classList.add(yes ? "goes" : "back");
    out.textContent = yes ? "Out it goes, through the " + jobs[jn][0] + " door." : "Back to the crew, with my note.";
    jn = (jn + 1) % jobs.length; setTimeout(deal, 1100);
  }
  job.querySelector("[data-yes]").addEventListener("click", function () { answer(true); });
  job.querySelector("[data-change]").addEventListener("click", function () { answer(false); });
  deal();

  addEventListener("resize", fit);
  addEventListener("load", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  /* irenemart.in/ecosystem/#slide-4 opens the deck on slide 4 */
  var m = /^#slide-(\d+)$/.exec(location.hash);
  if (m) start(m[1] - 1);
  mark();
})();
