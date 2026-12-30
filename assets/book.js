/* Only the screenshot preview needs a script; everything else works without it. */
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
