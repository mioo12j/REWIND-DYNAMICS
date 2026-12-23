/* Rewind Dynamics: menu, FAQ, and scroll motion. No dependencies. */
(function () {
  "use strict";
  var $ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var nav = document.querySelector(".nav"), burger = document.querySelector(".burger"), drawer = document.querySelector(".drawer");

  /* ---- menu ---- */
  function menu(open) {
    drawer.classList.toggle("open", open); nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (burger && drawer) {
    $("a", drawer).forEach(function (a, i) { a.style.setProperty("--i", i); });
    burger.addEventListener("click", function () { menu(!drawer.classList.contains("open")); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") menu(false); });
    matchMedia("(min-width:1101px)").addEventListener("change", function (m) { if (m.matches) menu(false); });
  }
  /* ---- FAQ ---- */
  $(".acc__head").forEach(function (head) {
    head.addEventListener("click", function () {
      head.setAttribute("aria-expanded", String(head.parentElement.classList.toggle("open")));
    });
  });
  $("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- background video and its pause button ---- */
  var film = document.querySelector(".hero video"), pause = document.querySelector(".pause"), held = calm;
  function play(on) {
    if (on) { var p = film.play(); if (p) p.catch(function () {}); } else film.pause();
    pause.classList.toggle("is-paused", !on);
    pause.setAttribute("aria-label", on ? "Pause background video" : "Play background video");
  }
  if (film && pause) {
    /* Safari needs partial downloads, which the host does not offer. If the film
       cannot start, fetch it whole and play it from memory. */
    var whole = function () {
      if (film.dataset.whole || film.readyState) return;
      film.dataset.whole = "1";
      fetch(innerWidth <= 820 ? "assets/video/range-720.mp4" : "assets/video/range-1080.mp4")
        .then(function (r) { if (!r.ok) throw 0; return r.blob(); })
        .then(function (b) { film.src = URL.createObjectURL(new Blob([b], { type: "video/mp4" })); film.load(); if (!held) play(true); })
        .catch(function () {});
    };
    film.addEventListener("error", whole, true);
    if (!calm) setTimeout(whole, film.networkState === 3 ? 0 : 6000);
    play(!held);
    pause.addEventListener("click", function () { held = !held; play(!held); });
  }

  /* ---- reveal on scroll ---- */
  if (!calm && "IntersectionObserver" in window) {
    var ruled = ".card,.value,.panel,.cta,.info,.tl,.feature-band > div";
    var items = $("main .shead, main .split__body > *:not(.klist), main .klist li, main .spec, main .prose-2 > *, main .newsrow, main .job, main .acc__item, main .form, main .big, main .cap, main .command p, main .table tr, main .legal > *, main .article__foot, " +
      ruled.split(",").map(function (c) { return "main " + c; }).join(",") + ", .footer__grid > *");
    items = items.filter(function (el) { return !el.closest(".phero,.hero,.pane,.rewind") ; });
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in"); seen.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -7% 0px" });
    items.forEach(function (el) {
      var n = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty("--rd", Math.min(n % 6, 5) * 0.07 + "s");
      el.classList.add("rv");
      if (el.matches(ruled)) el.classList.add("rule");
      seen.observe(el);
    });
  }

  /* ---- scroll-linked motion ---- */
  var hero = document.querySelector(".hero,.phero--img"), closing = document.querySelector(".closing"), panes = $(".pane"),
    words = document.querySelector(".statement p"), rew = document.querySelector(".rewind"), last = 0, queued = false;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  if (words && !calm) {
    var text = words.textContent.trim().split(/\s+/);
    words.textContent = "";
    text.forEach(function (w, i) {
      var s = document.createElement("span"); s.className = "w"; s.textContent = w;
      if (i) words.appendChild(document.createTextNode(" "));
      words.appendChild(s);
    });
    words = $(".w", words);
  } else words = null;

  /* The recording section: scrolling drives the footage forward, back, then forward again. */
  var steps = $(".step"), reel = rew && rew.querySelector("video"), track = rew && rew.querySelector(".track"), want = 0, now = 0, asked = false, running = false;
  function shape(p) { return p < 0.5 ? p / 0.5 * 0.78 : p < 0.75 ? 0.78 - (p - 0.5) / 0.25 * 0.6 : 0.18 + (p - 0.75) / 0.25 * 0.82; }
  function seek() {
    now += (want - now) * 0.16;
    if (Math.abs(want - now) < 0.0008) now = want;
    if (reel.duration && !reel.seeking) reel.currentTime = now * (reel.duration - 0.05);
    track.style.setProperty("--v", now.toFixed(4));
    if (now !== want || reel.seeking) requestAnimationFrame(seek); else running = false;
  }
  function load() {
    asked = true;
    /* fetched whole so that seeking works on hosts without range requests */
    fetch(reel.dataset.src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      reel.src = URL.createObjectURL(b);
      reel.addEventListener("loadeddata", function () {
        var p = reel.play(); if (p) p.then(function () { reel.pause(); }).catch(function () {});
        if (!running) { running = true; seek(); }
      }, { once: true });
    }).catch(function () {});
  }

  function frame() {
    queued = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (nav) {
      nav.classList.toggle("solid", y > (hero ? hero.offsetHeight - 90 : 10));
      if (!nav.classList.contains("open") && Math.abs(y - last) > 6) { nav.classList.toggle("hide", y > last && y > 160); last = y; }
    }
    if (calm) return;
    if (hero && y < hero.offsetHeight) hero.style.setProperty("--p", clamp(y / hero.offsetHeight).toFixed(4));
    if (film && !held) { var off = y > vh * 1.1; if (off !== film.paused) { if (off) film.pause(); else { var q = film.play(); if (q) q.catch(function () {}); } } }
    if (words) {
      var r = words[0].parentElement.getBoundingClientRect(), k = clamp((vh * 0.86 - r.top) / (vh * 0.42 + r.height)) * (words.length + 5);
      words.forEach(function (w, i) { w.style.setProperty("--o", clamp((k - i) / 5).toFixed(3)); });
    }
    panes.forEach(function (p, i) {
      p.style.setProperty("--e", clamp(1 - p.parentElement.children[i].getBoundingClientRect().top / vh).toFixed(4));
      if (panes[i + 1]) p.style.setProperty("--c", clamp(1 - panes[i + 1].getBoundingClientRect().top / vh).toFixed(4));
    });
    if (rew) {
      var b = rew.getBoundingClientRect(), t = clamp(-b.top / (b.height - vh));
      if (!asked && b.top < vh * 2) load();
      var on = Math.min(3, Math.floor(t * 4));
      steps.forEach(function (s, i) { s.classList.toggle("on", i === on); });
      want = shape(t);
      if (!running && want !== now) { running = true; requestAnimationFrame(seek); }
    }
    if (closing) { var c = closing.getBoundingClientRect(); closing.style.setProperty("--y", clamp((vh - c.top) / (vh + c.height)).toFixed(4)); }
  }
  function tick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  frame();
})();
