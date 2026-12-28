/*
 * main.js — shared by every page.
 * 1. Home: step through the Velix transfer on the phone.
 * 2. Case studies: highlight the current section in the section menu.
 * 3. Case studies: open any screen larger in a dialog.
 * 4. Contact: copy the email address. Home: play the showreel. 5. Back to top. 6. Page zoom is blocked.
 */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Transfer demo
  var steps = document.querySelector(".demo-steps");
  if (steps) {
    var buttons = Array.from(steps.querySelectorAll("button"));
    var shots = document.querySelectorAll(".phone img");
    var note = document.querySelector(".demo-note");
    var phone = document.querySelector(".phone");
    steps.hidden = false;
    document.querySelector(".demo-hint").hidden = false;
    buttons.forEach(function (button, i) {
      button.addEventListener("click", function () {
        buttons.forEach(function (b, j) { b.setAttribute("aria-pressed", String(i === j)); });
        shots.forEach(function (img, j) { img.classList.toggle("is-active", i === j); });
        note.textContent = button.dataset.note;
      });
    });
    // Tapping the phone goes to the next step. Keyboard users have the same steps as buttons.
    phone.classList.add("is-tappable");
    phone.addEventListener("click", function () {
      var now = buttons.findIndex(function (b) { return b.getAttribute("aria-pressed") === "true"; });
      buttons[(now + 1) % buttons.length].click();
    });
  }

  // 2. Section menu
  var toc = document.querySelector(".toc ul");
  if (toc) {
    var links = Array.from(toc.querySelectorAll("a"));
    var sections = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
    var current = null;
    var ticking = false;
    var mark = function () {
      ticking = false;
      var line = window.innerHeight * 0.4;
      var active = null;
      sections.forEach(function (section, i) {
        if (section.getBoundingClientRect().top <= line) active = links[i];
      });
      if (active === current) return;
      if (current) current.removeAttribute("aria-current");
      current = active;
      if (!active) return;
      active.setAttribute("aria-current", "true");
      // Keep the active link in view on phones, without moving the page itself
      toc.scrollTo({ left: active.offsetLeft - toc.clientWidth / 3, behavior: reduce ? "auto" : "smooth" });
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(mark); }
    }, { passive: true });
    mark();
  }

  // 3. Larger view of a screen
  var images = document.querySelectorAll(".screen img, .panel img");
  if (images.length && window.HTMLDialogElement) {
    var viewer = document.createElement("dialog");
    viewer.className = "viewer";
    viewer.setAttribute("aria-modal", "true");
    viewer.setAttribute("aria-labelledby", "viewer-title");
    viewer.innerHTML =
      '<div class="viewer-head"><h2 id="viewer-title"></h2><button class="viewer-close" type="button">Close</button></div>' +
      '<div class="viewer-body" tabindex="0" role="region" aria-label="Enlarged image"><img alt="" /></div>';
    document.body.appendChild(viewer);
    var big = viewer.querySelector("img");
    var body = viewer.querySelector(".viewer-body");

    images.forEach(function (img) {
      var title = img.closest(".screen") ? img.closest(".screen").querySelector("h3").textContent : img.alt;
      var button = document.createElement("button");
      button.type = "button";
      button.className = "enlarge";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", "Enlarge: " + img.alt);
      img.replaceWith(button);
      button.appendChild(img);
      button.addEventListener("click", function () {
        var phone = img.closest(".screens:not(.wide)") !== null;
        viewer.classList.toggle("portrait", phone);
        // Wide images keep a readable size on small screens and scroll sideways
        var strip = img.naturalWidth > img.naturalHeight * 3;
        big.style.setProperty("--min", phone ? "0px" : strip ? "2000px" : "900px");
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        viewer.querySelector("h2").textContent = title;
        viewer.showModal();
        viewer.querySelector(".viewer-close").focus();
        body.scrollTo(0, 0);
      });
    });
    viewer.querySelector(".viewer-close").addEventListener("click", function () { viewer.close(); });
    viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });
  }

  // 4. Copy email
  var copy = document.querySelector(".copy-email");
  if (copy && navigator.clipboard) {
    var status = document.getElementById("copy-status");
    var timer;
    copy.hidden = false;
    copy.addEventListener("click", function () {
      navigator.clipboard.writeText(copy.dataset.email).then(
        function () { return "Email copied"; },
        function () { return "Couldn’t copy, select it above"; }
      ).then(function (message) {
        copy.textContent = message;
        status.textContent = message;
        clearTimeout(timer);
        timer = setTimeout(function () { copy.textContent = "Copy email"; status.textContent = ""; }, 2500);
      });
    });
  }

  // Showreel: starts as soon as it is on screen, then loops while it stays there.
  // Both files are 1080p, so the lighter one is used unless the player is wider than that.
  // It starts silent, as browsers require; the sound button restarts it with music.
  // Visitors who prefer less motion or save data press Play instead.
  var reel = document.querySelector(".reel video");
  if (reel) {
    var toggle = document.querySelector(".reel-toggle");
    var sound = document.querySelector(".reel-sound");
    var heard = false;
    var saveData = navigator.connection && navigator.connection.saveData;
    var wanted = !reduce && !saveData;
    var visible = false;
    var large = reel.clientWidth * window.devicePixelRatio > 1920;
    var sync = function () {
      if (wanted && visible) {
        if (!reel.src) reel.src = large ? reel.dataset.large : reel.dataset.small;
        reel.play().catch(function (error) {
          if (error.name === "NotAllowedError") { wanted = false; label(); }
        });
      } else {
        reel.pause();
      }
    };
    // The icon follows the class; the name is read aloud and shown on hover.
    var name = function (button, on, text) {
      button.classList.toggle("is-on", on);
      button.setAttribute("aria-label", text);
      button.title = text;
    };
    var label = function () {
      name(toggle, wanted, (wanted ? "Pause" : "Play") + " showreel");
    };
    var start = function () {
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        sync();
      }).observe(reel);
    };
    var soundLabel = function () {
      name(sound, !reel.muted, reel.muted ? "Turn sound on" : "Turn sound off");
    };
    label();
    soundLabel();
    toggle.parentNode.hidden = false;
    sound.addEventListener("click", function () {
      reel.muted = !reel.muted;
      if (!reel.muted) {
        if (!heard && reel.src) reel.currentTime = 0; // Hear the music from its start the first time
        heard = true;
        wanted = true;
        visible = true;
      }
      soundLabel(); label(); sync();
    });
    toggle.addEventListener("click", function () { wanted = !wanted; label(); sync(); });
    start();
  }

  // 5. Back to top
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
