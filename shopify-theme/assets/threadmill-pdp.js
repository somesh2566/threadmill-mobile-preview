/* =====================================================================
   THREADMILL — sheet set product page, Improved (?v=pro), 25 Dec 2026
   File: assets/threadmill-pdp.js         Styles: threadmill-pdp.css
   Data: assets/threadmill-plp-data.js (window.TM_SHEETS: every set's
   colours, sizes, variants, prices and stock, from the store's own
   product data)
   ---------------------------------------------------------------------
   From the heatmap brief (E:\Claude\heatmaps\PDP report 2026-12-25.md):
     a new buy box in place of the theme's: stars + review count as a
     link and one real review line; the price with the HOLIDAY20 price;
     "what you get" always visible (feel, sleep word + weight bar,
     fibre) and the next thread count beside it; a thread count switcher
     that keeps colour and size; colours split Solid / Céline jacquard;
     44px size buttons in a grid; Add to Cart; a one-line add-on; the
     shipping and returns line.
     Then: a "‹ Sheet Sets" link instead of category pills, a slim
     sticky bar (phone: whenever the main button is off screen; desktop:
     once you scroll past it), "Compare Our Sheets" after the details,
     Made To Match without this set's own card, and questions about this
     thread count with the store's own FAQ.
   Words: sleep words + a weight bar (Lightweight / Midweight /
   Cocooning), never weight alone, never "limited". Facts come from the
   page itself (its Features, Sizes and FAQ) or the store's data.
   The theme's own blocks are hidden, not removed, so Before and the
   theme's scripts are unaffected. Never in the Before view.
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
  if (!SETS) return;
  var m = location.pathname.match(/\/products\/([^\/?#]+)/);
  var SET = m && SETS.filter(function (d) { return d.handle === m[1]; })[0];
  if (!SET) return;                                  // not a sheet set

  // Two designs (25 Dec). A: the editorial page, from Boll & Branch, Lane
  // Linen and Brooklinen (feel / temperature / weight facts, a code box, a
  // fact strip, two sheets side by side, the reviews first). B: the first
  // design (#b). The page picker or the address's ending (#a / #b) picks;
  // on the store the snippet does (TM_CHOICE.pdp).
  // C (25 Dec, the user's "full freedom" option): structured. Four numbered
  // steps with the chosen value on each line, square segmented choices, the
  // store's details as six tabs, and the whole range on one scale (#c).
  var OPT = /^#[abc]$/.test(location.hash) ? location.hash.slice(1) : ((window.TM_CHOICE || {}).pdp || "a");
  window.addEventListener("hashchange", function () {
    if (/^#[abc]$/.test(location.hash)) location.reload();
  });

  var STORE = location.origin;          // the store or its theme preview
  var LOCAL = window.TM_LOCAL || [];
  var BASE = location.pathname.split("/store/")[0];
  function page(path) {
    var clean = path.split("?")[0];
    return (LOCAL.indexOf(clean) >= 0 ? BASE + "/store" + clean + "/" : STORE + clean) +
      (path.indexOf("?") >= 0 ? path.slice(path.indexOf("?")) : "");
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function money(n) { return "$" + n.toFixed(2); }
  function sale(n) { return money(Math.round(n * 80) / 100); }        // the code: 20% off
  var PROMO = window.TM_PROMO || "HOLIDAY20";                        // the season's code
  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  // the same words as the Sheet Sets page
  var TC_INFO = {
    300:  { w: 1, weight: "Lightweight", sleep: "Sleeps cool", feel: "Crisp & Airy" },
    400:  { w: 2, weight: "Lightweight", sleep: "Sleeps cool", feel: "Silky & Buttery" },
    600:  { w: 3, weight: "Midweight",   sleep: "All-season",  feel: "Soft & Relaxed" },
    656:  { w: 3, weight: "Midweight",   sleep: "All-season",  feel: "Smooth & Silky" },
    800:  { w: 4, weight: "Midweight",   sleep: "All-season",  feel: "Smooth & Plush" },
    1000: { w: 5, weight: "Cocooning",   sleep: "Sleeps warm", feel: "Velvety & Dense" },
    1200: { w: 5, weight: "Cocooning",   sleep: "Sleeps warm", feel: "Velvety & Luxurious" }
  };
  var FIBRE = { supima: "Supima Cotton", egyptian: "Egyptian Cotton", bamboo: "Bamboo Viscose",
                cotton: "Long-Staple Cotton", organic: "Organic Cotton" };
  var STYLE_LABEL = { Celine: "Céline Jacquard" };

  // one set per thread count for the switcher: the sateen cotton sets
  // (300 = cotton sateen, not the organic percale; 400 = Egyptian)
  var BY_TC = {};
  SETS.forEach(function (d) {
    if (d.weave !== "Sateen" || d.fibre === "bamboo") return;
    if (!BY_TC[d.tc]) BY_TC[d.tc] = d;
  });
  BY_TC[SET.tc] = SET;
  var TCS = Object.keys(BY_TC).map(Number).sort(function (a, b) { return a - b; });
  var INFO = TC_INFO[SET.tc];

  function bar(w, label) {                             // the thin line bar of the Sheet Sets page
    return '<span class="tpp-bar"><span class="tpp-bar__k">' + label + '</span>' +
      '<span class="tpp-bar__l" role="img" aria-label="' + label + ", " + w + ' out of 5"><i style="width:' + (w * 20) + '%"></i></span></span>';
  }

  /* ---------------- facts read off the page ----------------------- */
  var content = document.querySelector(".product__content");
  if (!content) return;
  function accText(re) {
    var a = [].filter.call(document.querySelectorAll(".product__accordion"), function (x) {
      return re.test((x.querySelector("summary") || x).textContent);
    })[0];
    return a ? a.textContent.replace(/\s+/g, " ").trim() : "";
  }
  var FEATURES = accText(/Features/);
  var POCKET = (FEATURES.match(/fits up to (\d+)"/) || [])[1];
  var WASH = (FEATURES.match(/-\s*([^-]*every wash[^-]*?\.)/) || [])[1];
  // fibre from the page's own Made To Match card for this set, else the data
  var fibre = FIBRE[SET.fibre];
  var mine = document.querySelector(".meet-our-sheets-featured__card--highlight");
  if (mine) {
    var fm = mine.textContent.replace(/\s+/g, " ").match(/FIBER\s+(.+?)\s+WEAVE/i);
    if (fm) fibre = fm[1];
  }
  var badge = document.querySelector(".jdgm-prev-badge");
  var RATING = badge ? (+badge.getAttribute("data-average-rating")).toFixed(1) : "";
  var COUNT = badge ? +badge.getAttribute("data-number-of-reviews") : 0;

  /* ---------------- state ----------------------------------------- */
  var state = { c: 0, s: 0, qty: 1, addon: false, ac: 0 };
  (function initial() {
    var vid = +(location.search.match(/[?&]variant=(\d+)/) || [])[1];
    var v = vid && SET.v.filter(function (x) { return x[2] === vid; })[0];
    if (!v) {                                          // the theme's own choice
      var col = content.querySelector('.product__variant-picker input[name^="Color"]:checked');
      var siz = content.querySelector('.product__variant-picker input[name^="Size"]:checked');
      var ci = col ? SET.colours.map(function (c) { return c.raw; }).indexOf(col.value) : -1;
      var si = siz ? SET.sizes.indexOf(siz.value) : -1;
      v = SET.v.filter(function (x) { return (ci < 0 || x[1] === ci) && (si < 0 || x[0] === si) && x[4]; })[0] ||
          SET.v.filter(function (x) { return x[4]; })[0] || SET.v[0];
    }
    state.c = v[1]; state.s = v[0];
  })();
  state.style = SET.colours[state.c].style;
  function variant(c, s) {
    return SET.v.filter(function (x) { return x[1] === c && x[0] === s; })[0];
  }
  function cur() { return variant(state.c, state.s) || SET.v[0]; }

  /* ---------------- the add-on: one line -------------------------- */
  // The 100% Cotton (Herringbone) Blanket, from the store's product data
  // (8 Dec, as on the homepage). Matching size: Cal King and King take a
  // King, Queen and Full a Queen, Twin and Twin XL a Twin (to confirm).
  var BLANKET = "/products/threadmill-100-cotton-blankets";
  var ADDON = [
    { color: "Vanilla Cream", hex: "#e4d9c2", img: "VANILLA_CREAM.png?v=1791625672", sizes: { King: ["43105185988817", 69.99], Queen: ["43105186021585", 79.99], Twin: ["43105186054353", 49.99] } },
    { color: "Sage Green", hex: "#9dab88", img: "SAGE_1e1d2a3e-4696-48b8-80a5-9c5bc5f96f1d.png?v=1791625671", sizes: { King: ["43105186283729", 81.99], Queen: ["43105186316497", 79.99], Twin: ["43105186349265", 61.99] } },
    { color: "Light Blue", hex: "#a8c8cd", img: "LBLUE.png?v=1791625670", sizes: { King: ["43105184841937", 81.99], Queen: ["43105184874705", 79.99], Twin: ["43105184907473", 61.99] } },
    { color: "Paprika", hex: "#b5563e", img: "PAPRIKA_7336b766-e005-451b-a61e-215dc1aee086.png?v=1791625672", sizes: { Twin: ["43105186250961", 49.99] } }
  ];
  var AL = window.TM_ADDON;
  if (AL) ADDON = ADDON.map(function (a) {
    var sz = {};
    Object.keys(a.sizes).forEach(function (k) {
      var l = AL[a.sizes[k][0]];
      if (l && l[1]) sz[k] = [a.sizes[k][0], l[0]];
    });
    return { color: a.color, hex: a.hex, img: a.img, sizes: sz };
  });
  function blanketSize() {
    var s = SET.sizes[state.s];
    return /King/.test(s) ? "King" : /Twin/.test(s) ? "Twin" : "Queen";
  }
  function addonColours() {
    var bs = blanketSize();
    return ADDON.filter(function (a) { return a.sizes[bs]; });
  }

  /* ---------------- the buy box ----------------------------------- */
  function neighbour() {                               // the thread count beside this one
    var t = SET.tc >= 1000 ? 800 : SET.tc >= 600 ? 1200 : 800;
    var d = BY_TC[t];
    if (!d || d === SET) return "";
    var i = TC_INFO[t];
    var q = SET.tc >= 1000 ? "Prefer it lighter?" : SET.tc >= 600 ? "Want it warmer?" : "Want more weight?";
    return '<a class="tpp-alt" href="' + esc(link(d)) + '"><span>' + q + "</span> " + t + " TC " +
      esc(FIBRE[d.fibre]) + " · " + i.sleep + " · " + i.weight + " · from " + money(d.from) + " →</a>";
  }
  function link(d) {                                   // another set, same colour and size if it has them
    var c = SET.colours[state.c], s = SET.sizes[state.s];
    var ci = -1;
    d.colours.forEach(function (x, i) {
      if (ci < 0 && x.style === c.style && x.name.toLowerCase() === c.name.toLowerCase()) ci = i;
    });
    var si = d.sizes.indexOf(s);
    var v = ci >= 0 && si >= 0 && d.v.filter(function (x) { return x[1] === ci && x[0] === si; })[0];
    return page("/products/" + d.handle + (v ? "?variant=" + v[2] : "")) + (/^#[bc]$/.test(location.hash) ? location.hash : "");
  }

  function box() {
    var v = cur(), c = SET.colours[state.c];
    var styles = SET.styles;
    var shown = SET.colours.map(function (x, i) { return [x, i]; })
      .filter(function (p) { return styles.length < 2 || p[0].style === state.style; });
    var h = "";
    if (COUNT) {
      h += '<a class="tpp-rate" href="#tpp-reviews"><span class="tpp-rate__s" aria-hidden="true">★★★★★</span>' +
        "<b>" + RATING + "</b> · " + COUNT + " reviews</a>" +
        '<p class="tpp-quote" hidden></p>';
    }
    h += '<p class="tpp-price"><b>' + money(v[3]) + "</b><span>" + sale(v[3]) + " with " + PROMO + "</span></p>";
    // what you get, always visible
    h += '<div class="tpp-get">' +
      '<p class="tpp-get__top"><span class="tpp-get__feel">' + INFO.feel + "</span><b>" + INFO.sleep + "</b></p>" +
      '<p class="tpp-get__bot">' + bar(INFO.w, INFO.weight) + '<span class="tpp-get__fibre">' + esc(fibre) + " · " + esc(SET.weave) + "</span></p></div>";
    // thread count switcher: one row, the counts grouped under their sleep words
    var groups = [];
    TCS.forEach(function (t) {
      var w = TC_INFO[t].sleep, g = groups[groups.length - 1];
      if (g && g.w === w) g.n++; else groups.push({ w: w, n: 1 });
    });
    // as many columns as the store has thread counts (seven today)
    h += '<div class="tpp-opt" style="--tpp-n:' + TCS.length + '"><p class="tpp-opt__k">Thread Count <b>' + SET.tc + "</b></p>" +
      '<div class="tpp-tcg" aria-hidden="true">' + groups.map(function (g) {
        return '<span style="grid-column:span ' + g.n + '">' + g.w + "</span>";
      }).join("") + "</div>" +
      '<ul class="tpp-tcs" role="list">' + TCS.map(function (t) {
        var d = BY_TC[t], on = d === SET;
        return "<li><a" + (on ? ' class="is-on" aria-current="page"' : "") + ' href="' + esc(link(d)) + '" aria-label="' +
          t + " thread count, " + TC_INFO[t].sleep + '">' + t + "</a></li>";
      }).join("") + "</ul>" + neighbour() + "</div>";
    // colour
    h += '<div class="tpp-opt"><p class="tpp-opt__k">Colour <b>' + esc(c.name) + "</b></p>";
    if (styles.length > 1) {
      h += '<div class="tpp-styles" role="tablist">' + styles.map(function (st) {
        var n = SET.colours.filter(function (x) { return x.style === st; }).length;
        return '<button type="button" role="tab" data-style="' + esc(st) + '" aria-selected="' + (st === state.style) + '">' +
          esc(STYLE_LABEL[st] || st) + " <span>" + n + "</span></button>";
      }).join("") + "</div>";
    }
    h += '<ul class="tpp-sw" role="list">' + shown.map(function (p) {
      var x = p[0], i = p[1], vv = variant(i, state.s);
      return '<li><button type="button" data-c="' + i + '" aria-pressed="' + (i === state.c) + '"' +
        (vv && !vv[4] ? ' class="is-out"' : "") + ' title="' + esc(x.name) + '"><img src="' +
        esc(x.img.replace(/width=\d+/, "width=128")) + '" alt="' + esc(x.name) + '" loading="lazy"></button></li>';
    }).join("") + "</ul></div>";
    // size
    h += '<div class="tpp-opt"><p class="tpp-opt__k">Size <b>' + esc(SET.sizes[state.s]) + "</b></p>" +
      '<ul class="tpp-sizes" role="list">' + SET.sizes.map(function (s, i) {
        var vv = variant(state.c, i);
        return '<li><button type="button" data-s="' + i + '" aria-pressed="' + (i === state.s) + '"' +
          (!vv || !vv[4] ? ' class="is-out"' : "") + ">" + esc(s) + "</button></li>";
      }).join("") + "</ul></div>";
    // buy
    var bs = blanketSize(), acs = addonColours();
    if (state.ac >= acs.length) state.ac = 0;
    var a = acs[state.ac];
    var out = !v[4];
    h += '<div class="tpp-buy"><span class="tpp-qty"><button type="button" data-q="-1" aria-label="One fewer">−</button>' +
      "<b>" + state.qty + '</b><button type="button" data-q="1" aria-label="One more">+</button></span>' +
      '<button type="button" class="tpp-add"' + (out ? " disabled" : "") + ">" +
      (out ? "Sold Out" : "Add to Cart · " + money(v[3] * state.qty + (state.addon ? a.sizes[bs][1] : 0))) + "</button></div>";
    // add-on, one line, under the button
    h += '<div class="tpp-addon"><label><input type="checkbox"' + (state.addon ? " checked" : "") + ">" +
      "<span>Complete the bed: <b>Herringbone Blanket</b>, " + bs + " · +" + money(a.sizes[bs][1]) + "</span></label>" +
      '<span class="tpp-addon__c">' + acs.map(function (x, i) {
        return '<button type="button" data-ac="' + i + '" aria-pressed="' + (i === state.ac) + '" title="' + x.color +
          '" style="background:' + x.hex + '"><span class="visually-hidden">' + x.color + "</span></button>";
      }).join("") + '<a href="' + esc(page(BLANKET)) + '">' + esc(a.color) + "</a></span></div>";
    h += '<p class="tpp-trust">Free US shipping · 30-day returns · Ships in 1–2 business days</p>' +
      '<p class="visually-hidden" role="status" aria-live="polite"></p>';
    return h;
  }

  /* ---------------- option A ----------------------------------------- */
  // One line on how it feels, from the Sheet Sets page's own feel words.
  var LEDE = {
    300: "Crisp and airy, for nights you want to sleep cool.",
    400: "Silky and buttery, and light enough to sleep cool.",
    600: "Soft and relaxed, comfortable in every season.",
    656: "Smooth and silky, comfortable in every season.",
    800: "Smooth and plush, for every season of the year.",
    1000: "Velvety and dense, for nights you want to sink in.",
    1200: "Velvety and luxurious, a cocooning weight for nights you want to sink in."
  };
  // Thin square-line icons (no curves, as everywhere in the design).
  function ico(d) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="square" stroke-linejoin="miter"><path d="' + d + '"/></svg>';
  }
  var ICON = {
    truck: ico("M2 7h12v9H2zM14 10h4l3 3v3h-7M6 19h1M17 19h1"),
    ret: ico("M4 9h12v9H4zM8 5 4 9l4 4M12 13h4"),
    box: ico("M3 7h18v13H3zM3 7l3-3h12l3 3M10 11h4"),
    weave: ico("M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16"),
    cert: ico("M5 3h14v18l-7-4-7 4zM9 10l2 2 4-4"),
    pocket: ico("M3 8h18v8H3zM7 8V5M17 8V5M7 16v3M17 16v3"),
    wash: ico("M4 4h16v16H4zM4 8h16M7 14l2-2 2 2 2-2 2 2 2-2")
  };
  function wbar(w) { return '<i class="tpa-wbar" aria-hidden="true"><i style="width:' + (w * 20) + '%"></i></i>'; }

  function boxA() {
    var v = cur(), c = SET.colours[state.c];
    var styles = SET.styles;
    var shown = SET.colours.map(function (x, i) { return [x, i]; })
      .filter(function (p) { return styles.length < 2 || p[0].style === state.style; });
    var h = "";
    if (COUNT) {
      h += '<a class="tpa-rate" href="#tpp-reviews"><span class="tpa-stars" aria-hidden="true">★★★★★</span>' +
        "<b>" + RATING + "</b><span>" + COUNT + " reviews</span></a>";
    }
    h += '<p class="tpa-price">' + money(v[3]) + "</p>";
    // the code, applied for the shopper at checkout (no copying)
    h += '<p class="tpa-code">' + sale(v[3]) + " with code <b>" + PROMO + "</b><span>Auto-applied</span></p>";
    // thread count: our own, no competitor has it in the buy box
    var groups = [];
    TCS.forEach(function (t) {
      var w = TC_INFO[t].sleep, g = groups[groups.length - 1];
      if (g && g.w === w) g.n++; else groups.push({ w: w, n: 1 });
    });
    // heatmap (25 Dec): the side-by-side sat unseen below the reviews, so
    // the thread count line points to it
    var nb = neighbourA();
    h += '<div class="tpa-opt" style="--tpp-n:' + TCS.length + '"><p class="tpa-k">Thread Count <b>' + SET.tc + "</b>" +
      (nb ? '<a class="tpa-k__r tpa-k__a" href="#tpa-pick">Not sure? Compare with ' + nb.tc + " TC</a>" : "") + "</p>" +
      '<div class="tpp-tcg" aria-hidden="true">' + groups.map(function (g) {
        return '<span style="grid-column:span ' + g.n + '">' + g.w + "</span>";
      }).join("") + "</div>" +
      '<ul class="tpp-tcs" role="list">' + TCS.map(function (t) {
        var d = BY_TC[t], on = d === SET;
        return "<li><a" + (on ? ' class="is-on" aria-current="page"' : "") + ' href="' + esc(link(d)) + '" aria-label="' +
          t + " thread count, " + TC_INFO[t].sleep + '">' + t + "</a></li>";
      }).join("") + "</ul></div>";
    // colour: the store's photos, zoomed into the cloth, as square chips
    h += '<div class="tpa-opt"><p class="tpa-k">Colour <b>' + esc(c.name) + "</b></p>";
    if (styles.length > 1) {
      h += '<div class="tpp-styles" role="tablist">' + styles.map(function (st) {
        var n = SET.colours.filter(function (x) { return x.style === st; }).length;
        return '<button type="button" role="tab" data-style="' + esc(st) + '" aria-selected="' + (st === state.style) + '">' +
          esc(STYLE_LABEL[st] || st) + " <span>" + n + "</span></button>";
      }).join("") + "</div>";
    }
    h += '<ul class="tpa-sw" role="list">' + shown.map(function (p) {
      var x = p[0], i = p[1], vv = variant(i, state.s);
      return '<li><button type="button" data-c="' + i + '" aria-pressed="' + (i === state.c) + '"' +
        (vv && !vv[4] ? ' class="is-out"' : "") + ' title="' + esc(x.name) + '"><img src="' +
        esc(x.img.replace(/width=\d+/, "width=200")) + '" alt="' + esc(x.name) + '" loading="lazy"></button></li>';
    }).join("") + "</ul></div>";
    // size
    h += '<div class="tpa-opt"><p class="tpa-k">Size <b>' + esc(SET.sizes[state.s]) + "</b>" +
      (POCKET ? '<span class="tpa-k__r">Deep pocket, up to ' + POCKET + '"</span>' : "") + "</p>" +
      '<ul class="tpa-sizes" role="list">' + SET.sizes.map(function (sz, i) {
        var vv = variant(state.c, i);
        return '<li><button type="button" data-s="' + i + '" aria-pressed="' + (i === state.s) + '"' +
          (!vv || !vv[4] ? ' class="is-out"' : "") + ">" + esc(sz) + "</button></li>";
      }).join("") + "</ul>" +
      "</div>";
    // the add-on, one checkbox line (Boll & Branch)
    var bs = blanketSize(), acs = addonColours();
    if (state.ac >= acs.length) state.ac = 0;
    var a = acs[state.ac];
    if (a) {
      h += '<div class="tpa-addon"><label><input type="checkbox"' + (state.addon ? " checked" : "") + ">" +
        (a.img ? '<img src="https://threadmillhomelinen.com/cdn/shop/files/' + esc(a.img) + '&width=120" alt="" loading="lazy">' : "") +
        "<span>Add the <b>Herringbone Blanket</b><small>" + esc(a.color) + " · " + bs + "</small></span><em>+" + money(a.sizes[bs][1]) + "</em></label>" +
        (state.addon ? '<span class="tpp-addon__c">' + acs.map(function (x, i) {
          return '<button type="button" data-ac="' + i + '" aria-pressed="' + (i === state.ac) + '" title="' + x.color +
            '" style="background:' + x.hex + '"><span class="visually-hidden">' + x.color + "</span></button>";
        }).join("") + "</span>" : "") + "</div>";
    }
    var out = !v[4];
    h += '<div class="tpp-buy tpa-buy"><span class="tpp-qty"><button type="button" data-q="-1" aria-label="One fewer">−</button>' +
      "<b>" + state.qty + '</b><button type="button" data-q="1" aria-label="One more">+</button></span>' +
      '<button type="button" class="tpp-add"' + (out ? " disabled" : "") + ">" +
      (out ? "Sold Out" : "Add to Cart · " + money(v[3] * state.qty + (state.addon && a ? a.sizes[bs][1] : 0))) + "</button></div>";
    h += '<ul class="tpa-trust" role="list"><li>' + ICON.truck + "Free US shipping</li><li>" + ICON.ret +
      "30-day returns</li><li>" + ICON.box + "Ships in 1–2 days</li></ul>" +
      '<p class="visually-hidden" role="status" aria-live="polite"></p>';
    // after the button: a customer's words, then how it feels
    h += '<p class="tpp-quote tpa-quote" hidden></p>';
    h += '<p class="tpa-lede">' + LEDE[SET.tc] + "</p>";
    // the feel, the temperature, the weight (Boll & Branch, Brooklinen)
    h += '<dl class="tpa-facts"><div><dt>The Feel</dt><dd>' + INFO.feel + "</dd></div>" +
      "<div><dt>Temperature</dt><dd>" + INFO.sleep + "</dd></div>" +
      "<div><dt>Weight</dt><dd>" + INFO.weight + wbar(INFO.w) + "</dd></div></dl>";
    return h;
  }

  // Why you'll love it: the page's own facts as a quiet strip of four
  // (Lane Linen's icon trio, Boll & Branch's "Started It All").
  function whyA() {
    var f = [[ICON.weave, fibre, SET.weave + " weave · " + SET.tc + " thread count"]];
    if (/OEKO/i.test(FEATURES)) f.push([ICON.cert, "OEKO-TEX® Certified", "Tested for harmful substances."]);
    if (POCKET) f.push([ICON.pocket, "Deep Pocket", "Fits mattresses up to " + POCKET + '".']);
    if (WASH) f.push([ICON.wash, "Softer Every Wash", /pilling/i.test(WASH) ? "Resists pilling and fading." : ""]);
    return el('<section class="tpa-why" aria-label="Why you will love it"><div class="tpp-wrap">' +
      '<p class="tpa-eye">Why You’ll Love It</p>' +
      '<h2 class="tpp-h2">' + INFO.feel + ", Night After Night</h2>" +
      '<ul class="tpa-why__list" role="list">' + f.map(function (x) {
        return "<li>" + x[0] + "<b>" + esc(x[1]) + "</b>" + (x[2] ? "<span>" + esc(x[2]) + "</span>" : "") + "</li>";
      }).join("") + "</ul></div></section>");
  }

  // Which is right for you: this set and its neighbour side by side
  // (Boll & Branch "Signature or Percale", Brooklinen "Compare our sheets").
  function neighbourA() {
    var d = BY_TC[SET.tc >= 1000 ? 800 : SET.tc >= 600 ? 1200 : 800];
    return d && d !== SET ? d : null;
  }
  function pickA() {
    var d = neighbourA();
    var two = [[SET, "This One"]];
    if (d && d !== SET) two.push([d, SET.tc >= 1000 ? "Lighter" : SET.tc >= 600 ? "Warmer" : "More Weight"]);
    return el('<section class="tpa-pick" id="tpa-pick" aria-label="Which is right for you"><div class="tpp-wrap">' +
      '<h2 class="tpp-h2">Which Is Right for You?</h2>' +
      '<p class="tpp-sub">Two of our sheets, side by side.</p>' +
      '<ul class="tpa-pick__list" role="list">' + two.map(function (p) {
        var x = p[0], i = TC_INFO[x.tc], on = x === SET;
        return "<li" + (on ? ' class="is-on"' : "") + '><p class="tpa-pick__tag">' + p[1] + "</p>" +
          '<p class="tpa-pick__n"><b>' + x.tc + "</b> TC</p>" +
          '<p class="tpa-pick__f">' + esc(on ? fibre : FIBRE[x.fibre]) + " · " + esc(x.weave) + "</p>" +
          "<dl><div><dt>The Feel</dt><dd>" + i.feel + "</dd></div><div><dt>Temperature</dt><dd>" + i.sleep +
          "</dd></div><div><dt>Weight</dt><dd>" + i.weight + wbar(i.w) + "</dd></div></dl>" +
          '<p class="tpa-pick__p">From ' + money(x.from) + "</p>" +
          (on ? '<span class="tpa-pick__btn is-on">You’re Here</span>'
              : '<a class="tpa-pick__btn" href="' + esc(link(x)) + '">See ' + x.tc + " TC</a>") + "</li>";
      }).join("") + "</ul>" +
      '<a class="tpa-link" href="' + esc(page("/collections/sheets")) + '">Compare all ' + TCS.length + " thread counts</a>" +
      "</div></section>");
  }

  /* ---------------- option C: structured -------------------------- */
  function fixText(t) { return String(t).replace(/C\uFFFDline/g, "Céline"); }   // the mirror's lost é
  function boxC() {
    var v = cur(), c = SET.colours[state.c], styles = SET.styles;
    var shown = SET.colours.map(function (x, i) { return [x, i]; })
      .filter(function (p) { return styles.length < 2 || p[0].style === state.style; });
    function step(n, label, val, body) {
      return '<li class="tpc-step"><p class="tpc-step__h"><span class="tpc-n">0' + n + "</span>" +
        '<span class="tpc-l">' + label + '</span><span class="tpc-v">' + val + "</span></p>" + body + "</li>";
    }
    var h = "";
    if (COUNT) {
      h += '<a class="tpc-rate" href="#tpp-reviews"><span class="tpa-stars" aria-hidden="true">★★★★★</span>' +
        "<b>" + RATING + "</b><span>" + COUNT + " reviews</span></a>";
    }
    h += '<p class="tpc-price"><b>' + money(v[3]) + "</b><span>" + sale(v[3]) + " with " + PROMO + " · applied at checkout</span></p>";
    h += '<ol class="tpc-steps">';
    // 01 thread count: one joined strip, the sleep words above it
    var groups = [];
    TCS.forEach(function (t) {
      var w = TC_INFO[t].sleep, g = groups[groups.length - 1];
      if (g && g.w === w) g.n++; else groups.push({ w: w, n: 1 });
    });
    h += step(1, "Thread Count", INFO.feel + " · " + INFO.weight,
      '<div style="--tpp-n:' + TCS.length + '"><div class="tpp-tcg" aria-hidden="true">' + groups.map(function (g) {
        return '<span style="grid-column:span ' + g.n + '">' + g.w + "</span>";
      }).join("") + "</div>" +
      '<ul class="tpc-seg" role="list">' + TCS.map(function (t) {
        var d = BY_TC[t], on = d === SET;
        return "<li><a" + (on ? ' class="is-on" aria-current="page"' : "") + ' href="' + esc(link(d)) + '" aria-label="' +
          t + " thread count, " + TC_INFO[t].sleep + '">' + t + "</a></li>";
      }).join("") + "</ul></div>");
    // 02 colour
    var col = "";
    if (styles.length > 1) {
      col += '<div class="tpp-styles" role="tablist">' + styles.map(function (st) {
        var n = SET.colours.filter(function (x) { return x.style === st; }).length;
        return '<button type="button" role="tab" data-style="' + esc(st) + '" aria-selected="' + (st === state.style) + '">' +
          esc(STYLE_LABEL[st] || st) + " <span>" + n + "</span></button>";
      }).join("") + "</div>";
    }
    col += '<ul class="tpa-sw" role="list">' + shown.map(function (p) {
      var x = p[0], i = p[1], vv = variant(i, state.s);
      return '<li><button type="button" data-c="' + i + '" aria-pressed="' + (i === state.c) + '"' +
        (vv && !vv[4] ? ' class="is-out"' : "") + ' title="' + esc(x.name) + '"><img src="' +
        esc(x.img.replace(/width=\d+/, "width=200")) + '" alt="' + esc(x.name) + '" loading="lazy"></button></li>';
    }).join("") + "</ul>";
    h += step(2, "Colour", esc(c.name), col);
    // 03 size
    h += step(3, "Size" + (POCKET ? " <i>Deep pocket, up to " + POCKET + '"</i>' : ""), esc(SET.sizes[state.s]),
      '<ul class="tpc-sizes" role="list">' + SET.sizes.map(function (sz, i) {
        var vv = variant(state.c, i);
        return '<li><button type="button" data-s="' + i + '" aria-pressed="' + (i === state.s) + '"' +
          (!vv || !vv[4] ? ' class="is-out"' : "") + ">" + esc(sz) + "</button></li>";
      }).join("") + "</ul>");
    // 04 the add-on
    var bs = blanketSize(), acs = addonColours();
    if (state.ac >= acs.length) state.ac = 0;
    var a = acs[state.ac];
    if (a) {
      h += step(4, "Complete the Bed", "Optional",
        '<div class="tpa-addon"><label><input type="checkbox"' + (state.addon ? " checked" : "") + ">" +
        (a.img ? '<img src="https://threadmillhomelinen.com/cdn/shop/files/' + esc(a.img) + '&width=120" alt="" loading="lazy">' : "") +
        "<span>Herringbone Blanket<small>" + esc(a.color) + " · " + bs + "</small></span><em>+" + money(a.sizes[bs][1]) + "</em></label>" +
        (state.addon ? '<span class="tpp-addon__c">' + acs.map(function (x, i) {
          return '<button type="button" data-ac="' + i + '" aria-pressed="' + (i === state.ac) + '" title="' + x.color +
            '" style="background:' + x.hex + '"><span class="visually-hidden">' + x.color + "</span></button>";
        }).join("") + "</span>" : "") + "</div>");
    }
    h += "</ol>";
    var out = !v[4];
    h += '<div class="tpp-buy tpc-buy"><span class="tpp-qty"><button type="button" data-q="-1" aria-label="One fewer">−</button>' +
      "<b>" + state.qty + '</b><button type="button" data-q="1" aria-label="One more">+</button></span>' +
      '<button type="button" class="tpp-add"' + (out ? " disabled" : "") + ">" +
      (out ? "Sold Out" : "Add to Cart · " + money(v[3] * state.qty + (state.addon && a ? a.sizes[bs][1] : 0))) + "</button></div>";
    h += '<ul class="tpc-trust" role="list"><li>Free US shipping</li><li>30-day returns</li><li>Ships in 1–2 days</li></ul>' +
      '<p class="visually-hidden" role="status" aria-live="polite"></p>';
    return h;
  }

  // The store's description and its five accordions as one block of tabs.
  function tabsC() {
    var NAME = [[/feature/i, "Details"], [/in the set/i, "In the Set"], [/wash|care/i, "Care"],
      [/deliver|return/i, "Delivery"], [/size|dimension/i, "Sizes"]];
    var tabs = [];
    var desc = content.querySelector(".product__description");
    var dt = desc && (desc.querySelector(".text-truncator") || desc.querySelector(".rte"));
    if (dt) {
      tabs.push(["Overview", '<p class="tpc-desc">' + esc(fixText(dt.textContent.replace(/\s+/g, " ").trim())) + "</p>"]);
      desc.classList.add("tpp-gone");
    }
    [].forEach.call(content.querySelectorAll(".product__accordion"), function (acc) {
      var sum = acc.querySelector("summary"), body = acc.querySelector(".accordion__body-inner");
      if (!sum || !body) return;
      var t = sum.textContent.replace(/\s+/g, " ").trim(), name = t;
      NAME.forEach(function (n) { if (name === t && n[0].test(t)) name = n[1]; });
      var txt = fixText(body.textContent);
      // "- one<br>- two" notes become a list of short lines
      var html = /^\s*-\s/.test(txt)
        ? '<ul class="tpc-list">' + txt.split(/(?:^|\n)\s*-\s+/).map(function (x) { return x.replace(/\s+/g, " ").trim(); })
            .filter(Boolean).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"
        : '<div class="tpc-rte">' + fixText(body.innerHTML) + "</div>";
      tabs.push([name, html]);
      acc.classList.add("tpp-gone");
    });
    if (!tabs.length) return null;
    var box = el('<div class="tpc-tabs"><div class="tpc-tabs__bar" role="tablist">' + tabs.map(function (x, i) {
        return '<button type="button" role="tab" id="tpc-t' + i + '" aria-controls="tpc-p' + i + '" aria-selected="' + (i === 0) + '">' + x[0] + "</button>";
      }).join("") + "</div>" + tabs.map(function (x, i) {
        return '<div class="tpc-tabs__p" role="tabpanel" id="tpc-p' + i + '" aria-labelledby="tpc-t' + i + '"' + (i ? " hidden" : "") + ">" + x[1] + "</div>";
      }).join("") + "</div>");
    box.addEventListener("click", function (e) {
      var b = e.target.closest('[role="tab"]');
      if (!b) return;
      [].forEach.call(box.querySelectorAll('[role="tab"]'), function (x) {
        var on = x === b;
        x.setAttribute("aria-selected", on);
        box.querySelector("#" + x.getAttribute("aria-controls")).hidden = !on;
      });
    });
    return box;
  }

  // The whole range on one line, cool to warm (a column on a phone).
  function scaleC() {
    return el('<section class="tpc-range" aria-label="The range"><div class="tpp-wrap">' +
      '<p class="tpa-eye">The Range</p><h2 class="tpp-h2">From Cool to Cocooning</h2>' +
      '<p class="tpp-sub">Pick by how you sleep.</p>' +
      '<ol class="tpc-scale" role="list" style="--tpp-n:' + TCS.length + '">' + TCS.map(function (t) {
        var d = BY_TC[t], i = TC_INFO[t], on = d === SET;
        return "<li" + (on ? ' class="is-on"' : "") + '><a href="' + esc(link(d)) + '"' + (on ? ' aria-current="page"' : "") + ">" +
          '<i class="tpc-dot" aria-hidden="true"></i><b>' + t + '</b><span class="tpc-scale__f">' + i.feel + "</span>" +
          '<span class="tpc-scale__s">' + i.sleep + " · " + i.weight + "</span>" +
          '<span class="tpc-scale__p">' + (on ? "You’re here" : "From " + money(d.from)) + "</span></a></li>";
      }).join("") + "</ol></div></section>");
  }

  var BOX = el('<div class="tpp' + (OPT === "a" ? " tpa" : OPT === "c" ? " tpc" : "") + '" id="tpp"></div>');
  function draw() {
    BOX.innerHTML = OPT === "a" ? boxA() : OPT === "c" ? boxC() : box();
    fillQuote();
    sticky();
    var v = cur();
    var u = new URL(location.href);
    u.searchParams.set("variant", v[2]);
    history.replaceState(null, "", u.toString());
  }

  /* ---------------- gallery follows the colour ------------------- */
  // Select the colour in the theme's own (hidden) picker: the theme then
  // shows that colour's photos itself, and its own form stays in step.
  // The theme rewrites the address when its picker changes (to
  // /products/<handle>, without ?v=pro or the mockup's /store/ path).
  // Keep this page's own path and query; only the variant follows.
  var replace0 = history.replaceState;
  history.replaceState = function (st, t, url) {
    if (url != null) {
      var u = new URL(url, location.href);
      if (u.pathname !== location.pathname) {
        var keep = new URL(location.href);
        keep.searchParams.set("variant", u.searchParams.get("variant") || cur()[2]);
        url = keep.toString();
      }
    }
    return replace0.call(history, st, t, url);
  };
  function themePick(name, value) {
    var inp = [].filter.call(content.querySelectorAll('.product__variant-picker input[name^="' + name + '"]'), function (i) {
      return i.value === value;
    })[0];
    if (inp && !inp.checked) inp.click();
    return !!inp;
  }
  function galleryTo(raw) {
    if (themePick("Color", raw)) return;
    var root = document.querySelector(".product-grid__item--media");
    var sw = root && root.querySelector(".swiper");
    sw = sw && sw.swiper;
    if (!sw || !sw.slides) return;
    for (var i = 0; i < sw.slides.length; i++) {
      var img = sw.slides[i].querySelector("img");
      if (img && img.alt.indexOf("color:" + raw + "|") === 0) { sw.slideTo(i); return; }
    }
  }

  /* ---------------- one real review line -------------------------- */
  var QUOTE = null;
  function pickQuote() {
    var rv = document.querySelector(".jm-review-widget, .jdgm-review-widget");
    if (!rv) return null;
    var best = null;
    [].forEach.call(rv.querySelectorAll(".jdgm-review-content__body-content"), function (b) {
      var t = b.textContent.replace(/\s+/g, " ").trim();
      var card = b.closest(".jm-review-item__content") || b.parentNode;
      var who = card && card.querySelector(".jm-reviewer-info__details");
      var name = who && who.firstElementChild ? who.firstElementChild.textContent.trim() : "";
      // five-star reviews only (the review app labels each "5 out of 5 stars")
      var st = card && card.parentElement && card.parentElement.querySelector(".jm-star-rating");
      if (!st || !/^5 out of 5/.test(st.getAttribute("aria-label") || "")) return;
      // every whole sentence of the review, the customer's own words unchanged
      (t.match(/[^.!?]+[.!?]+/g) || [t]).forEach(function (sn) {
        sn = sn.trim().replace(/\.\.+$/, ".");
        if (sn.length < 18 || sn.length > 84) return;
        var score = (sn.match(/soft|smooth|cool|warm|wash|luxur|feel|thick|cozy|silky|comfort/gi) || []).length * 2 +
          (/^(if|but|and|so|i'm|im|they came)\b/i.test(sn) ? -3 : 0) + (sn.length < 70 ? 1 : 0) +
          (/love|recommend|beautiful|best|perfect|great|high.quality/i.test(sn) ? 1 : 0) +
          (/wrong|return|disappoint|\bnot\b|never|issue|problem|smell|shrink|wrinkl|small|large/i.test(sn) ? -9 : 0);
        if (!best || score > best.score) best = { s: sn, name: name, score: score };
      });
    });
    return best && best.score > 1 ? best : null;
  }
  function fillQuote() {
    var p = BOX.querySelector(".tpp-quote");
    if (!p || !QUOTE) return;
    p.innerHTML = "“" + esc(QUOTE.s) + "”" + (QUOTE.name ? " <span>" + esc(QUOTE.name.charAt(0).toUpperCase() + QUOTE.name.slice(1)) + "</span>" : "");
    p.hidden = false;
  }
  function waitQuote(n) {                              // the review app draws itself late
    QUOTE = pickQuote();
    if (QUOTE) fillQuote();
    else if (n > 0) setTimeout(function () { waitQuote(n - 1); }, 500);
  }

  /* ---------------- cart ----------------------------------------- */
  function addToCart(btn, now) {
    var v = cur(), items = [{ id: v[2], quantity: state.qty }];
    if (state.addon) {
      var a = addonColours()[state.ac];
      items.push({ id: +a.sizes[blanketSize()][0], quantity: 1 });
    }
    var say = BOX.querySelector('[role="status"]');
    var done = function () {
      [].forEach.call(document.querySelectorAll(".tpp-add"), function (b) {
        b.textContent = "Added to Cart ✓"; b.classList.add("is-done");
      });
      if (say) say.textContent = "Added to cart.";
      setTimeout(draw, 2200);
    };
    if (location.origin === STORE) {
      // the sale code rides along: Shopify's /discount/CODE link saves it
      // for checkout, so the shopper never has to copy or type it
      fetch("/discount/" + encodeURIComponent(PROMO), { credentials: "same-origin" }).catch(function () {})
        .then(function () {
          return fetch("/cart/add.js", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: items }) });
        }).then(function () { if (now) location.href = "/checkout"; else done(); });
    } else done();
  }

  BOX.addEventListener("click", function (e) {
    var t = e.target.closest("button, input");
    if (!t) return;
    if (t.hasAttribute("data-style")) {
      state.style = t.getAttribute("data-style");
      if (SET.colours[state.c].style !== state.style) {   // the first colour of that group in this size
        var first = -1;
        SET.colours.forEach(function (x, i) {
          var vv = variant(i, state.s);
          if (first < 0 && x.style === state.style && vv && vv[4]) first = i;
        });
        if (first < 0) SET.colours.forEach(function (x, i) { if (first < 0 && x.style === state.style) first = i; });
        state.c = first;
        galleryTo(SET.colours[first].raw);
      }
      draw();
      var tab = BOX.querySelector('[data-style="' + state.style + '"]');
      if (tab) tab.focus();
    } else if (t.hasAttribute("data-c")) {
      state.c = +t.getAttribute("data-c");
      galleryTo(SET.colours[state.c].raw);
      draw();
      var b = BOX.querySelector('[data-c="' + state.c + '"]'); if (b) b.focus();
    } else if (t.hasAttribute("data-s")) {
      state.s = +t.getAttribute("data-s");
      themePick("Size", SET.sizes[state.s]);
      draw();
      var s = BOX.querySelector('[data-s="' + state.s + '"]'); if (s) s.focus();
    } else if (t.hasAttribute("data-q")) {
      state.qty = Math.max(1, Math.min(10, state.qty + +t.getAttribute("data-q")));
      draw();
    } else if (t.hasAttribute("data-ac")) {
      state.ac = +t.getAttribute("data-ac"); state.addon = true;
      draw();
    } else if (t.type === "checkbox") {
      state.addon = t.checked;
      draw();
    } else if (t.classList.contains("tpp-add")) {
      addToCart(t);
    }
  });

  /* ---------------- sticky bar ----------------------------------- */
  var STICKY = el('<div class="tpp-sticky" aria-hidden="true"></div>');
  function sticky() {
    var v = cur(), c = SET.colours[state.c];
    STICKY.innerHTML =
      '<img src="' + esc(c.img.replace(/width=\d+/, "width=160")) + '" alt="">' +
      '<span class="tpp-sticky__t"><b>' + esc(SET.tc + " TC " + FIBRE[SET.fibre] + " Sheet Set") + "</b>" +
      "<span>" + esc(SET.sizes[state.s] + " · " + c.name) + "</span></span>" +
      '<span class="tpp-sticky__p"><b>' + money(v[3]) + "</b><span>" + sale(v[3]) + " with " + PROMO + "</span></span>" +
      '<button type="button" class="tpp-add" tabindex="-1"' + (v[4] ? "" : " disabled") + ">" +
      (v[4] ? "Add to Cart" : "Sold Out") + "</button>" +
      (OPT !== "b" && v[4] ? '<button type="button" class="tpp-now" tabindex="-1">Buy Now</button>' : "");
  }
  STICKY.addEventListener("click", function (e) {
    if (e.target.closest(".tpp-add")) addToCart();
    else if (e.target.closest(".tpp-now")) addToCart(null, true);
  });
  function placeSticky() {
    var btn = BOX.querySelector(".tpp-buy");
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    var phone = matchMedia("(max-width: 749px)").matches;
    // phone: whenever the main button is off screen (so from arrival);
    // desktop: only once you have scrolled past it
    var show = phone ? (r.bottom < 0 || r.top > innerHeight) : r.bottom < 0;
    var foot = document.querySelector("footer, .footer, [id$='__footer_xjQ6Rm']");
    if (foot && foot.getBoundingClientRect().top < innerHeight) show = false;
    STICKY.classList.toggle("is-on", show);
  }

  /* ---------------- compare our sheets --------------------------- */
  function compare() {
    return el('<section class="tpp-compare" aria-label="Compare our sheets"><div class="tpp-wrap">' +
      '<h2 class="tpp-h2">Compare Our Sheets</h2>' +
      '<p class="tpp-sub">The same care in every set. Pick by how you sleep.</p>' +
      '<ul class="tpp-cmp" role="list">' + TCS.map(function (t) {
        var d = BY_TC[t], i = TC_INFO[t], on = d === SET;
        return "<li" + (on ? ' class="is-on"' : "") + '><a href="' + esc(link(d)) + '"' + (on ? ' aria-current="page"' : "") + ">" +
          '<span class="tpp-cmp__tc"><b>' + t + "</b> TC" + (on ? "<em>This one</em>" : "") + "</span>" +
          '<span class="tpp-cmp__f">' + esc(on ? fibre : FIBRE[d.fibre]) + "</span>" +
          '<span class="tpp-cmp__feel">' + i.feel + "</span>" +
          '<span class="tpp-cmp__sleep">' + i.sleep + "</span>" + bar(i.w, i.weight) +
          '<span class="tpp-cmp__p">from ' + money(d.from) + "</span></a></li>";
      }).join("") + "</ul></div></section>");
  }

  /* ---------------- questions about this thread count ------------- */
  function faq() {
    var qs = [];
    var t = SET.tc + " TC";
    if (INFO.sleep === "Sleeps warm") {
      qs.push(["Will " + t + " sleep warm?", "Yes. It is our " + INFO.weight + " weight: " + INFO.feel.toLowerCase() +
        ", dense and cozy, for people who love a weighty bed. If you run hot, our 300–400 TC sets sleep cool."]);
    } else if (INFO.sleep === "All-season") {
      qs.push(["Is " + t + " good all year?", "Yes. It is " + INFO.weight + " and All-season: " + INFO.feel.toLowerCase() +
        ", without the warmth of our 1000–1200 TC sets."]);
    } else {
      qs.push(["Will " + t + " sleep cool?", "Yes. It is " + INFO.weight + " and breathable: " + INFO.feel.toLowerCase() +
        ". For a warmer, weightier bed, see our 1000–1200 TC sets."]);
    }
    if (WASH) qs.push(["How do they feel after washing?", WASH]);
    // the store's own questions for this set (the theme's FAQ section)
    var theirs = document.querySelector('[id*="__product_faq"]');
    var own = [];
    if (theirs) {
      [].forEach.call(theirs.querySelectorAll("details"), function (d) {
        var s = d.querySelector("summary");
        var q = s ? s.textContent.replace(/\s+/g, " ").trim() : "";
        var a = d.textContent.replace(/\s+/g, " ").trim().slice(q.length).trim();
        if (q && a) own.push([q, a]);
      });
    }
    var hasFit = own.some(function (x) { return /fit|mattress/i.test(x[0]); });
    if (POCKET && !hasFit) qs.push(["Will it fit a deep mattress?", "Yes. The fitted sheet's deep pocket fits mattresses up to " + POCKET + '".']);
    qs = qs.concat(own);
    if (theirs && own.length) theirs.hidden = true;
    return el('<section class="tpp-faq" aria-label="Questions"><div class="tpp-wrap">' +
      '<h2 class="tpp-h2">Questions About ' + t + "</h2>" +
      qs.map(function (x) {
        return "<details><summary>" + esc(x[0]) + "</summary><p>" + esc(x[1]) + "</p></details>";
      }).join("") + "</div></section>");
  }

  /* ---------------- assemble ------------------------------------- */
  function run() {
    var title = content.querySelector(".product__title");
    // hide the theme's buy box blocks (not the title, the details or the description)
    [].forEach.call(content.children, function (n) {
      if (n === title || n.matches(".product__accordion, .product__description, link, style, script")) return;
      n.classList.add("tpp-gone");
    });
    var desc = content.querySelector(".product__description");
    if (title) title.insertAdjacentElement("afterend", BOX); else content.insertBefore(BOX, content.firstChild);
    if (desc) BOX.insertAdjacentElement("afterend", desc);
    // ‹ Sheet Sets, instead of category pills
    var grid = document.querySelector(".product-grid");
    if (grid) grid.parentNode.insertBefore(el('<a class="tpp-back" href="' + esc(page("/collections/sheets")) + '">‹ Sheet Sets</a>'), grid);
    // A: the fibre above the title; then, after the details, why, a
    // customer's words and two sheets side by side. B: compare all seven.
    var main = content.closest('[id^="shopify-section-"]');
    if (OPT !== "b") {
      if (title) title.insertAdjacentElement("beforebegin", el('<p class="tpa-eye tpa-eye--t">' + esc(fibre) + " · " + esc(SET.weave) + "</p>"));
      if (OPT === "c") { var tb = tabsC(); if (tb) BOX.insertAdjacentElement("afterend", tb); }
    } else if (main) main.insertAdjacentElement("afterend", compare());
    // Made To Match: matching pieces only, not this set again
    var mine = document.querySelector(".meet-our-sheets-featured__card--highlight");
    if (mine) mine.classList.add("tpp-gone");
    // reviews: an anchor for the stars link
    var rv = document.querySelector(".jm-review-widget, .jdgm-review-widget");
    var rvSec = rv && rv.closest('[id^="shopify-section-"]');
    if (rvSec) {
      rvSec.id && (rvSec.setAttribute("data-tpp", "reviews"));
      var a = el('<span id="tpp-reviews" class="tpp-anchor"></span>');
      rvSec.insertBefore(a, rvSec.firstChild);
      rvSec.insertAdjacentElement("afterend", faq());
      // A (heatmap, 25 Dec): the reviews come first, then why and two sheets
      if (OPT === "a") {
        rvSec.insertAdjacentElement("afterend", pickA());
        rvSec.insertAdjacentElement("afterend", whyA());
      } else if (OPT === "c") rvSec.insertAdjacentElement("afterend", scaleC());
    } else if (main) {
      if (OPT === "a") {
        main.insertAdjacentElement("afterend", pickA());
        main.insertAdjacentElement("afterend", whyA());
      } else if (OPT === "c") main.insertAdjacentElement("afterend", scaleC());
      var lastSec = document.querySelector(".tpp-compare, .tpa-pick, .tpc-range");
      if (lastSec) lastSec.insertAdjacentElement("afterend", faq());
    }
    document.body.appendChild(STICKY);
    document.documentElement.classList.add("tpp-on", "tpp-" + OPT);
    draw();
    waitQuote(16);
    addEventListener("scroll", placeSticky, { passive: true });
    addEventListener("resize", placeSticky);
    placeSticky();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
