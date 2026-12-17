"""Make a copy of the mockup (docs/) that opens straight from disk.

The normal mockup needs a small web server: its links are folder-style
("pages/about-us/") and its images are protocol-relative
("//threadmillhomelinen.com/..."). Opened from a file both break: a folder
link shows a file listing, and "//" turns into file://. This copies docs/ to
OUT and fixes both, so someone can unzip it and double-click index.html.

One product folder name is 150 characters, too long for Windows once it is
unzipped into a Downloads folder, so the copy calls it "supima-1200".

    python tools/make_portable.py OUT

The live GitHub Pages copy (docs/) is untouched.
"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "docs")

LONG = ("threadmill-luxury-supima-cotton-sheets-1200-thread-count-soft-100-cotton-"
        "4-pc-bed-sheets-set-king-size-5-star-hotel-quality-with-elasticized-deep-pocket")
SHORT = "supima-1200"

# "//host.tld/..." in attributes, srcset lists and CSS url()  ->  https://
PROTO_REL = re.compile(r'(?<=["\'(\s,=])//(?=[a-z0-9-]+(?:\.[a-z0-9-]+)+/)', re.I)
# relative folder links: href="x/" or href="./"  ->  .../index.html
FOLDER_HREF = re.compile(r'(href=["\'])(?![a-z][a-z0-9+.-]*:|//|#|/)([^"\'#?]*/)?(\?[^"\'#]*)?(["\'])', re.I)
# local (relative) links into the renamed product folder; live-store links
# to the same product are absolute and keep the real address
LOCAL_LONG = re.compile(r'(href=["\'](?:\.\./|\./)*(?:store/)?products/)' + re.escape(LONG) + "/")

# For links made while the page runs (menu, sale band, quick view...): on a
# file:// page, a click on a folder link goes to its index.html instead.
RUNTIME = (
    "<script>/* portable copy: folder links open their index.html */\n"
    'if(location.protocol==="file:")document.addEventListener("click",function(e){'
    'var a=e.target.closest&&e.target.closest("a[href]");'
    'if(!a||a.protocol!=="file:"||!/\\/$/.test(a.pathname))return;'
    "var u=new URL(a.href);"
    'u.pathname=u.pathname.replace("/products/' + LONG + '/","/products/' + SHORT + '/")+"index.html";'
    "a.href=u.toString();},true);</script>\n"
)


def fix_folder(m):
    pre, path, query, quote = m.group(1), m.group(2) or "", m.group(3) or "", m.group(4)
    if not path and not query:            # href="" : leave alone
        return m.group(0)
    if path == "./":
        path = ""
    return f"{pre}{path}index.html{query}{quote}"


def lp(path):
    """Windows long-path form, so copying past 260 characters works."""
    return "\\\\?\\" + os.path.abspath(path) if os.name == "nt" else path


def main(out):
    if os.path.exists(out):
        shutil.rmtree(lp(out))
    shutil.copytree(lp(SRC), lp(out), ignore=shutil.ignore_patterns(".nojekyll", "robots.txt"))
    prod = os.path.join(out, "store", "products")
    os.rename(lp(os.path.join(prod, LONG)), lp(os.path.join(prod, SHORT)))
    n = 0
    for dirpath, _, files in os.walk(out):
        for f in files:
            p = os.path.join(dirpath, f)
            if f.endswith(".html"):
                h = open(p, encoding="utf-8").read()
                h = PROTO_REL.sub("https://", h)
                h = LOCAL_LONG.sub(lambda m: m.group(1) + SHORT + "/", h)
                h = FOLDER_HREF.sub(fix_folder, h)
                if "</head>" in h and "portable copy" not in h:
                    h = h.replace("</head>", RUNTIME + "</head>", 1)
                open(p, "w", encoding="utf-8").write(h)
                n += 1
            elif f == "pages.js":
                js = open(p, encoding="utf-8").read()
                js = js.replace(LONG + "/", SHORT + "/")
                js = re.sub(r'("url": ")([^"#]*/)((?:#[^"]*)?")', r"\1\2index.html\3", js)
                open(p, "w", encoding="utf-8").write(js)
            elif f.endswith(".css"):
                css = open(p, encoding="utf-8").read()
                open(p, "w", encoding="utf-8").write(PROTO_REL.sub("https://", css))
    print(f"portable copy: {n} pages -> {out}")


if __name__ == "__main__":
    main(sys.argv[1])
