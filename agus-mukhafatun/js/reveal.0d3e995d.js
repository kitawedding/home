(function () {
  "use strict";
  if (window.__IDB_REVEAL_CLEAN_INIT__) return;
  window.__IDB_REVEAL_CLEAN_INIT__ = true;

  var reducedMotion = false;
  try {
    reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  function isCoverElement(el) {
    return !!(el && el.closest && el.closest("#sec, #kolom, .idb-cover"));
  }

  function activate(el) {
    if (!el || el.classList.contains("active")) return;
    if (reducedMotion) {
      el.classList.add("idb-reveal-static", "active");
      return;
    }
    var dur = parseInt(el.getAttribute("data-reveal-duration") || "1200", 10);
    var delay = parseInt(el.getAttribute("data-reveal-delay") || "0", 10);
    if (dur > 1400) dur = 1400;
    if (delay > 600) delay = 600;
    el.style.setProperty("transition-property", "transform, opacity");
    el.style.setProperty("transition-timing-function", "ease-out");
    el.style.setProperty("transition-duration", dur + "ms");
    if (delay > 0) {
      el.style.setProperty("transition-delay", delay + "ms");
    } else {
      el.style.removeProperty("transition-delay");
    }
    el.classList.add("active");
  }

  function init() {
    var items = document.querySelectorAll(".idb-reveal.idb-ef");
    if (!items.length) return;

    if (document.body.classList.contains("elementor-editor-active") || reducedMotion) {
      items.forEach(function (el) {
        el.classList.add("idb-reveal-static", "active");
      });
      return;
    }

    var coverClosed = document.body.getAttribute("data-idb-cover-closed") === "1";

    // Activate cover elements right away
    items.forEach(function (el) {
      if (isCoverElement(el)) activate(el);
    });

    var observer = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        function (entries) {
          if (!coverClosed) return;
          for (var i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
              activate(entries[i].target);
              observer.unobserve(entries[i].target);
            }
          }
        },
        { root: null, rootMargin: "0px 0px -30px 0px", threshold: 0.01 }
      );

      items.forEach(function (el) {
        if (!isCoverElement(el)) observer.observe(el);
      });
    }

    function openReveal() {
      if (coverClosed) return;
      coverClosed = true;
      document.body.setAttribute("data-idb-cover-closed", "1");

      var vh = window.innerHeight || document.documentElement.clientHeight;
      requestAnimationFrame(function () {
        items.forEach(function (el) {
          if (el.classList.contains("active")) return;
          var rect = el.getBoundingClientRect();
          if (rect.top < vh - 20 && rect.bottom > 0) {
            activate(el);
            if (observer) observer.unobserve(el);
          }
        });
      });
    }

    if (!observer) {
      // Fallback for very old browsers without IntersectionObserver
      coverClosed = true;
      items.forEach(activate);
    }

    var openBtn = document.querySelector("#open");
    if (openBtn) {
      openBtn.addEventListener("click", openReveal, { once: true });
    }
    document.addEventListener("idbRevealStart", openReveal);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
