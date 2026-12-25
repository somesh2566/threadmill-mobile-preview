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
ABOUT_JPG = ["inspection", "life-bedroom", "life-family", "life-sage", "life-wrap",
             "range-elevated", "range-everyday", "range-luxury", "weave-closeup", "weaving"]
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
    return { color: a.color, hex: a.hex, sizes: sz };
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
     bars:  "line" = thin line bars,  "squares" = small square bars (Sheet Sets page) */
  window.TM_CHOICE = { about: "a", bars: "line" };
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

GUIDE = """THREADMILL: PUT THE NEW DESIGN ON YOUR SHOPIFY STORE
=====================================================

What is in this folder
  assets/    11 code files + 19 photos, all for the theme's Assets folder
  snippets/  threadmill-design.liquid (switches the design on)

Time: about 20 minutes. The live store stays untouched until the last step,
and the old theme stays in your library as a one-click way back.


1. MAKE A COPY OF THE LIVE THEME
   Shopify admin > Online Store > Themes
   Current theme (festive_dev) > "..." > Duplicate
   A "Copy of festive_dev" appears under Theme library. Work only on the copy.

2. OPEN THE COPY'S CODE
   Copy of festive_dev > "..." > Edit code

3. UPLOAD THE FILES
   Left panel > Assets folder > "Add a new asset" (the + / upload icon)
   > Upload file > pick a file from this package's assets folder > Upload.
   Repeat for every file in assets (30 files). Keep the names exactly as they are.

4. ADD THE SNIPPET
   Left panel > Snippets > "Add a new snippet" > name it:  threadmill-design
   Open snippets/threadmill-design.liquid from this package in Notepad,
   copy everything, paste it in, Save.

5. SWITCH IT ON
   Left panel > Layout > theme.liquid
   Ctrl+F, search for:  </head>
   On a new line just above it, paste:
       {% render 'threadmill-design' %}
   Save.

6. PREVIEW (nothing is live yet)
   Top of the code editor > Preview  (or Themes > copy > "..." > Preview)
   Check on a phone and on a computer:
     Home, Sheets > Sheet Sets, About Us, a sheet set (800 TC, 1200 TC),
     another product page, add to cart.
   For your phone: Themes > copy > "..." > Preview > "Share preview" gives a link.
   To compare with today's look, add ?v=before to the page address.

7. PUBLISH
   Themes > Copy of festive_dev > Publish.
   Anything wrong later: Theme library > festive_dev > Publish brings the old one back.


YOUR TWO OPEN CHOICES (in the snippet, top lines)
   window.TM_CHOICE = { about: "a", bars: "line" };
   about:  "a" five-sided chart + sustainability tiles   |  "b" round chart + list
   bars:   "line" thin lines                              |  "squares" small squares
   Change the word, Save. Live in seconds.

THE RESEARCH DESK PHOTO (when you have it)
   Assets > Add a new asset > upload it named exactly:  tm-about-research-desk.jpg
   Until then the mill photo shows in its place.


GOOD TO KNOW
 - Sheet Sets page: prices and stock come live from your store. It shows the
   nine sets it was designed with. A brand-new set needs one update to the
   data file (threadmill-plp-data.js). Ask Claude to regenerate it.
 - Sheet set product pages: the new buy box, Compare Our Sheets and the
   questions show on every set in your Sheets collection. Prices, stock and
   the blanket add-on come live from your store. Other products (blankets,
   coverlets, pillows) keep the theme's own page.
 - Product page add-on: the Herringbone Blanket in its four colours. King and
   California King sheets suggest a King blanket, Full and Queen a Queen,
   Twin and Twin XL a Twin. Check that this is how you want it.
 - The review line under the stars is picked from your 5-star Judge.me
   reviews on that page.
 - Homepage: the design works on top of the sections your homepage has today.
   If you delete or rebuild one of those sections in the theme editor, that
   part goes back to the theme's own look.
 - The newsletter pop-up is off in this design (as in the mockup).
 - "Add to cart" in the new sections really adds to the cart. The cart icon
   may only show the new count on the next page.
 - Changes made to the live theme after you duplicate it are not in the copy.
   Duplicate just before you start.
 - Before publishing, confirm these words are right for your brand:
   2 Million+ happy customers, lower carbon emissions, water reused in our
   finishing, 30+ years, and the founder's note.
 - Built for your current theme (Release 1.1.0) as of December 2026.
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
    assert len(files) == 30, len(files)
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
        for d, _, fs in os.walk(OUT):
            for f in fs:
                p = os.path.join(d, f)
                z.write(p, "Threadmill Shopify theme code/" + os.path.relpath(p, OUT).replace(os.sep, "/"))
    print("assets:", len(files), "| zip:", ZIP, os.path.getsize(ZIP) // 1024, "KB")


if __name__ == "__main__":
    main()
