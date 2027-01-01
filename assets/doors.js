/* Five doors. Pick one. Draws the list in offers.js into every <div data-doors>. */
(function () {
  "use strict";
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function day(s) { var d = s.split("-"); return new Date(+d[0], d[1] - 1, +d[2]); }
  function pic(n, lazy) { var i = make("img"); i.alt = ""; if (lazy) i.loading = "lazy"; i.width = i.height = 220; i.src = (window.OFFER_PICS || "/assets/offers/") + n + ".webp?v=2"; return i; }
  var now = new Date();
  function card(o) {
    var x = o[8] || {}, c = make(o[6] ? "a" : "div", "of");
    if (x.until && now >= day(x.until)) return null;
    if (o[6]) { c.href = o[6]; c.target = "_blank"; c.rel = "noopener"; }
    c.appendChild(pic(o[0], true));
    var t = make("div", "of__t"), st = x.on && now >= day(x.on) ? "" : o[7];
    if (st) t.appendChild(make("span", "of__st", st));
    t.appendChild(make("h3", "", o[1]));
    var p = make("p", "of__p"); p.appendChild(make("b", "", o[2])); if (o[3]) p.appendChild(make("span", "", " " + o[3])); t.appendChild(p);
    t.appendChild(make("p", "of__d", o[4]));
    t.appendChild(make("span", "of__go", o[5]));
    c.appendChild(t); return c;
  }
  document.querySelectorAll("[data-doors]").forEach(function (box, n) {
    box.textContent = "";
    var row = make("div", "drs"), room = make("div", "room"), open = -1;
    room.id = "room-" + n; room.hidden = true; room.setAttribute("aria-live", "polite");
    var btns = window.OFFERS.map(function (d, i) {
      var b = make("button", "dr dr--" + d.id); b.type = "button";
      b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", room.id);
      var leaf = make("span", "dr__leaf"), win = make("span", "dr__win"); win.appendChild(pic(d.pic));
      leaf.appendChild(win); leaf.appendChild(make("b", "", d.name)); leaf.appendChild(make("small", "", d.who)); leaf.appendChild(make("i", "dr__knob"));
      b.appendChild(leaf); b.addEventListener("click", function () { show(open === i ? -1 : i, true); });
      row.appendChild(b); return b;
    });
    function show(i, move) {
      open = i;
      box.classList.toggle("is-open", i > -1); room.hidden = i < 0; room.textContent = "";
      btns.forEach(function (b, k) { b.setAttribute("aria-expanded", String(k === i)); });
      if (i > -1) {
        var d = window.OFFERS[i], list = make("div", "ofs"); room.className = "room room--" + d.id;
        d.offers.forEach(function (o) { var c = card(o); if (c) list.appendChild(c); });
        room.appendChild(list);
        var f = make("p", "room__f", d.note + " ");
        if (d.go) { var a = make("a", "", "Visit " + d.name); a.href = d.go; a.target = "_blank"; a.rel = "noopener"; f.appendChild(a); }
        room.appendChild(f);
      }
      dispatchEvent(new Event("resize"));
      if (move && i > -1 && !document.body.classList.contains("presenting")) {
        var y = box.getBoundingClientRect().top;
        if (y < 60 || innerWidth < 700) scrollTo({ top: scrollY + y - 76, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    }
    box.appendChild(row); box.appendChild(room);
  });
})();
