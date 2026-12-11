"""Assemble the static Vercel site in public/ from the downloaded claude.ai artifacts.

Run: python3 -I build.py
"""
import html
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).parent
PUBLIC = ROOT / "public"
TR = pathlib.Path("/root/.claude/projects/-home-user/0d126e3e-8939-56cb-a170-622127da3fde/tool-results")
SCRATCH = pathlib.Path("/tmp/claude-0/-home-user/0d126e3e-8939-56cb-a170-622127da3fde/scratchpad/artifact-files")

# slug, source file, title, one-line description, live claude.ai URL
PAGES = [
    ("field-guide", TR.glob("artifact-216ce261-*.html"), "Sport Science Field Guide",
     "Staff manual: testing, reading the numbers, choosing training.", "https://claude.ai/artifact/58PvCfvs5TcWKpZ1isr9aK"),
    ("gps-reports", TR.glob("artifact-69f41e4e-*.html"), "PlayerData GPS Reports",
     "Session, weekly and athlete GPS reports from a PlayerData CSV.", "https://claude.ai/artifact/E5rEVkivDgmFyUEVJXbUuY"),
    ("forcedecks-nordbord", TR.glob("artifact-c1c8bad1-*.html"), "ForceDecks + NordBord Reports",
     "CMJ and hamstring testing reports from VALD Hub exports.", "https://claude.ai/artifact/Qvu82R8kdv3nFgsZxhVt4o"),
    ("warm-up-builder", TR.glob("artifact-57b51f70-*.html"), "Warm-Up Builder",
     "Five-block team warm-ups for a day or a week, as PDF or Word.", "https://claude.ai/artifact/BqAo1CKyZDkdpEtE1qh6Yj"),
    ("smartspeed-profile", TR.glob("artifact-3483bada-*.html"), "SmartSpeed Speed Profile",
     "Velocity by sprint phase from SmartSpeed split gates.", "https://claude.ai/artifact/7V7cGZxCxwho13grSsJi1G"),
    ("performance-radar", TR.glob("artifact-94ddac57-*.html"), "Performance Radar",
     "Six-axis team and athlete radar PDFs for coaches. Staff only.", "https://claude.ai/artifact/KPC4LC9BAYiqFvAqBpsnBY"),
    ("ratio-calculator", (SCRATCH / "3a132980-3c82-4e79-8b03-60f229c1ce28").glob("index.html"), "Ratio Calculator",
     "EUR, DSI, RSImod, ASR, COD deficit and asymmetry with squad z-scores.", "https://claude.ai/artifact/8AwMbnj43CMdAWTHeCJJUo"),
    ("gps-chart-bench", TR.glob("artifact-505612b5-*.html"), "GPS Chart Bench",
     "One simulated practice charted in three chart libraries.", "https://claude.ai/artifact/AvNkdj3FDZZpg2sGFNezD4"),
]
DOCS = [
    ("training-zones", ROOT / "src/training-zones.frag.html", "Training Zones Planner — Staff Instruction Sheet",
     "How to plan each day's zone and check it in the Training Zones Planner.", "https://claude.ai/artifact/HquXZ3GTBDG88f1Xq1UYa8"),
    ("md-proximity", ROOT / "src/md-proximity.frag.html", "MD-Proximity Monitoring Digest",
     "Column lists, export routes and report layouts behind Monitoring the Week.", "https://claude.ai/artifact/UheU81uNhYHzBy6WnbPNqZ"),
    ("research-notes", ROOT / "content/research-notes.frag.html", "Research Notes",
     "What recent studies say about the metrics these tools report, with citations.", ""),
]

# claude.ai links to tools that now live on this site
LINKS = {
    "https://claude.ai/artifact/58PvCfvs5TcWKpZ1isr9aK": "/field-guide/",
    "https://claude.ai/artifact/8AwMbnj43CMdAWTHeCJJUo": "/ratio-calculator/",
    "https://claude.ai/artifact/HquXZ3GTBDG88f1Xq1UYa8": "/training-zones/",
    "https://claude.ai/artifact/KPC4LC9BAYiqFvAqBpsnBY": "/performance-radar/",
    "https://claude.ai/artifact/UheU81uNhYHzBy6WnbPNqZ": "/md-proximity/",
    "https://claude.ai/code/artifact/57b51f70-7b81-4ab1-a906-f85b2027d5e4": "/warm-up-builder/",
    "https://claude.ai/code/artifact/69f41e4e-2bb6-41b3-af1e-0bc671f18a03": "/gps-reports/",
    "https://claude.ai/code/artifact/c1c8bad1-e83b-411f-9f3d-ec2f3e340748": "/forcedecks-nordbord/",
}

