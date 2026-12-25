"""Turn the mockup's Improved design into Shopify theme files (25 Dec 2026).

    python tools/make_shopify.py

Writes shopify-theme/ (assets + one snippet + the deploy guide) and
E:/Claude/Threadmill - Shopify theme code.zip. The live store is never
touched: the user uploads these to a duplicate of their theme themselves.

What changes from the mockup copies of the files:
  - the Improved design is always on (no ?v=pro); ?v=before still shows the
    theme without it, handy for comparing in the theme preview
  - links, cart and images use the store the page is on (also the preview
    domain), not the mockup's copies
  - photos are flat theme assets: about/x.jpg -> tm-about-x.jpg
  - no reload when the #hash changes (the store's own #links would reload)
  - the About and bar options default to the snippet's TM_CHOICE
  - sheet set prices and stock come live from the store (Liquid) on top of
    the 13 Dec product data
Each replacement is checked, so a change in the source files fails loudly
instead of shipping a half-converted file.
"""
import os
import shutil
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "shopify-theme")
ZIP = r"E:/Claude/Threadmill - Shopify theme code.zip"
ABOUT_IMG = os.path.join(ROOT, "docs", "assets", "about")

# photos the Improved About page shows (read off the rendered page, 25 Dec)
ABOUT_JPG = ["inspection", "life-bedroom", "life-family", "life-sage", "life-sunbed", "life-wrap",
             "range-elevated", "range-everyday", "range-luxury", "spinning-hall", "weave-closeup", "weaving"]
PRESS_PNG = ["bobvila", "cert-egypt", "cert-gots", "cert-supima", "cnn", "forbes", "nbc", "oprah"]

PRO_TEST = '/[?&]v=pro(&|$)/.test(location.search)'
STORE_LINE = 'var STORE = "https://threadmillhomelinen.com";'
RELOAD = '  window.addEventListener("hashchange", function () { location.reload(); });\n'


def rep(s, a, b, n, name):
    c = s.count(a)
    assert c == n, "%s: expected %d of %r, found %d" % (name, n, a[:70], c)
    return s.replace(a, b)


def convert(name, s):
    # "skip unless Improved" becomes "skip in Before" (else ?v=before would still show the design)
    s = s.replace("!" + PRO_TEST, "/[?&]v=before/.test(location.search)")
    s = s.replace("return;          // Improved only", "return;")
    if PRO_TEST in s:
        s = s.replace(PRO_TEST, "true")
    if STORE_LINE in s:
        s = s.replace(STORE_LINE, "var STORE = location.origin;          // the store or its theme preview")
    if name == "threadmill-about.js":
        s = rep(s, 'var IMG = BASE + "/assets/about/";',
                'var IMG = (window.TM_ASSETS || "") + "tm-about-";', 2, name)
        s = rep(s, 'IMG + "press/"', 'IMG + "press-"', 2, name)
        s = rep(s, RELOAD, "", 1, name)
        s = rep(s, 'var OPT = location.hash === "#b" ? "b" : "a";',
                'var OPT = location.hash === "#b" ? "b" : location.hash === "#a" ? "a" : ((window.TM_CHOICE || {}).about || "a");',
                1, name)
    if name == "threadmill-home.js":
        s = rep(s, 'var STACK_PHOTO = "../assets/home/blanket-stack.jpg";',
                'var STACK_PHOTO = (window.TM_ASSETS || "") + "tm-home-blanket-stack.jpg";', 1, name)
        s = rep(s, 'var NY_PHOTO = "../assets/about/life-sunbed.jpg";',
                'var NY_PHOTO = (window.TM_ASSETS || "") + "tm-about-life-sunbed.jpg";', 1, name)
    if name == "threadmill-plp.js":
        s = rep(s, RELOAD, "", 1, name)
        s = rep(s, 'var BARS = location.hash === "#squares" ? "sq" : "line";',
                'var BARS = location.hash === "#squares" ? "sq" : location.hash === "#lines" ? "line" :\n'
                '    ((window.TM_CHOICE || {}).bars === "squares" ? "sq" : "line");', 1, name)
        s = rep(s, "  var SETS = window.TM_SHEETS;\n", LIVE_MERGE, 1, name)
    if name == "threadmill-pdp.js":
        s = rep(s, "  var SETS = window.TM_SHEETS;\n", LIVE_MERGE, 1, name)
        s = rep(s, "  function blanketSize() {\n", ADDON_LIVE + "  function blanketSize() {\n", 1, name)
    for leftover in ("/assets/about/", "../assets/", "v=pro"):
        assert leftover not in s.replace("?v=pro", ""), "%s still has %s" % (name, leftover)
    return s


