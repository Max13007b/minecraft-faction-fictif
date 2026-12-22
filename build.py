"""Assemble le site en un seul fichier : python3 build.py sortie.html"""
import base64, json, pathlib, re, sys
R = pathlib.Path(__file__).parent
b64 = lambda f, t: f"data:{t};base64," + base64.b64encode(f.read_bytes()).decode()
css = re.sub(r"url\((fonts/[^)]+)\)", lambda m: f"url({b64(R / m[1], 'font/woff2')})", (R / "style.css").read_text("utf8"))
imgs = {f.stem: b64(f, "image/webp") for f in (R / "img").glob("*.webp")}
h = (R / "index.html").read_text("utf8")
for old, new in [('<link rel="stylesheet" href="style.css">', f"<style>{css}</style>"),
                 ('<script src="data.js"></script>', f"<script>window.IMG={json.dumps(imgs)}</script><script>{(R / 'data.js').read_text('utf8')}</script>"),
                 ('<script src="app.js"></script>', f"<script>{(R / 'app.js').read_text('utf8')}</script>")]:
    assert old in h, old
    h = h.replace(old, new)
pathlib.Path(sys.argv[1]).write_text(h, "utf8")
