/* =====================================================================
   THREADMILL — Boll & Branch scroll indicator
   File: assets/threadmill-bb.js
   ---------------------------------------------------------------------
   Boll & Branch put a 2px line under every horizontal row of cards and
   under the product gallery: a full-width track in rgb(217,217,214)
   with a thumb in rgb(29,29,28) that slides as you swipe. The thumb's
   width is the visible fraction of the row, so it doubles as a "how
   much more is there" cue.

   It cannot be done with CSS alone. A browser scrollbar can be styled
   on Android but iOS Safari refuses to show one, and the theme's rows
   are Swiper sliders that move by transform rather than by scrolling,
   so there is no scrollbar to style in the first place. This reads the
   slider's own progress instead.

   Phones only (<=749px), matching threadmill-mobile.css.
   ===================================================================== */
(function () {
  "use strict";

  var MOBILE = "(max-width: 749px)";

  function makeTrack(afterEl) {
    if (!afterEl || !afterEl.parentNode) return null;
    if (afterEl.nextElementSibling &&
        afterEl.nextElementSibling.classList.contains("bb-progress")) {
      return afterEl.nextElementSibling;
    }
    var track = document.createElement("div");
    track.className = "bb-progress";
    var bar = document.createElement("div");
    bar.className = "bb-progress__bar";
    track.appendChild(bar);
    afterEl.parentNode.insertBefore(track, afterEl.nextSibling);
    return track;
  }

  /* Sized in percentages rather than pixels on purpose: the track is
     often inserted into a section that has not been laid out yet, so
     offsetWidth reads 0 and a pixel thumb would stay 0 wide until the
     slider next moved. Percentages need no measurement.
       thumb width  = visible fraction of the row
       thumb travel = the rest of the track, expressed in thumb-widths
                      because translateX(%) is relative to the element */
  function paint(track, fraction, progress) {
    var bar = track.firstElementChild;
    if (!bar) return;
    var f = Math.min(1, Math.max(0.001, fraction));
    if (f >= 0.999) {                      // nothing to scroll — no line
      track.style.display = "none";
      return;
    }
    track.style.display = "";
    bar.style.width = (f * 100) + "%";
    bar.style.transform = "translateX(" + (progress * (1 - f) / f * 100) + "%)";
  }

  /* --- Swiper-driven rows (most of the theme) --- */
  function attachSwiper(el) {
    var sw = el.swiper;
    if (!sw || el.dataset.bbProgress === "1") return;
    if (!sw.slides || sw.slides.length < 2) return;
    if (!el.offsetWidth) return;
    var track = makeTrack(el);
    if (!track) return;
    el.dataset.bbProgress = "1";

    var update = function () {
      var visible = sw.virtualSize ? sw.width / sw.virtualSize : 1;
      paint(track, Math.min(1, visible), Math.min(1, Math.max(0, sw.progress || 0)));
    };
    sw.on("progress", update);
    sw.on("setTranslate", update);
    sw.on("resize", update);
    update();
    wheelToSlides(el, sw);
  }

  /* Swiper moves by transform, so a sideways trackpad swipe (or
     shift + mouse wheel) does nothing on its own. Turn a clear sideways
     gesture into one step left or right; vertical scrolling is left
     alone so the page still scrolls normally over the slider. */
  function wheelToSlides(el, sw) {
    var acc = 0, lock = 0;
    el.addEventListener("wheel", function (e) {
      var dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (!dx || Math.abs(dx) < Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      var now = Date.now();
      if (now < lock) return;
      acc += dx;
      if (Math.abs(acc) > 30) {
        if (acc > 0) sw.slideNext(); else sw.slidePrev();
        acc = 0;
        lock = now + 380;               // one step per gesture
      }
    }, { passive: false });
  }

  /* --- natively scrolling rows (colour tabs, review media) --- */
  function attachScroller(el) {
    if (el.dataset.bbProgress === "1") return;
    if (el.scrollWidth <= el.clientWidth + 8) return;
    var track = makeTrack(el);
    if (!track) return;
    el.dataset.bbProgress = "1";

    var update = function () {
      var max = el.scrollWidth - el.clientWidth;
      paint(track, el.clientWidth / el.scrollWidth, max > 0 ? el.scrollLeft / max : 0);
    };
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    dragToScroll(el);
  }

  /* Touch screens swipe these rows natively. A mouse can't, so let a
     click-and-drag move the row; a drag never counts as a tap, so it
     doesn't open the product under the pointer. */
  // Where a mouse drag that began at scrollLeft s0 should come to rest:
  // the first card start past the current spot, in the drag's direction
  // (a pull of 20px or less goes back to the start).
  function dragTarget(el, s0) {
    var x = el.scrollLeft, max = el.scrollWidth - el.clientWidth, kids = el.children;
    if (!kids.length || Math.abs(x - s0) <= 20) return s0;
    var base = kids[0].offsetLeft, fwd = x > s0, best = fwd ? max : 0;
    for (var i = 0; i < kids.length; i++) {
      var p = Math.max(0, Math.min(kids[i].offsetLeft - base, max));
      if (fwd && p >= x - 1 && p < best) best = p;
      if (!fwd && p <= x + 1 && p > best) best = p;
    }
    return best;
  }

  function dragToScroll(el) {
    var x0 = 0, s0 = 0, down = false, moved = false;
    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        el.style.scrollSnapType = "none";     // follow the pointer exactly
        el.style.scrollBehavior = "auto";
        el.classList.add("bb-dragging");
      }
      if (moved) el.scrollLeft = s0 - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      if (!moved) return;
      el.classList.remove("bb-dragging");
      el.style.scrollBehavior = "";
      // Go on to the next card in the direction of the drag (10 Dec): left
      // to snap, a short pull fell back to where it started, so a mouse
      // drag looked like it did nothing. Snap comes back once it lands.
      var to = dragTarget(el, s0);
      el.scrollTo({ left: to, behavior: "smooth" });
      setTimeout(function () { el.style.scrollSnapType = ""; }, 450);
      setTimeout(function () { moved = false; }, 0);
    });
    el.addEventListener("click", function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  function scan() {
    if (!window.matchMedia(MOBILE).matches) return;
    // the viewer's "Before" mode turns the new design off; the
    // indicator is part of the new design, so it stands down too
    if (/[?&]v=before/.test(location.search)) return;
    var i, els;
    els = document.querySelectorAll(".swiper");
    for (i = 0; i < els.length; i++) attachSwiper(els[i]);
    els = document.querySelectorAll(
      ".holiday-colors__products, .holiday-colors__tabs, .jm-media-grid__container, .tmh-row"
    );
    for (i = 0; i < els.length; i++) attachScroller(els[i]);
  }

  function start() {
    scan();
    // sliders initialise late and sections lazy-load, so keep looking
    // for a while, then stop rather than poll the page forever
    var tries = 0;
    var timer = setInterval(function () {
      scan();
      if (++tries > 20) clearInterval(timer);
    }, 500);
    // switching Shop by fabric / colour fires a resize; rows that were
    // hidden at load get their line then
    window.addEventListener("resize", scan);
    if (window.MutationObserver) {
      new MutationObserver(function () { scan(); })
        .observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