# CDN scripts are served from public/vendor (same versions, from npm) so the site has no third-party script hosts
SCRIPTS = {
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js": "/vendor/jspdf-2.5.1.umd.min.js",
    "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js": "/vendor/jspdf-2.5.1.umd.min.js",
    "https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js": "/vendor/jspdf-autotable-3.8.2.min.js",
    "https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js": "/vendor/docx-8.5.0.umd.js",
    "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js": "/vendor/chart-4.4.1.umd.js",
    "https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js": "/vendor/d3-7.8.5.min.js",
}

# Performance Radar only saved through Claude's downloads prompt; add a plain browser download.
RADAR_OLD = 'if(!dl){say("Saving files is not available in this view. Open the page in the Claude app or on claude.ai.");return;}'
RADAR_NEW = ('if(!dl){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=filename;'
             'document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);'
             'say("Downloaded "+filename+".");return;}')

DOC_CSS = """
:root{--bg:#F2F4F6;--surface:#FFFFFF;--ink:#16202A;--muted:#566573;--line:#D4DBE2;--accent:#0A5FC4;--accent-soft:#E2EDFA;
  --display:"Barlow Condensed","Arial Narrow",Arial,sans-serif;--body:"Source Sans 3","Segoe UI",system-ui,sans-serif;--mono:"JetBrains Mono",Consolas,monospace}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0E1317;--surface:#161E25;--ink:#E4EAF0;--muted:#98A6B3;--line:#2A3540;--accent:#62A6F2;--accent-soft:#152739;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#0E1317;--surface:#161E25;--ink:#E4EAF0;--muted:#98A6B3;--line:#2A3540;--accent:#62A6F2;--accent-soft:#152739;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--body);font-size:17px;line-height:1.6}
main{max-width:860px;margin:0 auto;padding:40px 16px 64px}
a{color:var(--accent)}
.back{font-family:var(--mono);font-size:.75rem;letter-spacing:.1em;text-transform:uppercase;text-decoration:none}
h1,h2{font-family:var(--display);line-height:1.1;text-wrap:balance}
h1{font-size:clamp(2.2rem,6vw,3.2rem);text-transform:uppercase;margin:12px 0 4px}
h2{font-size:1.6rem;margin:2.2rem 0 .6rem;padding-top:.6rem;border-top:2px solid var(--ink)}
time{font-family:var(--mono);font-size:.8rem;color:var(--muted)}
code{font-family:var(--mono);font-size:.86em}
table{border-collapse:collapse;width:100%;font-size:.93rem;min-width:560px}
.tbl{overflow-x:auto;margin:.6rem 0 1.2rem;border:1px solid var(--line);background:var(--surface)}
th,td{text-align:left;vertical-align:top;padding:8px 12px;border-bottom:1px solid var(--line)}
th{font-family:var(--display);font-weight:600;letter-spacing:.04em;text-transform:uppercase;background:var(--accent-soft)}
li{margin-bottom:.35rem}
li[data-checked]{list-style:none}
.fig{border:1px dashed var(--line);background:var(--surface);padding:12px 14px;margin:1rem 0;font-size:.9rem;color:var(--muted)}
.fig b{display:block;color:var(--ink);font-family:var(--display);font-size:1.05rem;letter-spacing:.04em;text-transform:uppercase}
"""
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700'
         '&family=Source+Sans+3:wght@400;600;700&family=JetBrains+Mono:wght@400;600&display=swap">')


# Vercel Web Analytics (enable it in the project's Analytics tab; the script is served by Vercel itself)
ANALYTICS = '<script defer src="/_vercel/insights/script.js"></script>'


def finish_page(text, desc):
    """Give a page a language, a description and the analytics script. Safe to run twice."""
    text = re.sub(r"<html(?![^>]*\blang=)", '<html lang="en"', text, count=1)
    if 'name="description"' not in text:
        text = re.sub(r"(<title>.*?</title>)", lambda m: m.group(1) + f'<meta name="description" content="{html.escape(desc)}">',
                      text, count=1, flags=re.S)
    if ANALYTICS not in text:
        text = text.replace("</head>", ANALYTICS + "</head>", 1)
    return text


def rewrite_links(text):
    for old, new in LINKS.items():
        text = re.sub(re.escape(old) + r'(?=[#"\'])', new, text)
    return text