LIVE_MERGE = """  var SETS = window.TM_SHEETS;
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
"""

# The blanket add-on on the product page: the design's four colours, with each
# size's price and stock from the store (window.TM_ADDON: {variant id: [price,
# in stock]}). A sold-out size drops out; with none left the line is not shown.
ADDON_LIVE = """  var AL = window.TM_ADDON;
  if (AL) ADDON = ADDON.map(function (a) {
    var sz = {};
    Object.keys(a.sizes).forEach(function (k) {
      var l = AL[a.sizes[k][0]];
      if (l && l[1]) sz[k] = [a.sizes[k][0], l[0]];
    });
    return { color: a.color, hex: a.hex, img: a.img, sizes: sz };
  });
"""


SNIPPET = r"""{%- comment -%}
  THREADMILL DESIGN (the Improved mockup, 25 Dec 2026)
  Load it from layout/theme.liquid, on the line just above </head>:
      {% render 'threadmill-design' %}
  Add ?v=before to any page address to see it without this design.
{%- endcomment -%}
{%- assign tm_assets = 'threadmill-bb.js' | asset_url | split: 'threadmill-bb.js' | first -%}
{%- assign tm_sheets = false -%}
{%- if template.name == 'collection' and collection.handle == 'sheets' -%}{%- assign tm_sheets = true -%}{%- endif -%}
{%- assign tm_pdp = false -%}
{%- if template.name == 'product' -%}{%- for c in product.collections -%}{%- if c.handle == 'sheets' -%}{%- assign tm_pdp = true -%}{%- endif -%}{%- endfor -%}{%- endif -%}
<script>
  window.TM_ASSETS = {{ tm_assets | json }};
  /* The two open choices. Change a word, save, done.
     about: "a" = five-sided chart + sustainability tiles,  "b" = round chart + sustainability list
     bars:  "line" = thin line bars,  "squares" = small square bars (Sheet Sets page)
     pdp:   "a" = editorial sheet set page,  "b" = compact,  "c" = structured (numbered steps)
     season: "newyear" = the New Year Sale,  "holiday" = the holiday sale
     code:   the discount code every page shows (create it in Shopify > Discounts) */
  window.TM_CHOICE = { about: "a", bars: "line", pdp: "a", season: "newyear", code: "NEWYEAR20" };
  window.TM_SEASON = window.TM_CHOICE.season;
  window.TM_PROMO = window.TM_CHOICE.code;
  window.TM_BEFORE = /[?&]v=before\b/.test(location.search);
  if (!window.TM_BEFORE) document.documentElement.classList.add("tm-v-pro");
</script>
<link id="tm-mobile-css" rel="stylesheet" href="{{ 'threadmill-mobile.css' | asset_url }}">
<link id="tm-home-css" rel="stylesheet" href="{{ 'threadmill-home.css' | asset_url }}">
<link id="tm-about-css" rel="stylesheet" href="{{ 'threadmill-about.css' | asset_url }}">
{%- if tm_sheets %}
<link id="tm-plp-css" rel="stylesheet" href="{{ 'threadmill-plp.css' | asset_url }}">
{%- endif %}
{%- if tm_pdp %}
<link id="tm-pdp-css" rel="stylesheet" href="{{ 'threadmill-pdp.css' | asset_url }}">
{%- endif %}
<script>
(function () {
  if (window.TM_BEFORE) {
    ["tm-mobile-css", "tm-home-css", "tm-about-css", "tm-plp-css", "tm-pdp-css"].forEach(function (i) {
      var l = document.getElementById(i); if (l) l.disabled = true;
    });
    return;
  }
  /* NEWSLETTER: the design has no newsletter pop-up. Its CSS hides it, and this
     marks it as closed so the theme cannot open it later and lock scrolling. */
  var nl = function () {
    [].forEach.call(document.querySelectorAll("newsletter-popup"), function (p) {
      p.closed = "true"; if (p.hasAttribute("open") && p.hide) p.hide();
    });
  };
  if (window.customElements) customElements.whenDefined("newsletter-popup").then(function () { setTimeout(nl, 0); });
  document.addEventListener("DOMContentLoaded", nl);
  window.addEventListener("load", nl);
})();
</script>
<script src="{{ 'threadmill-bb.js' | asset_url }}" defer></script>
<script src="{{ 'threadmill-home.js' | asset_url }}" defer></script>
<script src="{{ 'threadmill-about.js' | asset_url }}" defer></script>
{%- if tm_sheets or tm_pdp %}
<script>
  window.TM_LIVE = {
  {%- for p in collections['sheets'].products -%}
    {{ p.handle | json }}: [
    {%- for v in p.variants -%}
      [{{ v.id }}, {{ v.price | divided_by: 100.0 }}, {% if v.available %}1{% else %}0{% endif %}]{% unless forloop.last %},{% endunless %}
    {%- endfor -%}
    ]{% unless forloop.last %},{% endunless %}
  {%- endfor -%}
  };
</script>
<script src="{{ 'threadmill-plp-data.js' | asset_url }}" defer></script>
{%- endif %}
{%- if tm_sheets %}
<script src="{{ 'threadmill-plp.js' | asset_url }}" defer></script>
{%- endif %}
{%- if tm_pdp %}
{%- assign tm_blanket = all_products['threadmill-100-cotton-blankets'] -%}
<script>
  window.TM_ADDON = {
  {%- for v in tm_blanket.variants -%}
    "{{ v.id }}": [{{ v.price | divided_by: 100.0 }}, {% if v.available %}1{% else %}0{% endif %}]{% unless forloop.last %},{% endunless %}
  {%- endfor -%}
  };
</script>
<script src="{{ 'threadmill-pdp.js' | asset_url }}" defer></script>
{%- endif %}
"""

