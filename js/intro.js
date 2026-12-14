/*
 * intro.js — runs in <head> on index.html, before the page is drawn.
 * Shows the "Welcome" intro only on a fresh visit or reload, not when the visitor
 * arrives from another page of this site or uses the Back button.
 */
(function () {
  var nav = performance.getEntriesByType("navigation")[0];
  var type = nav ? nav.type : "navigate";
  var fromThisSite = false;
  try {
    fromThisSite = document.referrer !== "" && new URL(document.referrer).origin === location.origin;
  } catch (e) { /* unreadable referrer: treat as a fresh visit */ }

  var skip = type === "back_forward" || (type === "navigate" && fromThisSite);
  document.documentElement.classList.add(skip ? "no-intro" : "has-intro");
})();
