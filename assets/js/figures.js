/* Live diagrams, one per technology page. Plain canvas, no dependencies.
   Each figure is f(g, w, h, t, m, s): context, size, seconds, pointer or null, and its own saved state. */
(function () {
  "use strict";
  var INK = "#14181a", SOFT = "rgba(20,24,26,.34)", FAINT = "rgba(20,24,26,.13)", MARK = "#f04a12", TAU = Math.PI * 2;
  function rng(a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function line(g, p, c, w) { g.beginPath(); p.forEach(function (q, i) { g[i ? "lineTo" : "moveTo"](q[0], q[1]); }); g.strokeStyle = c || INK; g.lineWidth = w || 1.25; g.stroke(); }
  function dot(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c || INK; g.fill(); }
  function ring(g, x, y, r, c, w) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c || INK; g.lineWidth = w || 1.25; g.stroke(); }
  function word(g, s, x, y, c, a) { g.fillStyle = c || INK; g.textAlign = a || "left"; g.fillText(s, x, y); }
  function craft(g, x, y, a, k, c, o) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.beginPath();
    [[12, 0], [9, -1.7], [2.6, -1.9], [1, -15], [-1.6, -15], [-2, -1.8], [-8, -1.1], [-9, -5], [-10.8, -5], [-10.6, 0]].forEach(function (p, i) { g[i ? "lineTo" : "moveTo"](p[0], p[1]); });
    [[-10.8, 5], [-9, 5], [-8, 1.1], [-2, 1.8], [-1.6, 15], [1, 15], [2.6, 1.9], [9, 1.7]].forEach(function (p) { g.lineTo(p[0], p[1]); });
    g.closePath(); if (o) { g.strokeStyle = c || INK; g.lineWidth = 1.2 / k; g.stroke(); } else { g.fillStyle = c || INK; g.fill(); } g.restore();
  }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  var F = {};

  /* autonomy: a route is found again whenever an obstacle moves into it */
  F.route = function (g, w, h, t, m) {
    var n = 26, c = w / n, r = Math.floor(h / c), ob = [[.34, .34, .13], [.60, .66, .15], [.70, .22, .09], [.20, .74, .08]].map(function (o, i) { return [(o[0] + .035 * Math.sin(t * .35 + i * 2)) * n, (o[1] + .09 * Math.sin(t * .27 + i * 1.7)) * r, o[2] * n]; });
    if (m) ob.push([m[0] / c, m[1] / c, 2.6]);
    var hit = function (x, y) { return ob.some(function (o) { return Math.hypot(x + .5 - o[0], y + .5 - o[1]) < o[2]; }); };
    var S = [1, r - 3], E = [n - 2, 2], D = new Float32Array(n * r).fill(1e9), from = new Int32Array(n * r).fill(-1), q = [[0, S[0], S[1]]]; D[S[1] * n + S[0]] = 0;
    while (q.length) {
      var b = 0; for (var i = 1; i < q.length; i++) if (q[i][0] < q[b][0]) b = i;
      var u = q.splice(b, 1)[0]; if (u[1] === E[0] && u[2] === E[1]) break;
      for (var dx = -1; dx < 2; dx++) for (var dy = -1; dy < 2; dy++) {
        var x = u[1] + dx, y = u[2] + dy, k = y * n + x; if ((!dx && !dy) || x < 0 || y < 0 || x >= n || y >= r || hit(x, y)) continue;
        var d = D[u[2] * n + u[1]] + Math.hypot(dx, dy); if (d < D[k] - 1e-4) { D[k] = d; from[k] = u[2] * n + u[1]; q.push([d + Math.hypot(E[0] - x, E[1] - y), x, y]); }
      }
    }
    for (var yy = 0; yy < r; yy++) for (var xx = 0; xx < n; xx++) { var see = D[yy * n + xx] < 1e8, a = hit(xx, yy); if (a) { g.fillStyle = INK; g.fillRect(xx * c + 1, yy * c + 1, c - 2, c - 2); } else { g.fillStyle = see ? "rgba(20,24,26,.17)" : FAINT; g.fillRect((xx + .5) * c - (see ? 2.4 : 1), (yy + .5) * c - (see ? 2.4 : 1), see ? 4.8 : 2, see ? 4.8 : 2); } }
    var p = [], j = E[1] * n + E[0]; while (j >= 0) { p.push([(j % n + .5) * c, ((j / n | 0) + .5) * c]); j = from[j]; }
    if (p.length > 2) { line(g, p, MARK, 3); p.reverse(); var f = (t * .09 % 1) * (p.length - 1), z = f | 0, v = p[z], o = p[Math.min(p.length - 1, z + 1)]; craft(g, v[0] + (o[0] - v[0]) * (f - z), v[1] + (o[1] - v[1]) * (f - z), Math.atan2(o[1] - v[1], o[0] - v[0]), c / 13); }
    ring(g, (S[0] + .5) * c, (S[1] + .5) * c, c * .5); dot(g, (E[0] + .5) * c, (E[1] + .5) * c, c * .3, MARK);
  };
  /* perception: coarse samples become fine ones where attention falls */
  F.focus = function (g, w, h, t, m, s) {
    if (!s.d) { var c = document.createElement("canvas"); c.width = 192; c.height = 144; var x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#e6e6e6"; x.fillRect(0, 0, 192, 144); x.filter = "blur(5px)"; craft(x, 104, 92, -.62, 6.1 * Math.min(1, w / h), "#a8a8a8"); x.filter = "none"; craft(x, 98, 78, -.62, 6.1 * Math.min(1, w / h), "#161616"); s.d = x.getImageData(0, 0, 192, 144).data; }
    var fx = m ? m[0] : w * (.5 + .3 * Math.sin(t * .5)), fy = m ? m[1] : h * (.5 + .26 * Math.cos(t * .37)), R = Math.min(w, h) * .3, B = Math.max(w, h) / 18;
    var cell = function (x, y, k) {
      var cx = x + k / 2, cy = y + k / 2; if (k > B / 7 && Math.hypot(cx - fx, cy - fy) < R + k * .5 && (k > B / 2.1 || Math.hypot(cx - fx, cy - fy) < R * .72)) { var q = k / 2; cell(x, y, q); cell(x + q, y, q); cell(x, y + q, q); cell(x + q, y + q, q); return; }
      var i = (Math.min(143, Math.max(0, cy / h * 144 | 0)) * 192 + Math.min(191, Math.max(0, cx / w * 192 | 0))) * 4, v = 1 - s.d[i] / 255, r = k * .5 * Math.min(1, Math.sqrt(Math.max(0, v - .12)) * 1.25); if (r > .3) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); }
    };
    g.fillStyle = INK; for (var y = 0; y < h; y += B) for (var x = 0; x < w; x += B) cell(x, y, B);
    ring(g, fx, fy, R, MARK, 2);
  };
  /* computer vision: a picture as numbers */
  F.pixels = function (g, w, h, t, m, s) {
    var n = 22, c = w / n, r = Math.ceil(h / c), cx = n * (.5 + .22 * Math.sin(t * .4)), cy = r * (.5 + .16 * Math.cos(t * .33)), a = t * .3; g.font = "500 " + c * .36 + "px Archivo,sans-serif"; g.textBaseline = "middle";
    for (var y = 0; y < r; y++) for (var x = 0; x < n; x++) {
      var dx = x + .5 - cx, dy = y + .5 - cy, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a), b = Math.abs(v) < .9 && Math.abs(u) < 6.2 || Math.abs(u - .4) < .9 && Math.abs(v) < 7 || Math.abs(u + 5.2) < .8 && Math.abs(v) < 2.4, z = b ? 206 + (x * 7 + y * 13) % 40 : 14 + (x * 31 + y * 17) % 30;
      var near = m && Math.hypot(m[0] - (x + .5) * c, m[1] - (y + .5) * c) < c * 4.2; if (b && !near) { g.fillStyle = INK; g.fillRect(x * c + .5, y * c + .5, c - 1, c - 1); } word(g, String(z), (x + .5) * c, (y + .55) * c, b ? (near ? MARK : "#dfe2e1") : SOFT, "center");
    }
    var q = 7.4; g.strokeStyle = MARK; g.lineWidth = 2; g.strokeRect((cx - q) * c, (cy - q) * c, 2 * q * c, 2 * q * c);
  };
  /* navigation: the estimate drifts, and its stated doubt grows, until a landmark corrects it */
  F.drift = function (g, w, h, t) {
    var P = function (u) { return [w * (.06 + .88 * u), h * (.5 + .27 * Math.sin(u * 7.4) + .07 * Math.sin(u * 17))]; }, L = [.3, .57, .84], T = t * .07 % 1.12, tr = [], es = [], last = 0, u, e;
    for (u = 0; u <= 1.001; u += .005) { var p = P(u); tr.push(p); if (u <= T) { last = 0; L.forEach(function (l) { if (u >= l) last = l; }); e = Math.pow(u - last, 1.25); es.push([p[0] + e * w * .10, p[1] - e * h * .75, e * w * .42]); } }
    line(g, tr, SOFT, 1.25); L.forEach(function (l) { var p = P(l), on = T >= l; line(g, [[p[0], p[1] + h * .05], [p[0], p[1] + h * .16]], on ? MARK : SOFT, on ? 2 : 1); ring(g, p[0], p[1] + h * .16 + 7, 7, on ? MARK : SOFT, on ? 2 : 1); });
    es.forEach(function (q, i) { if (i % 6 === 0) ring(g, q[0], q[1], q[2], "rgba(20,24,26,.2)", 1); }); line(g, es, INK, 2.5);
    var z = es[es.length - 1], y = es[Math.max(0, es.length - 3)]; if (z) { g.beginPath(); g.arc(z[0], z[1], z[2], 0, TAU); g.fillStyle = "rgba(240,74,18,.16)"; g.fill(); ring(g, z[0], z[1], z[2], MARK, 1.5); craft(g, z[0], z[1], Math.atan2(z[1] - y[1], z[0] - y[0] || .1), Math.min(w, h) / 420); }
  };
  /* edge computing: the round trip, against deciding on board */
  F.trip = function (g, w, h, t) {
    var a = h * .30, b = h * .72, x0 = w * .08, x1 = w * .92; line(g, [[x0, a], [x1, a]], SOFT); line(g, [[x0, b], [x1, b]], SOFT);
    g.font = "500 15px Archivo,sans-serif"; word(g, "Sent to a remote server and back", x0, a - h * .11); word(g, "Decided on board", x0, b - h * .11);
    for (var i = 0; i < 9; i++) {
      var p = (t * .13 + i / 9) % 1, k = p < .5 ? p * 2 : 2 - p * 2; dot(g, x0 + (x1 - x0) * k, a + (p < .5 ? -7 : 7), 4, p < .5 ? INK : SOFT);
      var q = (t * .85 + i / 3) % 3; if (q < 1 && i < 3) dot(g, x0 + w * .13 * (q < .5 ? q * 2 : 2 - q * 2), b + (q < .5 ? -7 : 7), 5, MARK);
    }
    [[x0, a], [x0, b]].forEach(function (p) { g.fillStyle = INK; g.fillRect(p[0] - 9, p[1] - 22, 18, 44); }); g.strokeStyle = INK; g.lineWidth = 1.5; for (var j = -1; j < 2; j++) g.strokeRect(x1 - 26, a + j * 17 - 7, 52, 14);
    g.fillStyle = MARK; g.fillRect(x0 + w * .13 - 9, b - 22, 18, 44); var n = 60; for (j = 0; j < n; j++) { var x = x0 + (x1 - x0) * j / n; line(g, [[x, h * .93], [x, h * (j % 10 ? .945 : .965)]], SOFT, 1); }
  };
  /* machine learning: a boundary learned from examples */
  F.learn = function (g, w, h, t, m, s) {
    if (!s.p) { var r = rng(9); s.p = []; for (var i = 0; i < 150; i++) { var c = i % 2, a = r() * 3.3 + (c ? 3.1 : 0), q = .23 + r() * .11; s.p.push([(c ? .58 : .42) + q * Math.cos(a) * .95, (c ? .42 : .58) - q * Math.sin(a) * 1.15, c]); } }
    var k = ease((t % 14) / 9), c0 = w / 46, f = function (x, y) { var v = 0, W = 0; s.p.forEach(function (p, i) { if (i > 3 + k * 147) return; var d = Math.hypot((x - p[0]) * w, (y - p[1]) * h) / w, e = Math.exp(-d * d / (.0016 + .03 * (1 - k))); v += p[2] ? e : -e; W += e; }); return v / (W + .02); };
    for (var y = c0 / 2; y < h; y += c0) for (var x = c0 / 2; x < w; x += c0) { var v = f(x / w, y / h); if (v > 0) dot(g, x, y, c0 * .40 * Math.min(1, v * 1.3), "rgba(20,24,26,.30)"); }
    s.p.forEach(function (p, i) { var on = i <= 3 + k * 147; if (!on) return; var e = f(p[0], p[1]) > 0 != !!p[2]; if (p[2]) dot(g, p[0] * w, p[1] * h, 5, e ? MARK : INK); else ring(g, p[0] * w, p[1] * h, 5, e ? MARK : INK, 1.8); });
  };
  /* synthetic data: one subject under many conditions */
  F.vary = function (g, w, h, t) {
    var n = 6, c = w / n, r = Math.ceil(h / c), R = rng(4); for (var y = 0; y < r; y++) for (var x = 0; x < n; x++) {
      var a = R(), b = R(), d = R(), k = Math.floor(t * .35 + a * 5), q = rng(k * 97 + x * 13 + y * 7), l = q(), e = q() * TAU, z = .7 + q() * .9, px = q() - .5, py = q() - .5; g.save(); g.beginPath(); g.rect(x * c + 2, y * c + 2, c - 4, c - 4); g.clip();
      var v = Math.round(40 + l * 180); g.fillStyle = "rgb(" + v + "," + (v + 3) + "," + (v + 2) + ")"; g.fillRect(x * c, y * c, c, c); craft(g, (x + .5 + px * .25) * c, (y + .5 + py * .25) * c, e, c / 42 * z, l > .5 ? INK : "#dfe2e1");
      if (d > .72) { g.fillStyle = l > .5 ? "rgba(223,226,225,.55)" : "rgba(20,24,26,.55)"; for (var i = 0; i < 9; i++) g.fillRect(x * c + (i * .13 + .05) * c + Math.sin(t + i) * 2, y * c, c * .045, c); } g.restore();
    }
  };
  /* swarming: simple local rules, no leader */
  F.flock = function (g, w, h, t, m, s) {
    var N = 70, i, j; if (!s.b) { var r = rng(3); s.b = []; for (i = 0; i < N; i++) s.b.push([r() * w, r() * h, r() - .5, r() - .5]); s.t = t; } var dt = Math.min(2, (t - s.t) * 60) || 0; s.t = t; if (!s.warm) { s.warm = 1; dt = 1; for (i = 0; i < 160; i++) step(); } step();
    function step() { s.b.forEach(function (a) { var cx = 0, cy = 0, vx = 0, vy = 0, sx = 0, sy = 0, n = 0; s.b.forEach(function (b) { if (a === b) return; var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (d < 105) { n++; cx += dx; cy += dy; vx += b[2]; vy += b[3]; if (d < 38) { sx -= dx / (d + 1); sy -= dy / (d + 1); } } });
      if (n) { a[2] += (cx / n * .0005 + vx / n * .05 + sx * .055) * dt; a[3] += (cy / n * .0005 + vy / n * .05 + sy * .055) * dt; } if (m) { var ex = a[0] - m[0], ey = a[1] - m[1], e = Math.hypot(ex, ey); if (e < 130) { a[2] += ex / e * .16 * dt; a[3] += ey / e * .16 * dt; } }
      a[2] += (w / 2 - a[0]) * .00004 * dt; a[3] += (h / 2 - a[1]) * .00006 * dt; if (a[0] < 50) a[2] += .05 * dt; if (a[0] > w - 50) a[2] -= .05 * dt; if (a[1] < 50) a[3] += .05 * dt; if (a[1] > h - 50) a[3] -= .05 * dt; var v = Math.hypot(a[2], a[3]) || 1, k = Math.max(.9, Math.min(1.7, v)) / v; a[2] *= k; a[3] *= k; }); s.b.forEach(function (a) { a[0] += a[2] * dt; a[1] += a[3] * dt; }); }
    for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) { var d = Math.hypot(s.b[i][0] - s.b[j][0], s.b[i][1] - s.b[j][1]); if (d < 78) line(g, [s.b[i], s.b[j]], "rgba(20,24,26," + (.28 * (1 - d / 78)) + ")", 1); } s.b.forEach(function (a, i) { craft(g, a[0], a[1], Math.atan2(a[3], a[2]), .72, i ? INK : MARK); });
  };
  /* sensor fusion: two poor signals, one better estimate */
  F.fuse = function (g, w, h, t) {
    var S = function (x) { return .5 * Math.sin(x * 2.1) + .28 * Math.sin(x * 4.7 + 1); }, nz = function (i, k) { var v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }, n = 150, o = Math.floor(t * 14), fr = t * 14 - o, A = [], B = [], C = [], T = [], e = 0;
    for (var i = -30; i <= n; i++) { var k = i + o, x = (i - fr) / n * w, s = S(k / 26), ga = Math.sin(k / 37) > .55 ? 3.2 : .55, gb = Math.sin(k / 29 + 2) > .5 ? 3 : .55, a = s + nz(k, 1) * .13 * ga, b = s + nz(k, 2) * .13 * gb, wa = 1 / (ga * ga), wb = 1 / (gb * gb), f = (a * wa + b * wb) / (wa + wb); e = i === -30 ? f : e + (f - e) * .42; if (i < 0) continue; A.push([x, h * (.2 - a * .15)]); B.push([x, h * (.5 - b * .15)]); C.push([x, h * (.81 - e * .15)]); T.push([x, h * (.81 - s * .15)]); }
    line(g, A, INK, 1.2); line(g, B, INK, 1.2); line(g, T, SOFT, 7); line(g, C, MARK, 2.5); g.font = "500 15px Archivo,sans-serif"; [["Sensor one", .035], ["Sensor two", .345], ["Combined estimate, over the true value", .655]].forEach(function (q) { g.fillStyle = "#dfe2e1"; g.fillRect(0, h * q[1] - 13, g.measureText(q[0]).width + 12, 20); word(g, q[0], 0, h * q[1] + 2); });
  };
  /* human-machine teaming: work passes back and forth, the decision does not */
  F.hand = function (g, w, h, t) {
    var a = h * .26, b = h * .74, n = 5, sp = w / n, o = t * 34 % sp; g.font = "500 15px Archivo,sans-serif"; word(g, "Person", 0, a - h * .15); word(g, "Machine", 0, b + h * .19);
    g.beginPath(); for (var x = 0; x <= w; x += 3) { var p = ((x + o) % sp) / sp, y = p < .34 ? b : p < .46 ? b + (a - b) * ease((p - .34) / .12) : p < .6 ? a : p < .72 ? a + (b - a) * ease((p - .6) / .12) : b; g[x ? "lineTo" : "moveTo"](x, y); } g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); line(g, [[0, a], [w, a]], FAINT); line(g, [[0, b], [w, b]], FAINT);
    for (var i = 0; i <= n; i++) { x = i * sp - o + sp * .53; if (x > -20 && x < w + 20) { dot(g, x, a, 11, MARK); g.strokeStyle = "#dfe2e1"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 4.5, a); g.lineTo(x - 1, a + 4); g.lineTo(x + 5, a - 4); g.stroke(); } for (var j = 0; j < 9; j++) { var z = i * sp - o + sp * (.76 + j * .062); if (z > 0 && z < w) line(g, [[z, b - 7], [z, b + 7]], INK, 1.4); } }
  };
  /* levels of autonomy: how much of the loop the machine carries */
  F.levels = function (g, w, h, t, m) {
    var n = 5, sel = m ? Math.min(4, Math.max(0, m[0] / w * 5 | 0)) : Math.floor(t * .45) % 5, c = w / n, L = ["Assisted", "Partial", "Supervised", "High", "Full"], X = .10; g.font = "500 " + Math.min(15, c * .17) + "px Archivo,sans-serif";
    for (var i = 0; i < n; i++) { var on = i === sel, x = i * c + 5, H = h * .74, k = (i + .6) / 5.2, y0 = h * X; for (var j = 0; j < 26; j++) { var y = y0 + j / 26 * H, mach = 1 - j / 26 < k; g.fillStyle = mach ? on ? MARK : INK : FAINT; g.fillRect(x, y, c - 10, H / 26 - 3); } word(g, L[i], x, h * .92, on ? INK : "rgba(20,24,26,.72)"); if (on) { g.fillStyle = INK; g.fillRect(x, h * .945, c - 10, 3); } }
  };
  /* explainable AI: which parts of the picture the answer rested on */
  F.why = function (g, w, h, t, m) {
    var n = 24, c = w / n, r = Math.ceil(h / c), k = Math.min(w, h) / 34; craft(g, w / 2, h / 2, -.5, k, "rgba(20,24,26,.9)");
    var sx = m ? m[0] : w * (.5 + .34 * Math.sin(t * .6)), sy = m ? m[1] : h * (.5 + .3 * Math.sin(t * .43 + 1)); for (var y = 0; y < r; y++) for (var x = 0; x < n; x++) { var px = (x + .5) * c, py = (y + .5) * c, dx = (px - w / 2) / k, dy = (py - h / 2) / k, u = dx * Math.cos(.5) - dy * Math.sin(.5), v = dx * Math.sin(.5) + dy * Math.cos(.5), a = Math.exp(-((u + .3) * (u + .3) / 7 + v * v / 90)) + .8 * Math.exp(-((u + 9.6) * (u + 9.6) / 5 + v * v / 16)), q = Math.exp(-(Math.pow(px - sx, 2) + Math.pow(py - sy, 2)) / (w * w * .018)), s = a * (.45 + q * .75); g.fillStyle = "rgba(240,74,18," + Math.min(.92, s) + ")"; var z = c * Math.min(.92, .2 + s); if (s > .06) g.fillRect(px - z / 2, py - z / 2, z, z); }
  };
  /* assurance: thousands of cases, and attention on the ones that fail */
  F.tests = function (g, w, h, t) {
    var n = Math.max(24, Math.round(w / 17)), c = w / n, r = Math.floor(h / c), N = n * r, k = (t % 16) / 11 * N, R = rng(12); for (var i = 0; i < N; i++) { var x = (i % n + .5) * c, y = ((i / n | 0) + .5) * c, v = R(); if (i > k) { dot(g, x, y, 1.2, SOFT); continue; } var f = v < .035, a = Math.min(1, (k - i) / 60); if (f) { var z = c * (.42 + .35 * (1 - a)); line(g, [[x - z * .8, y - z * .8], [x + z * .8, y + z * .8]], MARK, 2.4); line(g, [[x + z * .8, y - z * .8], [x - z * .8, y + z * .8]], MARK, 2.4); } else dot(g, x, y, c * .27); }
  };
  /* mission software: many tasks on one clock */
  F.plan = function (g, w, h, t) {
    var n = 9, R = rng(21), rh = h * .86 / n, p = (t * .06 % 1) * w; for (var i = 0; i < 49; i++) line(g, [[i * w / 48, h * .92], [i * w / 48, h * (i % 6 ? .945 : .975)]], SOFT, 1);
    for (var j = 0; j < n; j++) { var x = R() * .1, y = j * rh + 4; while (x < .97) { var l = Math.min(.985 - x, .05 + R() * .19), a = x * w, b = (x + l) * w, z = rh - 12; g.fillStyle = FAINT; g.fillRect(a, y, b - a, z); if (p > a) { g.fillStyle = p < b ? MARK : INK; g.fillRect(a, y, Math.min(b, p) - a, z); } x += l + .012 + R() * .07; } } line(g, [[p, 0], [p, h * .975]], INK, 2);
  };
  /* detection: several weak views of the same sky */
  F.sky = function (g, w, h, t) {
    var S = [[.2, .82], [.5, .9], [.82, .78]], k = Math.min(w, h); S.forEach(function (s, i) { for (var r = 1; r < 6; r++) { g.beginPath(); g.arc(s[0] * w, s[1] * h, r * k * .15, Math.PI * 1.08, Math.PI * 1.92); g.strokeStyle = FAINT; g.lineWidth = 1.2; g.stroke(); } var q = (t * .22 + i / 3) % 1; g.beginPath(); g.arc(s[0] * w, s[1] * h, q * k * .78, Math.PI * 1.08, Math.PI * 1.92); g.strokeStyle = "rgba(20,24,26," + .65 * (1 - q) + ")"; g.lineWidth = 2; g.stroke(); g.fillStyle = INK; g.fillRect(s[0] * w - 8, s[1] * h - 5, 16, 10); });
    for (var i = 0; i < 7; i++) { var a = i * 1.9, u = ((t * (.02 + i % 3 * .008) + i * .17) % 1.2) - .1, P = function (u) { return [u * w, h * (.16 + .07 * i + .06 * Math.sin(u * 6 + a))]; }, tr = []; for (var j = 0; j < 26; j++) tr.push(P(u - j * .005)); var one = i === 3; line(g, tr, one ? MARK : SOFT, one ? 2.5 : 1.5); var p = tr[0], q2 = tr[2]; if (one) { craft(g, p[0], p[1], Math.atan2(p[1] - q2[1], p[0] - q2[0]), 1.1, MARK); S.forEach(function (s) { line(g, [[s[0] * w, s[1] * h], p], "rgba(240,74,18,.5)", 1); }); } else { var f = Math.sin(t * 9 + i) * 3; line(g, [[p[0] - 6, p[1] - f], p, [p[0] + 6, p[1] - f]], INK, 1.6); } }
  };
  /* force protection: overlapping cover leaves no single gap */
  F.cover = function (g, w, h, t) {
    var k = Math.min(w, h), C = []; for (var i = 0; i < 6; i++) { var a = i / 6 * TAU + t * .05; C.push([w / 2 + Math.cos(a) * k * .27, h / 2 + Math.sin(a) * k * .25, k * (.2 + .025 * Math.sin(t * .8 + i * 2))]); } var c = k / 34; for (var y = c / 2; y < h; y += c) for (var x = c / 2; x < w; x += c) { var n = 0; C.forEach(function (q) { if (Math.hypot(x - q[0], y - q[1]) < q[2]) n++; }); if (n) dot(g, x, y, c * (.1 + .12 * Math.min(3, n)), n > 1 ? INK : SOFT); else dot(g, x, y, 1, SOFT); }
    C.forEach(function (q, i) { ring(g, q[0], q[1], q[2], SOFT, 1); craft(g, q[0], q[1], i / 6 * TAU + t * .05 + Math.PI / 2, k / 700); }); g.strokeStyle = MARK; g.lineWidth = 2.5; g.strokeRect(w / 2 - k * .07, h / 2 - k * .05, k * .14, k * .1);
  };
  /* ISR: an area is covered strip by strip */
  F.sweep = function (g, w, h, t) {
    var n = 9, rh = h / n, L = n * w, d = (t * w * .16) % (L * 1.08), R = rng(31), tr = []; for (var j = 0; j < n; j++) { var y = (j + .5) * rh, done = Math.max(0, Math.min(w, d - j * w)), x0 = j % 2 ? w - done : 0; g.fillStyle = "rgba(20,24,26,.09)"; g.fillRect(x0, y - rh / 2 + 2, done, rh - 4); tr.push(j % 2 ? [w, y] : [0, y], j % 2 ? [0, y] : [w, y]); } line(g, tr, FAINT, 1.2);
    for (var i = 0; i < 90; i++) { var x = R() * w, yy = R() * h, r = Math.min(n - 1, yy / rh | 0), at = r * w + (r % 2 ? w - x : x), seen = d > at, odd = i % 18 === 5; if (seen && odd) { g.strokeStyle = MARK; g.lineWidth = 2; g.strokeRect(x - 9, yy - 9, 18, 18); } dot(g, x, yy, seen ? 3 : 1.6, seen ? odd ? MARK : INK : SOFT); }
    var q = Math.min(n - 1, d / w | 0), f = Math.min(1, d / w - q), px = q % 2 ? w - f * w : f * w; g.fillStyle = "rgba(240,74,18,.16)"; g.fillRect(px - 5, q * rh + 2, 10, rh - 4); craft(g, px, (q + .5) * rh, q % 2 ? Math.PI : 0, Math.min(1.7, rh / 30));
  };
  /* technology: layers that only work together */
  F.stack = function (g, w, h, t, m) {
    var n = 5, L = ["Interface", "Decision", "Navigation", "Perception", "Hardware"], lift = m ? 1 - m[1] / h : .5 + .5 * Math.sin(t * .5), W = w * .33, D = W * .46; g.font = "500 15px Archivo,sans-serif"; for (var i = n - 1; i >= 0; i--) { var y = h * .5 + (i - 2) * h * (.06 + .115 * lift), cx = w * .42, P = [[cx - W, y], [cx, y - D], [cx + W, y], [cx, y + D]]; g.beginPath(); P.forEach(function (p, k) { g[k ? "lineTo" : "moveTo"](p[0], p[1]); }); g.closePath(); g.fillStyle = "rgba(223,226,225,.86)"; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); for (var k = 1; k < 9; k++) { var f = k / 9; line(g, [[cx - W + W * f, y - D * f], [cx + W * f, y + D - D * f]], FAINT, 1); if (i !== 2) line(g, [[cx - W + W * f, y + D * f], [cx + W * f, y - D + D * f]], FAINT, 1); } word(g, L[i], cx + W + 14, y + 5); } var q = t * .5 % 1, y0 = h * .5 + 2 * h * (.06 + .115 * lift), y1 = h * .5 - 2 * h * (.06 + .115 * lift); line(g, [[w * .42, y0], [w * .42, y1]], MARK, 2); dot(g, w * .42, y0 + (y1 - y0) * q, 6, MARK);
  };
  /* artificial intelligence: signals pass through a small network */
  F.net = function (g, w, h, t) {
    var S = [6, 10, 10, 7, 3], N = S.map(function (n, i) { return Array.from({ length: n }, function (_, j) { return [w * (.06 + .88 * i / 4), h * (.5 + (j - (n - 1) / 2) * .088)]; }); }), A = N.map(function (c, i) { return c.map(function (_, j) { return .5 + .5 * Math.sin(t * .9 - i * 1.1 + j * 2.3 + i * j); }); }); for (var i = 0; i < 4; i++) N[i].forEach(function (a, j) { N[i + 1].forEach(function (b, k) { var v = A[i][j] * A[i + 1][k]; line(g, [a, b], v > .72 ? "rgba(240,74,18," + (v - .5) * 1.6 + ")" : "rgba(20,24,26," + (.04 + v * .16) + ")", v > .72 ? 1.8 : 1); }); }); N.forEach(function (c, i) { c.forEach(function (p, j) { dot(g, p[0], p[1], 9, "#dfe2e1"); ring(g, p[0], p[1], 9, INK, 1.5); dot(g, p[0], p[1], 7 * A[i][j], A[i][j] > .85 ? MARK : INK); }); });
  };

  window.RDFigures = F;
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  window.RDMount = function (box, name) {
    var canvas = box.querySelector("canvas"), g = canvas.getContext("2d"), btn = box.querySelector("[data-stop]"), s = {}, m = null, on = false, run = !calm, raf = 0, clock = 5.5, prev = 0, f = F[name], w = 0, h = 0;
    function draw() { var r = Math.min(1.5, devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !f) return; if (W !== w || H !== h || canvas.width !== Math.round(W * r)) { w = W; h = H; canvas.width = Math.round(W * r); canvas.height = Math.round(H * r); s = { redraw: draw }; } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = "round"; g.textBaseline = "alphabetic"; f(g, W, H, clock, m, s); }
    function loop(ts) { raf = 0; if (prev && ts - prev < 30) { if (on && run) raf = requestAnimationFrame(loop); return; } clock += prev ? Math.min(.07, (ts - prev) / 1000) : 0; prev = ts; draw(); if (on && run) raf = requestAnimationFrame(loop); }
    function go() { if (on && run && !raf) { prev = 0; raf = requestAnimationFrame(loop); } }
    if (matchMedia("(hover:hover)").matches) { canvas.addEventListener("pointermove", function (e) { var b = canvas.getBoundingClientRect(); m = [e.clientX - b.left, e.clientY - b.top]; if (!run) draw(); }); canvas.addEventListener("pointerleave", function () { m = null; if (!run) draw(); }); }
    if (btn) { btn.textContent = run ? "Pause" : "Play"; btn.addEventListener("click", function () { run = !run; btn.textContent = run ? "Pause" : "Play"; go(); }); }
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; go(); }).observe(canvas); new ResizeObserver(draw).observe(canvas);
    if (document.fonts) document.fonts.ready.then(draw);
    return function (n) { name = n; f = F[n]; s = { redraw: draw }; m = null; draw(); go(); };
  };
  Array.prototype.forEach.call(document.querySelectorAll("[data-figure]"), function (b) { window.RDMount(b, b.dataset.figure); });
})();
