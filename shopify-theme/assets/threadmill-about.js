/* =====================================================================
   THREADMILL — phone About Us page (mockup, 9 Dec 2026)
   File: assets/threadmill-about.js       Styles: threadmill-about.css
   User, 9 Dec: "whats in the framework u put that in the improved and
   in framework u add the first ever long iteration we made". So:
     Framework change (default) = PART 1, the first long version,
         Direction A "The thread line", nine chapters (classes tml-).
         Restored from the build of 9 Dec before "dont want it this
         long"; Direction B is kept in the code but not shown.
     Improved (?v=pro)          = PART 2, the calm Allbirds-style story
         (10 Dec: people resting lead, mill as a proof panel; tma-).
     Before (?v=before)         = the live page.
   ===================================================================== */
/* ---------- PART 1: Framework change, the first long version ---------- */
(function () {
  "use strict";
  if (!/\/pages\/about-us/.test(location.pathname)) return;
  if (/[?&]v=before/.test(location.search)) return;
  if (!matchMedia("(max-width: 749px)").matches) return;

  var PRO = true;
  if (PRO) return;                       // Improved uses the short design below
  var STORE = location.origin;          // the store or its theme preview
  var LOCAL = window.TM_LOCAL || [];
  var BASE = location.pathname.split("/store/")[0];
  var IMG = (window.TM_ASSETS || "") + "tm-about-";

  function page(path) {                  // local copy if the mockup has one
    return LOCAL.indexOf(path) >= 0 ? BASE + "/store" + path + "/" : STORE + path;
  }
  function img(name, alt, cls) {
    return '<img src="' + IMG + name + '.jpg" alt="' + alt + '" loading="lazy" class="' + (cls || "") + '">';
  }
  function slot(label, cls) {           // where a photo the team sends will go
    return '<div class="tml-slot ' + (cls || "") + '" role="img" aria-label="' + label + ' (to come)"><span>' + label + "</span></div>";
  }

  var SHEETS = page("/collections/sheets");
  var SUPIMA = page("/products/threadmill-luxury-supima-cotton-sheets-1200-thread-count-soft-100-cotton-4-pc-bed-sheets-set-king-size-5-star-hotel-quality-with-elasticized-deep-pocket");
  var CONTACT = page("/pages/contact-us");

  var STAGES = [
    ["01", "Fibre", "Cotton is opened, cleaned and blended.", "fibre length and strength", "fibre"],
    ["02", "Spinning", "Spun into fine, even yarn.", "yarn strength and evenness", "spinning"],
    ["03", "Warping and sizing", "Thousands of yarns lined up for the loom.", "alignment and tension", "warping"],
    ["04", "Weaving", "Woven on air-jet looms into sateen and percale.", "weave and thread count", "weaving"],
    ["05", "Jacquard", "Patterns woven in, so they never fade.", "pattern repeat", "jacquard"],
    ["06", "Finishing", "Washed, dried and set for softness and size.", "colour and surface", "finishing"],
    ["07", "Cutting and sewing", "Cut and sewn in our own sewing hall.", "size and seams", "sewing"],
    ["08", "Embroidery", "Details stitched on multi-head machines.", "stitch quality", "embroidery"],
    ["09", "Inspection and packing", "Every piece looked over, packed without plastic.", "every piece", "packing"],
    ["10", "To your door", "Shipped straight to you, free across the US.", "your order", "stitch"]
  ];
  var RANGES = [
    ["Everyday", "300 Thread Count Cotton Sateen", "Sheet sets from $59.99", "range-everyday", SHEETS],
    ["Elevated", "Egyptian Cotton Sateen and Organic Percale", "Sheet sets from $76.99", "range-elevated", SHEETS],
    ["Luxury", "American Supima®︎ Cotton Sateen, 656 to 1200 thread count", "Sheet sets from $162.99", "range-luxury", SUPIMA]
  ];
  var ICON = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4"/><path d="M8 8h8v8H8z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 20c0-9 6-14 15-15-1 9-6 15-15 15z"/><path d="M5 20l7-7"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>'
  };

  function ranges() {
    return '<ul class="tml-ranges" role="list">' + RANGES.map(function (r) {
      return '<li><a href="' + r[4] + '">' + img(r[3], "Folded " + r[1] + " sheet set") +
        '<span class="tml-ranges__t"><span class="tml-eyebrow">' + r[0] + '</span><span class="tml-ranges__n">' + r[1] +
        '</span><span class="tml-ranges__p">' + r[2] + '</span><span class="tml-link">Shop ' + r[0] + "</span></span></a></li>";
    }).join("") + "</ul>";
  }
  function promises() {
    return '<section class="tmh tmh-trust tml-trust" aria-label="Our promises"><ul class="tmh-trust__row" role="list">' +
      [["sun", "Solar powered"], ["shield", "OEKO-TEX®︎"], ["leaf", "Plastic free"], ["back", "30-day returns"]].map(function (x) {
        return '<li><span class="tmh-trust__icon">' + ICON[x[0]] + '</span><span class="tmh-trust__t">' + x[1] + "</span></li>";
      }).join("") + "</ul></section>";
  }
  function buttons(dark) {
    return '<div class="tml-btns' + (dark ? " tml-btns--dark" : "") + '"><a class="tml-btn" href="' + SHEETS + '">Shop bedding</a>' +
      '<a class="tml-btn tml-btn--line" href="#tml-story">Read our story</a></div>';
  }

  /* ---------------- Direction A: the thread line ------------------- */
  function chapter(big, n, title, body, extra) {
    return '<article class="tml-ch"><span class="tml-ch__mark" aria-hidden="true"></span>' +
      '<p class="tml-ch__big">' + big + '</p><p class="tml-eyebrow">Chapter ' + n + '</p><h2 class="tml-h2">' + title + "</h2>" +
      body + (extra || "") + "</article>";
  }
  function quote(text, who) {
    return '<figure class="tml-quote"><blockquote>“' + text + '”</blockquote>' + (who ? "<figcaption>" + who + "</figcaption>" : "") + "</figure>";
  }
  function versionA() {
    var stages = '<ol class="tml-stages" role="list">' + STAGES.map(function (s) {
      return "<li>" + img(s[4], s[1]) + '<span class="tml-stages__row"><span class="tml-stages__n">' + s[0] +
        '</span><span class="tml-tag">Checked</span></span><h3>' + s[1] + "</h3><p>" + s[2] + "</p></li>";
    }).join("") + "</ol>";
    return '<div class="tml tml-a">' +
      '<section class="tml-hero">' + img("hero", "Jacquard looms weaving cloth in our mill", "tml-hero__img") +
        '<div class="tml-hero__in"><p class="tml-eyebrow">Our story</p><h1>We don’t buy our bedding. We make it.</h1>' +
        "<p>From the first fibre to your front door, every Threadmill piece is spun, woven, finished, sewn and checked in our own mill.</p>" +
        buttons() + "</div></section>" +
      '<section class="tml-name"><p class="tml-name__big">Thread + Mill</p><p>Our name is our promise: the thread and the mill, under one roof, in one company’s hands.</p></section>' +
      '<section class="tml-rail" id="tml-story">' +
        chapter("1990s", "01", "Where the thread begins",
          "<p>Our story starts in Southern India, where our parent mill, RB Wovens, opened a small spinning unit with four machines and a team from the local community.</p><p>Before we ever made a sheet, we learned to make the thread.</p>" +
          img("spinning-hall", "Rows of spinning frames in the mill", "tml-pic"),
          '<div class="tml-founder">' + slot("Founder portrait", "tml-founder__pic") +
            quote("[Founder quote: why the family started making cloth.]", "[Founder name], Founder") + "</div>") +
        chapter("30 years", "02", "Decades at the loom",
          "<p>Year by year the mill brought every stage of making cloth under one roof: weaving, then jacquard, then finishing, sewing and embroidery.</p><p>Today it makes bed and table linen for hotel and home brands in more than 10 countries.</p>" +
          img("loom-hall", "Air-jet looms in the weaving hall", "tml-pic") +
          '<dl class="tml-stats"><div><dt>80,000+</dt><dd>spindles</dd></div><div><dt>200+ tons</dt><dd>of yarn a month</dd></div><div><dt>6 million</dt><dd>metres of fabric a year</dd></div><div><dt>1.5 million</dt><dd>sheet sets a year</dd></div></dl>') +
        chapter("2017", "03", "Threadmill is born",
          "<p>Most bedding passes through agents, importers and several factories before it reaches you. Each adds a mark-up, and none answers for the whole sheet.</p><p>So in 2017 we started Threadmill: the mill’s own bedding, sold straight to your home, with nobody in between.</p>" +
          img("weave-closeup", "Close-up of Threadmill woven cotton", "tml-pic tml-pic--sq") +
          quote("[Founder quote: what we will never compromise on.]")) +
        chapter("1%", "04", "It starts with the fibre",
          "<p>Great sheets begin long before the loom. We choose every fibre ourselves, because longer fibres make smoother, stronger cloth.</p>" +
          '<ul class="tml-list" role="list"><li><b>Supima®︎ cotton.</b> American-grown, extra-long staple, less than 1% of the world’s cotton. In our 656, 1000 and 1200 thread count sateen.</li>' +
          "<li><b>Egyptian cotton.</b> For silky sateen.</li><li><b>Organic cotton.</b> For crisp percale.</li><li><b>Cotton and viscose from bamboo.</b> For cooling sheets and blankets.</li></ul>" +
          img("fibre", "Raw cotton being opened and cleaned", "tml-pic")) +
        chapter("10 stages", "05", "Follow the thread",
          "<p>From sourcing to delivery, every stage happens in our hands. Nothing moves on until it has been checked.</p>" + stages +
          '<div class="tml-box"><h3 class="tml-h3">Tested at every stage</h3><dl class="tml-tests">' +
          "<div><dt>Yarn</dt><dd>Strength and evenness</dd></div><div><dt>Cloth</dt><dd>Weave, thread count and surface, with digital defect detection</dd></div>" +
          "<div><dt>Colour</dt><dd>Matched to the standard, batch after batch</dd></div><div><dt>Finished piece</dt><dd>Size and stitching, before it is packed</dd></div>" +
          "<div><dt>Independent</dt><dd>OEKO-TEX®︎ tested for harmful substances</dd></div></dl></div>") +
        chapter("0 middlemen", "06", "Why it matters",
          '<p class="tml-small">A typical bedding brand</p><ol class="tml-chain" role="list"><li>Brand</li><li>Agent</li><li>Sewing factory</li><li>Weaving mill</li><li>Spinning mill</li></ol><p class="tml-note">Five companies. Quality checked at the end.</p>' +
          '<p class="tml-small tml-small--us">Threadmill</p><ol class="tml-chain tml-chain--us" role="list"><li>Fibre</li><li>Yarn</li><li>Cloth</li><li>Finished piece</li><li>Your door</li></ol><p class="tml-note tml-note--us">One company. Checked at every stage.</p>' +
          '<div class="tml-why"><div><h3>Fewer hand-offs</h3><p>Every hand-off is a chance for a mistake. We have none.</p></div><div><h3>One standard</h3><p>The people who spin the yarn answer to the same standard as the people who pack your box.</p></div><div><h3>An honest price</h3><p>No agents or importers taking a cut.</p></div></div>' +
          quote("[Founder quote: what we want you to feel on your first night.]")) +
        chapter("Solar", "07", "Made the right way",
          '<div class="tml-facts"><div>' + slot("Solar field photo") + "<h3>A solar-powered mill</h3><p>Our factory runs on clean power from its own solar field.</p></div>" +
          "<div>" + slot("Packaging photo") + "<h3>Zero plastic packaging</h3><p>Your order arrives with no single-use plastic.</p></div>" +
          "<div>" + img("finishing", "The fabric finishing line") + "<h3>A cleaner process</h3><p>Water recycled in finishing. Every stage on one site, so less shipping between factories.</p></div></div>") +
        chapter("Every range", "08", "For every home",
          "<p>The same mill, the same hand-picked fibres and the same tests, at every price.</p>" + ranges()) +
        chapter("Your bed", "09", "From our mill to your bed",
          img("bedroom", "A bed made with Threadmill linen", "tml-pic tml-pic--wide") +
          "<p>Thirty years of making cloth, ten stages in our own hands, one promise: the sheet you sleep on is the sheet we made.</p>" +
          slot("Founder signature", "tml-sign") +
          '<div class="tml-btns tml-btns--dark"><a class="tml-btn" href="' + SHEETS + '">Shop bedding</a><a class="tml-btn tml-btn--line" href="' + CONTACT + '">Contact us</a></div>') +
      "</section>" + promises() + "</div>";
  }

  /* ---------------- Direction B: three acts ------------------------ */
  function act(num, label, title, light) {
    return '<div class="tml-act' + (light ? " tml-act--light" : "") + '"><span class="tml-act__num" aria-hidden="true">' + num +
      '</span><p class="tml-eyebrow">' + label + '</p><h2 class="tml-h2">' + title + "</h2></div>";
  }
  function versionB() {
    var timeline = [
      ["1990s", "A small spinning unit opens in Southern India with four machines."],
      ["2002", "Weaving begins. The mill exports to the US and Europe."],
      ["2007", "Jacquard looms arrive, one of India’s largest wide-width setups."],
      ["2015", "The mill moves to renewable power and reuses its water."],
      ["2017", "Threadmill is born: the mill’s own bedding, sold straight to you."],
      ["Today", "30 years on, every stage still happens under one roof."]
    ];
    var compare = [
      ["Yarn", "Bought from a spinning mill", "Spun in our mill"],
      ["Cloth", "Bought from a weaving mill", "Woven in our mill"],
      ["Finishing", "Sent to a finishing house", "Finished in our mill"],
      ["Sewing", "A contract factory", "Our own sewing hall"],
      ["Checks", "Mostly at the end", "At all 10 stages"],
      ["Selling", "Agents and importers", "Straight to you"]
    ];
    return '<div class="tml tml-b">' +
      '<section class="tmb-hero"><div class="tmb-hero__in"><p class="tml-eyebrow">About Threadmill</p>' +
        "<h1>Made in our own mill, <em>from the first thread.</em></h1>" +
        "<p>For 30 years our mill has spun, woven and sewn linen for hotel and home brands around the world. Threadmill brings it straight to your bed.</p>" +
        buttons(true) + "</div>" + img("loom-hall", "Looms weaving cloth in our mill", "tmb-hero__img") +
        '<ul class="tmb-proof" role="list"><li><b>1990s</b>Making cloth since</li><li><b>1 mill</b>Spinning to sewing</li><li><b>10 stages</b>Each one checked</li><li><b>Solar</b>Powered, zero plastic</li></ul></section>' +
      '<section class="tmb-sec" id="tml-story">' + act("I", "Roots", "Thirty years at the loom") +
        '<ol class="tmb-time" role="list">' + timeline.map(function (t, i) {
          return '<li' + (i === 4 ? ' class="is-us"' : "") + "><b>" + t[0] + "</b><span>" + t[1] + "</span></li>";
        }).join("") + "</ol>" + img("spinning-hall", "The spinning hall", "tml-bleed") + "</section>" +
      '<section class="tmb-sec tmb-dark">' + slot("Founder portrait", "tmb-portrait") +
        '<p class="tml-eyebrow">Founder’s cut</p><h2 class="tml-h2">In the founder’s words</h2><p>[Founder name] has spent [number] years on the mill floor. Three things they want you to know.</p>' +
        '<div class="tmb-cuts">' +
        '<figure><figcaption>Cut 01 · Why we began</figcaption><blockquote>“[Why the mill began, in their own words.]”</blockquote></figure>' +
        '<figure><figcaption>Cut 02 · What we won’t compromise</figcaption><blockquote>“[The one standard we never bend.]”</blockquote></figure>' +
        '<figure><figcaption>Cut 03 · Why Threadmill</figcaption><blockquote>“[Why we started selling straight to homes in 2017.]”</blockquote></figure></div></section>' +
      '<section class="tmb-sec">' + act("II", "Making", "Ten stages. One mill. Checked at every step.") +
        "<p>From sourcing to your door, nothing leaves our hands, and nothing moves on until it passes its check.</p>" +
        '<div class="tmb-fibre">' + img("fibre", "Raw cotton being opened and cleaned") +
          '<p class="tmb-fibre__big">&lt;1%</p><h3 class="tml-h3">It starts with the fibre</h3>' +
          "<p>Our luxury sheets use Supima®︎ cotton: American-grown, extra-long staple, less than 1% of the world’s cotton. We also choose Egyptian cotton for sateen, organic cotton for percale, and cotton with viscose from bamboo for cooling sheets.</p></div>" +
        '<ol class="tmb-stages" role="list">' + STAGES.map(function (s) {
          return '<li><span class="tmb-stages__pic">' + img(s[4], s[1]) + '<span class="tmb-stages__n">' + s[0] + "</span></span><h3>" + s[1] + "</h3><p>" + s[2] +
            '</p><p class="tmb-check">' + ICON.tick + "<span><b>Checked:</b> " + s[3] + "</span></p></li>";
        }).join("") + "</ol>" +
        '<h3 class="tml-h3 tmb-cmp__t">No middleman, start to finish</h3><p>Every hand-off is a chance for a mistake. We don’t have any.</p>' +
        '<table class="tmb-cmp"><thead><tr><th scope="col">Stage</th><th scope="col">A typical brand</th><th scope="col">Threadmill</th></tr></thead><tbody>' +
        compare.map(function (c) { return '<tr><th scope="row">' + c[0] + "</th><td>" + c[1] + "</td><td>" + c[2] + "</td></tr>"; }).join("") +
        "</tbody></table></section>" +
      '<section class="tmb-sec tmb-sage">' + act("III", "Promise", "Good for your sleep, kinder to the planet", true) +
        '<div class="tml-facts"><div>' + slot("Solar field photo") + '<p class="tmb-fact">Solar</p><p>Our mill runs on clean power from its own solar field.</p></div>' +
        "<div>" + slot("Packaging photo") + '<p class="tmb-fact">Zero plastic</p><p>Every order ships in plastic-free packaging.</p></div>' +
        "<div>" + img("finishing", "The fabric finishing line") + '<p class="tmb-fact">One site</p><p>Every stage in one place: less shipping between factories, and water recycled in finishing.</p></div></div></section>' +
      '<section class="tmb-sec"><p class="tml-eyebrow">Every range</p><h2 class="tml-h2">Same mill. Same tests. Every price.</h2>' +
        "<p>Whichever sheet you choose, it was spun, woven, sewn and checked by the same people.</p>" + ranges() + "</section>" +
      '<section class="tmb-close">' + img("bedroom", "A bed made with Threadmill linen", "tml-hero__img") +
        '<div class="tml-hero__in"><h2>From our mill <em>to your bed.</em></h2><p>The sheet you sleep on is the sheet we made.</p>' +
        '<div class="tml-btns"><a class="tml-btn" href="' + SHEETS + '">Shop bedding</a><a class="tml-btn tml-btn--line" href="' + CONTACT + '">Contact us</a></div></div></section>' +
      promises() + "</div>";
  }

  function run() {
    var main = document.getElementById("MainContent");
    if (!main || main.querySelector(".tml, .tma")) return;
    // Hidden, not deleted, so the Before view and the store's scripts are unaffected.
    [].forEach.call(main.children, function (s) { s.hidden = true; });
    var wrap = document.createElement("div");
    wrap.innerHTML = versionA();
    main.insertBefore(wrap.firstChild, main.firstChild);
    document.documentElement.classList.add("tml-on");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();

/* ---------- PART 2: Improved, the calm Allbirds-style story ---------- */
/* =====================================================================
   THREADMILL — phone About Us page, Improved (?v=pro), 10 Dec 2026
   ---------------------------------------------------------------------
   User: "like this" (allbirds.com/pages/our-story), "very concise",
   "even more smoother"; theme "soft on you, kind to the earth", with
   sustainability given the best focus. A few big, calm moves:

     1  Opening       sunlit bed; "From Our Mill to Your Bed"
     2  Belief        one sentence: "the things closest to you deserve
                      the most care" (story pass 2: "content and story
                      should be better")
     3  Journey       four swipe slides: a few looms (1990s) → thirty
                      years weaving for other labels → one question →
                      Threadmill, today
     3b Our way       the difference, said quietly: spun, woven and sewn
                      ourselves, under one roof, thirty years; "all the
                      care goes in, and none of the markups"
     4  Soft on You   big photo, one line, four proofs
     5  Kind to the   the feature: tallest photo, one line, four proofs
        Earth         with icons
     5b Loved         real Judge.me reviews: 4.9 from 1,000+, across
                      every range (replaces the quality line)
     6  Founder       one quote, signed by hand
     8  Ranges        unchanged (user: retain)
     9  Close         unchanged (user: retain) "Sleep Well."
   Clean photo edges (no blur fades). Flow (user, like Boll & Branch's
   "World of" page): one warm voice; a linking line between each part,
   on a thin thread, so the story reads on.
   No paragraphs. Founder words are a draft; earth details to confirm.
   ===================================================================== */
(function () {
  "use strict";
  if (!/\/pages\/about-us/.test(location.pathname)) return;
  if (/[?&]v=before/.test(location.search)) return;
  if (!matchMedia("(max-width: 749px)").matches) return;

  var STORE = location.origin;          // the store or its theme preview
  var LOCAL = window.TM_LOCAL || [];
  var BASE = location.pathname.split("/store/")[0];
  var IMG = (window.TM_ASSETS || "") + "tm-about-";

  function page(path) {
    return LOCAL.indexOf(path) >= 0 ? BASE + "/store" + path + "/" : STORE + path;
  }
  function img(name, alt, cls, focus, zoom) {
    var st = focus ? ' style="object-position:' + focus + ";transform-origin:" + focus + (zoom > 1 ? ";transform:scale(" + zoom + ")" : "") + '"' : "";
    return '<img src="' + IMG + name + '.jpg" alt="' + alt + '"' + (cls ? ' class="' + cls + '"' : "") + st + (cls === "tma-hero__img" ? "" : ' loading="lazy"') + ">";
  }
  var SHEETS = page("/collections/sheets");
  var SUPIMA = page("/products/threadmill-luxury-supima-cotton-sheets-1200-thread-count-soft-100-cotton-4-pc-bed-sheets-set-king-size-5-star-hotel-quality-with-elasticized-deep-pocket");
  var THR = '<span class="tma-thr" aria-hidden="true"></span>';
  // two options (user 25 Dec): A (default) = pentagon chart + visual sustainability tiles,
  // B (#b) = circle chart + sustainability as a list
  var OPT = location.hash === "#b" ? "b" : location.hash === "#a" ? "a" : ((window.TM_CHOICE || {}).about || "a");

  // [when, line, photo, focus, zoom, warm]
  var JOURNEY = [
    ["The 1990s", "We start our mill", "weaving", "14% 70%", 1.35, 1],
    ["Thirty Years", "A lifetime at the loom", "stitch", "40% 50%", 1.15, 1],
    ["2017", "Threadmill is born, our own name on our own sheets", "life-sunbed", "50% 62%", 1, 0]
  ];
  // spec sheets: [label, value]
  // feeling tiles: [feeling, proof, photo, focus, alt]
  var SOFT = [
    ["Silky", "Long-staple cotton", "life-lounge", "40% 50%", "A woman resting on smooth sateen sheets"],
    ["Cool", "Breathable weaves", "weave-closeup", "60% 60%", "Close-up of a soft, breathable weave"],
    ["Snug", "Deep pockets", "life-read", "62% 50%", "A woman reading in a freshly made bed"],
    ["Gentle", "OEKO-TEX®︎ tested", "life-family", "44% 40%", "A mother and child under a soft blanket"]
  ];
  // [icon, proof]; solar share, water reuse and packing to confirm
  // earth tiles: [icon, word, line]
  var EARTH = [
    ["sun", "Sun-Powered", "Sunlight helps run our looms", "spinning-hall", "50% 40%", "Our sunlit spinning hall"],
    ["drop", "Water, Reused", "Recycled in our finishing", "finishing", "40% 50%", "Our fabric finishing line"],
    ["box", "Plastic-Free", "Paper and card, nothing more", "packing", "50% 55%", "Sheets being packed in paper at our mill"],
    ["roof", "One Roof", "Made in one place, fewer miles", "loom-hall", "55% 50%", "Looms weaving under one roof"]
  ];
  // Real Judge.me reviews from the store (mirrored 2 Dec 2026), quoted word
  // for word; overall 4.9 from 1,063 reviews across the four products.
  var REVIEWS = [
    ["They get softer after each washing. They are very comfortable.", "Steve G.", "800 TC Cotton Sheets"],
    ["Very comfortable. Cool. Breathable.", "Anson W.", "800 TC Cotton Sheets"],
    ["These are heavenly… soft as a cloud.", "Leni C.", "Supima®︎ Cotton Sheets"],
    ["I take my sleep very seriously. These sheets are worth it.", "Ashley P.", "Supima®︎ Cotton Sheets"]
  ];
  var ICON = {
    sun: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M11 11h10v10H11z"/><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8"/></svg>',
    box: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M5 10l11-5 11 5v13l-11 5-11-5z"/><path d="M5 10l11 5 11-5M16 15v13"/></svg>',
    drop: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z"/><path d="M12 20a4 4 0 0 0 4 4"/></svg>',
    roof: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M4 15L16 5l12 10"/><path d="M8 12v15h16V12"/><path d="M13 27v-7h6v7"/></svg>',
    co2: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M9 24h15a5 5 0 0 0 .6-10A8 8 0 0 0 9.2 12.6 5.7 5.7 0 0 0 9 24z"/><path d="M16 14.5v6.5M13.2 18.4L16 21.2l2.8-2.8"/></svg>',
    leaf: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M7 25C7 13 14 6 26 6c0 12-7 19-19 19z"/><path d="M7 25L19 13"/></svg>',
    moon: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M21 5a11 11 0 1 0 6 18A9 9 0 0 1 21 5z"/></svg>'
  };
  var RANGES = [
    ["Everyday", "300 Thread Count Cotton Sateen", "Smooth and easy, every night", "From $59.99", "range-everyday", SHEETS],
    ["Elevated", "Egyptian Cotton Sateen & Organic Percale", "Silky sateen or cool, crisp percale", "From $76.99", "range-elevated", SHEETS],
    ["Luxury", "American Supima®︎ Cotton Sateen", "Our softest, most indulgent sleep", "From $162.99", "range-luxury", SUPIMA]
  ];

  // a linking line between parts, so the story reads on (user: "story needs to flow")
  function bridge(t) { return '<p class="tma-bridge tma-rv">' + THR + "<em>" + t + "</em></p>"; }
  // the fibres in our ranges, and how each one sleeps: [fibre, feel]
  // Feel guide (user: "a table representing the comfort feel and research").
  // [fibre, thread counts (checked on threadmillhomelinen.com 11 Dec), best for, soft, cool, silky] scores 1-5 are a
  // relative guide across OUR fabrics, from weave + fibre research: sateen = smoother, warmer; percale = crisp, coolest;
  // extra-long staple (Egyptian, Supima) = softer, stronger yarn. Store says Egyptian is "lightweight, naturally cooling".
  // [name, thread count, best for, soft, cool, silky, strong, drape (1-5), the store's own
  //  "Find Your Fiber" photo]. Soft / cool / silky: the relative guide the user OK'd on 11 Dec.
  //  Strong and drape (added 17 Dec, to confirm): long-staple Supima and Egyptian spin the
  //  strongest yarn; percale's one-over-one-under weave wears hardest of the cottons; sateen
  //  drapes most fluidly, percale stands crisp.
  var FIBRES = [
    ["Cotton Sateen", "300 & 800", "Easy, everyday comfort", 3, 2, 4, 3, 4, "fabric-5-100-percent-cotton_11e83ac2-5b3e-4251-8137-cc8dfed03932.png"],
    ["Egyptian Cotton", "400", "A light, silky feel", 4, 3, 5, 4, 5, "fabric-3-egyptian-cotton-with-seal_af78529b-1933-4154-af93-010f228c2cd3.png"],
    ["Organic Percale", "300", "Warm sleepers", 3, 5, 1, 4, 2, "fabric-4-organic-with-gots-logo_95d0849f-fde9-440b-97b8-91d5f31b8db6.png"],
    ["Supima®︎ Cotton", "656–1200", "The softest sleep", 5, 2, 5, 5, 4, "fabric-1-supima-cotton-with-logo_d128737a-a65e-4d80-9253-72b89ffdbaaf.png"]
  ];
  var MEASURES = ["Soft", "Cool", "Silky", "Strong", "Drape"];   // FIBRES[i][3..7]

  // "Pick your perfect density": one chart, each fabric its own shape on it. Only the chosen
  // fabric shows, filled in colour, with no outlines (user 25 Dec: the faint outlines of the
  // others looked messy). A: five-sided web. B: round rings, the shape drawn as a soft curve.
  function smooth(p) {                   // closed curve through the points (Catmull-Rom)
    var n = p.length, d = "M" + p[0][0] + "," + p[0][1];
    for (var i = 0; i < n; i++) {
      var a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
      d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + "," + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " +
        (c[0] - (e[0] - b[0]) / 6).toFixed(1) + "," + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0] + "," + c[1];
    }
    return d + "Z";
  }
  function profileSvg(round) {
    var cx = 150, cy = 136, R = 96, n = MEASURES.length;
    function pt(k, r) {
      var a = -Math.PI / 2 + k * 2 * Math.PI / n;
      return [+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)];
    }
    var h = '<svg class="tms-prof__svg' + (round ? " is-round" : "") + '" viewBox="0 0 300 272" aria-hidden="true">';
    for (var lv = 1; lv <= 5; lv++) {                       // the five rings
      var cls = "tms-prof__ring" + (lv === 5 ? " is-out" : "");
      if (round) h += '<circle class="' + cls + '" cx="' + cx + '" cy="' + cy + '" r="' + (R * lv / 5) + '"/>';
      else {
        var ring = [];
        for (var k = 0; k < n; k++) ring.push(pt(k, R * lv / 5).join(","));
        h += '<polygon class="' + cls + '" points="' + ring.join(" ") + '"/>';
      }
    }
    for (k = 0; k < n; k++) {                               // spokes + labels
      var e = pt(k, R), l = pt(k, R + 22);
      h += '<line class="tms-prof__spoke" x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '"/>';
      h += '<text class="tms-prof__lab" x="' + l[0] + '" y="' + (l[1] + 4) + '" text-anchor="middle">' + MEASURES[k].toUpperCase() + "</text>";
    }
    FIBRES.forEach(function (f, i) {                        // one shape per fabric
      var ps = [], dots = "";
      for (var k = 0; k < n; k++) {
        var p = pt(k, R * f[3 + k] / 5); ps.push(p);
        dots += '<rect x="' + (p[0] - 2.5) + '" y="' + (p[1] - 2.5) + '" width="5" height="5"/>';
      }
      h += '<g class="tms-prof__s" data-i="' + i + '">' +
        (round ? '<path d="' + smooth(ps) + '"/>' : '<polygon points="' + ps.map(function (q) { return q.join(","); }).join(" ") + '"/>') +
        dots + "</g>";
    });
    return h + "</svg>";
  }
  function verdict(f) {        // the tagline first, then the fabric, then its thread count (user 25 Dec)
    return "<em>Best for " + f[2].charAt(0).toLowerCase() + f[2].slice(1) + "</em><b>" + f[0] + "</b><span>" + f[1] + " Thread Count</span>";
  }
  // press, as on the live About page ("Featured for Good"); logos recoloured brown in assets/about/press
  var PRESS = [["bobvila", "Bob Vila"], ["oprah", "O, The Oprah Magazine"], ["nbc", "NBC"], ["cnn", "CNN"], ["forbes", "Forbes"]];
  // certifications, each as stated in the store's own product descriptions (checked 11 Dec)
  var CERTS = [   // [logo file in assets/about/press ("" = typeset mark), name, line]
    ["", "OEKO-TEX®︎ Standard 100", "Tested safe for skin"],          // no OEKO-TEX label on the store: needs their label + cert no.
    ["cert-gots", "GOTS Certified", "Organic cotton percale"],          // seal cut from the homepage Find Your Fiber photo
    ["cert-supima", "American Supima®︎", "Certified Supima®︎ cotton"],    // logo cut from the same photos, recoloured brown
    ["cert-egypt", "Cotton Egypt Association", "Verified Egyptian cotton"]  // gold seal, licence no. 1720
  ];
  // the making, fiber to fold (user's text, 25 Dec): [step, keywords]
  var MAKE = [["Fiber", "Soft, breathable, strong cotton"], ["Spin", "Into fine, even yarn"],
              ["Weave", "For how it should feel"], ["Finish", "Softness brought out"],
              ["Stitch", "Every hem, corner and seam"], ["Check", "Ready for wash after wash"]];
  // simple earth lines: [icon, text]
  // user 25 Dec: no "made under one roof"; add lower carbon and more. Carbon and water are
  // the user's claims to confirm before going live.
  var EARTH_S = [["sun", "Production powered by renewable energy"], ["co2", "Lower carbon emissions"],
                 ["drop", "Water reused in our finishing"], ["box", "Packaging free from single-use plastic"]];
  // option A: the same four as picture tiles [icon, word, line]
  var EARTH_V = [["sun", "Renewable Energy", "Powers our production"],
                 ["co2", "Lower Carbon", "Fewer emissions, mill to door"],
                 ["drop", "Water Reused", "Recycled in our finishing"],
                 ["box", "Plastic-Free", "No single-use plastic in packaging"]];
  // small trust badges under the reviews: [icon, text]
  var BADGES = [["leaf", "OEKO-TEX®︎ Certified"], ["roof", "Made in Our Own Mill"], ["box", "Plastic-Free Packing"]];
  function head(eye, title, cls) {
    return '<div class="tma-head tma-rv' + (cls ? " " + cls : "") + '"><p class="tma-eye">' + eye + '</p><h2 class="tma-h2">' + title + "</h2></div>";
  }

  function build() {
    // Layout C4 "full-screen photos" (user 12 Dec: "go with C4 and remove everything else"; A, B, C2 and
    // the other tries are gone). Every chapter opens on a full-screen photo with its title on it; the
    // .tms-f rules at the end of threadmill-about.css lay it out over the base styles above them.
    return '<div class="tma tma-calm tms-f">' +

      // SIMPLE PASS (user: "very simple and very nice", new words + new images):
      // every part = one photo, one heading, one line.

      // 1 Hero: warm, at home
      '<section class="tma-hero tms-hero">' + img("life-bedroom", "A warm, freshly made bed with soft Threadmill sheets", "tma-hero__img", "46% 50%") +
        '<div class="tma-hero__in">' + '<p class="tma-eye">Better Textiles. Better Sleep.</p><h1>The Comfort You Come Home To</h1></div></section>' +

      // 2 Founder note: a real person first
      '<section class="tms-founder tma-rv">' + '<p class="tma-eye">A Note From Our Founder</p>' +
        '<blockquote>' + "“I learned to weave before I learned to sell.”</blockquote>" +
        // no name (user 25 Dec). Why the brand started, woven into the note rather than told
        // under its own heading. From the store's own timeline (a mill since the 1990s, "our own
        // name on our own sheets" in 2017); to confirm.
        '<p class="tms-founder__line"><em>For years, the cloth we wove left our mill under other names. ' +
        'Threadmill is the one we kept for ourselves, and every sheet with our name on it is one I’d sleep on myself.</em></p></section>' +

      // 3 Our story: one photo, three short lines, ending "straight to you"
      '<section class="tms-block">' + '<span class="tms-media is-past">' + img("weaving", "Looms at work in our mill", "", "14% 70%", 1.2) + "</span>" +
        // thirty years shown big, then the years along one thread (user 25 Dec)
        '<div class="tms-text tma-rv"><p class="tma-eye">Our Story</p><h2 class="tma-h2 tms-yrs"><b>30+</b>Years at the Loom</h2>' +
        (OPT === "b"
          ? '<ol class="tms-years" role="list">' +
              "<li><i></i><b>1990s</b><span>Our mill begins</span></li>" +
              "<li><i></i><b>2017</b><span>Threadmill is born</span></li>" +
              "<li><i></i><b>Today</b><span>Mill to your bed</span></li></ol>"
          // option A (user 25 Dec: a better timeline): one thread running down, its length
          // true to time. The long stitched stretch is the mill's years at the loom, the
          // short solid one the years under our own name.
          : '<ol class="tms-tl" role="list">' +
              '<li class="tms-tl__y is-a"><b>1990s</b><span>Our mill begins</span></li>' +
              '<li class="tms-tl__run is-long" aria-hidden="true"><em>Spinning · Weaving · Finishing</em></li>' +
              '<li class="tms-tl__y is-b"><b>2017</b><span>Threadmill is born</span></li>' +
              '<li class="tms-tl__run is-ours" aria-hidden="true"><em>Under our own name</em></li>' +
              '<li class="tms-tl__y is-now"><b>Today</b><span>Mill to your bed</span></li></ol>') +
        "</div></section>" +

      // 3b How we make it (user's craft text, 25 Dec): "we make textiles", fiber to fold in
      // six keyword steps, then no middleman. Words kept to the user's own claims.
      '<section class="tms-block tms-making">' + '<span class="tms-media">' + img("spinning-hall", "Rows of spinning frames in our mill", "", "50% 45%") + "</span>" +
        '<div class="tms-text tma-rv"><p class="tma-eye">We Make Textiles</p><h2 class="tma-h2">From First Fiber to Final Fold</h2>' +
        '<p class="tms-line"><em>We don’t just sell bedding. We make it, by people who know textiles.</em></p>' +
        '<ol class="tms-make" role="list">' + MAKE.map(function (m, i) {
          return '<li><span class="tms-make__n">0' + (i + 1) + "</span><b>" + m[0] + "</b><span>" + m[1] + "</span></li>";
        }).join("") + "</ol>" +
        '<p class="tms-make__mm"><b>No Middleman</b><span>We make what we sell, so more of what you pay goes into the product.</span></p>' +
        "</div></section>" +

      // 4 Fibres chosen for the best sleep
      '<section class="tms-block">' + '<span class="tms-media">' + img("weave-closeup", "Close-up of soft, breathable cotton", "", "50% 50%") + "</span>" +
        '<div class="tms-text tma-rv"><p class="tma-eye">For Your Best Sleep</p><h2 class="tma-h2">Chosen Thread by Thread</h2>' +
        '<p class="tms-line"><em>We tried fibre after fibre, and kept only the ones that sleep best.</em></p>' +
        // the research behind the range (user 17 Dec): not a table, not much text. A thread
        // of trials every fabric goes through, then one "sleep profile" chart where each fabric
        // draws its own shape; the four fabric names below switch it (profile() wires them up).
        // No images here (user 17 Dec).
        '<div class="tms-lab">' +
          // the research desk: swatches, notes, thread (user 25 Dec: a banner, just the image).
          // research-desk.jpg is the user's generated photo; until it is added a mill photo stands in.
          '<span class="tms-banner"><img src="' + IMG + 'research-desk.jpg" alt="Fabric swatches, threads and notes on our research table" loading="lazy" ' +
            'onerror="this.onerror=null;this.src=\'' + IMG + 'inspection.jpg\'"></span>' +
          '<p class="tms-lab__k tms-lab__k--2">Pick Your Perfect Density</p>' +
          '<div class="tms-prof" role="img" aria-label="How soft, cool, silky, strong and drapey each fabric is, from 1 to 5">' + profileSvg(OPT === "b") +
            '<p class="tms-prof__v" aria-live="polite">' + verdict(FIBRES[0]) + "</p></div>" +
          '<ul class="tms-sw" role="list">' + FIBRES.map(function (f, i) {
            return '<li><button type="button" class="tms-sw__b" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' +
              '<span class="tms-sw__n">' + f[0] + '</span><span class="tms-sw__t">' + f[1] + " TC</span></button></li>";
          }).join("") + "</ul>" +
        "</div>" +
        "</div></section>" +

      // 5 Kind to the earth: the biggest part
      '<section class="tms-earth">' + '<span class="tms-media tms-media--tall">' + img("life-sage", "A soft sage waffle blanket on a made bed", "", "50% 55%") + "</span>" +
        '<div class="tms-text tma-rv">' + ICON.leaf + '<p class="tma-eye">Our Promise</p><h2 class="tma-h2">Kind to the Earth</h2>' +
        '<p class="tms-line"><em>Gentle on you, and on the world you wake up to.</em></p>' +
        (OPT === "b"
          ? '<ul class="tms-earth__list" role="list">' + EARTH_S.map(function (x) { return "<li>" + ICON[x[0]] + "<span>" + x[1] + "</span></li>"; }).join("") + "</ul>"
          : '<ul class="tms-eco" role="list">' + EARTH_V.map(function (x) {        // option A: picture tiles
              return "<li>" + ICON[x[0]] + "<b>" + x[1] + "</b><span>" + x[2] + "</span></li>"; }).join("") + "</ul>") +
        "</div></section>" +

      // 6 Reviews + small trust badges
      '<section class="tms-block tms-love">' + '<span class="tms-media">' + img("life-family", "A mother and child relaxing at home under a soft blanket", "", "44% 40%") + "</span>" +
        '<div class="tms-text tma-rv"><p class="tma-eye">Loved at Home</p>' +
        '<p class="tms-love__num">4.9 <span class="tma-stars" aria-label="4.9 out of 5 stars">★★★★★</span></p>' +
        '<p class="tms-love__sub">from 1,000+ reviews</p>' +
        '<p class="tms-love__cust"><b>2 Million+</b><span>Happy customers</span></p>' +
        '<blockquote>“They get softer after each washing.”</blockquote><p class="tms-love__by">Steve G.</p>' +
        '<div class="tms-trust"><p class="tma-eye">As Featured In</p><p class="tms-press">' +
          PRESS.map(function (x) { return '<img src="' + IMG + "press-" + x[0] + '.png" alt="' + x[1] + '" class="tms-press--' + x[0] + '" loading="lazy">'; }).join("") + "</p>" +
          '<p class="tma-eye">Certified &amp; Verified</p><ul class="tms-certs" role="list">' +
          CERTS.map(function (x) {
            var mark = x[0] ? '<img src="' + IMG + "press-" + x[0] + '.png" alt="' + x[1] + ' logo" class="tms-certs__logo tms-certs__logo--' + x[0] + '" loading="lazy">'
                            : '<span class="tms-certs__type" aria-hidden="true">OEKO-TEX<sup>®︎</sup></span>';
            return "<li>" + mark + "<b>" + x[1] + "</b><span>" + x[2] + "</span></li>";
          }).join("") + "</ul></div></div></section>" +

      // 7 Product range (unchanged)
      '<section class="tma-sec tma-end">' + head("Every Range", "One Standard of Care") +
        '<div class="tmh-row tma-row" role="list">' + RANGES.map(function (r) {
          return '<a class="tma-prod" role="listitem" href="' + r[5] + '"><span class="tma-prod__media">' + img(r[4], "Folded " + r[1] + " sheet set") +
            '<span class="tma-tag">' + r[0] + '</span></span><b>' + r[1] + '</b><em class="tma-prod__feel">' + r[2] + "</em><span>" + r[3] + "</span></a>";
        }).join("") + "</div></section>" +

      // 8 Ending: we care (Sleep Well kept as it was)
      '<section class="tma-close">' + img("life-wrap", "A woman wrapped in a soft Threadmill blanket", "", "38% 18%") +
        '<div class="tma-close__in tma-rv">' + ICON.moon + '<p class="tma-eye">From All of Us, With Care</p><h2 class="tma-h2">Sleep Well.</h2><p class="tma-close__line">We’ve taken care of the rest.</p>' +
        '<a class="tma-btn" href="' + SHEETS + '">Shop All Bedding</a></div></section>' +

    "</div>";
  }

  // Sections drift in softly as they reach the screen.
  function reveal(root) {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("tma-motion");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    [].forEach.call(root.querySelectorAll(".tma-rv"), function (el) { io.observe(el); });
  }
  // Sleep profile: a swatch chooses the fabric whose shape fills in. Until someone touches
  // it, it steps through the four on its own while on screen (not with reduced motion).
  function profile(root) {
    var box = root.querySelector(".tms-lab");
    if (!box) return;
    var shapes = box.querySelectorAll(".tms-prof__s"), btns = box.querySelectorAll(".tms-sw__b");
    var v = box.querySelector(".tms-prof__v"), cur = -1, timer = null;
    function set(i) {
      if (i === cur) return;
      cur = i;
      [].forEach.call(shapes, function (s) { s.classList.toggle("is-on", +s.getAttribute("data-i") === i); });
      [].forEach.call(btns, function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-i") === i)); });
      v.innerHTML = verdict(FIBRES[i]);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".tms-sw__b");
      if (!b) return;
      stop(); box.dataset.held = "1";
      set(+b.getAttribute("data-i"));
    });
    box.addEventListener("pointerdown", function () { stop(); box.dataset.held = "1"; });
    set(0);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !timer && !box.dataset.held) timer = setInterval(function () { set((cur + 1) % FIBRES.length); }, 3200);
        if (!e.isIntersecting) stop();
      });
    }, { threshold: 0.5 }).observe(box.querySelector(".tms-prof"));
  }
  function font() {                     // a hand-written signature for the founder
    if (document.getElementById("tma-font")) return;
    var l = document.createElement("link");
    l.id = "tma-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Homemade+Apple&display=swap";
    document.head.appendChild(l);
  }

  function run() {
    var main = document.getElementById("MainContent");
    if (!main || main.querySelector(".tma, .tml")) return;
    // Hidden, not deleted, so the Before view and the store's scripts are unaffected.
    [].forEach.call(main.children, function (s) { s.hidden = true; });
    font();
    var wrap = document.createElement("div");
    wrap.innerHTML = build();
    var root = wrap.firstChild;
    main.insertBefore(root, main.firstChild);
    document.documentElement.classList.add("tma-on");
    reveal(root);
    profile(root);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
