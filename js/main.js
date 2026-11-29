// Chiranjeev Deka — site scripts. No dependencies.

(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const moonIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.5 8.5 0 1 0 20.5 15.2Z"/></svg>';
  const sunIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';


  // Turn /index.html into / so shared links stay clean.
  function cleanUrl() {
    const { pathname, search, hash } = window.location;
    if (/\/index\.html$/i.test(pathname)) {
      history.replaceState(history.state, "", pathname.replace(/index\.html$/i, "") + search + hash);
    }
  }


  // Light / dark theme. Follows the system until the visitor picks one.
  function initTheme() {
    const button = $("#themeToggle");
    if (!button) return;

    const system = window.matchMedia("(prefers-color-scheme: dark)");
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }

    const apply = (theme) => {
      const dark = theme === "dark" || (!theme && system.matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      button.innerHTML = dark ? sunIcon : moonIcon;
      button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      button.setAttribute("aria-pressed", String(dark));
    };

    apply(saved);
    system.addEventListener("change", () => { if (!saved) apply(null); });

    button.addEventListener("click", () => {
      saved = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", saved); } catch (e) { /* storage blocked */ }
      apply(saved);
    });
  }


  function initHeader() {
    const header = $(".navbar");
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", update, { passive: true });
    update();
  }


  // Hero headline: a "selected" text box that can be resized from any corner,
  // the same way you would in Figma. Arrow keys work on the bottom-right handle.
  function initSpec() {
    const box = $(".spec");
    if (!box) return;

    const heading = $("h1", box);
    const readout = $(".spec-size", box);
    const MIN_WIDTH = 220;
    let resizedByUser = false;

    const maxWidth = () => {
      const parent = box.parentElement;
      const style = getComputedStyle(parent);
      return parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    };

    const showSize = () => {
      if (!readout) return;
      const rect = box.getBoundingClientRect();
      readout.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
    };

    const setBox = (x, width) => {
      const limit = maxWidth();
      width = Math.min(Math.max(width, MIN_WIDTH), limit);
      x = Math.min(Math.max(x, 0), limit - width);
      box.style.setProperty("--spec-x", `${Math.round(x)}px`);
      box.style.setProperty("--spec-w", `${Math.round(width)}px`);
      showSize();
    };

    const currentBox = () => ({
      x: parseFloat(box.style.getPropertyValue("--spec-x")) || 0,
      width: box.getBoundingClientRect().width
    });

    // Hug the longest line of text, like an auto-width text layer.
    const fitToText = () => {
      box.style.setProperty("--spec-x", "0px");
      box.style.setProperty("--spec-w", "auto");

      const range = document.createRange();
      range.selectNodeContents(heading);
      const left = heading.getBoundingClientRect().left;
      const longest = Math.max(0, ...[...range.getClientRects()].map((r) => r.right - left));

      if (longest > 0) {
        const style = getComputedStyle(box);
        const width = longest + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + 2;
        box.style.setProperty("--spec-w", `${Math.min(Math.ceil(width), maxWidth())}px`);
      }
      showSize();
    };

    const reset = () => {
      resizedByUser = false;
      box.classList.toggle("was-resized", false);
      fitToText();
    };

    const markResized = () => {
      resizedByUser = true;
      box.classList.add("was-resized");
    };

    $$(".spec-handle", box).forEach((handle) => {
      const fromLeft = handle.classList.contains("tl") || handle.classList.contains("bl");

      handle.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        handle.setPointerCapture(event.pointerId);
        markResized();
        box.classList.add("is-dragging");

        const startX = event.clientX;
        const start = currentBox();

        const onMove = (e) => {
          const dx = e.clientX - startX;
          if (fromLeft) {
            const x = Math.min(Math.max(start.x + dx, 0), start.x + start.width - MIN_WIDTH);
            setBox(x, start.width - (x - start.x));
          } else {
            setBox(start.x, start.width + dx);
          }
        };

        const onEnd = () => {
          box.classList.toggle("is-dragging", false);
          handle.removeEventListener("pointermove", onMove);
          handle.removeEventListener("pointerup", onEnd);
          handle.removeEventListener("pointercancel", onEnd);
        };

        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", onEnd);
        handle.addEventListener("pointercancel", onEnd);
      });

      handle.addEventListener("dblclick", reset);
    });

    const keyHandle = $("button.spec-handle", box);
    if (keyHandle) {
      keyHandle.addEventListener("keydown", (event) => {
        const step = event.shiftKey ? 64 : 16;
        const { x, width } = currentBox();
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          markResized();
          setBox(x, width + (event.key === "ArrowRight" ? step : -step));
        } else if (event.key === "Escape" || event.key === "Home") {
          event.preventDefault();
          reset();
        }
      });
    }

    fitToText();
    if (document.fonts) document.fonts.ready.then(() => { if (!resizedByUser) fitToText(); });
    if ("ResizeObserver" in window) new ResizeObserver(showSize).observe(box);

    let frame = 0;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (resizedByUser) {
          const { x, width } = currentBox();
          setBox(x, width);
        } else {
          fitToText();
        }
      });
    });
  }


  // "8:15 PM there now, 4h 30m ahead of you" — helps clients plan a call.
  function initLocalTime() {
    const targets = $$("[data-local-time]");
    if (!targets.length) return;

    const IST_OFFSET = 330; // minutes ahead of UTC
    let format;
    try {
      format = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
    } catch (e) {
      return;
    }

    const update = () => {
      const now = new Date();
      const diff = IST_OFFSET + now.getTimezoneOffset();
      let relative = "same time as you";
      if (diff !== 0) {
        const hours = Math.floor(Math.abs(diff) / 60);
        const minutes = Math.abs(diff) % 60;
        const span = [hours && `${hours}h`, minutes && `${minutes}m`].filter(Boolean).join(" ");
        relative = `${span} ${diff > 0 ? "ahead of" : "behind"} you`;
      }
      targets.forEach((el) => { el.textContent = `${format.format(now)} there now, ${relative}`; });
    };

    update();
    setInterval(update, 30000);
  }


  function initCopyEmail() {
    $$("[data-copy]").forEach((button) => {
      const label = $(".copy-label", button);
      const original = label ? label.textContent : "";

      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(button.dataset.copy);
        } catch (e) {
          window.location.href = `mailto:${button.dataset.copy}`;
          return;
        }
        button.dataset.copied = "true";
        if (label) label.textContent = "Copied";
        setTimeout(() => {
          button.dataset.copied = "false";
          if (label) label.textContent = original;
        }, 2000);
      });
    });
  }


  // Reading progress on case studies.
  function initProgress() {
    const bar = $(".progress-bar");
    if (!bar) return;

    let queued = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty("--progress", max > 0 ? String(window.scrollY / max) : "0");
      queued = false;
    };

    window.addEventListener("scroll", () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }


  // Screenshot preview. Triggers are <button data-lightbox="src" data-caption="…">.
  function initLightbox() {
    const box = $("#lightbox");
    const triggers = $$("[data-lightbox]");
    if (!box || !triggers.length) return;

    const image = $("#lightbox-img");
    const caption = $("#lightbox-caption");
    const close = $("#lightbox-close");
    let opener = null;

    const open = (trigger) => {
      opener = trigger;
      image.src = trigger.dataset.lightbox;
      image.alt = trigger.dataset.caption || "";
      caption.textContent = trigger.dataset.caption || "";
      box.classList.add("open");
      box.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
      close.focus();
    };

    const hide = () => {
      if (!box.classList.contains("open")) return;
      box.classList.toggle("open", false);
      box.setAttribute("aria-hidden", "true");
      document.body.classList.toggle("lightbox-open", false);
      image.removeAttribute("src");
      if (opener) opener.focus();
      opener = null;
    };

    triggers.forEach((trigger) => trigger.addEventListener("click", () => open(trigger)));
    close.addEventListener("click", hide);
    box.addEventListener("click", (event) => { if (event.target === box) hide(); });

    document.addEventListener("keydown", (event) => {
      if (!box.classList.contains("open")) return;
      if (event.key === "Escape") hide();
      // The close button is the only control, so keep focus on it.
      if (event.key === "Tab") {
        event.preventDefault();
        close.focus();
      }
    });
  }


  function initYear() {
    const el = $("#copyright");
    if (el) el.textContent = `© ${new Date().getFullYear()} Chiranjeev Deka`;
  }


  function init() {
    document.documentElement.classList.add("js");
    cleanUrl();
    initTheme();
    initHeader();
    initSpec();
    initLocalTime();
    initCopyEmail();
    initProgress();
    initLightbox();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
