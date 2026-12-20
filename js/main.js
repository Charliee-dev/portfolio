/*
 * main.js — shared by every page.
 * 1. Marks the page as animated and fades images in once they have loaded.
 * 2. Reveals content as it scrolls into view, staggering items in a group.
 * 3. Shows a reading-progress bar on case studies.
 * 4. Makes every "Back to top" button scroll smoothly to the top.
 */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  if (!reduce) root.classList.add("js-motion");

  // 1. Image fade-in
  function markLoaded(img) { img.classList.add("is-loaded"); }
  document.querySelectorAll("img").forEach(function (img) {
    if (img.complete) markLoaded(img);
    else {
      img.addEventListener("load", function () { markLoaded(img); }, { once: true });
      img.addEventListener("error", function () { markLoaded(img); }, { once: true });
    }
  });

  // 2. Reveal on scroll. Cards and screens get revealed automatically,
  //    with a small delay per item so a row arrives as a wave.
  var groups = [".tools", ".projects-section", ".screens"];
  groups.forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (group) {
      var kids = group.querySelectorAll(".tool-card, .project-card, .screen");
      kids.forEach(function (el, i) {
        el.classList.add("reveal", "reveal--zoom");
        el.style.setProperty("--i", i % 5);
      });
    });
  });
  document.querySelectorAll("main > .cover").forEach(function (el) { el.style.setProperty("--i", 0); });

  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add("is-visible");
          observer.unobserve(el);
          // Cards hand control back to their own hover transitions once revealed.
          if (el.classList.contains("reveal--zoom")) {
            setTimeout(function () {
              el.classList.remove("reveal", "reveal--zoom", "is-visible");
              el.style.removeProperty("--i");
            }, 1400);
          }
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { observer.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // 3. Reading progress on long pages (the case studies)
  if (!reduce && document.querySelector(".screens")) {
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var ticking = false;
    var update = function () {
      var max = root.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // 4. Back to top
  document.querySelectorAll(".back-to-top").forEach(function (button) {
    button.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  });
})();

// Block pinch-zoom on iOS Safari, which ignores user-scalable=no.
["gesturestart", "gesturechange", "gestureend"].forEach((type) =>
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false })
);

// Block desktop zoom: Ctrl/Cmd + scroll wheel, trackpad pinch, and Ctrl/Cmd + (+, -, 0).
window.addEventListener("wheel", (e) => { if (e.ctrlKey || e.metaKey) e.preventDefault(); }, { passive: false });
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && ["+", "=", "-", "_", "0"].includes(e.key)) e.preventDefault();
});

// Block two-finger pinch-zoom on phones (iOS Safari and Android Chrome).
document.addEventListener("touchmove", (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
