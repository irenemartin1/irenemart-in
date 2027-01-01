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
    clearTimeout(timer); timer = 0;
    auto.setAttribute("aria-pressed", String(on));
    if (on) timer = setTimeout(function turn() {
      if (box.open || document.hidden) { timer = setTimeout(turn, 2000); return; }
      if (at === slides.length - 1) return play(false);
      go(at + 1, true); play(true);
    }, +slides[at].dataset.dwell || 13000);
  }
  auto.addEventListener("click", function () { play(!timer); });
  $("[data-exit]").addEventListener("click", function () { play(false); });

  /* The machine: pause it, and keep it still for people who ask for less motion */
  var mach = document.querySelectorAll(".mach"), pause = $("[data-pause]");
  function still(on) {
    mach.forEach(function (m) { if (on) { m.pauseAnimations();  } else m.unpauseAnimations(); });
    pause.setAttribute("aria-pressed", String(on)); pause.setAttribute("aria-label", on ? "Play the picture" : "Pause the picture");
  }
  pause.addEventListener("click", function () { still(pause.getAttribute("aria-pressed") !== "true"); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) still(true);

  /* The green button on the desk sends the next one out */
  document.querySelectorAll(".mach [data-yes]").forEach(function (y) {
    function press() { still(false); mach.forEach(function (m) { m.setCurrentTime(6.25); }); }
    y.addEventListener("click", press);
    y.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); press(); } });
  });

  /* Reels: the site tour and the HQ run-through. A cursor walks from stop to stop while the reel is on screen. */
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-reel]").forEach(function (reel) {
    var all = function (s) { return Array.prototype.slice.call(reel.querySelectorAll(s)); };
    var stops = all(".stopp"), navs = all(".hqn"), hq = navs.length > 0, n = hq ? navs.length : stops.length;
    var pages = all(".pg"), cur = reel.querySelector(".cur"), url = reel.querySelector(".lap__bar span");
    var scr = reel.querySelector(".lap__scr"), ph = reel.querySelector(".ph"), pimg = ph && ph.querySelector("img");
    var dots = Array.prototype.slice.call(reel.parentNode.querySelectorAll(".dot")), dwell = +reel.dataset.reel, k = -1, t = [], on = false;
    function later(f, ms) { t.push(setTimeout(f, ms)); }
    function point(x, y) { cur.style.left = x + "%"; cur.style.top = y + "%"; }
    function click() { cur.classList.remove("hit"); void cur.getBoundingClientRect(); cur.classList.add("hit"); }
    function spot(el, f) {
      var i = 0, j = 0, e = el;
      while (e && e !== scr) { i += e.offsetLeft; j += e.offsetTop; e = e.offsetParent; }
      point((i + el.offsetWidth * (f || .5)) / scr.offsetWidth * 100, (j + el.offsetHeight * .6) / scr.offsetHeight * 100);
    }
    function type(txt) {
      if (calm) { url.textContent = txt; return; }
      url.textContent = "";
      txt.split("").forEach(function (c, i) { later(function () { url.textContent += c; }, 260 * i / txt.length * 2); });
    }
    function show(i) {
      t.forEach(clearTimeout); t = [];
      k = (i + n) % n;
      var list = hq ? pages : stops;
      function swap() {
        list.forEach(function (e, q) { e.classList.toggle("is-on", q === k); });
        navs.forEach(function (e, q) { e.classList.toggle("is-on", q === k); });
        dots.forEach(function (e, q) { if (q === k) e.setAttribute("aria-current", "true"); else e.removeAttribute("aria-current"); });
      }
      if (hq) {
        spot(navs[k]); later(click, calm ? 0 : 620); later(swap, calm ? 0 : 720);
        var tgt = pages[k].querySelector(".vid em, .sw i, .todo li, .row b");
        if (!calm && tgt) { later(function () { spot(tgt); }, 1500); later(function () { click(); pages[k].classList.add("did"); }, 2250); }
        pages.forEach(function (p) { p.classList.remove("did"); });
      } else {
        var s = stops[k]; swap(); type(s.dataset.url);
        s.querySelectorAll("img").forEach(function (m) { m.loading = "eager"; });
        s.classList.remove("two");
        point(70, 92); later(function () { point(+s.dataset.x, +s.dataset.y); }, 500); later(click, 1500);
        if (s.children.length > 1) later(function () { s.classList.add("two"); }, 1750);
        ph.classList.toggle("is-on", !!s.dataset.phone);
        if (s.dataset.phone) { pimg.classList.remove("roll");
          pimg.onload = function () {
            pimg.style.setProperty("--roll", -Math.max(0, pimg.offsetHeight - ph.clientHeight) + "px");
            pimg.classList.add("roll");
          };
          pimg.src = s.dataset.phone; }
      }
      if (on && !calm) later(function () { show(k + 1); }, dwell);
    }
    navs.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
    dots.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
    new IntersectionObserver(function (e) {
      var was = on; on = e[e.length - 1].isIntersecting;
      if (on && !was) show(0); else if (!on) { t.forEach(clearTimeout); t = []; }
    }, { threshold: .3 }).observe(reel);
  });

  addEventListener("resize", fit);
  addEventListener("load", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  /* irenemart.in/ecosystem/#slide-4 opens the deck on slide 4 */
  var m = /^#slide-(\d+)$/.exec(location.hash);
  if (m) start(m[1] - 1);
  mark();
})();
