/* Small behaviours only. The site works without this file. */
(function () {
  "use strict";

  /* 1. Keep the menu readable: switch its colours to suit whatever is behind it. */
  var tabs = document.querySelector(".tabs");
  var queued = false;

  function readSurface() {
    queued = false;
    if (!tabs) return;
    var box = tabs.getBoundingClientRect();
    var y = box.top + box.height / 2;
    var on = document.body.getAttribute("data-theme") || "dark";
    var surfaces = document.querySelectorAll("[data-surface]");
    for (var i = 0; i < surfaces.length; i++) {
      var r = surfaces[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) on = surfaces[i].getAttribute("data-surface");
    }
    if (tabs.getAttribute("data-on") !== on) tabs.setAttribute("data-on", on);
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(readSurface);
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  readSurface();
  window.surfaceSync = readSurface;

  /* 2. Video: nothing from YouTube or Vimeo loads until someone presses play. */
  document.addEventListener("click", function (event) {
    var frame = event.target.closest ? event.target.closest(".frame--video") : null;
    if (!frame || frame.querySelector("iframe")) return;
    var src = frame.getAttribute("data-video");
    if (!src) return;
    var player = document.createElement("iframe");
    player.src = src;
    player.title = frame.getAttribute("data-title") || "Video";
    player.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
    frame.appendChild(player);
    var button = frame.querySelector(".play");
    if (button) button.remove();
    frame.classList.remove("frame--video");
    player.focus();
  });

  /* 3. If an image file has gone missing, show the plain frame rather than a broken icon. */
  function hide(img) { img.style.visibility = "hidden"; }
  document.addEventListener("error", function (event) {
    if (event.target && event.target.tagName === "IMG") hide(event.target);
  }, true);
  var images = document.images;
  for (var i = 0; i < images.length; i++) {
    if (images[i].complete && images[i].naturalWidth === 0 && images[i].getAttribute("src")) hide(images[i]);
  }
})();
