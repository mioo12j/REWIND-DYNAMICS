/* Rewind Dynamics: menu, scroll motion and the aircraft film. No dependencies. */
(function () {
  "use strict";
  var D = document, root = D.documentElement, $ = function (q, r) { return Array.prototype.slice.call((r || D).querySelectorAll(q)); }, one = function (q, r) { return (r || D).querySelector(q); };
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches, hover = matchMedia("(hover:hover)").matches;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  root.classList.add("js");

  /* ---- menu ---- */
  var nav = one(".nav"), burger = one(".burger"), drawer = one(".drawer");
  function menu(open) { drawer.classList.toggle("open", open); nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); D.body.style.overflow = open ? "hidden" : ""; }
  if (burger && drawer) {
    burger.addEventListener("click", function () { menu(!drawer.classList.contains("open")); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("open")) { menu(false); burger.focus(); } });
    matchMedia("(min-width:1101px)").addEventListener("change", function (m) { if (m.matches) menu(false); });
  }
  $("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- background films, each with its own pause button ---- */
  $("video[data-src]").forEach(function (v) {
    var btn = one("[data-stop]", v.parentElement), run = !calm, seen = false, asked = false, small = innerWidth <= 860;
    function load() { if (asked) return; asked = true; fetch(small && v.dataset.small || v.dataset.src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { v.src = URL.createObjectURL(b); go(); }).catch(function () {}); }
    function go() { if (run && seen && (D.readyState === "complete" || !(addEventListener("load", go, { once: true }), 1))) { load(); if (v.src) { var p = v.play(); if (p) p.catch(function () {}); } } else v.pause(); }
    if (btn) { btn.hidden = false; btn.textContent = run ? "Pause" : "Play"; btn.addEventListener("click", function () { run = !run; btn.textContent = run ? "Pause" : "Play"; go(); }); }
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }).observe(v);
  });

  /* ---- headings arrive by line, pictures by wipe ---- */
  function split(h) {
    if (h.querySelector("br,.ln")) return;
    var walk = D.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], n; while ((n = walk.nextNode())) nodes.push(n);
    if (nodes.length !== 1 || nodes[0].parentNode !== h) return;
    var words = h.textContent.trim().split(/\s+/); h.textContent = "";
    var sp = words.map(function (w, i) { var s = D.createElement("span"); s.textContent = w; if (i) h.appendChild(D.createTextNode(" ")); h.appendChild(s); return s; });
    var lines = [], y = null; sp.forEach(function (s) { if (y === null || Math.abs(s.offsetTop - y) > 4) { lines.push([]); y = s.offsetTop; } lines[lines.length - 1].push(s.textContent); });
    h.textContent = ""; lines.forEach(function (l, i) { var o = D.createElement("span"), k = D.createElement("span"); o.className = "ln"; o.style.setProperty("--n", i); k.textContent = l.join(" ") + (i < lines.length - 1 ? " " : ""); o.appendChild(k); h.appendChild(o); });
  }
  function unsplit(h) { if (one(".ln", h)) h.textContent = h.textContent; }
  if (!calm) {
    var io = new IntersectionObserver(function (list) { list.forEach(function (e) { if (!e.isIntersecting) return; var t = e.target; io.unobserve(t); requestAnimationFrame(function () { t.classList.add("in"); }); if (t.dataset.split) setTimeout(function () { unsplit(t); }, 1300); }); }, { rootMargin: "0px 0px -8% 0px" });
    var begin = function () { $("main .top h2, main .seq__l h2, main .end h2, main .say, main .doc__b>section>h2").forEach(function (h) { split(h); h.dataset.split = 1; io.observe(h); }); };
    if (D.fonts && D.fonts.status !== "loaded") Promise.race([D.fonts.ready, new Promise(function (r) { setTimeout(r, 250); })]).then(begin); else begin();
  }

  /* ---- sideways rows ---- */
  $(".rail").forEach(function (r) {
    var bar = r.parentElement.querySelector(".railbar i"), x = null, from = 0, moved = 0;
    function show() { if (bar) bar.style.setProperty("--v", clamp((r.scrollLeft + r.clientWidth) / r.scrollWidth).toFixed(4)); }
    r.addEventListener("scroll", show, { passive: true }); addEventListener("resize", show); show();
    $("[data-go]", r.parentElement).forEach(function (b) { b.addEventListener("click", function () { r.scrollBy({ left: b.dataset.go * r.firstElementChild.offsetWidth, behavior: calm ? "auto" : "smooth" }); }); });
    r.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button) return; x = e.clientX; from = r.scrollLeft; moved = 0; });
    addEventListener("pointermove", function (e) { if (x === null) return; moved = Math.abs(e.clientX - x); if (moved > 4) { r.classList.add("held"); r.scrollLeft = from - (e.clientX - x); } });
    addEventListener("pointerup", function () { x = null; r.classList.remove("held"); });
    r.addEventListener("click", function (e) { if (moved > 6) e.preventDefault(); }, true);
  });

  /* ---- a picture follows the pointer over lists of pages ---- */
  var lists = $(".next"); if (hover && !calm && lists.length && innerWidth > 1000) {
    var peek = D.createElement("div"); peek.className = "peek"; peek.setAttribute("aria-hidden", "true"); D.body.appendChild(peek); var px = 0, py = 0, tx = 0, ty = 0, live = 0, pics = {};
    var glide = function () { px += (tx - px) * .13; py += (ty - py) * .13; peek.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px)"; live = peek.classList.contains("on") || Math.abs(tx - px) > 1 ? requestAnimationFrame(glide) : 0; };
    lists.forEach(function (l) {
      l.addEventListener("pointermove", function (e) { tx = Math.min(innerWidth - peek.offsetWidth - 16, e.clientX + 28); ty = Math.max(90, Math.min(innerHeight - peek.offsetHeight - 16, e.clientY - peek.offsetHeight / 2)); if (!live) { px = tx; py = ty; live = requestAnimationFrame(glide); } });
      $("a[data-pic]", l).forEach(function (a) { a.addEventListener("pointerenter", function () { var s = a.dataset.pic; if (!pics[s]) { pics[s] = new Image(); pics[s].alt = ""; pics[s].src = "assets/img/" + s + "-s.webp"; peek.appendChild(pics[s]); } Object.keys(pics).forEach(function (k) { pics[k].classList.toggle("on", k === s); }); peek.classList.add("on"); }); });
      l.addEventListener("pointerleave", function () { peek.classList.remove("on"); });
    });
  }

  /* ---- home: panels and the live index ---- */
  $(".fold").forEach(function (f) { var a = $("a", f); a.forEach(function (p) { ["pointerenter", "focus"].forEach(function (ev) { p.addEventListener(ev, function () { a.forEach(function (q) { q.classList.toggle("on", q === p); }); }); }); }); });
  var live2 = one(".live"); if (live2 && window.RDMount) { var box = one(".live__v", live2), rows = $(".live__l a", live2), set = window.RDMount(box, rows[0].dataset.fig), pick = function (a) { if (a.classList.contains("on")) return; rows.forEach(function (q) { q.classList.toggle("on", q === a); }); set(a.dataset.fig); }; if (hover) rows.forEach(function (a) { a.addEventListener("pointerenter", function () { pick(a); }); a.addEventListener("focus", function () { pick(a); }); }); }

  /* ---- home: the aircraft comes apart as you scroll, then rewinds ---- */
  var ap = one(".apart"), film = null;
  if (ap && !calm) (function () {
    var cv = one("canvas", ap), g = cv.getContext("2d"), stage = one(".apart__stage", ap), N = 80, small = innerWidth <= 860, im = new Array(N), track = null, cur = -1, want = 0, now = 0, run = false, tags = $(".tag", ap), lines = $("line", ap), says = $(".apart__say .h2", ap), reel = one(".reel i", ap), num = one(".reel span", ap), asked = false;
    /* all frames arrive in one file; only those near the current position are kept decoded */
    var parts = null, busy = {}, jobs = 0, kept = 0, room = small ? 16 : 22, way = 1, goal = 0;
    function draw(i) {
      if (goal !== i) { way = i > goal ? 1 : -1; goal = i; } fill();
      for (var d = 0; d < N; d++) { var k = im[i - d] ? i - d : im[i + d] ? i + d : -1; if (k < 0) continue; if (k !== cur) { cur = k; if (cv.width !== im[k].width) { cv.width = im[k].width; cv.height = im[k].height; } g.drawImage(im[k], 0, 0); } return; }
    }
    function trim() { while (kept > room) { var w = -1, k; for (k = 0; k < N; k++) if (im[k] && k % 16 && k !== cur && (w < 0 || Math.abs(k - goal) > Math.abs(w - goal))) w = k; if (w < 0) return; if (im[w].close) im[w].close(); im[w] = null; kept--; } }
    function decode(blob) { if (window.createImageBitmap) return createImageBitmap(blob); return new Promise(function (ok, no) { var m = new Image(); m.onload = function () { URL.revokeObjectURL(m.src); ok(m); }; m.onerror = no; m.src = URL.createObjectURL(blob); }); }
    function fill() {
      if (!parts) return; var list = [], d; if (!im[goal]) list.push(goal); for (d = 1; d < 8; d++) list.push(goal + d * way); for (d = 1; d < 3; d++) list.push(goal - d * way); for (d = 0; d < N; d += 16) list.push(d);
      for (d = 0; d < list.length && jobs < 3; d++) (function (k) { if (k < 0 || k >= N || im[k] || busy[k]) return; busy[k] = 1; jobs++; var end = function (m) { jobs--; busy[k] = 0; if (m && !im[k]) { im[k] = m; kept++; trim(); if (Math.abs(k - goal) < Math.abs(cur - goal) || cur < 0) draw(goal); } fill(); }; decode(parts[k]).then(end, function () { jobs--; }); })(list[d]);
    }
    function load() {
      if (asked) return; asked = true;
      fetch("assets/film/" + (small ? "s" : "l") + ".bin?v=1").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { var h = new Uint32Array(b, 0, N + 1), i; parts = []; for (i = 0; i < N; i++) parts.push(new Blob([new Uint8Array(b, h[i], h[i + 1] - h[i])], { type: "image/webp" })); paint(); }).catch(function () {});
      fetch("assets/film/track.json?v=1").then(function (r) { return r.json(); }).then(function (t) { track = t; paint(); }).catch(function () {});
    }
    function pos(p) { return p < .08 ? 0 : p < .66 ? (p - .08) / .58 : p < .72 ? 1 : p < .95 ? 1 - (p - .72) / .23 : 0; }
    function paint() {
      var e = pos(now), f = e * (N - 1), i = Math.round(f), w = stage.clientWidth, h = stage.clientHeight, back = now > .71; draw(i); reel.style.setProperty("--x", (e * reel.clientWidth).toFixed(1) + "px"); num.textContent = Math.round(e * 100) + "%";
      var on = now < .10 ? 0 : now < .66 ? -1 : now < .72 ? 1 : 2; if (now >= .10 && now < .2) on = now < .13 ? 0 : -1; says.forEach(function (s, k) { s.classList.toggle("on", k === on); });
      if (small) { var top = -1; tags.forEach(function (t, k) { if (!back && now > +t.dataset.a && now < +t.dataset.b && (top < 0 || +t.dataset.a > +tags[top].dataset.a)) top = k; }); tags.forEach(function (t, k) { t.classList.toggle("on", k === top); }); return; }
      if (!track) return; var T = track[i], off = stage.getBoundingClientRect().left;
      tags.forEach(function (t, k) { var a = +t.dataset.a, b = +t.dataset.b, show = !back && now > a && now < b, q = T[t.dataset.part]; t.classList.toggle("on", show); if (!q || small) return; var x = q[0] * w, y = q[1] * h, lx = x + t.dataset.x * w, ly = y + t.dataset.y * h, W = t.offsetWidth; lx = Math.max(24 - off, Math.min(innerWidth - off - W - 24, lx)); t.style.transform = "translate(" + lx.toFixed(1) + "px," + ly.toFixed(1) + "px)"; var L = lines[k]; L.style.opacity = show ? 1 : 0; L.setAttribute("x1", x); L.setAttribute("y1", y); L.setAttribute("x2", x > lx + W ? lx + W + 6 : x < lx ? lx - 8 : x); L.setAttribute("y2", y > ly + 30 ? ly + t.offsetHeight + 4 : y < ly - 8 ? ly - 6 : ly + 11); });
    }
    function loop() { now += (want - now) * .34; if (Math.abs(want - now) < .0004) now = want; paint(); if (now !== want) requestAnimationFrame(loop); else run = false; }
    film = function (vh) { var b = ap.getBoundingClientRect(); if (b.top < vh * 2.5) load(); want = clamp(-b.top / (b.height - vh)); if (!run && want !== now) { run = true; requestAnimationFrame(loop); } };
    addEventListener("resize", paint); if (small) tags.forEach(function (t) { one(".apart__pin", ap).appendChild(t); });
  })();

  /* ---- everything tied to scroll position ---- */
  var shot = one(".shot"), over = D.body.classList.contains("over"), seq = $(".seq__r li"), room = one(".room"), loops = $(".loop li"), bar = one(".bar"), prose = one(".prose"), toc = $(".doc__toc a"), heads = toc.map(function (a) { return D.getElementById(a.hash.slice(1)); }), last = 0, queued = false;
  function frame() {
    queued = false; var y = scrollY, vh = innerHeight;
    if (nav) { nav.classList.toggle("solid", y > (over && shot ? shot.offsetHeight - 90 : 10)); if (!nav.classList.contains("open") && Math.abs(y - last) > 6) { nav.classList.toggle("hide", y > last && y > 160); last = y; } }
    if (bar && prose) { var q = prose.getBoundingClientRect(); bar.style.setProperty("--v", clamp((vh * .6 - q.top) / q.height).toFixed(4)); }
    if (toc.length) { var at = 0; heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < vh * .35) at = i; }); toc.forEach(function (a, i) { a.classList.toggle("on", i === at); }); }
    if (calm) return;
    if (shot && y < shot.offsetHeight) shot.style.setProperty("--p", clamp(y / shot.offsetHeight).toFixed(4));
    var box = seq.map(function (l) { return l.getBoundingClientRect(); });
    seq.forEach(function (l, i) { var b = box[i]; if (b.bottom > -200 && b.top < vh + 200) l.style.setProperty("--f", clamp((vh * .62 - b.top) / b.height).toFixed(3)); });
    if (room && innerWidth > 860) { var r = room.getBoundingClientRect(), t = clamp(-r.top / (r.height - vh)); room.style.setProperty("--g", clamp((vh * .7 - r.top) / (vh * .95)).toFixed(4)); loops.forEach(function (l, i) { l.style.setProperty("--f", clamp(t * 4.4 - i).toFixed(4)); }); }
    if (film) film(vh);
  }
  function tick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", tick, { passive: true }); addEventListener("resize", tick); frame();

  /* world news topic filter */
  $(".wnf").forEach(function (f) {
    var li = [].slice.call(f.parentNode.querySelectorAll(".wn li")), out = f.querySelector("span"), bt = [].slice.call(f.querySelectorAll("button")); f.hidden = false;
    f.addEventListener("click", function (e) { var b = e.target.closest("button"), n = 0; if (!b) return; bt.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); li.forEach(function (l) { l.hidden = !!b.dataset.t && l.dataset.t !== b.dataset.t; if (!l.hidden) n++; }); out.textContent = n + (n === 1 ? " story" : " stories"); });
  });
})();