GUIDE = """THREADMILL: HOW TO PUT THE NEW DESIGN ON YOUR SHOPIFY STORE
===========================================================
Time: about 30 minutes, on a computer (not a phone).
Your live store does not change until Step 9, and you can undo it in one click.


BEFORE YOU START
 - Unzip this package: right-click the zip > Extract All > Extract.
   Use the unzipped folder in every step below.
 - Do all the steps in one sitting. Changes made to the live theme after
   Step 2 are not carried into the copy.


STEP 1 - OPEN YOUR THEMES
 1. Go to admin.shopify.com and log in.
 2. Left menu > Online Store > Themes.

STEP 2 - MAKE A COPY (your safety net)
 1. Next to your current theme, click "..." > Duplicate.
 2. Wait a few seconds. "Copy of festive_dev" appears under Theme library.
 3. Work ONLY on this copy from now on.
 Note: your live theme is linked to GitHub. The copy is not, and that is fine.

STEP 3 - OPEN THE COPY'S CODE
 1. On "Copy of festive_dev", click "..." > Edit code.
 2. A code editor opens with folders on the left: layout, sections, snippets,
    assets and others.

STEP 4 - UPLOAD THE 32 FILES
 1. On the left, find the "assets" folder.
 2. Hover over it and click the upload option ("Upload files" or
    "Add a new asset" > Upload file).
 3. Open the package's "assets" folder, press Ctrl+A to select all 32 files,
    and click Open. If it takes only one file at a time, repeat for each file.
    You can also drag the files onto the assets folder.
 4. Check that all 32 are there, with the names exactly as in the package.
    No "(1)" or "copy" added to a name.

STEP 5 - ADD THE SNIPPET
 1. On the left, hover over the "snippets" folder > "Add a new file"
    (or "Add a new snippet").
 2. Name it:  threadmill-design.liquid
    (if the box already shows .liquid, type only: threadmill-design)
 3. On your computer, open snippets\threadmill-design.liquid from the package:
    right-click > Open with > Notepad.
 4. In Notepad, press Ctrl+A, then Ctrl+C.
 5. In Shopify, click inside the new empty file, press Ctrl+V, and click Save.

STEP 6 - SWITCH IT ON
 1. On the left, open layout > theme.liquid.
 2. Click inside the code and press Ctrl+F. Search for:  </head>
 3. Click just before </head>, press Enter, and press the Up arrow once.
 4. Paste this line on the new empty line:
        {% render 'threadmill-design' %}
 5. Click Save. Change nothing else in this file.

STEP 7 - CREATE THE NEWYEAR20 CODE (the design shows it, so it must work)
 1. Shopify admin > Discounts > Create discount > "Amount off order".
 2. Method: Discount code. Code:  NEWYEAR20
 3. Value: Percentage, 20.
 4. Minimum purchase: none. Customer eligibility: all customers.
 5. Active dates: start today. Leave "Set end date" off.
 6. Save. Then end HOLIDAY20 (Discounts > HOLIDAY20 > set an end date),
    if the holiday sale is over.

STEP 8 - PREVIEW AND CHECK (still not live)
 1. Click "Preview" at the top of the code editor. Your store opens with
    the new design. Only you can see it.
 2. Check these pages:
      [ ] Home
      [ ] Sheets > Sheet Sets
      [ ] About Us
      [ ] One sheet set: 800 TC and 1200 TC
      [ ] One other product, for example a blanket (it should look as before)
      [ ] The bar at the top says "The New Year Sale ... NEWYEAR20"
      [ ] Add a sheet set to the cart, open the cart, then remove it again
 3. On your phone: Themes > Copy of festive_dev > "..." > Preview >
    "Share preview". Open that link on your phone and check the same pages.
 4. To compare with today's look, add  &v=before  to the end of the page
    address and press Enter.

STEP 9 - GO LIVE
 1. Online Store > Themes > on "Copy of festive_dev" click "..." > Publish
    (or the Publish button) > confirm.
 2. Open your store on your phone and on a computer to check it once more.


IF YOU NEED TO UNDO
 Online Store > Themes > Theme library > festive_dev > "..." > Publish.
 The old design is back in seconds.


IF SOMETHING LOOKS WRONG
 - Nothing changed at all: in theme.liquid, check that the line from Step 6
   is there, spelled exactly, and saved. Check the snippet's name too.
 - Some parts are missing or look broken: a file in Step 4 is missing or
   has a changed name. Upload it again.
 - It still shows the old version: refresh the page with Ctrl+F5.


OPTIONAL
 - Design choices: the top of the threadmill-design snippet has this line:
       window.TM_CHOICE = { about: "a", bars: "line", pdp: "a", season: "newyear", code: "NEWYEAR20" };
   about:  "a" = five-sided chart and tiles   |  "b" = round chart and list
   bars:   "line" = thin lines                |  "squares" = small squares
   pdp:    "a" = editorial product page  |  "b" = compact  |  "c" = structured
   season: "newyear" = New Year Sale          |  "holiday" = holiday sale
   code:   the code every page shows. Use HOLIDAY20 with "holiday".
   Change the word inside the quotes and click Save.
 - Research desk photo (when you have it): in Step 4's assets folder, upload
   it named exactly:  tm-about-research-desk.jpg
   Until then, the mill photo shows in its place.


CONFIRM BEFORE GOING LIVE (these are on the new pages)
 - "2 Million+ happy customers", "30+ years", the founder's note.
 - "Lower carbon emissions" and "water reused in our finishing".
 - Product page add-on: King and California King sheets suggest a King
   blanket, Full and Queen a Queen, Twin and Twin XL a Twin.


GOOD TO KNOW
 - Prices and stock on Sheet Sets and on sheet set product pages come live
   from your store.
 - A brand-new sheet set needs one data update. Ask Claude.
 - If you later delete or rebuild a homepage section, that part goes back to
   the theme's own look.
 - Built for your current theme (Release 1.1.0), December 2026.
"""


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    a = os.path.join(OUT, "assets")
    os.makedirs(a)
    os.makedirs(os.path.join(OUT, "snippets"))
    names = sorted(f for f in os.listdir(ROOT) if f.startswith("threadmill-") and f.endswith((".js", ".css")))
    for f in names:
        s = open(os.path.join(ROOT, f), encoding="utf-8").read()
        if f.endswith(".js"):
            s = convert(f, s)
        open(os.path.join(a, f), "w", encoding="utf-8", newline="\n").write(s)
    for n in ABOUT_JPG:
        shutil.copy(os.path.join(ABOUT_IMG, n + ".jpg"), os.path.join(a, "tm-about-%s.jpg" % n))
    for n in PRESS_PNG:
        shutil.copy(os.path.join(ABOUT_IMG, "press", n + ".png"), os.path.join(a, "tm-about-press-%s.png" % n))
    shutil.copy(os.path.join(ROOT, "docs", "assets", "home", "blanket-stack.jpg"),
                os.path.join(a, "tm-home-blanket-stack.jpg"))
    open(os.path.join(OUT, "snippets", "threadmill-design.liquid"), "w", encoding="utf-8", newline="\n").write(SNIPPET)
    open(os.path.join(OUT, "HOW TO DEPLOY.txt"), "w", encoding="utf-8", newline="\r\n").write(GUIDE)
    files = sorted(os.listdir(a))
    assert len(files) == 32, len(files)
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
        for d, _, fs in os.walk(OUT):
            for f in fs:
                p = os.path.join(d, f)
                z.write(p, "Threadmill Shopify theme code/" + os.path.relpath(p, OUT).replace(os.sep, "/"))
    print("assets:", len(files), "| zip:", ZIP, os.path.getsize(ZIP) // 1024, "KB")


if __name__ == "__main__":
    main()
