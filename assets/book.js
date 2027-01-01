/* Words that change, or step aside, on a date */
(function () {
  "use strict";
  function day(s) { var d = s.split("-"); return new Date(+d[0], d[1] - 1, +d[2]); }
  var now = new Date();
  document.querySelectorAll("[data-on]").forEach(function (e) { if (now >= day(e.dataset.on)) e.textContent = e.dataset.then; });
  document.querySelectorAll("[data-until]").forEach(function (e) { if (now >= day(e.dataset.until)) e.hidden = true; });
})();

/* The screenshot preview. */
(function () {
  "use strict";
  var box = document.getElementById("box");
  if (!box || typeof box.showModal !== "function") return;
  var img = box.querySelector("img"), close = box.querySelector("button");
  document.querySelectorAll(".phones button").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = b.querySelector("img");
      img.src = s.src; img.alt = s.alt; box.showModal();
    });
  });
  close.addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
})();
