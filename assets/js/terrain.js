/* Interactive terrain. WebGL2, no dependencies.
   data-terrain="runs": simulated routes with a timeline. data-terrain="layers": image and elevation compared.
   The poster image stays in place when WebGL2 or the data is unavailable. */
(function () {
  "use strict";
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches, N = 240, RUNS = 40, SEG = 180, TALL = 2.1 / 22400;
  var data;
  function heights() {
    return data || (data = fetch("assets/data/range.bin").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
      if (b.byteLength !== N * N * 2) throw 0;
      var v = new DataView(b), h = new Float32Array(N * N);
      for (var i = 0; i < h.length; i++) h[i] = v.getUint16(i * 2, true);
      return h;
    }));
  }
  function rand(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) for (var k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }
  function camera(yaw, pitch, dist, asp, fov, lift) {
    var f = 1 / Math.tan(fov / 2), n = 0.05, z = 12;
    var P = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0];
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var V = [cy, sp * sy, cp * sy, 0, 0, cp, -sp, 0, -sy, sp * cy, cp * cy, 0, 0, lift, -dist, 1];
    return mul(P, V);
  }

  var GROUND_V = "#version 300 es\nin vec3 p;in vec3 n;uniform mat4 M;out vec3 w;out vec3 q;void main(){w=p;q=n;gl_Position=M*vec4(p,1.);}";
  var GROUND_F = "#version 300 es\nprecision highp float;in vec3 w;in vec3 q;uniform sampler2D T;uniform float A,B,W,tall,lo;out vec4 o;" +
    "vec3 look(float m,float L,float l,vec3 t,float k){" +
    "vec3 c=mix(vec3(.036,.047,.05),vec3(.27,.30,.29),L*.85)+vec3(.66,.72,.69)*l*.62;" +
    "vec3 e=mix(vec3(.10,.135,.12),vec3(.93,.93,.88),smoothstep(.02,.98,k))*(.35+.9*L)+l*.10;" +
    "vec3 i=t*(.45+.95*L);" +
    "return m<.5?c:m<1.5?i:m<2.5?e:i*.92+vec3(.9,.95,.9)*l*.5;}" +
    "void main(){float L=max(dot(normalize(q),normalize(vec3(-.62,.55,-.45))),0.);float h=w.y/tall+lo;" +
    "float a=h/50.,d=fwidth(a),b=h/250.,g=fwidth(b);" +
    "float l=(1.-smoothstep(0.,1.3,abs(fract(a-.5)-.5)/max(d,1e-5)))*clamp(1.1-d*2.2,0.,1.)*.45;" +
    "l=max(l,(1.-smoothstep(0.,1.5,abs(fract(b-.5)-.5)/max(g,1e-5)))*clamp(1.2-g*2.,0.,1.));" +
    "vec3 t=texture(T,w.xz*.5+.5).rgb;float k=clamp((h-2100.)/1850.,0.,1.);" +
    "float x=w.x*.92+w.z*.38+1.3,e=W*2.6-x;vec3 c=mix(look(A,L,l,t,k),look(B,L,l,t,k),step(0.,e));" +
    "if(W>0.&&W<1.)c+=vec3(.9)*(1.-smoothstep(0.,2.,abs(e)/fwidth(e)));" +
    "float f=max(abs(w.x),abs(w.z));c=mix(c,vec3(.039,.051,.055),smoothstep(.74,.995,f));o=vec4(c,1.);}";
  var LINE_V = "#version 300 es\nin vec3 a;in vec3 b;in vec3 s;uniform mat4 M;uniform vec2 R;uniform float px;out float v;void main(){" +
    "vec4 p=M*vec4(a,1.),q=M*vec4(b,1.);vec2 d=(q.xy/q.w-p.xy/p.w)*R;d=length(d)>1e-6?normalize(d):vec2(1,0);" +
    "vec4 c=s.y<.5?p:q;c.xy+=vec2(-d.y,d.x)*s.x*px/R*c.w;c.z-=.004*c.w;v=s.z;gl_Position=c;}";
  var LINE_F = "#version 300 es\nprecision highp float;in float v;uniform float t,dim,lit;out vec4 o;void main(){float a=v<t?mix(lit*.35,lit,smoothstep(t-.3,t,v)):dim;o=vec4(vec3(.93,.96,.93)*a,a);}";
  var DOT_V = "#version 300 es\nin vec3 a;uniform mat4 M;uniform float px;void main(){gl_Position=M*vec4(a,1.);gl_Position.z-=.006*gl_Position.w;gl_PointSize=px;}";
  var DOT_F = "#version 300 es\nprecision highp float;uniform float lit;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.8,1.,r))*lit;o=vec4(vec3(1)*a,a);}";

  function start(box, h) {
    var canvas = box.querySelector("canvas"), gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
    if (!gl) return;
    var layers = box.dataset.terrain === "layers", lo = Infinity, i, j;
    h.forEach(function (v) { if (v < lo) lo = v; });
    function program(vs, fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (d) { var s = gl.createShader(d[0]); gl.shaderSource(s, d[1]); gl.compileShader(s); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "shader");
      var u = {}; return { p: p, u: function (n) { return n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)); } };
    }
    function buffer(a, kind) { var b = gl.createBuffer(); gl.bindBuffer(kind || gl.ARRAY_BUFFER, b); gl.bufferData(kind || gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return b; }
    function attribs(prog, buf, list, stride) {
      var vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      list.forEach(function (d) { var l = gl.getAttribLocation(prog.p, d[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, stride, d[1]); });
      return vao;
    }
    function at(x, z) {
      var u = Math.max(0, Math.min(N - 1.001, (x + 1) / 2 * (N - 1))), v = Math.max(0, Math.min(N - 1.001, (z + 1) / 2 * (N - 1))), a = u | 0, b = v | 0; u -= a; v -= b;
      var k = b * N + a; return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + N] * (1 - u) + h[k + N + 1] * u) * v;
    }

    /* ground */
    var ground = program(GROUND_V, GROUND_F), tall = TALL * 2, step = 2 / (N - 1), mesh = new Float32Array(N * N * 6), ix = new Uint32Array((N - 1) * (N - 1) * 6), k = 0;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var o = (j * N + i) * 6, l = h[j * N + Math.max(0, i - 1)], r = h[j * N + Math.min(N - 1, i + 1)], u = h[Math.max(0, j - 1) * N + i], d = h[Math.min(N - 1, j + 1) * N + i];
      mesh.set([i * step - 1, (h[j * N + i] - lo) * tall, j * step - 1, (l - r) * tall, 2 * step, (u - d) * tall], o);
      if (i < N - 1 && j < N - 1) { var c = j * N + i; ix.set([c, c + N, c + 1, c + 1, c + N, c + N + 1], k); k += 6; }
    }
    var gvao = attribs(ground, buffer(mesh), [["p", 0], ["n", 12]], 24); buffer(ix, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null);
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 44, 42, 255]));

    /* routes: one planned line, varied by a different made-up wind in every run */
    var paths = [], line, lvao, dot, dvao, dbuf;
    if (!layers) {
      var way = [[-.8, .62], [-.52, .2], [-.12, .3], [.16, -.06], [.02, -.46], [.42, -.58], [.78, -.3]];
      var spline = function (t) {
        var s = t * (way.length - 1), m = Math.min(way.length - 2, s | 0), f = s - m, P = function (q) { return way[Math.max(0, Math.min(way.length - 1, q))]; };
        return [0, 1].map(function (x) { var a = P(m - 1)[x], b = P(m)[x], e = P(m + 1)[x], g = P(m + 2)[x]; return .5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - g) * f * f + (3 * b - a - 3 * e + g) * f * f * f); });
      };
      var verts = [], rnd = rand(26);
      for (var n = 0; n < RUNS; n++) {
        var g = n ? .35 + rnd() : .25, w1 = rnd() * 6.3, w2 = rnd() * 6.3, w3 = rnd() * 6.3, w4 = rnd() * 6.3, lag = (rnd() - .5) * .07, path = [], raw = [];
        for (i = 0; i <= SEG; i++) {
          var t = i / SEG, env = Math.sin(Math.PI * t), tt = t + lag * env, q = spline(tt);
          var x = q[0] + g * env * (.09 * Math.sin(tt * 7 + w1) + .028 * Math.sin(tt * 19 + w2)), y = q[1] + g * env * (.09 * Math.sin(tt * 6 + w3) + .028 * Math.sin(tt * 17 + w4));
          raw.push(at(x, y)); path.push([x, 0, y]);
        }
        for (i = 0; i <= SEG; i++) { var sum = 0, wt = 0; for (j = -14; j <= 14; j++) { var e = raw[Math.max(0, Math.min(SEG, i + j))], z = 15 - Math.abs(j); sum += e * z; wt += z; } path[i][1] = (Math.max(sum / wt, raw[i] - 60) + 330 - lo) * tall; }
        for (i = 0; i < SEG; i++) [[-1, 0], [1, 0], [-1, 1], [-1, 1], [1, 0], [1, 1]].forEach(function (v) { verts.push.apply(verts, path[i].concat(path[i + 1], [v[0], v[1], (i + v[1]) / SEG])); });
        paths.push(path);
      }
      line = program(LINE_V, LINE_F); lvao = attribs(line, buffer(new Float32Array(verts)), [["a", 0], ["b", 12], ["s", 24]], 36);
      dot = program(DOT_V, DOT_F); dbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dbuf); gl.bufferData(gl.ARRAY_BUFFER, RUNS * 12, gl.DYNAMIC_DRAW); dvao = attribs(dot, dbuf, [["a", 0]], 12);
    }

    /* state and controls */
    var yaw = -.5, aim = -.5, time = calm ? .62 : 0, way1 = 1, hold = 0, run = 0, playing = !calm, seen = false, dirty = true, raf = 0, prev = 0, A = layers ? 1 : 0, B = A, W = 1, dead = false;
    var bar = box.querySelector("input[type=range]"), play = box.querySelector("[data-play]"), next = box.querySelector("[data-next]"), read = box.querySelector("[data-read]"), tabs = Array.prototype.slice.call(box.querySelectorAll("[data-layer]"));
    function label() { if (play) { play.textContent = playing ? "Pause" : "Play"; } }
    function where(p) { var f = time * SEG, m = Math.min(SEG - 1, f | 0), g = f - m; return [0, 1, 2].map(function (x) { return p[m][x] * (1 - g) + p[m + 1][x] * g; }); }
    function wake() { dirty = true; if (seen && !raf && !dead) { prev = 0; raf = requestAnimationFrame(loop); } }
    if (play) play.addEventListener("click", function () { playing = !playing; if (playing && way1 > 0 && time >= 1) time = 0; label(); wake(); });
    if (bar) bar.addEventListener("input", function () { playing = false; way1 = 1; time = bar.value / 1000; label(); wake(); });
    if (next) next.addEventListener("click", function () { run = (run + 1) % RUNS; wake(); });
    tabs.forEach(function (b) {
      b.addEventListener("click", function () {
        var m = +b.dataset.layer; if (m === B) return;
        A = B; B = m; W = calm ? 1 : 0;
        tabs.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); wake();
      });
    });
    var grab = null;
    canvas.addEventListener("pointerdown", function (e) { if (e.button) return; grab = [e.clientX, aim]; canvas.setPointerCapture(e.pointerId); canvas.classList.add("is-held"); });
    canvas.addEventListener("pointermove", function (e) { if (grab) { aim = grab[1] + (e.clientX - grab[0]) * .006; wake(); } });
    ["pointerup", "pointercancel"].forEach(function (n) { canvas.addEventListener(n, function () { grab = null; canvas.classList.remove("is-held"); }); });
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); dead = true; box.classList.remove("is-live"); });

    function draw() {
      var ratio = Math.min(devicePixelRatio || 1, 1.75), w = Math.round(canvas.clientWidth * ratio), H = Math.round(canvas.clientHeight * ratio);
      if (!w || !H) return;
      if (canvas.width !== w || canvas.height !== H) { canvas.width = w; canvas.height = H; }
      var asp = w / H, M = camera(yaw, .52, asp > 1.2 ? 2.2 : 2.3 + (1.2 - asp) * 1.2, asp, .72, asp > 1.2 ? -.3 : -.24);
      gl.viewport(0, 0, w, H); gl.clearColor(.039, .051, .055, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.useProgram(ground.p); gl.uniformMatrix4fv(ground.u("M"), false, M);
      gl.uniform1f(ground.u("A"), A); gl.uniform1f(ground.u("B"), B); gl.uniform1f(ground.u("W"), W); gl.uniform1f(ground.u("tall"), tall); gl.uniform1f(ground.u("lo"), lo);
      gl.bindVertexArray(gvao); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0);
      if (!layers) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
        gl.useProgram(line.p); gl.uniformMatrix4fv(line.u("M"), false, M); gl.uniform2f(line.u("R"), w, H); gl.uniform1f(line.u("t"), time); gl.bindVertexArray(lvao);
        gl.uniform1f(line.u("px"), 1.1 * ratio); gl.uniform1f(line.u("dim"), .05); gl.uniform1f(line.u("lit"), .3); gl.drawArrays(gl.TRIANGLES, 0, RUNS * SEG * 6);
        gl.uniform1f(line.u("px"), 3.4 * ratio); gl.uniform1f(line.u("dim"), .22); gl.uniform1f(line.u("lit"), 1); gl.drawArrays(gl.TRIANGLES, run * SEG * 6, SEG * 6);
        var pts = new Float32Array(RUNS * 3); paths.forEach(function (p, i) { pts.set(where(p), i * 3); });
        gl.bindBuffer(gl.ARRAY_BUFFER, dbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pts);
        gl.useProgram(dot.p); gl.uniformMatrix4fv(dot.u("M"), false, M); gl.bindVertexArray(dvao);
        gl.uniform1f(dot.u("px"), 4.5 * ratio); gl.uniform1f(dot.u("lit"), .6); gl.drawArrays(gl.POINTS, 0, RUNS);
        gl.uniform1f(dot.u("px"), 13 * ratio); gl.uniform1f(dot.u("lit"), 1); gl.drawArrays(gl.POINTS, run, 1);
        var g = where(paths[run]);
        if (document.activeElement !== bar || playing) bar.value = Math.round(time * 1000);
        bar.style.setProperty("--v", time.toFixed(4));
        bar.setAttribute("aria-valuetext", Math.round(time * 100) + " percent of the route");
        read.textContent = "Run " + (run + 1) + " of " + RUNS + ", ground elevation " + Math.round(at(g[0], g[2])).toLocaleString("en-GB") + " m";
      }
    }
    function loop(ts) {
      raf = 0; if (!seen || dead) return;
      var dt = prev ? Math.min(.05, (ts - prev) / 1000) : .016; prev = ts;
      if (playing && !layers) {
        if (hold > 0) hold -= dt;
        else { time += dt * (way1 > 0 ? 1 / 13 : -1 / 3.2); if (time >= 1) { time = 1; way1 = -1; hold = .9; } else if (time <= 0) { time = 0; way1 = 1; hold = .5; run = (run + 1) % RUNS; } }
      }
      if (playing && !grab) aim += dt * .022;
      if (W < 1) W = Math.min(1, W + dt / 1.5);
      yaw += (aim - yaw) * (calm ? 1 : .12); draw();
      if (playing || W < 1 || Math.abs(aim - yaw) > .0005) raf = requestAnimationFrame(loop);
    }
    function show() { draw(); box.classList.add("is-live"); }
    if (layers) { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); show(); wake(); }; im.src = "assets/img/range-top.webp"; } else show();
    label();
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(canvas);
    new ResizeObserver(function () { wake(); }).observe(canvas);
  }

  var io = "IntersectionObserver" in window && new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      heights().then(function (h) { start(e.target, h); }).catch(function () {});
    });
  }, { rootMargin: "700px 0px" });
  if (io) Array.prototype.forEach.call(document.querySelectorAll("[data-terrain]"), function (b) { io.observe(b); });
})();
