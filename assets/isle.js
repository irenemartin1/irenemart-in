// The island on the first page, alive. The engraving is cut into layers (isle-wide / isle-tall / isle-bits in /assets/plates) and this puts it back
// together sixty times a second: the sea is redrawn as moving ink lines, and everything else bends, flaps, swims or drifts.
// The plain picture stays for anyone without WebGL2, with "reduce motion" on, or without this script. Touch the water; hover a label.
(function () {
  'use strict';
  var box = document.querySelector('.isle'), pic = box && box.querySelector('img');
  if (!pic || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  var cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return;

  // Where things are in the wide drawing. The tall one uses the same island, bird and octopus, moved and resized.
  var id = function (x, y) { return [x, y, 1]; };
  var BITS = { up: [2, 2, 136, 215], lo: [142, 2, 223, 186], cloud: [2, 221, 266, 100], fishR: [272, 221, 168, 80], fishL: [2, 325, 168, 78], lid: [174, 325, 172, 48], ring: [350, 325, 40, 40], gull: [394, 325, 72, 30] };
  var PLATE = {
    wide: { src: '/assets/plates/isle-wide.webp?v=1', w: 1984, h: 1232, surf: 580, I: id, B: id, O: id, calm: 1,
      ropes: [[1130, 350, 20, 130, 0, 5], [1425, 385, 10, 110, 0, 5], [1908, 400, 20, 160, 7, 0]],
      weeds: [[27, 1168, 122, 34], [92, 1160, 128, 34], [180, 1158, 190, 42], [250, 1162, 118, 34], [328, 1165, 180, 24], [1350, 1172, 150, 34], [1868, 1160, 130, 36]],
      clouds: [[8, 232, 1, 5], [1132, 60, .8, 7.5], [1700, 330, .5, 4]], fish: [['fishR', 36, 800, 1, 30], ['fishL', 1106, 758, 1, -24], ['fishL', 330, 985, .85, -34], ['fishR', -500, 660, .6, 40]] },
    tall: { src: '/assets/plates/isle-tall.webp?v=1', w: 1084, h: 1892, surf: 926, calm: .6,
      I: function (x, y) { return [284 + (x - 446) * 1.064, 440 + (y - 124) * 1.064, 1.064]; }, B: function (x, y) { return [x - 878, y - 16, 1]; }, O: function (x, y) { return [458 + (x - 1528) * 1.077, 1437 + (y - 848) * 1.077, 1.077]; },
      ropes: [[905, 330, 20, 150, 7, 0], [1052, 560, 40, 280, 6, 0]],
      weeds: [[84, 1862, 180, 38], [197, 1848, 180, 38], [312, 1832, 190, 40], [775, 1828, 130, 38], [890, 1842, 205, 40], [1003, 1838, 255, 44]],
      clouds: [[50, 132, 1.2, 6], [860, 330, .8, 4.5], [430, 20, .6, 8]], fish: [['fishR', 60, 1155, 1.05, 24], ['fishL', 890, 1095, 1.05, -22], ['fishR', -190, 1672, 1, 28], ['fishL', 1300, 1520, .75, -32]] }
  };
  var MAXB = 40, SHARED = '#version 300 es\nprecision highp float;\n';
  function prog(vs, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (a) { var s = gl.createShader(a[0]); gl.shaderSource(s, SHARED + a[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i, f; for (i = 0; i < n; i++) { f = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[f] = gl.getUniformLocation(p, f); }
    return { p: p, u: u };
  }
  // Every layer goes through the same soft bones, so a rope stays tied to the bird and eyelids stay on the octopus.
  var VS = 'in vec2 a; out vec2 uv; uniform vec2 size; uniform vec4 at, uvr, turn; uniform float bend, bt; uniform int nb; uniform vec4 A[' + MAXB + '], B[' + MAXB + '], C[' + MAXB + '];'
    + 'void main(){ vec2 l=a; uv=uvr.xy+l*uvr.zw; vec2 p=at.xy+l*at.zw;'
    + ' if(bend!=0.){ float k=bend>0.?1.-l.x:l.x; p.y+=sin(bt-k*3.4)*abs(bend)*(.12+k*k); }'
    + ' vec2 d=p-turn.xy; float c=cos(turn.z), s=sin(turn.z); d=vec2(c*d.x-s*d.y,s*d.x+c*d.y); p=turn.xy+d;'
    + ' vec2 q=p; for(int i=0;i<nb;i++){ vec4 u=A[i], v=B[i], w=C[i];'
    + '  if(v.w>.5){ float hh=(u.y-q.y)/u.z, h=clamp(hh,0.,1.15); float m=pow(h,1.7)*(1.-smoothstep(1.12,1.5,hh))*(1.-smoothstep(u.w*.75,u.w*1.7,abs(q.x-u.x))); p.x+=v.x*m; p.y+=v.y*m; }'
    + '  else { float m=1.-smoothstep(u.z,u.w,distance(q,u.xy)); if(m>0.){ vec2 e=q-w.xy; float cc=cos(v.z), ss=sin(v.z); p+=m*(vec2(cc*e.x-ss*e.y,ss*e.x+cc*e.y)-e+v.xy); } } }'
    + ' gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.); }';
  var FS = 'in vec2 uv; out vec4 o; uniform sampler2D tex; uniform float fade; void main(){ o=texture(tex,uv)*fade; }';
  var VQ = 'in vec2 a; out vec2 p; uniform vec2 size; uniform vec4 at; void main(){ p=at.xy+a*at.zw; gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.); }';
  // The sea: the same ink lines as the engraving, nine and a bit apart, thinner with depth. Light travels through them as thicker and thinner line.
  var SEA = 'in vec2 p; out vec4 o; uniform float t, surf, px, only, amp; uniform vec4 R[5]; const vec3 INK=vec3(.155,.106,.215);'
    + 'float top(float x,float s){ return s+amp*(6.*sin(x*.0135-t*.85)+3.4*sin(x*.031+t*1.15)+1.6*sin(x*.058-t*1.9)); }'
    + 'float ln(float d,float w){ return 1.-smoothstep(w-px*.75,w+px*.75,d); }'
    + 'void main(){ float s=top(p.x,surf), y=p.y-s, r=0., glow=0.;'
    + ' for(int i=0;i<5;i++){ float g=t-R[i].z; if(R[i].w>0.&&g>0.&&g<3.2){ float d=distance(p,R[i].xy), f=g*170.; float e=exp(-g*1.15)*exp(-pow((d-f)/62.,2.))*R[i].w; r+=sin((d-f)*.085)*e*9.; glow+=e; } }'
    + ' float w1=6.+1.6*sin(p.x*.009+t*.5), a1=ln(abs(y),w1);'
    + ' if(only>.5){ float k=a1; o=vec4(INK*k,k); return; }'
    + ' if(y<-w1-px){ o=vec4(0.); return; }'
    + ' float d=max(y,0.), dk=exp(-d/190.);'
    + ' float u=p.y+r+amp*((4.6*dk+1.5)*sin(p.x*.0105-t*.62+d*.008)+(2.4*dk+.9)*sin(p.x*.024+t*.8-d*.013)+.7*sin(p.x*.05-t*1.2+d*.03));'
    + ' float light=sin(p.x*.0062+p.y*.011-t*.42)*sin(p.x*.013-p.y*.007+t*.31)+.5*sin(p.x*.021+p.y*.019-t*.55);'
    + ' float th=mix(1.05,2.7,exp(-d/120.))*(1.+.34*light)+glow*.9; float f=abs(fract((u-surf)/9.25)-.5)*9.25;'
    + ' float k=ln(f,max(th,.25)); k=max(k,a1);'
    + ' float y2=p.y-s-20.-amp*(4.*sin(p.x*.017+t*.7)+2.*sin(p.x*.037-t)); k=max(k,ln(abs(y2),2.6+1.2*sin(p.x*.012-t*.4)));'
    + ' float shaft=smoothstep(.35,1.,sin((p.x+d*.42)*.0072+t*.07)*.6+sin((p.x+d*.42)*.0171-t*.1)*.5)*exp(-d/420.);'
    + ' float fa=mix(.62,.42,clamp(d/560.,0.,1.))-.2*shaft+.05*light; fa*=smoothstep(-px,px,y);'
    + ' vec3 c=vec3(.69,.775,.838); float al=k+fa*(1.-k); o=vec4(INK*k+c*fa*(1.-k),al); }';
  // The lighthouse: two beams of ochre hatching that swing round.
  var BEAM = 'in vec2 p; out vec4 o; uniform vec3 lamp; uniform float th, px, gain; void main(){ vec2 d=p-lamp.xy; float r=length(d), c=cos(th), f=0., k=0.;'
    + ' for(int i=0;i<2;i++){ float s=i==0?1.:-1.; float cc=c*s, len=lamp.z*(.18+.82*abs(cc)); vec2 e=vec2(d.x*sign(cc),d.y+abs(d.x)*.045); if(e.x<=0.) continue;'
    + '  float an=atan(e.y,e.x), wide=mix(.30,.085,abs(cc)), m=(1.-smoothstep(wide-.012,wide+.012,abs(an)))*(1.-smoothstep(len*.45,len,r))*smoothstep(6.,26.,r)*smoothstep(0.,.25,abs(cc));'
    + '  float a=abs(fract(an*38./(.45+wide*3.))-.5)*r/(38./(.45+wide*3.)); f=max(f,m*.34); k=max(k,m*(1.-smoothstep(.9-px*.5,.9+px,a))*.95); }'
    + ' float al=(k+f*(1.-k))*gain; vec3 c1=mix(vec3(.93,.76,.42),vec3(.72,.5,.2),k); o=vec4(c1*al,al); }';

  var pr, sea, beam, grid, quad, plate, P, T = {}, on = false, seen = false, paused = false, raf = 0, last = 0, t = 0, W = 0, H = 0, sized = 0, ease = 1, slow = 0;
  var rip = [], ripN = 0, puff = {}, boost = { light: 0, home: 0, polly: 0, otto: 0 }, hot = {}, beamT = 0, wingT = 0, blink = 3, gearT = 0;
  function mesh(nx, ny) {
    var v = [], ix = [], i, j, k; for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) v.push(i / nx, j / ny);
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); }
    var a = gl.createVertexArray(); gl.bindVertexArray(a);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
    return { a: a, n: ix.length };
  }
  function load(src) {
    if (T[src]) return Promise.resolve(T[src]);
    var im = new Image(); im.src = src;
    return im.decode().then(function () {
      var x = gl.createTexture(), e = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MIN_LOD, 0); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return (T[src] = { x: x, w: im.naturalWidth, h: im.naturalHeight });
    });
  }
  function start() {
    pr = prog(VS, FS); sea = prog(VQ, SEA); beam = prog(VQ, BEAM); grid = mesh(110, 90); quad = mesh(14, 6);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // Bones: [middle x, y, full strength inside, nothing outside] [move x, y, turn, 0 round | 1 weed] [turning point]
  function bones(k) {
    var A = [], B = [], C = [], s = Math.sin, add = function (a, b, c) { A.push(a[0], a[1], a[2], a[3]); B.push(b[0], b[1], b[2] || 0, b[3] || 0); C.push(c ? c[0] : a[0], c ? c[1] : a[1], 0, 0); };
    var round = function (F, x, y, r0, r1, b, c) { var q = F(x, y), z = q[2]; add([q[0], q[1], r0 * z, r1 * z], [b[0] * z * k, b[1] * z * k, (b[2] || 0) * k], c && F(c[0], c[1])); };
    var stem = function (F, x, y, h, w, m) { var q = F(x, y), z = q[2]; add([q[0], q[1], h * z, w * z], [m * k, Math.abs(m) * k * .12, 0, 1]); };
    var gust = .6 + .4 * s(t * .23), ot = 1 + boost.otto * 1.6, pb = 1 + boost.polly * .6;
    // wind on the island
    [[322, 505, 108, 38, 0], [625, 500, 150, 36, .8], [1042, 508, 146, 42, 2.1]].forEach(function (q) { stem(P.I, q[0], q[1], q[2], q[3], gust * (3.6 * s(t * 1.15 + q[4]) + 1.6 * s(t * 2.3 + q[4] * 2))); });
    round(P.I, 592, 214, 12, 100, [0, 5 * s(t * 1.05)]);
    P.ropes.forEach(function (q, i) { add([q[0], q[1], q[2], q[3]], [q[4] * s(t * .9 + i * 1.7) * k, q[5] * s(t * 1.1 + i * 1.9) * k, 0, 0]); });
    // Polly
    round(P.B, 1650, 270, 200, 385, [6 * s(t * .83), (10 * s(t * 1.45) + 3 * s(t * 2.9)) * pb, .022 * s(t * .83 + 1)]);
    round(P.B, 1492, 472, 62, 118, [0, 0, .1 * s(t * 1.45 + 1.1)], [1556, 388]);
    // Otto
    var c = P.calm;
    round(P.O, 1610, 800, 215, 350, [3 * c * s(t * .55), 9 * c * s(t * .9), 0]);
    round(P.O, 1354, 812, 88, 128, [0, 0, (.05 * s(t * 1.2) + .035 * s(t * 2.1)) * c * ot], [1500, 968]);
    round(P.O, 1866, 780, 92, 165, [0, 0, (.045 * s(t * 1.05 + 2) + .06 * boost.otto * s(t * 6)) * c], [1716, 968]);
    round(P.O, 1916, 960, 74, 126, [0, 0, .06 * c * s(t * 1.35 + 1)], [1800, 1002]);
    round(P.O, 1303, 968, 60, 92, [0, 0, .2 * s(gearT)]);
    [[1447, 0], [1545, 1.1], [1674, 2.2], [1780, 3.1]].forEach(function (q) { var z = P.O(q[0], 985); add([z[0], z[1], -135 * z[2], 44 * z[2]], [(11 * s(t * 1.25 + q[1]) + 4 * s(t * 2.4 + q[1])) * k * ot, 2 * s(t * 1.7 + q[1]) * k, 0, 1]); });
    P.weeds.forEach(function (q, i) { stem(id, q[0], q[1], q[2], q[3], 13 * s(t * .85 + q[0] * .011) + 5 * s(t * 1.7 + i)); });
    return { n: A.length / 4, A: new Float32Array(A), B: new Float32Array(B), C: new Float32Array(C) };
  }
  function draw(tex, uv, at, o) {
    o = o || {}; var u = pr.u, m = o.grid || quad;
    gl.bindTexture(gl.TEXTURE_2D, tex.x); gl.uniform4f(u.uvr, uv[0] / tex.w, uv[1] / tex.h, uv[2] / tex.w, uv[3] / tex.h); gl.uniform4f(u.at, at[0], at[1], at[2], at[3]);
    gl.uniform4f(u.turn, o.px || 0, o.py || 0, o.turn || 0, 0); gl.uniform1f(u.bend, o.bend || 0); gl.uniform1f(u.bt, o.bt || 0); gl.uniform1f(u.fade, o.fade == null ? 1 : o.fade); gl.uniform1i(u.nb, o.bones || 0);
    gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }
  var full = function (p, y0, y1) { gl.uniform2f(p.u.size, P.w, P.h); gl.uniform4f(p.u.at, 0, y0, P.w, y1 - y0); gl.bindVertexArray(quad.a); gl.drawElements(gl.TRIANGLES, quad.n, gl.UNSIGNED_SHORT, 0); };
  var wrap = function (x, a, b) { var n = b - a; return a + ((x - a) % n + n) % n; };

  function paint() {
    var bits = T[BITSRC], k = Math.min(1, t / 2.5); k = k * k * (3 - 2 * k); var px = P.w / W, s = Math.sin, b = bones(k), n = b.n, q, i, z, a;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pr.p); gl.uniform2f(pr.u.size, P.w, P.h); gl.uniform4fv(pr.u.A, b.A); gl.uniform4fv(pr.u.B, b.B); gl.uniform4fv(pr.u.C, b.C);
    // sky
    for (i = 0; i < 4; i++) { z = .34 + .12 * (i % 3); a = P.h * .5 * 0 + (P === PLATE.tall ? 330 : 60) + i * 34 + 12 * s(t * .4 + i); q = wrap(-300 + i * 58 + (i % 2) * 40 + t * 26 - i * 5, -500, P.w + 300); var fl = .75 + .55 * s(t * 5.2 + i * 1.4) * (s(t * .5 + i) > -.2 ? 1 : .15); draw(bits, BITS.gull, [q, a - 15 * z * fl, 72 * z * 1.5, 30 * z * 1.5 * fl], { fade: .85 }); }
    P.clouds.forEach(function (c, i) { var w = 266 * c[2], x = wrap(c[0] + t * c[3], -w - 40, P.w + 40); draw(bits, BITS.cloud, [x, c[1] + 4 * s(t * .3 + i * 2) * k, w, 100 * c[2]], { fade: 1 }); });
    // light
    var L = P.I(445, 187); gl.useProgram(beam.p); gl.uniform3f(beam.u.lamp, L[0], L[1], (P === PLATE.tall ? 700 : 760) * L[2]); gl.uniform1f(beam.u.th, beamT); gl.uniform1f(beam.u.px, px); gl.uniform1f(beam.u.gain, k * (.62 + .38 * boost.light)); full(beam, 0, P.surf);
    gl.useProgram(pr.p);
    // smoke
    var ch = P.I(902, 178), cnt = 7; for (i = 0; i < cnt; i++) { var life = ((t * .13 * (1) + i / cnt) % 1), sz = (.07 + .3 * life) * ch[2] * (1 + .35 * boost.home); if (t * .13 + i / cnt < 1) continue; draw(bits, BITS.cloud, [ch[0] - 133 * sz + (120 * life * life + 13 * s(life * 9 + i * 2)) * ch[2], ch[1] - 50 * sz - 150 * life * ch[2], 266 * sz, 100 * sz], { fade: Math.min(1, life * 8) * (1 - Math.pow(life, 2.2)), turn: -.12 * s(life * 5 + i), px: ch[0], py: ch[1] }); }
    // sea, then the fish, so they pass behind the rock
    gl.useProgram(sea.p); gl.uniform1f(sea.u.t, t); gl.uniform1f(sea.u.surf, P.surf); gl.uniform1f(sea.u.px, px); gl.uniform1f(sea.u.only, 0); gl.uniform1f(sea.u.amp, 1);
    a = []; for (i = 0; i < 5; i++) { q = rip[i] || [0, 0, 0, 0]; a.push(q[0], q[1], q[2], q[3]); } gl.uniform4fv(sea.u.R, new Float32Array(a)); full(sea, P.surf - 30, P.h);
    gl.useProgram(pr.p);
    P.fish.forEach(function (f, i) { var r = BITS[f[0]], w = r[2] * f[3], x = wrap(f[1] + f[4] * t, -w - 120, P.w + 120), y = f[2] + (9 * s(t * .6 + i * 2) + 4 * s(t * 1.3 + i)) * k; draw(bits, r, [x, y, w, r[3] * f[3]], { bend: (f[4] > 0 ? 1 : -1) * 13 * f[3] * k, bt: t * (5 + Math.abs(f[4]) * .06), turn: .05 * s(t * .6 + i * 2 + 1.5) * (f[4] > 0 ? 1 : -1), px: x + w / 2, py: y + 40 }); });
    // far wing, body, near wing
    var fast = Math.pow(Math.max(0, s(t * .37)), 2) * .5 + boost.polly, flap = s(wingT), am = (.17 + .07 * fast) * k, u = P.B(1505, 16), l = P.B(1410, 136), ru = P.B(1609, 224), rl = P.B(1614, 240);
    draw(bits, BITS.up, [u[0], u[1], 136, 215], { bones: n, turn: am * (flap * .95 - .12), px: ru[0], py: ru[1] });
    var pl = T[P.src]; draw(pl, [0, 0, pl.w, pl.h], [0, 0, P.w, P.h], { bones: n, grid: grid });
    draw(bits, BITS.lo, [l[0], l[1], 223, 186], { bones: n, turn: -am * (s(wingT - .35) * .8 + .05), px: rl[0], py: rl[1] });
    if (blink < .16) { q = P.O(1522, 842); draw(bits, BITS.lid, [q[0], q[1], 172 * q[2], 48 * q[2]], { bones: n, fade: 1 }); }
    // bubbles: Otto's, then the fish
    for (i = 0; i < 9; i++) { var per = 5.5 + (i % 3) * 1.4, g = t / per + i * .37, id2 = Math.floor(g), f1 = g - id2, rnd = (Math.sin((id2 + 1) * 127.1 + i * 311.7) * 43758.5453) % 1; if (g < 1) continue; q = P.O(1590 + 150 * rnd, 705); z = (.2 + .34 * Math.abs(rnd)) * q[2]; var yb = q[1] + (P.surf + 14 - q[1]) * f1; draw(bits, BITS.ring, [q[0] - 20 * z + (9 + 9 * f1) * s(f1 * 13 + i), yb, 40 * z, 40 * z], { fade: Math.min(1, f1 * 9) * Math.min(1, (1 - f1) * 14) }); }
    // the waterline goes over everything that stands in it
    gl.useProgram(sea.p); gl.uniform1f(sea.u.only, 1); full(sea, P.surf - 30, P.surf + 30);
  }
  var BITSRC = '/assets/plates/isle-bits.webp?v=1';

  function size() { var w = box.clientWidth, r = Math.min(2, window.devicePixelRatio || 1), k = Math.max(Math.min(r, 1.3), r * ease); W = Math.max(2, Math.min(P.w * 1.25, Math.round(w * k))); H = Math.round(W * P.h / P.w); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } sized = w; }
  function tick(now) {
    raf = 0; if (!on || paused || !seen || document.hidden) { last = 0; return; }
    var d = last ? Math.min(.05, (now - last) / 1000) : .016; slow = last && now - last > 45 ? slow + 1 : Math.max(0, slow - .5); last = now;
    if (slow > 60 && ease > .7) { ease -= .2; slow = 0; sized = 0; }                                   // a slow phone gets a slightly softer picture (never under 1.3x) and keeps its speed
    t += d;
    for (var k in boost) boost[k] += ((hot[k] ? 1 : 0) - boost[k]) * Math.min(1, d * 5);
    beamT += d * (.55 + 1.5 * boost.light); wingT += d * (9.5 + 11 * (Math.pow(Math.max(0, Math.sin(t * .37)), 2) * .5 + boost.polly)); gearT += d * (1.5 + 5 * boost.otto); blink -= d; if (blink < 0) blink = 2.6 + 3.2 * Math.abs(Math.sin(t * 7.3));
    if (box.clientWidth !== sized) size();
    paint(); raf = requestAnimationFrame(tick);
  }
  function go() { if (!raf && on && seen && !paused && !document.hidden) raf = requestAnimationFrame(tick); }
  function stay() { on = false; box.classList.remove('is-alive'); }                                  // back to the plain picture
  var tallMq = matchMedia('(max-width: 700px)');
  function pick() { var want = tallMq.matches ? PLATE.tall : PLATE.wide; return Promise.all([load(want.src), load(BITSRC)]).then(function () { if (want !== (tallMq.matches ? PLATE.tall : PLATE.wide)) return; P = want; rip = []; size(); on = true; paint(); box.classList.add('is-alive'); go(); }); }
  function splash(e, force) { if (!on) return; var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * P.w, y = (e.clientY - r.top) / r.height * P.h; if (y < P.surf + 6) return; var p = rip[(ripN + 4) % 5]; if (p && t - p[2] < .5 && Math.hypot(x - p[0], y - p[1]) < 130 && force < 1) return; rip[ripN] = [x, y, t, force]; ripN = (ripN + 1) % 5; }

  var btn = document.createElement('button');
  function label() { btn.textContent = paused ? 'Play' : 'Pause'; btn.setAttribute('aria-label', paused ? 'Play the moving drawing' : 'Pause the moving drawing'); }
  btn.type = 'button'; btn.className = 'isle__stop'; btn.addEventListener('click', function () { paused = !paused; label(); go(); }); label();
  cv.className = 'isle__cv'; cv.setAttribute('aria-hidden', 'true');
  cv.addEventListener('webglcontextlost', stay);
  try { start(); } catch (e) { return; }
  pic.closest('picture').insertAdjacentElement('afterend', cv); box.appendChild(btn);
  box.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') splash(e, .42); });
  box.addEventListener('pointerdown', function (e) { splash(e, 1); });
  ['light', 'home', 'polly', 'otto'].forEach(function (k) { var a = box.querySelector('.tag--' + k); if (!a) return; ['pointerenter', 'focus'].forEach(function (n) { a.addEventListener(n, function () { hot[k] = 1; }); }); ['pointerleave', 'blur'].forEach(function (n) { a.addEventListener(n, function () { hot[k] = 0; }); }); });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }, { rootMargin: '120px' }).observe(box);
  document.addEventListener('visibilitychange', go);
  (tallMq.addEventListener ? tallMq.addEventListener('change', function () { pick().catch(stay); }) : 0);
  pick().catch(stay);
  box.isleTest = function (at) { t = at; blink = at % 4; beamT = at * .55; wingT = at * 9.5; gearT = at * 1.5; paint(); }; // for the picture checks
})();
