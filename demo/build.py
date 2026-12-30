"""Build a guest-only copy of the shipped UI. No Flask, database or private files."""
from pathlib import Path
import hashlib
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "flask_s/zhixu"
OUT = ROOT / "_site"
HERE = ROOT / "demo"
if OUT.exists():
    raise SystemExit("Choose a clean checkout or move _site aside before rebuilding.")
OUT.mkdir()
(OUT / ".nojekyll").touch()


def replace_once(source, old, new):
    if source.count(old) != 1:
        raise ValueError(f"Template changed near {old[:50]!r}")
    return source.replace(old, new)


def standalone(js):
    # Retain the real guest data path. Do not start account sync or load site icons.
    js = replace_once(js, "key='zhixu10/guest/'", "key='myend/demo/v1/'")
    js = replace_once(js, "function boot(){", "function boot(){sampleHome(seed);")
    js = replace_once(js, "if(loaded||!account?.presets||", "if(loaded||")
    start = js.index("function lookupSite(value){")
    end = js.index("function includedIcon(", start)
    js = js[:start] + "function lookupSite(){return null}\n" + js[end:]
    js = replace_once(js, "'/home?layoutPreview=phone'", "'./?layoutPreview=phone'")
    js = js.replace("account?'我':'登录'", "'演示'").replace("登录同步", "演示说明")
    js = js.replace("登录或注册", "演示说明")
    start = js.index("function profile(){")
    end = js.index("\n}", start) + 2
    js = js[:start] + (HERE / "sample.js").read_text() + js[end:]
    # Static demo has no authenticated account. Strip the unused sync adapter.
    start = js.index("const syncHome = !account ? null")
    end = js.index("\n;", start)
    if "saveDraft" not in js[start:end]:
        raise ValueError("Check account adapter boundary")
    js = js[:start] + "const syncHome = null" + js[end:]
    js = replace_once(js, "previewIndex===null&&account?.presets", "false")
    js = js.replace("account?.presets", "true")
    if "fetch('/api/" in js or "/login?" in js:
        raise ValueError("Unexpected server dependency")
    return js


html = (SRC / "owner.html").read_text()
html = replace_once(html, '"account":/*ACCOUNT*/,"seed":null', '"account":null,"seed":{}')
# The original preloader uses a server-generated owner ID. Never include it.
a = html.index('<script nonce="{{NONCE}}">')
html = html[:a] + html[html.index("</script>", a)+9:]
html = html.replace(' nonce="{{NONCE}}"', '').replace("'nonce-{{NONCE}}'", "'self'")
html = html.replace("connect-src 'self'", "connect-src 'none'").replace("blob: https:", "blob:")
html = html.replace('账号与同步', '演示说明与重置')
html = replace_once(html, 'class="headPic"><i></i>', 'class="headPic">演示')
html = html.replace('知序 · 知天时，理日常', '知序 · 浮翠体验版 | myend')
html = html[:html.index('<footer id="zx-foot">')] + (
    '<footer id="zx-foot"><span>知序 · 本地演示</span>'
    '<a href="https://github.com/pscly/myend">GitHub ↗</a></footer>'
) + html[html.index('</footer></section>')+9:]
html = html.replace('</head>', '<link rel="stylesheet" href="./demo.css"></head>')
shutil.copyfile(HERE / "demo.css", OUT / "demo.css")
# Only publish resources explicitly referenced by this template.
bundles = re.findall(r'"/_zx/([a-z]+-[a-f0-9]{16}\.(?:css|js|html))"', html)
if len(bundles) != 5:
    raise ValueError("Expected five public assets")
for name in bundles:
    data = (SRC / "bundles" / name).read_text()
    if name.startswith("home-") and name.endswith(".js"):
        data = standalone(data)
        assets = re.findall(r'/_zx/((?:art|hou)/[a-z0-9]+)-([a-f0-9]{16})\.webp', data)
        if len(set(assets)) != 84:
            raise ValueError("Check artwork references")
        for stem, digest in assets:
            image = (SRC / (stem + ".webp")).read_bytes()
            if hashlib.sha256(image).hexdigest()[:16] != digest:
                raise ValueError(stem)
            dest = OUT / (stem + "-" + digest + ".webp")
            dest.parent.mkdir(exist_ok=True)
            dest.write_bytes(image)
        data = data.replace("/_zx/", "./")
    if name.endswith(".html"):
        data = data.replace("location.replace('/')", "location.replace('./')").replace("blob: https:", "blob:")
    digest = hashlib.sha256(data.encode()).hexdigest()[:16]
    target = name.split("-")[0] + "-" + digest + Path(name).suffix
    (OUT / target).write_text(data)
    html = html.replace("/_zx/" + name, "./" + target)
if any(s in html for s in ("{{OWNER}}", "{{BEIAN}}", "{{NONCE}}", "/*ACCOUNT*/", "/_zx/")):
    raise ValueError("Unresolved template field")
(OUT / "index.html").write_text(html)
