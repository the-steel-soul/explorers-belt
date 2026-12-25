"""Builds index.html (English) and one folder per language from template.html.

Run after editing template.html or i18n.js:  python3 tools/build.py
The texts are written into the HTML, so each language page works for search
engines and link previews; app.js keeps them in sync at runtime.
"""
import html, json, os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://the-steel-soul.github.io/explorers-belt/"
ORDER = ["en", "pt", "es", "zh", "de", "fr", "ja", "hi"]

i18n = json.loads(subprocess.check_output(
    ["node", "-e", "global.window=global;require(process.argv[1]);process.stdout.write(JSON.stringify(global.I18N))",
     os.path.join(ROOT, "i18n.js")]))
tpl = open(os.path.join(ROOT, "template.html"), encoding="utf-8").read()

def text(lang, key):
    return i18n[lang].get(key, i18n["en"].get(key, key))

def url(lang):
    return SITE if lang == "en" else f"{SITE}{lang}/"

hreflang = "\n".join(f'<link rel="alternate" hreflang="{i18n[l]["_html"]}" href="{url(l)}">' for l in ORDER)
hreflang += f'\n<link rel="alternate" hreflang="x-default" href="{SITE}">'

for lang in ORDER:
    out = tpl.replace("<!--HREFLANG-->", hreflang)
    # fill every empty element that carries data-i18n
    out = re.sub(r'(<([a-z0-9]+)\b[^>]*\bdata-i18n="([a-z0-9_]+)"[^>]*>)(</\2>)',
                 lambda m: m.group(1) + html.escape(text(lang, m.group(3)), quote=False) + m.group(4), out)
    out = out.replace('<html lang="en">', f'<html lang="{i18n[lang]["_html"]}">')
    out = re.sub(r"<title>.*?</title>", f"<title>{html.escape(text(lang, 'title'))}</title>", out, count=1)
    out = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + html.escape(text(lang, "meta_desc")), out, count=1)
    out = out.replace(f'<link rel="canonical" href="{SITE}">', f'<link rel="canonical" href="{url(lang)}">')
    out = out.replace(f'<meta property="og:url" content="{SITE}">', f'<meta property="og:url" content="{url(lang)}">')
    setup = f"<script>window.FIXED_LANG='{lang}';window.SITE_BASE='{'' if lang == 'en' else '../'}';</script>\n"
    out = out.replace('<script src="config.js"></script>', setup + '<script src="config.js"></script>')
    if lang != "en":
        out = re.sub(r'((?:src|href)=")(?!https?:|#|\.\./)((?:assets|vendor)/[^"]*|style\.css|site\.css|config\.js|i18n\.js|app\.js)"', r'\1../\2"', out)
    folder = ROOT if lang == "en" else os.path.join(ROOT, lang)
    os.makedirs(folder, exist_ok=True)
    open(os.path.join(folder, "index.html"), "w", encoding="utf-8").write(out)
    print("wrote", os.path.relpath(os.path.join(folder, "index.html"), ROOT))
