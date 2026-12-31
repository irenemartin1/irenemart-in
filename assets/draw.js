// The portrait on the first page: Irene's photo opens, then a pen draws over it until it's the engraving.
// Without this script (or with "reduce motion" on) the drawing simply shows. Click or tap the portrait to watch it again.
(function () {
  var box = document.querySelector('.draw');
  if (!box || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var art = box.querySelector('img'), pen = box.querySelector('.draw__pen');
  if (!art || !pen || !art.decode) return;
  var HOLD = 1100, DRAW = 5200, photo = new Image(), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  var layer = document.createElement('canvas'), lx = layer.getContext('2d'), raf = 0, t0 = 0, last = 0, W, H, pts;
  cv.className = 'draw__cv'; cv.setAttribute('aria-hidden', 'true');

  // hand-drawn hatching: slanted strokes back and forth, top to bottom, only as wide as the oval is there
  function path() {
    var p = [], rows = 17, slant = 0.2, i, k, s = 7;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; }
    for (i = 0; i <= rows; i++) {
      var y = -0.06 + 1.14 * i / rows, d = Math.min(1, Math.abs(y - 0.5) * 2), half = Math.max(0.16, 0.54 * Math.sqrt(1 - d * d) + 0.05);
      var a = { x: 0.5 - half + rnd() * 0.03, y: y + slant * half + rnd() * 0.012 }, b = { x: 0.5 + half + rnd() * 0.03, y: y - slant * half + rnd() * 0.012 };
      if (i % 2) { k = a; a = b; b = k; }
      p.push(a, b);
    }
    var out = [], j, n = 26;
    for (i = 0; i < p.length - 1; i++) for (j = 0; j < n; j++) {
      var u = j / n, e = u * u * (3 - 2 * u), bow = Math.sin(Math.PI * u) * (i % 2 ? 0 : -0.012);
      out.push([(p[i].x + (p[i + 1].x - p[i].x) * e) * W, (p[i].y + (p[i + 1].y - p[i].y) * e + bow) * H]);
    }
    return out;
  }
  function frame(now) {
    if (!t0) t0 = now;
    var t = Math.min(1, Math.max(0, (now - t0 - HOLD) / DRAW)), to = Math.floor(t * (pts.length - 1));
    if (to > last) {
      lx.beginPath(); lx.moveTo(pts[last][0], pts[last][1]);
      for (var i = last + 1; i <= to; i++) lx.lineTo(pts[i][0], pts[i][1]);
      lx.stroke(); last = to;
      // the photo fades out only where the pen has been
      ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(photo, 0, 0, W, H);
      ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(layer, 0, 0);
    }
    var p = pts[to], r = art.getBoundingClientRect(), b = box.getBoundingClientRect();
    pen.style.transform = 'translate(' + (r.left - b.left + p[0] / W * r.width) + 'px,' + (r.top - b.top + p[1] / H * r.height) + 'px)';
    pen.classList.toggle('is-on', now - t0 > HOLD - 350 && t < 1);
    if (t < 1) raf = requestAnimationFrame(frame);
    else { cv.classList.add('is-done'); box.classList.remove('is-drawing'); raf = 0; }
  }
  function play() {
    if (raf) return;
    var r = art.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1);
    W = cv.width = layer.width = Math.round(r.width * k); H = cv.height = layer.height = Math.round(r.height * k);
    lx.lineWidth = H * 0.125; lx.lineCap = lx.lineJoin = 'round';
    pts = path(); last = 0; t0 = 0;
    ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(photo, 0, 0, W, H);
    cv.classList.remove('is-done'); box.classList.add('is-drawing');
    raf = requestAnimationFrame(frame);
  }
  photo.src = (box.clientWidth * (window.devicePixelRatio || 1) > 420) ? box.dataset.photo : box.dataset.photoSmall;
  box.classList.add('is-waiting'); // hides the drawing for the moment it takes the photo to load
  var give = setTimeout(function () { box.classList.remove('is-waiting'); photo = null; }, 4000);
  Promise.all([photo.decode(), art.decode()]).then(function () {
    if (!photo) return;
    clearTimeout(give); art.parentNode.appendChild(cv); play(); box.classList.remove('is-waiting');
    box.addEventListener('click', play);
  }).catch(function () { clearTimeout(give); box.classList.remove('is-waiting'); });
})();
