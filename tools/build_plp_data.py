"""Turn the store's sheets collection (data/sheets-products.json, the store's
own /collections/sheets/products.json, fetched 13 Dec 2026) into the small
data file the sheets-page mockup reads: threadmill-plp-data.js.

Per sheet set: fabric, weave, thread count, weight and feel (the store's own
words from its "By the Fiber" / "By the Thread" cards), the sizes, the
pattern + colour choices with a photo each, and every variant as
[size, colour, variant id, price, in stock].

    python tools/build_plp_data.py
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "sheets-products.json")
OUT = os.path.join(ROOT, "threadmill-plp-data.js")

# Store order on the live page (best selling), then the new 600 TC set.
# feel/weight: the store's thread-count cards; 600 TC and 300 TC cotton have
# no card, so theirs follow the store's rule (lower counts lighter).
SPEC = [
    ("threadmill-1000-thread-count-supima-cotton-sheets", dict(
        key="s1000", name="1000 TC Supima Sateen Sheet Set", fibre="supima", weave="Sateen",
        tc=1000, weight=3, feel="Velvety & dense", badge="Best seller")),
    ("threadmill-luxury-supima-cotton-sheets-1200", dict(
        key="s1200", name="1200 TC Ultra Luxury Supima Sheet Set", fibre="supima", weave="Sateen",
        tc=1200, weight=3, feel="Velvety & luxurious", badge="Best seller")),
    ("threadmill-800-tc-cotton-sheets", dict(
        key="c800", name="800 TC Cotton Sateen Sheet Set", fibre="cotton", weave="Sateen",
        tc=800, weight=2, feel="Smooth & plush")),
    ("threadmill-american-supima-king-size-sheets-set-656", dict(
        key="s656", name="656 TC American Supima Sheet Set", fibre="supima", weave="Sateen",
        tc=656, weight=2, feel="Smooth & silky")),
    ("threadmill-organic-cotton-300-thread-count-sheets", dict(
        key="o300", name="Crisp Organic Percale Sheet Set", fibre="organic", weave="Percale",
        tc=300, weight=1, feel="Crisp & matte")),
    ("threadmill-egyptian-cotton-sheets-for-king-size-bed", dict(
        key="e400", name="Silky Egyptian Cotton Sateen Sheet Set", fibre="egyptian", weave="Sateen",
        tc=400, weight=1, feel="Rich & buttery")),
    ("threadmill-home-linen-400-threadcount-100-viscose", dict(
        key="b400", name="Cooling Bamboo Viscose Sheet Set", fibre="bamboo", weave="Sateen",
        tc=400, weight=1, feel="Silky & cool")),
    ("threadmill-100-cotton-sheets-for-king-size-bed-300", dict(
        key="c300", name="300 TC Cotton Sateen Sheet Set", fibre="cotton", weave="Sateen",
        tc=300, weight=1, feel="Light & breathable")),
    ("threadmill-600-thread-count-sheets", dict(
        key="c600", name="600 TC Cotton Sateen Sheet Set", fibre="cotton", weave="Sateen",
        tc=600, weight=2, feel="Smooth & soft", badge="New")),
]

SIZE_ORDER = ["Twin", "Twin XL", "Full", "Queen", "King", "California King"]
PATTERNS = ["Solid", "Celine", "Cadence", "Astra", "Tradition", "Polkadot", "Stripe - 1 CM", "Olivia"]
PATTERN_LABEL = {"Stripe - 1 CM": "Stripe"}


def split_colour(name):
    """'Sage Green Celine' -> ('Celine', 'Sage Green'); 'Solid Sage Green' -> ('Solid', 'Sage Green')."""
    for p in PATTERNS:
        if name.endswith(" " + p):
            return PATTERN_LABEL.get(p, p), name[: -len(p) - 1].strip()
        if name.startswith(p + " "):
            return PATTERN_LABEL.get(p, p), name[len(p) + 1:].strip()
    return "Solid", name.strip()


def thumb(src, w):
    src = re.sub(r"^//", "https://", src or "")
    return src + ("&" if "?" in src else "?") + "width=%d" % w if src else ""


def main():
    products = json.load(open(SRC, encoding="utf-8"))["products"]
    out = []
    for prefix, spec in SPEC:
        p = next(x for x in products if x["handle"].startswith(prefix))
        names = [o["name"] for o in p["options"]]
        ci, si = names.index("Color"), names.index("Size")
        sizes = sorted(p["options"][si]["values"], key=SIZE_ORDER.index)
        colours, seen = [], {}
        for v in p["variants"]:
            raw = v["option%d" % (ci + 1)]
            if raw in seen:
                continue
            style, colour = split_colour(raw)
            img = (v.get("featured_image") or {}).get("src") or p["images"][0]["src"]
            seen[raw] = len(colours)
            colours.append({"raw": raw, "style": style, "name": colour, "img": thumb(img, 700)})
        variants = []
        for v in p["variants"]:
            variants.append([sizes.index(v["option%d" % (si + 1)]), seen[v["option%d" % (ci + 1)]],
                             v["id"], float(v["price"]), 1 if v["available"] else 0])
        styles = []
        for c in colours:
            if c["style"] not in styles:
                styles.append(c["style"])
        prices = [x[3] for x in variants]
        d = dict(spec)
        d.update(handle=p["handle"], title=p["title"], img=thumb(p["images"][0]["src"], 700),
                 from_=min(prices), to=max(prices), sizes=sizes, styles=styles,
                 colours=[{k: c[k] for k in ("raw", "style", "name", "img")} for c in colours],
                 v=variants)
        d["from"] = d.pop("from_")
        out.append(d)
    js = ("/* Sheet sets for the sheets-page mockup. Generated by tools/build_plp_data.py\n"
          "   from the store's /collections/sheets/products.json (13 Dec 2026). */\n"
          "window.TM_SHEETS = " + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";\n")
    open(OUT, "w", encoding="utf-8").write(js)
    for d in out:
        print("%-5s %-40s $%7.2f  sizes %d  styles %-40s colours %d  variants %d" % (
            d["key"], d["name"], d["from"], len(d["sizes"]), ",".join(d["styles"]), len(d["colours"]), len(d["v"])))
    print("wrote", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