def one(globbed):
    files = list(globbed)
    assert len(files) == 1, files
    return files[0]


def doc_page(frag, title, desc, live):
    body = frag
    # @-mention atoms carry an internal account id, not a name
    body = re.sub(r'\s*·\s*<span data-atom="mention"[^>]*>.*?</span>', "", body)
    # charts and diagrams are not part of the HTML export
    body = re.sub(r'<figure data-embed="[^"]*"><figcaption>(.*?)</figcaption></figure>',
                  lambda m: f'<div class="fig"><b>{m.group(1)}</b>This chart lives in the '
                            f'<a href="{live}" target="_blank" rel="noopener">live doc</a> and is not part of this copy.</div>', body)
    body = re.sub(r"<table>", '<div class="tbl"><table>', body)
    body = re.sub(r"</table>", "</table></div>", body)
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc)}">'
            f'{FONTS}<style>{DOC_CSS}</style></head><body><main>'
            f'<a class="back" href="/">← All tools</a>\n{rewrite_links(body)}</main></body></html>')


def index_page(entries):
    cards = "".join(
        f'<a class="card" href="/{slug}/"><b>{html.escape(t)}</b><span>{html.escape(d)}</span></a>'
        for slug, t, d in entries)
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Performance Department Tools</title>
<meta name="description" content="Sport science tools, reports and staff sheets.">
{FONTS}<style>{DOC_CSS}
main{{max-width:1040px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:24px}}
.card{{display:flex;flex-direction:column;gap:6px;background:var(--surface);border:1px solid var(--line);padding:16px 18px;text-decoration:none;color:var(--ink);min-width:0}}
.card:hover,.card:focus-visible{{border-color:var(--accent)}}
.card b{{font-family:var(--display);font-size:1.4rem;text-transform:uppercase;letter-spacing:.02em;line-height:1.1;color:var(--accent)}}
.card span{{font-size:.94rem;color:var(--muted)}}
.lede{{color:var(--muted);max-width:66ch}}
</style></head><body><main>
<span class="back" style="color:var(--muted)">Performance department</span>
<h1>Tools and Staff Sheets</h1>
<p class="lede">Every tool runs in the browser. Files you load stay on your computer and are not uploaded anywhere.</p>
<div class="grid">{cards}</div>
</main></body></html>"""


def main():
    for p in PUBLIC.iterdir() if PUBLIC.exists() else []:
        if p.name not in ("field-guide", "vendor"):
            shutil.rmtree(p) if p.is_dir() else p.unlink()
    entries = []
    for slug, src, title, desc, _live in PAGES:
        text = one(src).read_text(encoding="utf-8")
        text = rewrite_links(text)
        for cdn, local in SCRIPTS.items():
            text = text.replace(f'<script src="{cdn}"', f'<script src="{local}"')
        assert '<script src="https' not in text, slug
        if slug == "performance-radar":
            assert RADAR_OLD in text
            text = text.replace(RADAR_OLD, RADAR_NEW)
        out = PUBLIC / slug / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(finish_page(text, desc), encoding="utf-8")
        entries.append((slug, title, desc))
    for slug, src, title, desc, live in DOCS:
        out = PUBLIC / slug / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(finish_page(doc_page(src.read_text(encoding="utf-8"), title, desc, live), desc), encoding="utf-8")
        entries.append((slug, title, desc))
    (PUBLIC / "index.html").write_text(finish_page(index_page(entries), ""), encoding="utf-8")


def refresh():
    """Rebuild what can be rebuilt without the original artifact downloads:
    the doc pages from src/, the landing page, and finish_page() on every tool page."""
    entries = []
    for slug, _src, title, desc, _live in PAGES:
        out = PUBLIC / slug / "index.html"
        out.write_text(finish_page(out.read_text(encoding="utf-8"), desc), encoding="utf-8")
        entries.append((slug, title, desc))
    for slug, src, title, desc, live in DOCS:
        out = PUBLIC / slug / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        # src/ is not in git; without it, keep the page already in public/
        text = doc_page(src.read_text(encoding="utf-8"), title, desc, live) if src.exists() else out.read_text(encoding="utf-8")
        out.write_text(finish_page(text, desc), encoding="utf-8")
        entries.append((slug, title, desc))
    (PUBLIC / "index.html").write_text(finish_page(index_page(entries), ""), encoding="utf-8")


if __name__ == "__main__":
    import sys
    refresh() if "--refresh" in sys.argv else main()
