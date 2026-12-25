/* =====================================================================
   THREADMILL — sheets collection page (mockup, 13 Dec 2026)
   File: assets/threadmill-plp.js   Styles: threadmill-plp.css
   Data: assets/threadmill-plp-data.js (window.TM_SHEETS, built from the
         store's own products.json by tools/build_plp_data.py)
   ---------------------------------------------------------------------
   Two designs of /collections/sheets, to compare:

   A  "Shop by feel" (default) — Claude's, from the heatmap review:
      the twelve fibre / thread-count spec cards and their two "Why it
      matters" paragraphs (≈2,000 px before the first product) become one
      row of five feel tiles with a photo and a from-price; a tile filters
      the grid on the page. Thread count is a filter plus a line on each
      card. "How to choose" moves below the grid; the video below that.

   B  "Guided finder" (#finder) — the user's idea: 1 choose a fabric
      (what it feels like, who it suits, from-price), 2 choose a thread
      count (each one this fabric comes in, mapped light → heavy, what
      changes), 3 choose size, pattern and colour; the matching set then
      shows below, ready to add to the cart. All sets are listed under it.

   Both: compact page head, the same product cards (spec line, weight,
   colours, price and the HOLIDAY20 price), no newsletter pop-up.
   Never in the "Before" view (?v=before). Phones and desktop alike.
   ===================================================================== */
