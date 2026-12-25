/* =====================================================================
   THREADMILL — new phone homepage structure (mockup)
   File: assets/threadmill-home.js        Styles: threadmill-home.css
   ---------------------------------------------------------------------
   Re-orders the live homepage sections and adds five new ones, in the
   order agreed on 8 Dec 2026:

     1  Category pills            (live section, unchanged)
     2  Hero                      (live section, unchanged)
     3  Bundle sale band          NEW
     4  Limited-time bundles      NEW  product row
     5  Shop by category          (live "Everything for a Softer Night")
     6  Best sellers              (live "Our Most Loved Pieces")
     7  Shop by fabric | colour   NEW  switch; both tabs are swipe rows
     8  Jacquard                  NEW  film on top (placeholder image),
                                       4 products in a swipe row below
     9  All Season Blankets       NEW  stack photo; tap a blanket to open it
     …  the remaining live sections, in their live order, minus the
        brand video and "Shop The Look"; Instagram as an endless strip

   Runs on the homepage only, and never in the "Before" view
   (?v=before). Phones and desktop get the same sections (desktop added
   9 Dec); desktop lays them out wider, with arrows on the swipe rows. Prices and names were read from the live
   store on 8 Dec 2026; links to bundles and products go to the store.
   ===================================================================== */
