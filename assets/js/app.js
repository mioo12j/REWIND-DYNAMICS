/* Rewind Dynamics: menu, FAQ accordion, footer year. */
(function () {
  "use strict";
  var burger = document.querySelector(".burger"), drawer = document.querySelector(".drawer");
  function menu(open) {
    drawer.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (burger && drawer) {
    burger.addEventListener("click", function () { menu(!drawer.classList.contains("open")); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") menu(false); });
    window.matchMedia("(min-width:1101px)").addEventListener("change", function (m) { if (m.matches) menu(false); });
  }
  document.querySelectorAll(".acc__head").forEach(function (head) {
    head.addEventListener("click", function () {
      var open = head.parentElement.classList.toggle("open");
      head.setAttribute("aria-expanded", String(open));
    });
  });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