(function () {
  "use strict";
  if (/[?&]v=before/.test(location.search)) return;
  var SETS = window.TM_SHEETS;
  // Live prices and stock: the snippet writes window.TM_LIVE from the store
  // ({handle: [[variant id, price, in stock], ...]}). A set the store no
  // longer has is left out, so no card leads to a missing page.
  var LIVE = window.TM_LIVE;
  if (SETS && LIVE && Object.keys(LIVE).length) {
    SETS = SETS.filter(function (d) { return LIVE[d.handle]; });
    SETS.forEach(function (d) {
      var by = {};
      LIVE[d.handle].forEach(function (x) { by[x[0]] = x; });
      d.v.forEach(function (x) { var l = by[x[2]]; if (l) { x[3] = l[1]; x[4] = l[2]; } });
      var ps = d.v.map(function (x) { return x[3]; });
      d.from = Math.min.apply(null, ps);
      d.to = Math.max.apply(null, ps);
    });
    window.TM_SHEETS = SETS;
  }
  var grid0 = document.querySelector('[id^="shopify-section-"][id$="__main"]');
  if (!SETS || !grid0) return;
  var MODE = location.hash === "#finder" ? "finder" : "feel";
  // feel bars, two options (user 25 Dec): A thin lines (default), B small light squares (#squares)
  var BARS = location.hash === "#squares" ? "sq" : location.hash === "#lines" ? "line" :
    ((window.TM_CHOICE || {}).bars === "squares" ? "sq" : "line");
  // the viewer switches A/B by changing only the #part, which doesn't
  // reload the page: rebuild it

  var STORE = location.origin;          // the store or its theme preview
  var LOCAL = window.TM_LOCAL || [];
  var PROMO = window.TM_PROMO || "HOLIDAY20", PROMO_OFF = 0.2;   // 20% sitewide with the code (the season's)

  /* ---------------- helpers ---------------------------------------- */
  function link(path) {               // this page is store/collections/sheets/
    var clean = path.split("?")[0];
    return LOCAL.indexOf(clean) >= 0 ? "../.." + clean + "/" : STORE + path;
  }
  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function money(n) { return "$" + n.toFixed(2); }
  function sec(suffix) {
    return document.querySelector('[id^="shopify-section-"][id$="__' + suffix + '"]');
  }
  function cdn(file, w) { return STORE + "/cdn/shop/files/" + file + "?width=" + w; }

  /* ---------------- the five fabrics --------------------------------
     Names and feel words are the store's own (its "By the Fiber" cards
     and "Why it matters" text); photos are the homepage's "Find Your
     Fiber" set. From-prices and thread counts come from the data. */
  // m: soft, cool, silky out of 5. Supima, Egyptian, cotton sateen and organic
  // percale are the About page's guide (user OK'd 11 Dec); bamboo's is ours.
  var FIBRES = [
    { k: "supima", m: [5, 2, 5], name: "Supima Cotton", feel: "Velvety & Refined",
      line: "Rare American cotton with extra-long fibres: the softest and strongest we make.",
      best: "A hotel-heavy bed that lasts for years",
      img: "fabric-1-supima-cotton-with-logo_d128737a-a65e-4d80-9253-72b89ffdbaaf.png", learn: "/pages/supima" },
    { k: "egyptian", m: [4, 3, 5], name: "Egyptian Cotton", feel: "Lustrous & supple",
      line: "Long fibres in a sateen weave, with a soft sheen and a fluid drape.",
      best: "A silky feel at an everyday price",
      img: "fabric-3-egyptian-cotton-with-seal_af78529b-1933-4154-af93-010f228c2cd3.png", learn: "/pages/egyptian-cotton" },
    { k: "bamboo", m: [4, 5, 4], name: "Bamboo Viscose", feel: "Cool & buttery",
      line: "Naturally cooling and moisture-wicking, with a smooth, silky hand.",
      best: "Hot sleepers and warm rooms",
      img: "fabric-2-bamboo_76c0e13b-4618-45ac-9e09-c479eeb0ab67.png", learn: "/pages/bamboo-sheet-sets" },
    { k: "cotton", m: [3, 2, 4], name: "Long-Staple Cotton", feel: "Smooth everyday",
      line: "Soft, relaxed and breathable, in three weights from light to plush.",
      best: "Everyday comfort, every season",
      img: "fabric-5-100-percent-cotton_11e83ac2-5b3e-4251-8137-cc8dfed03932.png", learn: "/pages/cotton-sheets" },
    { k: "organic", m: [3, 5, 1], name: "Organic Cotton", feel: "Crisp & matte",
      line: "GOTS-certified organic cotton in a cool, crisp percale weave.",
      best: "Sensitive skin, and anyone who loves crisp sheets",
      img: "fabric-4-organic-with-gots-logo_95d0849f-fde9-440b-97b8-91d5f31b8db6.png", learn: "/pages/organic-cotton-sheet" }
  ];
  FIBRES.forEach(function (f) {
    var sets = SETS.filter(function (s) { return s.fibre === f.k; });
    f.sets = sets.sort(function (a, b) { return a.tc - b.tc; });
    f.from = Math.min.apply(null, sets.map(function (s) { return s.from; }));
  });
  function fibre(k) { return FIBRES.filter(function (f) { return f.k === k; })[0]; }

  // Thread count in the store's own three words ("By the Thread" cards:
  // weight, then two feel words). 600 is not on the store's cards, and 300
  // and 400 each cover two sets, so those three are ours, to confirm.
  // w: weight out of 5, light to heavy.
  var TC_INFO = {
    300:  { w: 1, weight: "Lightweight", sleep: "Sleeps cool", feel: "Crisp & Airy" },
    400:  { w: 2, weight: "Lightweight", sleep: "Sleeps cool", feel: "Silky & Buttery" },
    600:  { w: 3, weight: "Midweight",   sleep: "All-season",  feel: "Soft & Relaxed" },
    656:  { w: 3, weight: "Midweight",   sleep: "All-season",  feel: "Smooth & Silky" },
    800:  { w: 4, weight: "Midweight",   sleep: "All-season",  feel: "Smooth & Plush" },
    1000: { w: 5, weight: "Cocooning",   sleep: "Sleeps warm", feel: "Velvety & Dense" },
    1200: { w: 5, weight: "Cocooning",   sleep: "Sleeps warm", feel: "Velvety & Luxurious" }
  };
  // weight, and how it sleeps (user 17 Dec: both, side by side)
  // the heaviest is "Cocooning", a comfort word for people who love a weighty bed (user 18 Dec)
  var WEIGHTS = ["", "Lightweight", "Midweight", "Cocooning"];   // product cards + finder
  var SLEEPS = ["", "Sleeps cool", "All-season", "Sleeps warm"];
  function meter(w) {
    return '<span class="tpl-meter" aria-hidden="true">' + [1, 2, 3].map(function (i) {
      return '<i class="' + (i <= w ? "on" : "") + '"></i>';
    }).join("") + "</span>";
  }
  var TCS = Object.keys(TC_INFO).map(Number).sort(function (a, b) { return a - b; });
  // a measure out of 5: a thin line (A) or five small squares (B), "Soft" over it
  function m5(label, n) {
    var bar;
    if (BARS === "sq") {
      bar = "";
      for (var i = 1; i <= 5; i++) bar += '<i class="' + (i <= n ? "on" : "") + '"></i>';
      bar = '<span class="tpl-m5__q">' + bar + "</span>";
    } else bar = '<span class="tpl-m5__l"><i style="width:' + (n * 20) + '%"></i></span>';
    return '<span class="tpl-m5"><span class="tpl-m5__k">' + label + '</span><span role="img" aria-label="' +
      label + " " + n + ' out of 5">' + bar + "</span></span>";
  }


  // Square colour chips: the store's colour names, matched by eye to its
  // product photos.
  var HEX = {
    "beige": "#dcc9ae", "light beige": "#e6d8c2", "light blue": "#bcd0dd", "blue": "#a3bccf",
    "dark grey": "#5f6163", "folkstone blue": "#5d7088", "ivory": "#efe8d6", "lilac": "#c9bad1",
    "sage green": "#a9b69b", "seaglass": "#aacbc1", "light grey": "#cbcbc7", "taupe": "#9d8c7c",
    "bright white": "#fbfbf8", "hotel white": "#f6f4ee", "white": "#fafaf8", "moonrock": "#8b8c89",
    "moonrock grey": "#8b8c89"
  };
  function hex(name) { return HEX[name.toLowerCase()] || "#d8d2c8"; }
  function colourNames(s) {             // distinct colours, solid first
    var seen = {}, out = [];
    s.colours.forEach(function (c) { if (!seen[c.name]) { seen[c.name] = 1; out.push(c.name); } });
    return out;
  }

  /* ---------------- page head ---------------------------------------- */
  function pageHead() {
    var low = Math.min.apply(null, SETS.map(function (s) { return s.from; }));
    return el(
      '<section class="tpl tpl-top">' +
      '<nav class="tpl-crumb" aria-label="Breadcrumb"><a href="../../">Home</a><span aria-hidden="true">/</span><span>Sheet Sets</span></nav>' +
      '<h1 class="tpl-h1">Sheet Sets</h1>' +
      // A: just the title (user 18 Dec: no intro line, no "9 sets · from" line)
      (MODE === "finder"
        ? '<p class="tpl-lede">Great sleep starts with the right sheets. Answer three quick questions and we’ll find yours.</p>' +
          '<p class="tpl-meta">' + SETS.length + " sets · from " + money(low) + ' · <b>20% off</b> with ' + PROMO + "</p>"
        : "") + "</section>");
  }

  /* ---------------- product card ------------------------------------- */
  function card(s) {
    var f = fibre(s.fibre), cols = colourNames(s);
    var chips = cols.slice(0, 5).map(function (n) {
      return '<i style="background:' + hex(n) + '" title="' + esc(n) + '"></i>';
    }).join("");
    return '<li class="tpl-card" data-key="' + s.key + '"><a href="' + esc(link("/products/" + s.handle)) + '">' +
      '<span class="tpl-card__media"><img loading="lazy" alt="" src="' + esc(s.img) + '">' +
      (s.badge ? '<span class="tpl-badge' + (s.badge === "New" ? " tpl-badge--new" : "") + '">' + esc(s.badge) + "</span>" : "") +
      "</span>" +
      '<span class="tpl-card__fibre">' + esc(f.name) + "</span>" +
      '<span class="tpl-card__name">' + esc(s.name) + "</span>" +
      '<span class="tpl-card__spec">' + s.tc + " TC · " + esc(s.weave) + "</span>" +
      '<span class="tpl-card__weight">' + meter(s.weight) + WEIGHTS[s.weight] + "</span>" +
      '<span class="tpl-card__weight tpl-card__sleep">' + SLEEPS[s.weight] + "</span>" +
      '<span class="tpl-card__cols"><span class="tpl-chips">' + chips + "</span>" +
        cols.length + " colour" + (cols.length > 1 ? "s" : "") +
        (s.styles.length > 1 ? " · " + (s.styles.length - 1) + " pattern" + (s.styles.length > 2 ? "s" : "") : "") + "</span>" +
      '<span class="tpl-card__price">From <b>' + money(s.from) + "</b></span>" +
      '<span class="tpl-card__promo">' + money(s.from * (1 - PROMO_OFF)) + " with " + PROMO + "</span>" +
      "</a></li>";
  }

  /* ---------------- grid: count, active filters, sort ---------------- */
  // Two filters that combine: fabric (view.fibre) and thread count
  // (view.tc). The choosers above the grid set them; the bar above the
  // cards shows what's on and clears it.
  var view = { fibre: "", tc: 0, sort: "best" };
  function match(s, fib, tc) { return (!fib || s.fibre === fib) && (!tc || s.tc === tc); }
  function setsWord(n) { return n + " set" + (n === 1 ? "" : "s"); }

  function gridSection(title, sub) {
    var s = el(
      '<section class="tpl tpl-grid" aria-label="Sheet sets">' +
      (title ? '<div class="tpl-head"><h2 class="tpl-h2">' + esc(title) + "</h2>" +
        (sub ? '<p class="tpl-sub">' + esc(sub) + "</p>" : "") + "</div>" : "") +
      '<div class="tpl-bar">' +
        '<div class="tpl-bar__top"><p class="tpl-count" aria-live="polite"></p>' +
        '<label class="tpl-sel"><span class="tpl-sr">Sort</span><select data-f="sort">' +
          '<option value="best">Best selling</option>' +
          '<option value="low">Price, low to high</option>' +
          '<option value="high">Price, high to low</option>' +
          '<option value="tc">Thread count, high to low</option></select></label></div>' +
        '<div class="tpl-on"></div>' +
      "</div>" +
      '<ul class="tpl-cards" role="list"></ul>' +
      '<div class="tpl-empty" hidden><p>No sheet sets match.</p><button type="button" class="tpl-link" data-reset>Show all sheet sets</button></div>' +
      "</section>");
    s.addEventListener("change", function (e) {
      if (e.target.getAttribute("data-f") === "sort") { view.sort = e.target.value; drawGrid(); }
    });
    s.addEventListener("click", function (e) {
      var c = e.target.closest("[data-clear]");
      if (c) { if (c.getAttribute("data-clear") === "fibre") view.fibre = ""; else view.tc = 0; drawGrid(); }
      if (e.target.closest("[data-reset]")) { view.fibre = ""; view.tc = 0; drawGrid(); }
    });
    GRID = s;
    return s;
  }
  var GRID = null, CHOOSER = null;
  function drawGrid() {
    if (!GRID) return;
    var list = SETS.filter(function (s) { return match(s, view.fibre, view.tc); });
    if (view.sort === "low") list.sort(function (a, b) { return a.from - b.from; });
    if (view.sort === "high") list.sort(function (a, b) { return b.from - a.from; });
    if (view.sort === "tc") list.sort(function (a, b) { return b.tc - a.tc; });
    GRID.querySelector(".tpl-cards").innerHTML = list.map(card).join("");
    GRID.querySelector(".tpl-empty").hidden = list.length > 0;
    var on = view.fibre || view.tc;
    GRID.querySelector(".tpl-count").innerHTML = on
      ? "Showing <b>" + list.length + "</b> of " + SETS.length + " sheet sets"
      : "<b>" + SETS.length + "</b> sheet sets";
    GRID.querySelector(".tpl-on").innerHTML =
      (view.fibre ? '<button type="button" class="tpl-chip-on" data-clear="fibre" aria-label="Remove ' + esc(fibre(view.fibre).name) + '">' +
        esc(fibre(view.fibre).name) + "<i>✕</i></button>" : "") +
      (view.tc ? '<button type="button" class="tpl-chip-on" data-clear="tc" aria-label="Remove ' + view.tc + ' TC">' +
        view.tc + " TC<i>✕</i></button>" : "") +
      (view.fibre && view.tc ? '<button type="button" class="tpl-link" data-reset>Clear all</button>' : "");
    drawChooser();
  }

  /* ---------------- A. shop by feel: fabric + thread count ------------
     Two numbered choosers, each with a one-line explanation. Every
     option shows how many sets it leaves, given the other choice, and
     its from-price; an option that would leave none is dimmed, and
     choosing it anyway clears the other choice instead of showing an
     empty grid. Phones swipe each row (tmh-row: drag + progress line
     from threadmill-bb.js); desktop shows them as grids. */
  function chooser() {
    var fabs = FIBRES.map(function (f) {
      return '<li><button type="button" class="tpl-fcard" data-fibre="' + f.k + '" aria-pressed="false">' +
        '<span class="tpl-fcard__img"><img loading="lazy" alt="" src="' + cdn(f.img, 500) + '">' +
        '<span class="tpl-fcard__tag">' + esc(f.feel) + "</span></span>" +
        '<span class="tpl-fcard__name">' + esc(f.name) + "</span>" +
        '<span class="tpl-fcard__bars">' + m5("Soft", f.m[0]) + m5("Cool", f.m[1]) + m5("Silky", f.m[2]) + "</span>" +
        '<span class="tpl-fcard__meta" data-meta></span></button></li>';
    }).join("");
    var tcs = TCS.map(function (n) {
      var t = TC_INFO[n];
      return '<li><button type="button" class="tpl-tcard" data-tc="' + n + '" aria-pressed="false">' +
        '<span class="tpl-tcard__n">' + n + "<small>TC</small></span>" +
        '<span class="tpl-tcard__t">' + esc(t.feel) + "</span>" +
        '<span class="tpl-tcard__s">' + t.sleep + "</span>" +
        '<span class="tpl-tcard__bars">' + m5(t.weight, t.w) + "</span>" +
        '<span class="tpl-tcard__meta" data-meta></span></button></li>';
    }).join("");
    var s = el(
      '<section class="tpl tpl-feel" aria-label="Find what fits you">' +
      '<div class="tpl-head"><h2 class="tpl-h2">Find What Fits You</h2>' +
      '<p class="tpl-sub">Pick a fabric, a thread count, or both.</p></div>' +
      '<div class="tpl-axis">' +
        '<div class="tpl-axis__txt"><p class="tpl-axis__k"><b>1</b>Fabric</p>' +
        "</div>" +
        '<ul class="tmh-row tpl-axis__row tpl-fabs" role="list">' + fabs + "</ul></div>" +
      '<div class="tpl-axis">' +
        '<div class="tpl-axis__txt"><p class="tpl-axis__k"><b>2</b>Thread count</p>' +
        "</div>" +
        '<p class="tpl-scale2" aria-hidden="true"><span>Cool · Breathable</span><i></i><span>Cozy · Warm</span></p>' +
        '<ul class="tmh-row tpl-axis__row tpl-tcrow" role="list">' + tcs + "</ul></div>" +
      "</section>");
    s.addEventListener("click", function (e) {
      var b = e.target.closest("[data-fibre], [data-tc]");
      if (!b) return;
      if (b.hasAttribute("data-fibre")) {
        var k = b.getAttribute("data-fibre");
        view.fibre = view.fibre === k ? "" : k;              // a second tap clears it
        if (view.fibre && !SETS.some(function (x) { return match(x, view.fibre, view.tc); })) view.tc = 0;
      } else {
        var n = +b.getAttribute("data-tc");
        view.tc = view.tc === n ? 0 : n;
        if (view.tc && !SETS.some(function (x) { return match(x, view.fibre, view.tc); })) view.fibre = "";
      }
      drawGrid();
    });
    CHOOSER = s;
    return s;
  }
  function drawChooser() {
    if (!CHOOSER) return;
    function meta(btn, list, none) {
      var m = btn.querySelector("[data-meta]");
      btn.classList.toggle("is-none", !list.length);
      m.textContent = list.length
        ? setsWord(list.length) + " · from " + money(Math.min.apply(null, list.map(function (x) { return x.from; })))
        : none;
    }
    [].forEach.call(CHOOSER.querySelectorAll("[data-fibre]"), function (b) {
      var k = b.getAttribute("data-fibre");
      b.setAttribute("aria-pressed", String(view.fibre === k));
      meta(b, SETS.filter(function (x) { return match(x, k, view.tc); }), "Not in " + view.tc + " TC");
    });
    [].forEach.call(CHOOSER.querySelectorAll("[data-tc]"), function (b) {
      var n = +b.getAttribute("data-tc");
      b.setAttribute("aria-pressed", String(view.tc === n));
      meta(b, SETS.filter(function (x) { return match(x, view.fibre, n); }),
        view.fibre ? "Not in " + fibre(view.fibre).name : "");
    });
    // phones: slide each row to its chosen option, or else to the first
    // one still available, so a choice never leaves the row on dimmed cards
    [".tpl-fabs", ".tpl-tcrow"].forEach(function (q) {
      var row = CHOOSER.querySelector(q);
      if (!row || row.scrollWidth <= row.clientWidth + 8) return;
      var b = row.querySelector('[aria-pressed="true"]') || row.querySelector("button:not(.is-none)");
      if (!b) return;
      var li = b.parentNode, x = li.offsetLeft - row.firstElementChild.offsetLeft;
      if (li === row.firstElementChild) x = 0;
      x = Math.min(x, row.scrollWidth - row.clientWidth);
      row.scrollTo({ left: x, behavior: "smooth" });
      // a smooth scroll can stall (background tab, snap fighting it):
      // finish the move if it hasn't arrived
      setTimeout(function () { if (Math.abs(row.scrollLeft - x) > 4) row.scrollLeft = x; }, 700);
    });
  }

  /* ---------------- B. guided finder --------------------------------- */
  var F = { step: 1, fibre: "", key: "", size: -1, style: "", colour: "" };
  var FINDER = null;
  var STEPS = ["Fabric", "Thread count", "Size & colour"];

  function finder() {
    FINDER = el(
      '<section class="tpl tpl-finder" aria-label="Sheet finder">' +
      '<div class="tpl-head"><h2 class="tpl-h2">Find Your Sheets</h2>' +
      '<p class="tpl-sub">Three questions: what it’s made of, how heavy it feels, then size and colour.</p></div>' +
      '<div class="tpl-prog"></div>' +
      '<div class="tpl-stage" tabindex="-1"></div>' +
      '<p class="tpl-sr" aria-live="polite"></p></section>');
    FINDER.addEventListener("click", onFinderClick);
    drawFinder();
    return FINDER;
  }
  // "Step 2 of 3 · Thread count", a three-part hairline, and what has
  // been chosen so far as plain text with a Change link each
  function progress() {
    var sel = [];
    if (F.fibre && F.step > 1)
      sel.push("<span>" + esc(fibre(F.fibre).name) + ' <button type="button" class="tpl-link" data-go="1">Change</button></span>');
    if (F.key && F.step > 2)
      sel.push("<span>" + setOf(F.key).tc + ' TC <button type="button" class="tpl-link" data-go="2">Change</button></span>');
    return '<p class="tpl-prog__k">Step ' + F.step + " of 3 <span>" + esc(STEPS[F.step - 1]) + "</span></p>" +
      '<div class="tpl-prog__bar" aria-hidden="true">' + [1, 2, 3].map(function (k) {
        return '<i class="' + (k <= F.step ? "on" : "") + '"></i>';
      }).join("") + "</div>" +
      (sel.length ? '<p class="tpl-prog__sel">' + sel.join("") + "</p>" : "");
  }
  function setOf(key) { return SETS.filter(function (s) { return s.key === key; })[0]; }

  function drawFinder(focus) {
    FINDER.querySelector(".tpl-prog").innerHTML = progress();
    var st = FINDER.querySelector(".tpl-stage");
    st.innerHTML = F.step === 1 ? stepFabric() : F.step === 2 ? stepThread() : stepSizeColour();
    st.setAttribute("data-step", F.step);
    if (focus) {
      var top = FINDER.getBoundingClientRect().top + window.scrollY - 70;
      if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top: top, behavior: "smooth" });
      st.focus({ preventScroll: true });
    }
  }

  function tcRange(f) {
    var a = f.sets[0].tc, b = f.sets[f.sets.length - 1].tc;
    return (a === b ? a : a + "–" + b) + " TC";
  }
  // step 1: one row per fabric, hairlines between, no boxes
  function stepFabric() {
    return '<h3 class="tpl-q">How do you want your sheets to feel?</h3>' +
      '<ul class="tpl-frows" role="list">' + FIBRES.map(function (f) {
        return '<li><button type="button" class="tpl-frow" data-pick-fibre="' + f.k + '" aria-pressed="' + (F.fibre === f.k) + '">' +
          '<span class="tpl-frow__img"><img loading="lazy" alt="" src="' + cdn(f.img, 500) + '"></span>' +
          '<span class="tpl-frow__txt">' +
            '<span class="tpl-frow__feel">' + esc(f.feel) + "</span>" +
            '<span class="tpl-frow__name">' + esc(f.name) + "</span>" +
            '<span class="tpl-frow__line">' + esc(f.line) + "</span>" +
            '<span class="tpl-frow__foot">From <b>' + money(f.from) + "</b><span>" + tcRange(f) + "</span></span>" +
          "</span>" +
          '<span class="tpl-go" aria-hidden="true"></span>' +
          "</button></li>";
      }).join("") + "</ul>";
  }

  // step 2: the fabric's thread counts on a light-to-heavy line, then
  // one row each: number, weight, feel, what it's like, what changes
  function stepThread() {
    var f = fibre(F.fibre), sets = f.sets;
    var marks = sets.map(function (s) {
      var x = Math.round((s.tc - 300) / (1200 - 300) * 100);
      return '<li style="left:' + x + '%" class="' + (F.key === s.key ? "is-on" : "") + '"><i></i><span>' + s.tc + "</span></li>";
    }).join("");
    var one = sets.length === 1;
    var rows = sets.map(function (s, i) {
      var diff = "";
      if (!one) {
        var lighter = sets[i - 1], heavier = sets[i + 1];
        diff = heavier && lighter ? "Between " + lighter.tc + " and " + heavier.tc + " TC in warmth and drape."
          : heavier ? "Lighter and more breathable than " + heavier.tc + " TC."
          : "Denser and smoother than " + lighter.tc + " TC.";
      }
      return '<li><button type="button" class="tpl-trow" data-pick-key="' + s.key + '" aria-pressed="' + (F.key === s.key) + '">' +
        '<span class="tpl-trow__n">' + s.tc + "<small>TC</small></span>" +
        '<span class="tpl-trow__txt">' +
          '<span class="tpl-trow__w">' + meter(s.weight) + WEIGHTS[s.weight] + " · " + SLEEPS[s.weight] + " · " + esc(s.weave) + "</span>" +
          '<span class="tpl-trow__t">' + esc(s.feel) + "</span>" +
          '<span class="tpl-trow__l">' + esc(TC_INFO[s.tc].sleep + " · " + TC_INFO[s.tc].weight + ", " + TC_INFO[s.tc].feel) + "</span>" +
          (diff ? '<span class="tpl-trow__d">' + esc(diff) + "</span>" : "") +
          '<span class="tpl-trow__p">From <b>' + money(s.from) + "</b></span>" +
        "</span>" +
        '<span class="tpl-go" aria-hidden="true"></span>' +
        "</button></li>";
    }).join("");
    return '<h3 class="tpl-q">' + (one ? esc(f.name) + " comes in one weight" : "Which thread count?") + "</h3>" +
      '<p class="tpl-note">Thread count is the number of threads in a square inch of cloth. ' +
      "Higher counts sleep cozier and warmer; lower counts sleep cooler and more breathable.</p>" +
      '<div class="tpl-scale" aria-hidden="true"><div class="tpl-scale__ends"><span>Cool &amp; breathable</span><span>Cozy &amp; warm</span></div>' +
      '<ol class="tpl-scale__line">' + marks + "</ol></div>" +
      '<ul class="tpl-trows" role="list">' + rows + "</ul>";
  }

  // variants of the chosen set for the current choices
  function variantFor(s, size, colourIdx) {
    return s.v.filter(function (v) { return v[0] === size && v[1] === colourIdx; })[0];
  }
  function colourIdx(s, style, name) {
    for (var i = 0; i < s.colours.length; i++)
      if (s.colours[i].style === style && s.colours[i].name === name) return i;
    return -1;
  }
  function stepSizeColour() {
    var s = setOf(F.key);
    if (!F.style) F.style = s.styles[0];
    var names = s.colours.filter(function (c) { return c.style === F.style; }).map(function (c) { return c.name; });
    if (names.indexOf(F.colour) < 0) F.colour = names[0];
    var ci = colourIdx(s, F.style, F.colour);
    var sizes = s.sizes.map(function (z, i) {
      var vs = s.v.filter(function (v) { return v[0] === i; });
      var p = Math.min.apply(null, vs.map(function (v) { return v[3]; }));
      var v = variantFor(s, i, ci), out = !v || !v[4];
      return '<li><button type="button" class="tpl-size' + (out ? " is-out" : "") + '" data-size="' + i + '" aria-pressed="' + (F.size === i) + '">' +
        '<b>' + esc(z) + "</b><span>" + (out ? "Sold out in this colour" : money(v ? v[3] : p)) + "</span></button></li>";
    }).join("");
    var styles = s.styles.length > 1 ? '<div class="tpl-pick"><p class="tpl-pick__l">Pattern: <b>' + esc(F.style) + "</b></p>" +
      '<ul class="tpl-styles" role="list">' + s.styles.map(function (st) {
        var c = s.colours.filter(function (x) { return x.style === st; })[0];
        return '<li><button type="button" class="tpl-style" data-style="' + esc(st) + '" aria-pressed="' + (F.style === st) + '">' +
          '<img loading="lazy" alt="" src="' + esc(c.img.replace(/width=\d+/, "width=160")) + '"><span>' + esc(st) + "</span></button></li>";
      }).join("") + "</ul></div>" : "";
    var colours = '<div class="tpl-pick"><p class="tpl-pick__l">Colour: <b>' + esc(F.colour) + "</b></p>" +
      '<ul class="tpl-colours" role="list">' + names.map(function (n) {
        return '<li><button type="button" class="tpl-colour" data-colour="' + esc(n) + '" aria-pressed="' + (F.colour === n) +
          '" aria-label="' + esc(n) + '" title="' + esc(n) + '" style="background:' + hex(n) + '"></button></li>';
      }).join("") + "</ul></div>";
    var photo = s.colours[ci].img;
    return '<h3 class="tpl-q">Choose your size and colour</h3>' +
      '<div class="tpl-sc">' +
        '<div class="tpl-sc__photo"><img alt="' + esc(s.name + ", " + F.colour) + '" src="' + esc(photo) + '"></div>' +
        '<div class="tpl-sc__opts">' +
          '<p class="tpl-sc__set">' + esc(s.name) + "</p>" +
          '<div class="tpl-pick"><p class="tpl-pick__l">Size' + (F.size >= 0 ? ": <b>" + esc(s.sizes[F.size]) + "</b>" : "") + "</p>" +
          '<ul class="tpl-sizes" role="list">' + sizes + "</ul></div>" + styles + colours + result(s, ci) +
        "</div></div>" +
      '';
  }

  // "Your set": appears under the choices once a size is picked
  function result(s, ci) {
    if (F.size < 0) return '<div class="tpl-result tpl-result--wait"><p>Choose a size to see your set.</p></div>';
    var v = variantFor(s, F.size, ci), ok = v && v[4];
    return '<div class="tpl-result" aria-label="Your set">' +
      '<p class="tpl-result__eyebrow">Your sheet set</p>' +
      '<div class="tpl-result__row">' +
        '<div class="tpl-result__txt">' +
          '<p class="tpl-result__opts">' + esc(s.sizes[F.size]) + " · " + esc(F.colour) +
            (s.styles.length > 1 ? " · " + esc(F.style) : "") + "</p>" +
          '<p class="tpl-result__spec">' + meter(s.weight) + WEIGHTS[s.weight] + " · " + SLEEPS[s.weight] + " · " + esc(s.feel) + "</p>" +
          (ok ? '<p class="tpl-result__price"><b>' + money(v[3]) + "</b> <span>" + money(v[3] * (1 - PROMO_OFF)) + " with " + PROMO + "</span></p>"
              : '<p class="tpl-result__price">Sold out in this size and colour</p>') +
        "</div></div>" +
      '<div class="tpl-result__btns">' +
        '<button type="button" class="tpl-add"' + (ok ? ' data-add="' + v[2] + '"' : " disabled") + ">" +
          (ok ? "Add to cart · " + money(v[3]) : "Sold out") + "</button>" +
        '<a class="tpl-more" href="' + esc(link("/products/" + s.handle)) + '">See full details</a>' +
      "</div></div>";
  }

  function onFinderClick(e) {
    var t = e.target.closest("button");
    if (!t || !FINDER.contains(t)) return;
    var say = FINDER.querySelector(".tpl-sr");
    if (t.hasAttribute("data-go")) { F.step = +t.getAttribute("data-go"); drawFinder(true); return; }
    if (t.hasAttribute("data-pick-fibre")) {
      var k = t.getAttribute("data-pick-fibre");
      if (F.fibre !== k) { F.key = ""; F.size = -1; F.style = ""; F.colour = ""; }
      F.fibre = k; F.step = 2;
      var f = fibre(k);
      if (f.sets.length === 1) F.key = f.sets[0].key;          // nothing to choose: shown, pre-picked
      say.textContent = f.name + " chosen. Now choose a thread count.";
      drawFinder(true); return;
    }
    if (t.hasAttribute("data-pick-key")) {
      var key = t.getAttribute("data-pick-key");
      if (F.key !== key) { F.size = -1; F.style = ""; F.colour = ""; }
      F.key = key; F.step = 3;
      say.textContent = setOf(key).tc + " thread count chosen. Now choose size and colour.";
      drawFinder(true); return;
    }
    if (t.hasAttribute("data-size")) { F.size = +t.getAttribute("data-size"); redraw3(); return; }
    if (t.hasAttribute("data-style")) { F.style = t.getAttribute("data-style"); redraw3(); return; }
    if (t.hasAttribute("data-colour")) { F.colour = t.getAttribute("data-colour"); redraw3(); return; }
    if (t.hasAttribute("data-add")) {
      // On the real store this posts to /cart/add.js and the theme's cart
      // drawer opens. The mockup can't reach the store's cart, so it
      // confirms in place (as the homepage quick view does).
      var id = +t.getAttribute("data-add");
      var done = function () {
        t.textContent = "Added to cart ✓";
        t.classList.add("is-done");
        say.textContent = "Added to cart.";
      };
      if (location.origin === STORE) {
        fetch("/cart/add.js", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: [{ id: id, quantity: 1 }] }) }).then(done);
      } else done();
    }
  }
  // step 3 changes in place: keep the scroll position, and focus on the
  // same control after the redraw
  function redraw3() {
    var a = document.activeElement, sel = null;
    if (a && FINDER.contains(a)) {
      ["data-size", "data-style", "data-colour"].forEach(function (k) {
        if (a.hasAttribute(k)) sel = "[" + k + '="' + a.getAttribute(k).replace(/"/g, '\\"') + '"]';
      });
    }
    drawFinder(false);
    if (sel) { var b = FINDER.querySelector(sel); if (b) b.focus({ preventScroll: true }); }
  }

  /* ---------------- guide (A: closed, above the choosers) -------------- */
  function guide() {
    var learn = FIBRES.map(function (f) {
      return '<a class="tpl-link" href="' + esc(link(f.learn)) + '">' + esc(f.name.split(/[ -]/)[0].replace("Long", "Cotton")) + "</a>";
    }).join("");
    // two separate rows, Fabric and Thread count (user 17 Dec), each closed until tapped
    return '<section class="tpl tpl-guides" aria-label="Guides"><div class="tpl-guide">' +
      '<details><summary><span>Fabric guide</span></summary><div class="tpl-guide__in">' +
      "<p>The fibre drives softness, temperature and how sheets wear, far more than thread count. " +
      "Supima is the softest and strongest. Egyptian has a fluid drape and soft sheen. Bamboo runs cool. " +
      "Organic cotton is crisp and gentle on sensitive skin.</p>" +
      '<p class="tpl-learn"><span>Learn more:</span>' + learn + "</p></div></details>" +
      '<details><summary><span>Thread count guide</span></summary><div class="tpl-guide__in">' +
      "<p>Every set is woven to the same standard, so a higher count isn’t a better sheet, just a different one. " +
      "Lower counts (300–400) sleep light, crisp and breathable. Higher counts (800–1200) are denser " +
      "and sleep cozy and warm, like a hotel bed.</p>" +
      "<p><b>Sleep warm?</b> Start light. <b>Love a cozy bed?</b> Go higher. <b>Unsure?</b> 600–800 sits in the middle.</p>" +
      "</div></details></div></section>";
  }

  /* ---------------- how to choose (B: below the grid) ----------------- */
  function howTo() {
    var learn = FIBRES.map(function (f) {
      return '<a class="tpl-link" href="' + esc(link(f.learn)) + '">Learn about ' + esc(f.name.replace(/ Cotton$/, "")) + "</a>";
    }).join("");
    return el(
      '<section class="tpl tpl-how" aria-label="How to choose">' +
      '<div class="tpl-head"><h2 class="tpl-h2">How to Choose</h2></div>' +
      '<div class="tpl-acc">' +
      '<details><summary><span><b>Fabric</b> decides how sheets feel and wear.</span></summary>' +
        "<p>The fibre is what your sheets are actually made of, and it drives softness, temperature " +
        "and durability far more than thread count alone. Supima cotton offers exceptional softness and " +
        "strength. Egyptian cotton is prized for its long fibres and luxurious drape. Organic cotton is " +
        "grown without synthetic chemicals, ideal for sensitive skin. Bamboo is naturally cooling, " +
        "moisture-wicking and great for hot sleepers.</p>" +
        '<p class="tpl-learn">' + learn + "</p></details>" +
      '<details><summary><span><b>Thread count</b> sets the weight: light and airy, or dense and heavy.</span></summary>' +
        "<p>Thread count is the number of threads woven into a square inch of fabric. Lower counts " +
        "(300–400 TC) feel light, crisp and breathable, great for warm sleepers. Higher counts " +
        "(800–1200 TC) feel denser, smoother and more substantial, closer to a hotel bed.</p>" +
        "<p><b>Not sure?</b> 600–800 TC is the all-season middle. Warm sleepers: start lighter. " +
        "If you love a heavy, hotel-style bed: go 1000 TC and up.</p></details>" +
      "</div></section>");
  }

  /* ---------------- assemble ------------------------------------------ */
  function run() {
    var main = grid0.parentNode;
    var video = sec("full_width_banner_NGWdz3"), faq = sec("accordions_KVt4K7");
    // Hidden, not deleted (the Before view and the store's scripts keep
    // them): the image hero and quote banner (replaced by the page head),
    // the two spec-card rows and their paragraphs (replaced by the feel
    // tiles or the finder), the Best Sellers row (the grid marks best
    // sellers) and the store's own grid (replaced by ours, same products).
    ["hero_banner_te9fqA", "banner", "fabric_comparison_FcwTMz", "multitile_xzpTWP",
     "fabric_comparison_bcVdMr", "multitile_gk99fM", "featured_products_wXPEpJ", "main"].forEach(function (id) {
      var n = sec(id); if (n) n.hidden = true;
    });
    var first = main.firstElementChild;
    var parts = [pageHead()];
    if (MODE === "finder") {
      parts.push(finder());
      parts.push(gridSection("Or Browse All Sheet Sets", null));
    } else {
      parts.push(chooser());
      parts.push(gridSection(null, null));
      parts.push(el(guide()));            // the two guides below the sets (user 25 Dec)
    }
    if (MODE === "finder") parts.push(howTo());
    parts.forEach(function (p) { main.insertBefore(p, first); });
    // the brand video, then the FAQs, after the grid (B: after "How to choose")
    var after = parts[parts.length - 1].nextSibling;
    [video, faq].forEach(function (n) { if (n) main.insertBefore(n, after); });
    drawGrid();
    document.documentElement.classList.add("tpl-on", "tpl-" + MODE, "tpl-bars-" + BARS);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