(function () {
  "use strict";
  if (/[?&]v=before/.test(location.search)) return;
  // The page picker switches the season by the address's ending
  // (#newyear / #holiday); a new ending alone doesn't reload the page.
  window.addEventListener("hashchange", function () {
    if (/^#(newyear|holiday)$/.test(location.hash)) location.reload();
  });
  // Desktop (750px and up) builds the same sections; a few phone-only
  // fixes (slider widths, the one-review slider) are skipped there.
  var DESK = !matchMedia("(max-width: 749px)").matches;

  // ?v=pro = the "Improved" version: your layout plus Claude's
  // recommendations (see improve() below and the viewer's notes panel).
  var PRO = true;

  var STORE = location.origin;          // the store or its theme preview
  var CDN = STORE + "/cdn/shop/files/";
  // Store pages that have a local copy in this mockup (written by build.py).
  var LOCAL = window.TM_LOCAL || [];

  function link(path) {                 // homepage is store/index.html
    var clean = path.split("?")[0];
    return LOCAL.indexOf(clean) >= 0 ? clean.slice(1) + "/" : STORE + path;
  }
  function img(file, w) { return CDN + file + "?width=" + (w || 600); }
  function money(n) { return "$" + n.toFixed(2); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ---------------- data (from the live store, 8 Dec 2026) ---------- */
  var P1200 = "/products/threadmill-luxury-supima-cotton-sheets-1200-thread-count-soft-100-cotton-4-pc-bed-sheets-set-king-size-5-star-hotel-quality-with-elasticized-deep-pocket";
  var P1000 = "/products/threadmill-1000-thread-count-supima-cotton-sheets";
  var P800 = "/products/threadmill-800-tc-cotton-sheets";
  var PBAM = "/products/threadmill-home-linen-400-threadcount-100-viscose-made-from-bamboo-sheet-sets";
  var PEGY = "/products/threadmill-egyptian-cotton-sheets-for-king-size-bed-100-certified-egyptian-cotton-king-bed-sheets-set-snug-fit-elastic-deep-pocket-king-sheets-soft-breathable-all-season-solid-sateen-white";
  var PORG = "/products/threadmill-organic-cotton-300-thread-count-sheets";

  // One bundle per sheet type, mixing the pairings so the row isn't six
  // near-identical herringbone shots.
  var BUNDLES = [
    { name: "1200 TC Supima Sheet Set + Coverlet", reg: 284.97, now: 213.72,
      img: "coverletArtboard_2.jpg", href: P1200 + "?view=bundle&bundle=1200-tc-coverlet" },
    { name: "1000 TC Supima Sheet Set + Waffle Blanket", reg: 239.97, now: 179.97,
      img: "1000_waffleArtboard_2.jpg", href: P1000 + "?view=bundle&bundle=1000-tc-sheet-set-and-waffle-blanket-bundle" },
    { name: "800 TC Sateen Sheet Set + Herringbone Blanket", reg: 177.97, now: 133.47,
      img: "sdArtboard_1.jpg", href: P800 + "?view=bundle&bundle=800-tc-sheet-set-and-herringbone-blanket-bundle" },
    { name: "Egyptian Cotton Sheet Set + Herringbone Blanket", reg: 140.97, now: 105.72,
      img: "DFVArtboard_3.jpg", href: PEGY + "?view=bundle&bundle=egyptian-cotton-sheetset-bundle" },
    { name: "Bamboo Sheet Set + Muslin Blanket", reg: 78.98, now: 59.23,
      img: "BAMBOOArtboard_2_a2497b6d-4018-4a48-9bb1-955eceaefc84.jpg", href: PBAM + "?view=bundle&bundle=bamboo-sheet-set-and-muslin-blanket-bundle" },
    { name: "Organic Percale Sheet Set + Coverlet", reg: 141.97, now: 106.47,
      img: "ORGORGANIC_copy_3.jpg", href: PORG + "?view=bundle&bundle=organic-cotton-sheet-set-and-coverlet-bundle" }
  ];

  // Boll & Branch "Shop by fabric" pattern: a feel tag on the photo, then
  // name and one line. Tags and lines use the store's own product claims.
  // Photos: the live homepage's own "Find Your Fiber" set (one portrait
  // photo per fabric, 500 x 670), shown whole, at the user's request.
  var FABRICS = [
    { name: "Supima Cotton", tag: "Dense & weighty",
      text: "Rare American Supima, woven ultra-dense for a premium heft.",
      img: "fabric-1-supima-cotton-with-logo_d128737a-a65e-4d80-9253-72b89ffdbaaf.png", href: "/pages/supima" },
    { name: "Egyptian Cotton", tag: "Silky smooth",
      text: "Long-staple Egyptian cotton in a sateen weave with a soft sheen.",
      img: "fabric-3-egyptian-cotton-with-seal_af78529b-1933-4154-af93-010f228c2cd3.png", href: "/pages/egyptian-cotton" },
    { name: "Bamboo", tag: "Cool & silky",
      text: "A natural luminous finish that stays cool against the skin all night.",
      img: "fabric-2-bamboo_76c0e13b-4618-45ac-9e09-c479eeb0ab67.png", href: "/pages/bamboo-sheet-sets" },
    { name: "Organic Percale", tag: "Cool & crisp",
      text: "Certified organic cotton in a light, breathable percale weave.",
      img: "fabric-4-organic-with-gots-logo_95d0849f-fde9-440b-97b8-91d5f31b8db6.png", href: "/pages/organic-cotton-sheet" },
    { name: "Cotton Sateen", tag: "Buttery soft",
      text: "800 thread count long-staple cotton, smooth and breathable.",
      img: "fabric-5-100-percent-cotton_11e83ac2-5b3e-4251-8137-cc8dfed03932.png", href: "/pages/cotton-sheets" }
  ];

  var JACQUARD = [
    { name: "Cadence Sheet Set", sub: "Egyptian cotton", price: 62.99,
      img: "Artboard_2.png", href: PEGY },
    { name: "Celine Sheet Set", sub: "800 TC cotton sateen", price: 87.99,
      img: "SAGE_8cc15089-9f53-43a1-aa83-a4cb5f07853a.png", href: P800 },
    { name: "Classic Coverlet", sub: "100% cotton jacquard", price: 57.99,
      img: "BEIGE_076a2885-fb30-47c0-9bb5-dff12089a349.png", href: "/products/threadmill-coverlet" },
    { name: "Aster Coverlet", sub: "100% cotton jacquard", price: 57.99,
      img: "BLUE_b339e060-ba2e-4727-8555-13ed598d2d18.png", href: "/products/threadmill-coverlet" }
  ];

  // Top to bottom, as in the stacked-blanket photo. `y` = centre of each
  // blanket in that photo (% of its height). Tapping a blanket opens that
  // colour on the store (Queen; Paprika is only sold in Twin).
  var STACK_PHOTO = (window.TM_ASSETS || "") + "tm-home-blanket-stack.jpg";
  var BLANKET_HREF = STORE + "/products/threadmill-100-cotton-blankets?variant=";
  // From the store's product data (/products/threadmill-100-cotton-blankets.js,
  // 8 Dec). y = middle of that blanket in the stack photo (% from top).
  // sizes: [size, variant id, price]. Paprika is sold in Twin only.
  var BLANKETS = [
    { color: "Light Blue", img: "LBLUE.png", y: 10, variant: "43105184874705", hex: "#a8c8cd",
      imgs: ["LBLUE.png", "2_57695d0c-e226-41bc-a0eb-edd766e65130.png"],
      sizes: [["King", "43105184841937", 81.99], ["Queen", "43105184874705", 79.99], ["Twin", "43105184907473", 61.99]] },
    { color: "Sage Green", img: "SAGE_1e1d2a3e-4696-48b8-80a5-9c5bc5f96f1d.png", y: 32, variant: "43105186316497", hex: "#9dab88",
      imgs: ["SAGE_1e1d2a3e-4696-48b8-80a5-9c5bc5f96f1d.png", "2_6175cd63-b2af-46b5-92ea-5586bf9d8248.png"],
      sizes: [["King", "43105186283729", 81.99], ["Queen", "43105186316497", 79.99], ["Twin", "43105186349265", 61.99]] },
    { color: "Vanilla Cream", img: "VANILLA_CREAM.png", y: 54, variant: "43105186021585", hex: "#e4d9c2",
      imgs: ["VANILLA_CREAM.png", "2_d1c15861-9dfb-4c3a-a68e-41f79d5a94c4.png"],
      sizes: [["King", "43105185988817", 69.99], ["Queen", "43105186021585", 79.99], ["Twin", "43105186054353", 49.99]] },
    { color: "Paprika", img: "PAPRIKA_7336b766-e005-451b-a61e-215dc1aee086.png", y: 86, variant: "43105186250961", hex: "#b5563e",
      imgs: ["PAPRIKA_7336b766-e005-451b-a61e-215dc1aee086.png", "Untitled-12.png"],
      sizes: [["Twin", "43105186250961", 49.99]] }
  ];
  var BLANKET_WEAVE = "Fabric_detail_a44bb717-cf31-4cb0-b90b-6c211df518b9.png";

  /* ---------------- helpers ---------------------------------------- */
  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function sec(suffix) {
    return document.querySelector('[id^="shopify-section-"][id$="__' + suffix + '"]');
  }
  function head(title, sub) {
    return '<div class="tmh-head"><h2 class="tmh-title">' + esc(title) + "</h2>" +
      (sub ? '<p class="tmh-sub">' + esc(sub) + "</p>" : "") + "</div>";
  }

  /* ---------------- 3. sale band ------------------------------------ */
  // Gift box: square lines and a two-triangle bow (no curves, per the brand).
  var GIFT_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="miter" stroke-linecap="square"><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8 8.5 4.5 7 7.5zM12 8l3.5-3.5L17 7.5z"/></svg>';
  // The season (25 Dec): "newyear" = the New Year Sale option (user: from
  // 26 Dec). The mockup's head script sets it from the page picker; on the
  // store the snippet does (TM_CHOICE.season). Every page uses one code.
  var NY = window.TM_SEASON === "newyear";
  var PROMO = window.TM_PROMO || "HOLIDAY20";
  // A spark of four short straight rays (no curves), for the New Year chip.
  var SPARK_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/></svg>';

  // Sale band (8 Dec): the same dark brown as the announcement bar. Three
  // real offers side by side (20% sitewide, up to 25% on bundles, free US
  // shipping) with the numbers large, then the promo code with
  // a Copy button and a Shop now button. No "limited time" line.
  function saleBand() {
    var band = el(
      '<section class="tmh-band" aria-label="' + (NY ? "New Year sale" : "Holiday sale") + '">' +
      '<ul class="tmh-band__offers" role="list">' +
        // 20% needs the code (store: "20% off sitewide, use code HOLIDAY20
        // at check out"), so the cell says so and the fine print repeats it.
        '<li><b>20% off</b><span>With code</span></li>' +
        '<li><b>Up to 25%</b><span>off bundles</span></li>' +
        // There is no gift offer; free shipping is real (product pages:
        // "Free standard shipping on all US orders, no minimum").
        '<li><b>Free</b><span>US shipping</span></li>' +
      "</ul>" +
      '<div class="tmh-band__actions">' +
        '<div class="tmh-band__code"><span class="tmh-band__code-l">Code</span>' +
          '<b class="tmh-band__code-v">' + PROMO + "</b>" +
          '<button type="button" class="tmh-band__copy">Copy</button></div>' +
        '<a class="tmh-band__shop" href="' + link("/pages/bedding") + '">Shop now</a>' +
      "</div>" +
      '<p class="tmh-band__note">Enter <b>' + PROMO + '</b> at checkout for 20% off sitewide.</p>' +
      '<p class="tmh-sr" aria-live="polite"></p></section>');
    var btn = band.querySelector(".tmh-band__copy"), say = band.querySelector(".tmh-sr");
    btn.addEventListener("click", function () {
      copyText(PROMO).then(function (ok) {
        btn.textContent = ok ? "Copied ✓" : "Copy failed";
        say.textContent = ok ? "Code " + PROMO + " copied" : "";
        band.classList.toggle("is-copied", ok);
        clearTimeout(btn._t);
        btn._t = setTimeout(function () { btn.textContent = "Copy"; band.classList.remove("is-copied"); }, 2200);
      });
    });
    return band;
  }
  // Clipboard API where allowed; inside the viewer's iframes it can be
  // blocked, so fall back to the old select-and-copy.
  function copyText(t) {
    function legacy() {
      var ta = document.createElement("textarea");
      ta.value = t; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove(); return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return legacy(); });
    }
    return Promise.resolve(legacy());
  }

  /* ---------------- New Year (25 Dec) ------------------------------
     From the competitor research: their January sales are calm, one
     named event and one offer, with "fresh start" and "comfort" stories
     (Boll & Branch's Winter Event, Brooklinen's Comfort Sale); none uses
     confetti. Ours: "The New Year Sale", 20% off with NEWYEAR20, no end
     date (user 25 Dec), a sunlit bed in the hero, and "Rest Is the
     Resolution": the year's one promise, shopped by how you sleep. */
  var NY_PHOTO = (window.TM_ASSETS || "") + "tm-about-life-sunbed.jpg";   // the store's own sunlit bed
  var NY_BAR = "The New Year Sale | 20% off sitewide with code " + PROMO;

  // Every page: the announcement bar tells the same sale.
  function seasonBar() {
    if (!NY) return;
    [].forEach.call(document.querySelectorAll(".announcement-bar p"), function (p) {
      if (/HOLIDAY|sale/i.test(p.textContent)) p.textContent = NY_BAR;
    });
  }

  // The theme's own hero, kept (its sizes and overlay), with the New
  // Year photo and words. The button goes to the sheets.
  function nyHero(hero) {
    var im = hero.querySelector("img");
    if (im) {
      im.removeAttribute("srcset"); im.removeAttribute("sizes");
      im.src = NY_PHOTO;
      im.alt = "A freshly made white bed in morning sunlight";
      im.style.objectPosition = DESK ? "50% 62%" : "38% 70%";
    }
    var set = function (q, t) { var n = hero.querySelector(q); if (n) n.textContent = t; };
    set(".holiday-hero-badge", "20% off with code " + PROMO);
    set(".hero__subheading", "Start the year softer.");
    set(".hero__heading-line", "New Year, New Sheets");
    var b = hero.querySelector("a.button");
    if (b) { b.textContent = "Shop Sheets"; b.href = link("/collections/sheets"); }
    hero.classList.add("tmh-ny-hero");
  }

  // Rest Is the Resolution: the three ways to sleep, as on the Sheet Sets
  // page (sleep word, feel, weight), each with its thread counts as
  // squares that open that set. Feel words and weights are the sheets
  // page's own (TC_INFO); never "Heavyweight".
  var REST = [
    { w: "Sleeps cool", f: "Crisp, silky, breathable", wt: "Lightweight", n: 1,
      tc: [[300, "/products/threadmill-100-cotton-sheets-for-king-size-bed-300-thread-count-king-bed-sheets-set-with-16-deep-pocket-sateen-weave-4-piece-bedding-set-with-cooling-effect-white"],
           [400, PEGY]] },
    { w: "All-season", f: "Soft, smooth, plush", wt: "Midweight", n: 2,
      tc: [[600, "/products/threadmill-600-thread-count-sheets"],
           [656, "/products/threadmill-american-supima-king-size-sheets-set-656-thread-count-4-piece-luxury-bed-sheets-for-king-size-mattress-5-star-hotel-quality-sheets-with-elasticized-extra-deep-pocket-white-sheets"],
           [800, P800]] },
    { w: "Sleeps warm", f: "Velvety, dense, cocooning", wt: "Cocooning", n: 3,
      tc: [[1000, P1000], [1200, P1200]] }
  ];
  function resolution() {
    var rows = REST.map(function (r) {
      return '<li class="tmh-rest__row"><div class="tmh-rest__txt"><b class="tmh-rest__w">' + r.w + "</b>" +
        '<span class="tmh-rest__f">' + r.f + "</span>" +
        '<span class="tmh-rest__wt"><span>' + r.wt + '</span><i style="--n:' + r.n + '"></i></span></div>' +
        '<ul class="tmh-rest__tcs" role="list">' + r.tc.map(function (t) {
          return '<li><a href="' + link(t[1]) + '" aria-label="' + t[0] + " thread count, " + r.w + '">' + t[0] + "</a></li>";
        }).join("") + "</ul></li>";
    }).join("");
    return el(
      '<section class="tmh tmh-rest">' +
      '<p class="tmh-rest__eye">The New Year Sale</p>' +
      head("Rest Is the Resolution", "The one promise worth keeping. Start with how you sleep.") +
      '<ul class="tmh-rest__list" role="list">' + rows + "</ul>" +
      '<div class="tmh-foot"><a class="tmh-btn" href="' + link("/collections/sheets") + '">Shop all sheet sets</a></div>' +
      "</section>");
  }

  /* ---------------- 4. bundles row --------------------------------- */
  function bundles() {
    var cards = BUNDLES.map(function (b) {
      var pct = Math.round((1 - b.now / b.reg) * 100);
      return '<li class="tmh-card"><a href="' + link(b.href) + '">' +
        '<span class="tmh-card__media"><img loading="lazy" alt="" src="' + img(b.img, 600) + '">' +
        '<span class="tmh-badge">Save ' + (PRO ? "$" + Math.round(b.reg - b.now) + " · " + pct + "% off" : pct + "%") + "</span></span>" +
        '<span class="tmh-card__name">' + esc(b.name) + "</span>" +
        '<span class="tmh-card__price">From <b>' + money(b.now) + "</b> <s>" + money(b.reg) + "</s></span>" +
        "</a></li>";
    }).join("");
    return el(
      '<section class="tmh tmh-bundles">' +
      head(NY ? "New Year Bundles" : "Limited-Time Bundles", "Sheets plus a blanket or coverlet, for less than buying them apart.") +
      '<ul class="tmh-row" role="list">' + cards + "</ul>" +
      '<div class="tmh-foot"><a class="tmh-btn" href="' + link("/pages/bundles") + '">Shop all bundles</a></div>' +
      "</section>");
  }

  /* ---------------- 7. shop by fabric | colour ---------------------
     Fabric tab: a swipe row in the Boll & Branch style (close-up of the
     cloth, feel tag, name, one line). Colour tab: the live "Shop by
     Color" section, which is already a swipe row. */
  /* Shop by colour: the store's eight tabs (Holiday Picks + 7 colours)
     scrolled sideways as dot-and-name pills. Here they fit one line:
     "Holiday" as a text chip, each colour as a plain square swatch, and
     the chosen colour named underneath. The theme's own tab buttons are
     kept, so its filtering still works; only their look changes. */
  function swatchTabs(sec) {
    var bar = sec.querySelector(".holiday-colors__tabs");
    if (!bar) return;
    var tabs = [].slice.call(bar.querySelectorAll('[role="tab"]'));
    tabs.forEach(function (t, i) {
      var name = t.textContent.trim();
      t.setAttribute("aria-label", name);
      t.setAttribute("title", name);
      if (i === 0) {
        t.classList.add("tmh-sw-chip");
        // a gift-box icon instead of a colour dot (it is not a colour),
        // and a shorter label so all eight fit one line
        var dot = t.querySelector(".holiday-colors__dot");
        var gift = el(NY ? SPARK_ICON : GIFT_ICON); gift.setAttribute("class", "tmh-sw-gift");
        if (dot) dot.parentNode.replaceChild(gift, dot); else t.insertBefore(gift, t.firstChild);
        [].forEach.call(t.childNodes, function (n) {
          if (n.nodeType === 3 && n.textContent.trim()) n.textContent = NY ? "New Year" : "Holiday";
        });
      } else {
        t.classList.add("tmh-sw");
      }
    });
    bar.classList.add("tmh-swatches");
    var cap = el('<p class="tmh-sw-cap" aria-live="polite"></p>');
    bar.parentNode.insertBefore(cap, bar.nextSibling);
    var update = function () {
      var on = bar.querySelector('[role="tab"][aria-selected="true"]') || tabs[0];
      cap.innerHTML = on === tabs[0] ? (NY ? "<b>New Year Picks</b>" : "<b>Holiday Picks</b>") : "Colour: <b>" + esc(on.getAttribute("aria-label")) + "</b>";
    };
    bar.addEventListener("click", function () { setTimeout(update, 0); });
    bar.addEventListener("keyup", function () { setTimeout(update, 0); });
    update();
  }

  function fabricColour(colourSection) {
    var cards = FABRICS.map(function (f) {
      return '<li class="tmh-fab"><a href="' + link(f.href) + '">' +
        '<span class="tmh-fab__media"><img loading="lazy" alt="' + esc(f.name) + ' sheets" src="' + img(f.img, 800) + '">' +
        '<span class="tmh-fab__tag">' + esc(f.tag) + "</span></span>" +
        '<span class="tmh-fab__name">' + esc(f.name) + "</span>" +
        '<span class="tmh-fab__text">' + esc(f.text) + "</span>" +
        '<span class="tmh-fab__shop">Shop now</span></a></li>';
    }).join("");
    var s = el(
      '<section class="tmh tmh-switch">' +
      head("Find Your Bedding", "Shop by how it feels, or by the colour you love.") +
      '<div class="tmh-seg" role="tablist">' +
      '<button role="tab" aria-selected="true" data-tab="fabric">Shop by fabric</button>' +
      '<button role="tab" aria-selected="false" data-tab="colour">Shop by colour</button></div>' +
      '<div class="tmh-panel" data-panel="fabric"><ul class="tmh-row tmh-row--fab" role="list">' + cards + "</ul></div>" +
      '<div class="tmh-panel" data-panel="colour" hidden></div></section>');
    if (colourSection) {
      s.querySelector('[data-panel="colour"]').appendChild(colourSection);
      swatchTabs(colourSection);
    }
    s.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tab]");
      if (!b) return;
      s.querySelectorAll("[data-tab]").forEach(function (x) {
        x.setAttribute("aria-selected", String(x === b));
      });
      s.querySelectorAll("[data-panel]").forEach(function (p) {
        p.hidden = p.getAttribute("data-panel") !== b.getAttribute("data-tab");
      });
      // Sliders inside a hidden panel measured 0px wide; let them re-measure.
      window.dispatchEvent(new Event("resize"));
    });
    return s;
  }

  /* ---------------- 8. jacquard: film on top, products below ------- */
  function jacquard() {
    var cards = JACQUARD.map(function (p) {
      return '<li class="tmh-card"><a href="' + link(p.href) + '">' +
        '<span class="tmh-card__media"><img loading="lazy" alt="" src="' + img(p.img, 600) + '"></span>' +
        '<span class="tmh-card__name">' + esc(p.name) + "</span>" +
        '<span class="tmh-card__meta">' + esc(p.sub) + "</span>" +
        '<span class="tmh-card__price">' + money(p.price) + "</span></a></li>";
    }).join("");
    return el(
      '<section class="tmh tmh-jacquard">' +
      head("Jacquard, Woven with Intention", "Patterns woven into the cloth, not printed on it.") +
      '<a class="tmh-film" href="' + link("/collections/jacquard-sheets") + '">' +
      '<img loading="lazy" alt="Jacquard sheets on a bed" src="' + img("DSC00239.jpg", 1000) + '">' +
      '<span class="tmh-film__play" aria-hidden="true"></span>' +
      '<span class="tmh-film__tag">Film coming soon</span>' +
      '<span class="tmh-film__cta">Shop jacquard</span></a>' +
      '<ul class="tmh-row tmh-row--jac" role="list">' + cards + "</ul></section>");
  }

  /* ---------------- blanket quick view (bottom sheet) --------------
     Tapping a blanket in the stack opens just that blanket over the
     page: photos, colour, size, price, add to bag. No page change, so
     the shopper keeps their place on the homepage. */
  var QV = null, qvReturn = null;
  function quickView(i, from) {
    if (!QV) {
      QV = el(
        '<div class="tmh-qv" hidden>' +
        '<div class="tmh-qv__scrim" data-close></div>' +
        '<div class="tmh-qv__sheet" role="dialog" aria-modal="true" aria-labelledby="tmh-qv-title">' +
        '<button class="tmh-qv__close" type="button" data-close aria-label="Close">\u2715</button>' +
        '<ul class="tmh-row tmh-qv__pics" role="list"></ul>' +
        '<div class="tmh-qv__body">' +
        '<p class="tmh-qv__eyebrow">All Season Blanket</p>' +
        '<h2 class="tmh-qv__title" id="tmh-qv-title">100% Cotton Herringbone Blanket</h2>' +
        '<p class="tmh-qv__price"></p>' +
        '<p class="tmh-qv__label">Colour: <b class="tmh-qv__colour"></b></p>' +
        '<div class="tmh-qv__swatches" role="radiogroup" aria-label="Colour">' +
        BLANKETS.map(function (b, k) {
          return '<button type="button" role="radio" class="tmh-qv__sw" data-c="' + k + '" aria-label="' + esc(b.color) + '" style="background:' + b.hex + '"></button>';
        }).join("") + "</div>" +
        '<p class="tmh-qv__label">Size: <b class="tmh-qv__size"></b></p>' +
        '<div class="tmh-qv__sizes" role="radiogroup" aria-label="Size"></div>' +
        '<button class="tmh-qv__add" type="button">Add to bag</button>' +
        '<p class="tmh-qv__note">Long-staple cotton in a midweight herringbone weave. OEKO-TEX\u00ae certified, breathable, and softer with every wash.</p>' +
        '<a class="tmh-qv__more" href="#">View full details</a>' +
        "</div></div></div>");
      document.body.appendChild(QV);
      QV.addEventListener("click", function (e) {
        if (e.target.closest("[data-close]")) closeQuickView();
        var sw = e.target.closest(".tmh-qv__sw");
        if (sw) fillQuickView(+sw.getAttribute("data-c"));
        var sz = e.target.closest(".tmh-qv__sz");
        if (sz && !sz.disabled) pickSize(+sz.getAttribute("data-s"));
        if (e.target.closest(".tmh-qv__add")) addToBag();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && QV && !QV.hidden) closeQuickView();
      });
    }
    qvReturn = from || null;
    fillQuickView(i);
    QV.hidden = false;
    document.documentElement.classList.add("tmh-qv-open");
    requestAnimationFrame(function () { QV.classList.add("is-open"); });
    QV.querySelector(".tmh-qv__close").focus({ preventScroll: true });
    window.dispatchEvent(new Event("resize"));     // lets the photo row get its line
  }
  var qvState = { c: 0, s: 0 };
  function fillQuickView(i) {
    var b = BLANKETS[i];
    qvState.c = i;
    var pics = b.imgs.concat([BLANKET_WEAVE]);
    QV.querySelector(".tmh-qv__pics").innerHTML = pics.map(function (f, k) {
      return '<li><img alt="' + (k === pics.length - 1 ? "Close-up of the herringbone weave" : esc(b.color) + " herringbone blanket") + '" src="' + img(f, 900) + '"></li>';
    }).join("");
    QV.querySelector(".tmh-qv__pics").scrollLeft = 0;
    QV.querySelector(".tmh-qv__colour").textContent = b.color;
    QV.querySelectorAll(".tmh-qv__sw").forEach(function (sw, k) {
      sw.setAttribute("aria-checked", k === i);
    });
    QV.querySelector(".tmh-qv__sizes").innerHTML = ["King", "Queen", "Twin"].map(function (name) {
      var k = -1;
      b.sizes.forEach(function (s, j) { if (s[0] === name) k = j; });
      return '<button type="button" role="radio" class="tmh-qv__sz" data-s="' + k + '"' + (k < 0 ? " disabled" : "") + ">" + name + "</button>";
    }).join("");
    var q = -1;
    b.sizes.forEach(function (s, j) { if (s[0] === "Queen") q = j; });
    pickSize(q < 0 ? 0 : q);
  }
  function pickSize(k) {
    var b = BLANKETS[qvState.c], s = b.sizes[k];
    qvState.s = k;
    QV.querySelector(".tmh-qv__size").textContent = s[0];
    QV.querySelector(".tmh-qv__price").textContent = money(s[2]);
    QV.querySelectorAll(".tmh-qv__sz").forEach(function (btn) {
      btn.setAttribute("aria-checked", +btn.getAttribute("data-s") === k);
    });
    QV.querySelector(".tmh-qv__more").href = BLANKET_HREF + s[1];
    var add = QV.querySelector(".tmh-qv__add");
    add.textContent = "Add to bag \u00b7 " + money(s[2]);
    add.classList.remove("is-done");
  }
  // On the real store this posts to /cart/add.js and the theme's cart
  // drawer opens. The mockup lives on another site and can't reach the
  // store's cart, so it confirms in place instead.
  function addToBag() {
    var b = BLANKETS[qvState.c], s = b.sizes[qvState.s];
    var add = QV.querySelector(".tmh-qv__add");
    var done = function () {
      add.textContent = "Added \u2713  " + b.color + ", " + s[0];
      add.classList.add("is-done");
    };
    if (location.origin === STORE) {
      fetch("/cart/add.js", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ id: +s[1], quantity: 1 }] }) }).then(done);
    } else done();
  }
  function closeQuickView() {
    QV.classList.remove("is-open");
    document.documentElement.classList.remove("tmh-qv-open");
    setTimeout(function () { QV.hidden = true; }, 250);
    if (qvReturn) qvReturn.focus({ preventScroll: true });
  }

  /* ---------------- 9. all season blankets: the stack -------------- */
  function blankets() {
    var hits = BLANKETS.map(function (b, i) {
      var top = i === 0 ? 0 : (BLANKETS[i - 1].y + b.y) / 2;
      var bottom = i === BLANKETS.length - 1 ? 100 : (b.y + BLANKETS[i + 1].y) / 2;
      return '<a class="tmh-hit" data-i="' + i + '" aria-haspopup="dialog" href="' + BLANKET_HREF + b.variant + '" style="top:' + top + "%;height:" + (bottom - top) + '%"' +
        '><span class="tmh-hit__label">' + esc(b.color) + ' <span aria-hidden="true">→</span></span>' +
        '<span class="tmh-sr"> herringbone blanket</span></a>';
    }).join("");
    // Until the stack photo is added, the product photos are stacked as
    // bands so the section still works.
    var bands = BLANKETS.map(function (b) {
      return '<span class="tmh-band-img" style="background-image:url(\'' + img(b.img, 700) + "')\"></span>";
    }).join("");
    var s = el(
      '<section class="tmh tmh-stack">' +
      // (desktop: the title block also carries a "Shop all" button, shown
      // beside the photo; phones hide it)
      head("All Season Blankets", "100% cotton herringbone. " + (DESK ? "Choose" : "Tap") + " a colour to shop it.")
        .replace(/<\/div>$/, '<a class="tmh-btn tmh-stack__all" href="' + link("/collections/blankets-coverlets") + '">Shop all blankets</a></div>') +
      '<div class="tmh-stack__pic"><img class="tmh-stack__photo" alt="Herringbone blankets stacked in four colours" src="' + STACK_PHOTO + '">' +
      '<span class="tmh-stack__bands" hidden>' + bands + "</span>" + hits + "</div></section>");
    // A tap opens that blanket in a quick view on this page; the link
    // stays as the fallback if scripts fail.
    s.querySelectorAll(".tmh-hit").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        quickView(+a.getAttribute("data-i"), a);
      });
    });
    var photo = s.querySelector(".tmh-stack__photo");
    photo.addEventListener("error", function () {
      photo.hidden = true;
      s.querySelector(".tmh-stack__bands").hidden = false;
    });
    return s;
  }

  /* ---------------- Instagram: continuous scroll -------------------
     The live posts, bigger than the last pass, drifting slowly left in an
     endless loop (the set is repeated once so the loop has no gap). A
     finger on the strip pauses it. Still for "reduce motion" users. */
  function instagram(section) {
    if (!section) return;
    var seen = {};
    var items = Array.prototype.slice.call(section.querySelectorAll(".swiper-slide")).map(function (sl) {
      var a = sl.querySelector("a[href]"), im = sl.querySelector("img");
      if (!a || !im || seen[a.href]) return "";        // skip empty/duplicate slides
      seen[a.href] = 1;
      var src = (im.getAttribute("src") || "").replace(/^\/\//, "https://").replace(/width=\d+/, "width=360");
      return '<li><a href="' + esc(a.getAttribute("href")) + '" target="_blank" rel="noopener">' +
        '<img loading="lazy" alt="' + esc(im.alt || "Threadmill on Instagram") + '" src="' + esc(src) + '"></a></li>';
    }).join("");
    if (!items) return;
    var strip = el('<div class="tmh-ig"><ul class="tmh-ig__track" role="list">' + items + items + "</ul></div>");
    var slider = section.querySelector("social-media-highlights-slider");
    if (slider) {
      slider.hidden = true;
      slider.parentNode.insertBefore(strip, slider.nextSibling);
    }
  }

  /* =================================================================
     IMPROVED VERSION (?v=pro) — on top of the agreed layout
     (P1 pinned pills removed at the user's request, 8 Dec)
     P2 shorter hero                       (CSS)
     P3 bundle badges: dollars and percent  (bundles())
     P4 compact 2 x 2 category grid
     (P5 review cards removed: the store's own review slider is kept as is, 8 Dec)
     (P6 "Why Threadmill" block removed at the user's request, 8 Dec)
     P7 journal as compact rows, three to a page, pages swipe sideways
     P8 no newsletter pop-up on arrival     (CSS)
     P9 one spacing rhythm, square corners  (CSS)
     ================================================================= */
  function categoryGrid(src) {
    var tiles = [];
    if (src) {
      src.querySelectorAll(".swiper-slide").forEach(function (c) {
        var a = c.querySelector("a[href]"), im = c.querySelector("img"),
            h = c.querySelector("h3, h2, .card__title, .h4, .h5");
        if (!a || !im || !h) return;
        var file = (im.getAttribute("src") || "").replace(/^.*\/files\//, "").replace(/\?.*/, "");
        if (tiles.some(function (x) { return x.t === h.textContent.trim(); })) return;
        tiles.push({ t: h.textContent.trim(), href: a.getAttribute("href"), img: img(file, 500) });
      });
    }
    tiles.push({ t: "Bundles", href: link("/pages/bundles"), img: img("HerringboneArtboard_2.jpg", 500) });
    return el(
      '<section class="tmh tmh-cats">' + head("Shop by Category") +
      '<ul class="tmh-cats__grid" role="list">' + tiles.slice(0, 4).map(function (x) {
        return '<li><a href="' + esc(x.href) + '"><span class="tmh-cats__img"><img loading="lazy" alt="" src="' + x.img + '"></span>' +
          '<span class="tmh-cats__name">' + esc(x.t) + '</span><span class="tmh-cats__shop">Shop now</span></a></li>';
      }).join("") + "</ul></section>");
  }

  function journal(src) {
    var seen = {}, rows = [];
    if (src) {
      src.querySelectorAll("article, .swiper-slide").forEach(function (c) {
        var a = c.querySelector("a[href]"), im = c.querySelector("img"),
            h = c.querySelector("h3, h2, .card__title, .h4, .h5");
        if (!a || !h || seen[a.href]) return;
        seen[a.href] = 1;
        var s = im ? (im.getAttribute("src") || "").replace(/^\/\//, "https://").replace(/width=\d+/, "width=" + (DESK ? 700 : 300)) : "";
        rows.push('<li><a href="' + esc(a.getAttribute("href")) + '"><span class="tmh-jr__img">' +
          (s ? '<img loading="lazy" alt="" src="' + esc(s) + '">' : "") + "</span>" +
          '<span class="tmh-jr__t">' + esc(h.textContent.trim()) + '</span></a></li>');
      });
    }
    if (!rows.length) return null;
    // Every article, three to a page; the pages sit side by side in one
    // swipe row (with the usual progress line under it), so the section
    // is no taller than three rows however many articles there are.
    var pages = [];
    for (var i = 0; i < rows.length; i += 3) {
      pages.push('<ul class="tmh-jr" role="list" aria-label="Articles ' + (i + 1) + "–" +
        Math.min(i + 3, rows.length) + " of " + rows.length + '">' + rows.slice(i, i + 3).join("") + "</ul>");
    }
    var box = el(
      '<section class="tmh tmh-journal">' + head("From the Journal") +
      '<div class="tmh-row tmh-row--jr">' + pages.join("") + "</div>" +
      '<div class="tmh-foot"><a class="tmh-btn" href="' + link("/blogs/news") + '">Visit the journal</a></div></section>');
    autoAdvance(box.querySelector(".tmh-row--jr"), ".tmh-jr", 5000);
    return box;
  }

  // Turns a snap row to its next page every `ms`, back to the first after
  // the last. Only while the row is on screen; it pauses while a finger,
  // mouse or keyboard is on it and for a while after the shopper swipes,
  // and it stays still for people who ask for reduced motion.
  function autoAdvance(row, item, ms) {
    if (!row || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var visible = false, held = false, quietUntil = 0;
    function pages() { return [].slice.call(row.querySelectorAll(item)); }
    function current() {
      var x = row.scrollLeft, best = 0, d = Infinity;
      pages().forEach(function (p, i) { var dd = Math.abs(p.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft) - x); if (dd < d) { d = dd; best = i; } });
      return best;
    }
    function go() {
      var ps = pages(); if (ps.length < 2) return;
      var next = (current() + 1) % ps.length;
      row.scrollTo({ left: ps[next].offsetLeft - ps[0].offsetLeft, behavior: "smooth" });
    }
    setInterval(function () {
      if (visible && !held && !document.hidden && Date.now() > quietUntil) go();
    }, ms);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.6 }).observe(row);
    } else visible = true;
    // Pause only for a finger (or click-drag) on the row and keyboard focus.
    // No hover pause: phones have no hover, and in the 3-phone viewer the
    // mouse usually rests on the phone, which froze it (8 Dec).
    ["pointerdown", "focusin"].forEach(function (e) { row.addEventListener(e, function () { held = true; }); });
    ["pointerup", "pointercancel", "focusout"].forEach(function (e) {
      row.addEventListener(e, function () { held = false; quietUntil = Date.now() + ms * 2; });
    });
    // a sideways trackpad swipe counts as the shopper taking over;
    // scrolling the page up or down over it does not
    row.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) quietUntil = Date.now() + ms * 2;
    }, { passive: true });
    settle(row);
  }

  // A smooth turn cut short (the page scrolled away mid-turn) could leave
  // a row resting between two pages, half a set showing (user, 10 Dec):
  // scroll-snap did not pull it back. Once the row has been still for a
  // moment, glide it to the nearest page or card start.
  function settle(row) {
    if (!row || row.tmhSettle) return;
    row.tmhSettle = true;
    var t = 0, down = false;                            // never pull it from under a finger
    ["pointerdown", "touchstart"].forEach(function (e) { row.addEventListener(e, function () { down = true; }, { passive: true }); });
    // on the window: a drag often ends with the pointer outside the row
    ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach(function (e) {
      window.addEventListener(e, function () { down = false; }, { passive: true });
    });
    function fix() {
      var kids = row.children; if (down || kids.length < 2) return;
      var x = row.scrollLeft, max = row.scrollWidth - row.clientWidth, base = kids[0].offsetLeft, best = 0, d = Infinity;
      if (x > max - 2) return;                           // at the end: already square
      [].forEach.call(kids, function (k) {
        var p = Math.min(k.offsetLeft - base, max), dd = Math.abs(p - x);
        if (dd < d) { d = dd; best = p; }
      });
      if (d > 2) row.scrollTo({ left: best, behavior: "smooth" });
    }
    row.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(fix, 250); }, { passive: true });
  }


  // The store's three promises (icons cloned from its trust section) plus
  // 30-day returns, as one quiet line of white icons on the brand brown:
  // no slider, no white cards. Wording follows the store's refund policy:
  // 30 days from delivery (refunds carry a $7.99 return fee; exchanges
  // and store credit don't), so it says "30-Day Returns", not "free".
  var RETURNS_ICON = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M4.5 7.5h8.25a4 4 0 0 1 0 8H7.5"/><path d="M7.5 4.5l-3 3 3 3"/></svg>';
  // Short labels: two words at most, so each fits one light line.
  function SHORT(t) {
    if (/solar/i.test(t)) return "Solar powered";
    if (/oeko/i.test(t)) return "OEKO-TEX®";
    if (/plastic/i.test(t)) return "Plastic free";
    return t;
  }
  function trustRow(src) {
    var items = [], seen = {};
    if (src) {
      src.querySelectorAll(".swiper-slide").forEach(function (sl) {
        var t = sl.innerText.trim().replace(/\s+/g, " "), v = sl.querySelector("svg");
        if (!t || !v || seen[t]) return;
        seen[t] = 1;
        items.push({ t: SHORT(t), icon: v.outerHTML });
      });
    }
    items.push({ t: "30-day returns", icon: RETURNS_ICON });
    return el(
      '<section class="tmh tmh-trust" aria-label="Our promises"><ul class="tmh-trust__row" role="list">' +
      items.map(function (x) {
        return '<li><span class="tmh-trust__icon">' + x.icon + '</span><span class="tmh-trust__t">' + esc(x.t) + "</span></li>";
      }).join("") + "</ul></section>");
  }

  // Changes the user asked for in both Your layout and Improved (8 Dec):
  // the journal as swipeable sets of three that turn on their own, and the
  // promises as one short row of white icons on brown.
  function shared() {
    var blog = sec("blog_articles_ThCgzt");
    if (blog) { var j = journal(blog); if (j) { blog.parentNode.insertBefore(j, blog); blog.hidden = true; } }
    var trust = sec("trust_indicators_CLHfhT");
    if (trust) trust.parentNode.insertBefore(trustRow(trust), trust);
    ["trust_indicators_CLHfhT", "spacing_mNpABa"].forEach(function (id) {
      var n = sec(id); if (n) n.hidden = true;
    });
  }

  function improve(main) {
    var cats = sec("carousel_PxHaya");
    if (cats) { cats.parentNode.insertBefore(categoryGrid(cats), cats); cats.hidden = true; }
    // (The journal in sets of three and the short trust row used to be
    // Improved-only; since 8 Dec both versions get them, in shared().)
    document.documentElement.classList.add("tmh-pro");
  }

  /* ---------------- assemble --------------------------------------- */
  /* ---------------- one gap between every section -------------------
     Each theme section brings its own padding, so the visible space
     between sections ran from 10px to 116px. This measures the gap from
     the last visible thing in one section to the first in the next and
     sets every gap to the same 64px (the user chose space, not colour or
     rules, to separate sections). Re-runs when sizes change, e.g. on the
     fabric / colour switch. Idempotent: it only adds the difference. */
  var GAP = DESK ? 96 : 64;           // desktop: the usual wider rhythm
  function contentBox(s) {
    var t = Infinity, b = -Infinity;
    s.querySelectorAll("img,svg,video,h1,h2,h3,h4,h5,p,a,span,button,li,.bb-progress").forEach(function (e) {
      if (!e.getClientRects().length) return;
      var r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      var cs = getComputedStyle(e);
      if (cs.visibility === "hidden" || cs.opacity === "0") return;
      if (r.top < t) t = r.top;
      if (r.bottom > b) b = r.bottom;
    });
    return { t: t, b: b };
  }
  function evenGaps(main) {
    var secs = [].filter.call(main.children, function (s) {
      return !s.hidden && s.offsetHeight > 0 && getComputedStyle(s).display !== "none";
    });
    var prev = null;
    secs.forEach(function (s) {
      if (s.classList.contains("tmh-band")) { prev = s; return; }     // band hugs the hero
      var box = contentBox(s);
      if (box.t === Infinity) { s.style.display = "none"; return; }     // empty spacer block
      if (prev && !s.querySelector(".section-hero-banner, .hero")) {
        var a = contentBox(prev), gap = box.t - a.b;
        if (Math.abs(gap - GAP) > 1) {
          var m = parseFloat(getComputedStyle(s).marginTop) || 0;
          s.style.setProperty("margin-top", (m + GAP - gap) + "px", "important");
        }
      }
      prev = s;
    });
  }
  function keepGapsEven(main) {
    var timer = 0, go = function () {
      clearTimeout(timer);
      timer = setTimeout(function () { evenGaps(main); }, 120);
    };
    go();
    window.addEventListener("load", go);
    window.addEventListener("resize", go);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 1500);
    setTimeout(go, 4000);
  }

  // Hamburger menu: add "About Us" after "Saving Bundles" (added 8 Dec).
  // Runs on every page, since the menu is in the shared header. Points at
  // the mockup's own copy of the page (found from where /store/ sits in
  // this page's address, so it works locally and on GitHub Pages alike),
  // or at the live page if the mockup has no copy.
  function menuAbout() {
    var list = document.querySelector(".slide-out-menu .primary-menu-panel > ul");
    if (!list || list.querySelector(".tmh-menu-about")) return;
    var root = location.pathname.split("/store/")[0] + "/store/";
    var href = LOCAL.indexOf("/pages/about-us") >= 0 ? root + "pages/about-us/" : STORE + "/pages/about-us";
    var li = el('<li class="tmh-menu-about"><a href="' + esc(href) + '" class="h4">About Us</a></li>');
    if (/pages\/about-us/.test(location.pathname)) li.firstChild.setAttribute("aria-current", "page");
    list.appendChild(li);
  }
  // Desktop header: the same "About Us" after "Saving Bundles" (9 Dec).
  function navAbout() {
    var last = document.querySelector('.header__nav-item[data-menu-item="Saving Bundles"]');
    if (!last || document.querySelector(".tmh-nav-about")) return;
    var root = location.pathname.split("/store/")[0] + "/store/";
    var href = LOCAL.indexOf("/pages/about-us") >= 0 ? root + "pages/about-us/" : STORE + "/pages/about-us";
    var li = el('<li class="header__nav-item tmh-nav-about" data-menu-item="About Us"><a href="' + esc(href) +
      '" class="header__nav-link text--link" title="About Us">About Us</a></li>');
    if (/pages\/about-us/.test(location.pathname)) li.firstChild.setAttribute("aria-current", "page");
    last.parentNode.insertBefore(li, last.nextSibling);
  }

  // Desktop: a mouse can't swipe, so each swipe row gets a square pair of
  // arrows at the right of its title. One click moves one screenful (the
  // row's visible width plus one gap), so it lands on the next card.
  function arrowSvg(d) {
    return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter"><path d="' +
      (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>';
  }
  function rowArrows(s) {
    var head = s.querySelector(".tmh-head"), row = s.querySelector(".tmh-row");
    if (!head || !row || head.querySelector(".tmh-arrows")) return;
    var box = el('<div class="tmh-arrows"><button type="button" class="tmh-arrow" aria-label="Previous">' + arrowSvg(-1) +
      '</button><button type="button" class="tmh-arrow" aria-label="Next">' + arrowSvg(1) + "</button></div>");
    var prev = box.children[0], next = box.children[1];
    function step(dir) {
      var cs = getComputedStyle(row);
      var w = row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + (parseFloat(cs.columnGap) || 0);
      row.scrollBy({ left: dir * w, behavior: "smooth" });
      row.dispatchEvent(new Event("pointerup"));     // counts as the shopper taking over (journal autoplay)
    }
    function sync() {
      var max = row.scrollWidth - row.clientWidth;
      prev.disabled = row.scrollLeft < 4;
      next.disabled = row.scrollLeft > max - 4;
    }
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    row.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    head.appendChild(box);
    dragRow(row);
    settle(row);
    sync(); setTimeout(sync, 600);
  }

  // Desktop rows (10 Dec): click and drag moves the row like a swipe, and
  // on release it goes on to the next card (or set of three) in the
  // direction of the drag; a drag never opens the card under the pointer.
  // Trackpads and shift + wheel already scroll the row natively.
  function dragRow(row) {
    var x0 = 0, s0 = 0, down = false, moved = false;
    row.classList.add("tmh-drag");
    row.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; x0 = e.clientX; s0 = row.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        row.style.scrollSnapType = "none";               // follow the pointer exactly
        row.style.scrollBehavior = "auto";
        row.classList.add("tmh-dragging");
      }
      if (moved) row.scrollLeft = s0 - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      if (!moved) return;
      row.classList.remove("tmh-dragging");
      row.style.scrollBehavior = "";
      var x = row.scrollLeft, max = row.scrollWidth - row.clientWidth, kids = row.children, to = s0;
      if (Math.abs(x - s0) > 20 && kids.length) {
        var base = kids[0].offsetLeft, fwd = x > s0;
        to = fwd ? max : 0;
        [].forEach.call(kids, function (k) {
          var p = Math.max(0, Math.min(k.offsetLeft - base, max));
          if (fwd && p >= x - 1 && p < to) to = p;
          if (!fwd && p <= x + 1 && p > to) to = p;
        });
      }
      row.scrollTo({ left: to, behavior: "smooth" });
      setTimeout(function () { row.style.scrollSnapType = ""; }, 450);
      row.dispatchEvent(new Event("pointerup"));         // the journal autoplay waits a while
      setTimeout(function () { moved = false; }, 0);
    });
    row.addEventListener("click", function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    row.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  // Customer reviews (the store's own slider): one review per screen,
  // nothing of its neighbours showing (user, 8 Dec). Each slide is the
  // full width with the margins as padding inside it (CSS), so Swiper's
  // step and the drawn slide always agree and every swipe lands square.
  function centreReviews() {
    var sw = document.querySelector('[id*="testimonials_CMyt3F"] .swiper');
    if (!sw) return;
    var tries = 0;
    (function apply() {
      var s = sw.swiper;
      if (!s) { if (++tries < 50) setTimeout(apply, 200); return; }
      sw.classList.add("tmh-rv-centred");
      s.params.slidesPerView = "auto";
      s.params.centeredSlides = false;
      s.params.spaceBetween = 0;
      s.params.breakpoints = undefined;
      s.slides.forEach(function (sl) { sl.style.marginRight = ""; sl.style.width = ""; });
      if (s.params.loop && s.loopDestroy) { s.loopDestroy(); s.loopCreate(); }
      s.update();
      if (s.slideToLoop) s.slideToLoop(0, 0); else s.slideTo(0, 0);
      window.dispatchEvent(new Event("resize"));     // let the scroll line re-measure
    })();
  }

  // Desktop reviews (9 Dec): the theme showed 3.2 reviews, so a sliver of
  // a fourth hung off the edge, the thing the phone fix removed. Exactly
  // three per view with a 40px gap, nothing peeking, text as on phones.
  function deskReviews() {
    var sw = document.querySelector('[id*="testimonials_CMyt3F"] .swiper');
    if (!sw) return;
    // The theme builds (and on resize rebuilds) this slider after us, so
    // look again a few times and after each resize; only a slider whose
    // settings have drifted is touched.
    function apply() {
      var s = sw.swiper;
      if (!s || s.destroyed || (s.params.slidesPerView === 3 && s.params.spaceBetween === 40)) return;
      sw.classList.add("tmh-rv-desk");
      // set on the saved copy too: Swiper re-applies its breakpoints from
      // originalParams on every resize, which put 3.2 back
      [s.params, s.originalParams].forEach(function (p) {
        if (!p) return;
        p.slidesPerView = 3; p.slidesPerGroup = 1; p.spaceBetween = 40; p.breakpoints = undefined;
      });
      s.currentBreakpoint = null;
      s.slides.forEach(function (sl) { sl.style.marginRight = ""; sl.style.width = ""; });
      if (s.params.loop && s.loopDestroy) { s.loopDestroy(); s.loopCreate(); }
      s.update();
      if (s.slideToLoop) s.slideToLoop(0, 0); else s.slideTo(0, 0);
    }
    [0, 300, 1000, 2500, 5000].forEach(function (t) { setTimeout(apply, t); });
    window.addEventListener("resize", function () { setTimeout(apply, 50); });
  }

  // Every card carousel from the theme (8 Dec). The mockup fixes each
  // card at 224px with a 12px CSS margin (threadmill-mobile.css), but the
  // theme's sliders were set for 1.1-1.3 cards per screen, or measured the
  // margin and then added their own 12px gap on top, so each swipe moved
  // the wrong distance and stopped part-way across a card. "auto" with no
  // extra gap makes Swiper measure the real cards: every stop lines up
  // with the 16px margin. Runs on every page; sliders start late, so it
  // looks again a few times. The reviews have their own centred set-up.
  var CARD_SLIDE = ".card-product-slider .swiper-slide, .card-slider .swiper-slide, " +
    ".section-carousel .swiper-slide, .card-product-slider__slide";
  function fitSliders() {
    [].forEach.call(document.querySelectorAll(".swiper"), function (el) {
      var s = el.swiper;
      if (!s || el.tmhFitted || el.classList.contains("card-slider--testimonials")) return;
      var first = s.slides && s.slides[0];
      if (!first || !first.matches(CARD_SLIDE)) return;
      el.tmhFitted = true;
      s.params.slidesPerView = "auto";
      s.params.spaceBetween = 0;                     // the CSS margin is the gap
      s.params.breakpoints = undefined;
      s.slides.forEach(function (sl) { sl.style.width = ""; sl.style.marginRight = ""; });
      if (s.params.loop && s.loopDestroy) { s.loopDestroy(); s.loopCreate(); }
      s.update();
    });
  }
  function fitSlidersSoon() {
    fitSliders();
    [300, 1000, 2500, 5000].forEach(function (t) { setTimeout(fitSliders, t); });
  }

  function run() {
    seasonBar();
    menuAbout();
    navAbout();
    if (!DESK) fitSlidersSoon();
    var hero = sec("1658995208ad05f95f");
    if (!hero) return;                       // not the homepage
    var main = hero.parentNode;
    var categories = sec("carousel_PxHaya");
    var bestsellers = sec("featured_products_4eL4yE");
    var colours = sec("holiday_shop_by_color_mjha39");

    if (NY) nyHero(hero);
    var order = [hero, saleBand(), NY ? resolution() : null, bundles(), categories, bestsellers,
      fabricColour(colours), jacquard(), blankets()];
    // A fixed marker after the hero: the section that follows the hero is
    // itself one of the sections being moved, so it can't be the anchor.
    var anchor = document.createComment("tmh-end");
    main.insertBefore(anchor, hero.nextSibling);
    order.forEach(function (node) {
      if (node && node !== hero) main.insertBefore(node, anchor);
    });
    // Hidden, not deleted, so the Before view and the store's scripts are
    // unaffected: the three replaced by new sections, plus the brand video
    // and "Shop The Look", which were cut on 8 Dec.
    ["featured_links_slider_7mmmTG", "dual_tiles_eNUY3b", "multitile_9KDHWV",
     "full_width_banner_JMAceU", "shop_the_look_rtepRL"].forEach(function (id) {
      var n = sec(id);
      if (n) n.hidden = true;
    });
    instagram(sec("social_media_highlights_EF7xqV"));
    if (DESK) deskReviews(); else centreReviews();
    shared();
    if (PRO) improve(main);
    if (DESK) [].forEach.call(document.querySelectorAll(".tmh-bundles, .tmh-switch, .tmh-journal"), rowArrows);
    document.documentElement.classList.add("tmh-on");
    keepGapsEven(main);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
