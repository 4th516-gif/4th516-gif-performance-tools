#!/usr/bin/env python3
"""Match Stats puller (v1 shell).

Reads the team's public stats pages (Sidearm layout), parses every posted box score,
and writes one JSON file per sport into the --out folder for the Match Stats page to read.
Fixed code, no AI. Standard library only.

  python3 pull_stats.py                 # every sport in sports.config.json, new games only
  python3 pull_stats.py --sport mlax    # one sport
  python3 pull_stats.py --full          # re-read every box score, not just new ones
  python3 pull_stats.py --cache DIR     # read/write raw pages in DIR (testing, offline re-runs)

Sport rules (which tables, how columns are named and split) live in sports.config.json.
"""
import argparse, datetime, html, json, os, re, sys, time, urllib.request
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
UA = "SportScience-StatsPull/1.0 (staff reporting; one request per posted game)"

# ---------- HTML tables ----------
class _Tables(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tables = []; self.t = None; self.row = None; self.cell = None; self.cap = None
        self.skip = 0; self.in_head = False
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag in ("script", "style"): self.skip += 1; return
        if tag == "table":
            self.t = {"caption": "", "rows": []}; self.tables.append(self.t)
        elif self.t is None: return
        elif tag == "caption": self.cap = []
        elif tag == "thead": self.in_head = True
        elif tag == "tr": self.row = {"cells": [], "head": self.in_head, "cls": a.get("class", "") or ""}
        elif tag in ("td", "th") and self.row is not None:
            try: span = int(a.get("colspan", 1) or 1)
            except ValueError: span = 1
            self.cell = {"t": [], "th": tag == "th", "span": span, "hide": 0}
        elif self.cell is not None and tag == "span":
            cls = a.get("class", "") or ""
            # Sidearm repeats a short/long copy of names and headers; keep the visible one
            self.cell["stack"] = self.cell.get("stack", []) + [bool(re.search(r"hide-on-(medium|large)(?!-down)|show-for-small-only|hide-on-large\b", cls))]
            if self.cell["stack"][-1]: self.cell["hide"] += 1
        elif self.cell is not None and tag == "br": self.cell["t"].append(" ")
    def handle_endtag(self, tag):
        if tag in ("script", "style"): self.skip = max(0, self.skip - 1); return
        if self.t is None: return
        if tag == "table": self.t = None; self.in_head = False
        elif tag == "caption" and self.cap is not None:
            self.t["caption"] = _ws("".join(self.cap)); self.cap = None
        elif tag == "thead": self.in_head = False
        elif tag == "span" and self.cell is not None and self.cell.get("stack"):
            if self.cell["stack"].pop(): self.cell["hide"] -= 1
        elif tag in ("td", "th") and self.cell is not None and self.row is not None:
            self.row["cells"].append({"v": _ws("".join(self.cell["t"])), "th": self.cell["th"], "span": self.cell["span"]}); self.cell = None
        elif tag == "tr" and self.row is not None:
            if self.row["cells"]: self.t["rows"].append(self.row)
            self.row = None
    def handle_data(self, d):
        if self.skip: return
        if self.cap is not None: self.cap.append(d)
        elif self.cell is not None and not self.cell["hide"]: self.cell["t"].append(d)

def _ws(s): return re.sub(r"\s+", " ", s or "").strip()

def tables(page):
    p = _Tables(); p.feed(page); return p.tables

def grid(t):
    """Header labels (multi-row headers joined) and body rows as plain lists."""
    rows = t["rows"]
    nh = 0
    while nh < len(rows) and (rows[nh]["head"] or all(c["th"] for c in rows[nh]["cells"])) and len(rows[nh]["cells"]) > 1: nh += 1
    nh = max(nh, 1) if rows else 0
    heads = []
    for r in rows[:nh]:
        line = []
        for c in r["cells"]: line += [c["v"]] * c["span"]
        heads.append(line)
    if len(heads) == 2 and len(heads[1]) < len(heads[0]):      # e.g. Player | Punts(3) | Kickoffs(3)
        lead = len(heads[0]) - len(heads[1])
        header = heads[0][:lead] + [(_ws(a + " " + b)) for a, b in zip(heads[0][lead:], heads[1])]
    else:
        header = heads[-1] if heads else []
    body = [[c["v"] for c in r["cells"]] for r in rows[nh:]]
    return header, body

# ---------- values ----------
def norm_key(label):
    k = re.sub(r"[^A-Za-z0-9%+/# -]", "", label).strip().upper().rstrip(".")
    k = re.sub(r"\.", "", k)
    return re.sub(r"\s+", "_", k)

def parse_val(v):
    """-> (kind, value). kind: num | min | pair | text | blank"""
    v = (v or "").strip()
    if v in ("", "-", "--", "-/-", "- / -"): return "blank", 0
    m = re.fullmatch(r"(-?\d+)\s*\(\d+\)", v)          # "23 (18)" -> 23
    if m: return "num", int(m.group(1))
    if re.fullmatch(r"-?\d+", v): return "num", int(v)
    if re.fullmatch(r"-?\d*\.\d+", v): return "num", float(v)
    m = re.fullmatch(r"(\d+):(\d\d)", v)
    if m: return "min", round(int(m.group(1)) + int(m.group(2)) / 60, 2)
    m = re.fullmatch(r"(-?\d+(?:\.\d+)?)\s*[-/]\s*(-?\d+(?:\.\d+)?|\d+:\d\d)", v)
    if m:
        b = m.group(2)
        if ":" in b: mm, ss = b.split(":"); b = round(int(mm) + int(ss) / 60, 2)
        else: b = float(b) if "." in b else int(b)
        a = m.group(1); a = float(a) if "." in a else int(a)
        return "pair", (a, b)
    return "text", v

def clean_name(raw):
    s = re.sub(r"^\s*\d+\s*(?=[A-Za-z])", "", raw or "").strip()
    s = re.sub(r"\s*\(.*?\)\s*$", "", s)
    m = re.match(r"^([^,]+),\s*(.+?)\s*\d*\s*\1\s*,", s)       # "Last, First 12 Last, First" (name posted twice)
    if m: s = m.group(1) + ", " + m.group(2)
    if "," in s:
        last, first = [x.strip() for x in s.split(",", 1)]
        s = (first + " " + last).strip()
    s = _ws(s)
    h = s.split(" ")
    if len(h) >= 4 and len(h) % 2 == 0 and h[:len(h)//2] == h[len(h)//2:]: s = " ".join(h[:len(h)//2])   # name posted twice
    return s

# ---------- fetching ----------
def fetch(url, cache=None, key=None, pause=0.4):
    if cache and key:
        fp = os.path.join(cache, key)
        if os.path.exists(fp) and os.path.getsize(fp) > 1000:
            return open(fp, encoding="utf-8", errors="replace").read()
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=45) as r: page = r.read().decode("utf-8", "replace")
    time.sleep(pause)
    if cache and key:
        os.makedirs(cache, exist_ok=True); open(os.path.join(cache, key), "w", encoding="utf-8").write(page)
    return page

# ---------- one box score ----------
def team_is_us(text, cfg):
    t = text.upper()
    return any(re.search(r"(^|[^A-Z])" + re.escape(a.upper()) + r"($|[^A-Z])", t) for a in cfg["team"]["aliases"])

def parse_box(page, gid, sp, cfg):
    tabs = tables(page)
    g = {"id": gid}
    m = re.search(r"<title>\s*(.*?)\s*</title>", page, re.S)
    title = _ws(html.unescape(m.group(1))) if m else ""
    m = re.search(r"\b(?:vs\.?|at)\s+(.+?)\s+on\s+(\d{1,2})/(\d{1,2})/(\d{4})", title)
    if m:
        g["opponent"] = m.group(1); g["date"] = "%04d-%02d-%02d" % (int(m.group(4)), int(m.group(2)), int(m.group(3)))
    for k in ("Site", "Location", "Stadium", "Attendance"):
        mm = re.search(r"<dt[^>]*>\s*" + k + r"[^<]*</dt>\s*<dd[^>]*>(.*?)</dd>", page, re.S)
        if mm: g[{"Location": "site"}.get(k, k.lower())] = _ws(re.sub(r"<[^>]+>", "", html.unescape(mm.group(1))))
    # score by period: visitor listed first, home second
    for t in tabs:
        if re.match(r"Team Score", t["caption"], re.I):
            header, body = grid(t)
            hk = [norm_key(h) for h in header]
            want = ([sp["score_col"]] if sp.get("score_col") else []) + ["TOTAL", "F_TOTAL", "TOTAL_F", "FINAL", "T", "F"]
            tcol = next((hk.index(k) for k in want if k in hk), None)
            lines = []; seen_rows = set()
            for r in body:
                if tuple(r) in seen_rows: continue
                seen_rows.add(tuple(r))
                if tcol is not None and len(r) == len(header):
                    k, total = parse_val(r[tcol]); per = [v for kk, v in (parse_val(x) for x in r[1:tcol]) if kk in ("num", "blank")]
                    if k not in ("num", "blank"): continue
                else:
                    nums = [v for kk, v in (parse_val(x) for x in r[1:]) if kk in ("num", "blank")]
                    if not nums: continue
                    if sp.get("score_mode") == "sets": per, total = nums, None
                    else: per, total = nums[:-1], nums[-1]
                lines.append({"us": team_is_us(r[0], cfg), "periods": per, "total": total})
            if len(lines) == 2 and lines[0]["us"] != lines[1]["us"]:
                us = lines[0] if lines[0]["us"] else lines[1]; op = lines[1] if lines[0]["us"] else lines[0]
                if sp.get("score_mode") == "sets":
                    us["total"] = sum(1 for x, y in zip(us["periods"], op["periods"]) if x > y)
                    op["total"] = sum(1 for x, y in zip(us["periods"], op["periods"]) if y > x)
                g["home"] = bool(lines[1]["us"]); g["pf"] = us["total"]; g["pa"] = op["total"]
                g["periods"] = {"us": us["periods"], "opp": op["periods"]}
                g["result"] = "W" if g["pf"] > g["pa"] else "L" if g["pf"] < g["pa"] else "T"
            break
    # logos posted on the box score (stored as links to the team site, not copied)
    for path, alt in re.findall(r'logo_handler\.ashx\?image_path=([^&"\']+)[^"\']*["\'][^>]*alt="([^"]*?) logo"', page):
        g["logo_us" if team_is_us(html.unescape(alt), cfg) else "logo"] = html.unescape(path)
    home_words = cfg["team"].get("home_sites", [])
    if home_words and g.get("site") and not any(w.lower() in (g.get("site", "") + " " + g.get("stadium", "")).lower() for w in home_words):
        g["venue"] = "away" if not g.get("home") else "home"
    else:
        g["venue"] = "home" if g.get("home") else "away"
    # team totals
    g["team"] = parse_team_stats(tabs, cfg)
    # our player tables
    rows = []; roster = {}; tcheck = [0, 0, []]; tchecked = set()
    for t in tabs:
        cap = t["caption"]
        header, body = grid(t)
        if not header: continue
        if not team_is_us(cap, cfg) or re.search(r"plays\b|drives|summary|leaders|top of|bottom of", cap, re.I): continue
        grp = match_group(cap, header, sp)
        if grp is None: continue
        if grp.get("columns"):
            pcol = grp["columns"].index("PLAYER")
        else:
            pcol = next((i for i, h in enumerate(header) if h.strip().lower() in ("player", "goalie")), None)
        if pcol is None: continue
        keys = []
        for i, h in enumerate(header):
            k = norm_key(h)
            while k in keys: k += "_2"
            keys.append(k)
        if grp.get("roster"):
            ni = next((i for i, k in enumerate(keys) if k == "#"), None); qi = next((i for i, k in enumerate(keys) if k in ("POS", "POSITION")), None)
            for r in body:
                if len(r) != len(header): continue
                nm = clean_name(r[pcol])
                if nm: roster[nm] = {"n": r[ni] if ni is not None else None, "pos": r[qi] if qi is not None else None, "st": qi is not None}
            continue
        if grp.get("event"):
            ev = grp["event"]; agg = {}
            for r in body:
                if len(r) != len(header): continue
                nm = clean_name(r[pcol]); d = dict(zip(keys, r))
                if not nm or re.match(r"(totals?|team|tm)$", nm, re.I): continue
                a = agg.setdefault(nm, {ev["att"]: 0, ev["made"]: 0, ev["long"]: 0})
                a[ev["att"]] += 1
                if d.get(ev["result_col"], "").upper() == ev["good"]:
                    a[ev["made"]] += 1
                    k, v = parse_val(d.get(ev["value_col"], "")); a[ev["long"]] = max(a[ev["long"]], v if k == "num" else 0)
            rows += [{"g": gid, "grp": grp["id"], "p": nm, "s": st} for nm, st in agg.items()]
            continue
        starter = None; tot = None; summed = {}
        if grp.get("columns"): keys = list(grp["columns"]); header = keys
        for r in body:
            if len(r) == 1:
                lab = r[0].lower()
                starter = True if "starter" in lab else False if ("sub" in lab or "reserve" in lab or "bench" in lab) else starter
                continue
            if len(r) == len(header) - 1 and pcol < len(r):     # name and first value posted in one cell
                mm = re.match(r"(.+?)\s+(-?[\d.:]+)$", r[pcol])
                if mm: r = r[:pcol] + [mm.group(1), mm.group(2)] + r[pcol + 1:]
            if len(r) != len(header): continue
            name = clean_name(r[pcol]); name = cfg["team"].get("name_fixes", {}).get(name, name)
            if not name: continue
            rec = {"g": gid, "grp": grp["id"], "p": name, "s": {}}
            for i, (k, v) in enumerate(zip(keys, r)):
                if i == pcol: continue
                if k in ("#", "##"): rec["n"] = v.lstrip("0") or v; continue
                if k in ("POS", "POSITION"):
                    if v: rec["bpos"] = v
                    continue
                if k == "GS":
                    rec["st"] = v.strip() == "*"; continue
                kind, val = parse_val(v)
                if k in grp.get("innings", []) and kind == "num":       # 5.1 innings = 5 and a third
                    val = round(int(val) + round((val - int(val)) * 10) / 3, 3)
                split = grp.get("split", {}).get(k)
                k = grp.get("rename", {}).get(k, k)
                if split:
                    a, b = (val if kind == "pair" else (val if kind in ("num", "min") else 0, 0))
                    rec["s"][split[0]] = a; rec["s"][split[1]] = b
                elif kind == "pair":
                    rec["s"][k + "_A"], rec["s"][k + "_B"] = val
                elif kind == "text":
                    rec.setdefault("x", {})[k] = val
                else:
                    rec["s"][k] = val
            if starter is not None and "st" not in rec: rec["st"] = starter
            for d in grp.get("drop", []): rec["s"].pop(d, None)
            if re.match(r"totals?$", name, re.I): tot = rec["s"]; continue
            for k, v in rec["s"].items(): summed[k] = summed.get(k, 0) + v
            if re.match(r"(team|tm|(team )?tm ?team|team team|opponents?)$", name, re.I): continue
            rows.append(rec)
        if tot and (cap, tuple(keys)) not in tchecked:               # players + team line against the posted Totals row
            tchecked.add((cap, tuple(keys)))
            skip = set(grp.get("max", [])) | set(grp.get("no_sum", []))
            for k, v in tot.items():
                if k in skip or re.search(r"%|PCT|AVG|LONG|^LG$|_LG$", k): continue
                if v == 0 and summed.get(k, 0) > 0 and k in ("MIN", "SP"): continue   # Totals rows leave these blank
                tcheck[0] += 1
                if abs(v - summed.get(k, 0)) < 0.011: tcheck[1] += 1
                else: tcheck[2].append({"grp": grp["id"], "k": k, "posted": v, "summed": round(summed.get(k, 0), 2)})
    for r in rows:
        info = roster.get(r["p"])
        if info:
            if info.get("n") and "n" not in r: r["n"] = info["n"]
            if info.get("pos") and "bpos" not in r: r["bpos"] = info["pos"]
            if info.get("st"): r["st"] = True
    seen = set(); uniq = []
    for r in rows:                                            # some pages post a table twice
        k = (r["grp"], r["p"])
        if k in seen: continue
        seen.add(k); uniq.append(r)
    g["_tcheck"] = tcheck
    return g, uniq

def match_group(cap, header, sp):
    hk = {norm_key(h) for h in header}
    for grp in sp["groups"]:
        if re.search(grp["caption"], cap, re.I) and all(k in hk for k in grp.get("needs", [])) and not any(k in hk for k in grp.get("not", [])): return grp
    return None

def parse_team_stats(tabs, cfg):
    out = {}
    for t in tabs:
        if not re.match(r"Team Statistics", t["caption"], re.I): continue
        header, body = grid(t)
        hk = [h.strip() for h in header]
        us_col = next((i for i, h in enumerate(hk) if i and team_is_us(h, cfg)), None)
        if us_col is not None and len(hk) == 3:                 # Statistic | OPP | US
            op_col = 3 - us_col; sect = ""
            for r in body:
                if len(r) == 1: sect = r[0]; continue
                if len(r) != 3: continue
                put_team(out, sect, r[0], r[us_col], r[op_col])
        else:                                                   # section row, then one line per team (or us/opp by order)
            sect = None; lines = []
            def flush():
                if sect and len(lines) == 2:
                    a, b = lines
                    ua, ub = team_is_us(a[0], cfg), team_is_us(b[0], cfg)
                    if ua != ub:
                        us, op = (a, b) if ua else (b, a)
                        put_team(out, "", sect, us[-1], op[-1])
            for r in body:
                if len(r) == 1:
                    flush(); sect = r[0]; lines = []
                else: lines.append(r)
            flush()
    return out

def put_team(out, sect, label, us, op):
    full = (sect + " " + label) if sect and sect.lower() not in label.lower() else label
    key = norm_key(full); labs = out.setdefault("_labels", {})
    nice = (sect + ": " + label) if sect and sect.lower() not in label.lower() else label
    ku, vu = parse_val(us); ko, vo = parse_val(op)
    if ku == "pair" or ko == "pair":
        vu = vu if ku == "pair" else (vu if ku != "text" else 0, 0); vo = vo if ko == "pair" else (vo if ko != "text" else 0, 0)
        out[key + "_A"] = [vu[0], vo[0]]; out[key + "_B"] = [vu[1], vo[1]]
        m = re.match(r"(.*?)\s+-\s+(.+)$", label)                # "Penalties - Yds" -> Penalties / Penalties Yds
        if m:
            left, right = m.group(1).strip(), m.group(2).strip(); lw = left.split()
            pre = (sect + ": ") if sect and sect.lower() not in label.lower() else ""
            labs[key + "_A"] = pre + left; labs[key + "_B"] = pre + (" ".join(lw[:-1] + [right]) if len(lw) > 1 else left + " " + right)
        else:
            labs[key + "_A"] = nice + " (first number)"; labs[key + "_B"] = nice + " (second number)"
    elif "text" in (ku, ko): return
    else: out[key] = [vu, vo]; labs[key] = nice

# ---------- season page ----------
def parse_season(page, sp):
    """Posted season totals per player, used only to check our game-by-game sums."""
    out = {}
    for t in tables(page):
        for grp in sp["groups"]:
            pat = grp.get("season_caption")
            if not pat or not re.search(pat, t["caption"], re.I): continue
            header, body = grid(t)
            if grp.get("season_columns"): header = list(grp["season_columns"])
            pcol = next((i for i, h in enumerate(header) if h.strip().lower() == "player"), None)
            if pcol is None: continue
            keys = [norm_key(h) for h in header]; ren = dict(grp.get("rename", {})); ren.update(grp.get("season_rename", {}))
            for r in body:
                if len(r) != len(header): continue
                name = clean_name(r[pcol])
                if not name or re.match(r"(totals?|team|tm|(team )?tm ?team|team team|opponents?)$", name, re.I): continue
                rec = out.setdefault(grp["id"], {}).setdefault(name, {})
                for i, (k, v) in enumerate(zip(keys, r)):
                    if i == pcol: continue
                    kind, val = parse_val(v)
                    if ren.get(k, k) in grp.get("innings", []) and kind == "num": val = round(int(val) + round((val - int(val)) * 10) / 3, 3)
                    split = grp.get("season_split", grp.get("split", {})).get(k)
                    if split and kind == "pair": rec[split[0]], rec[split[1]] = val
                    elif kind in ("num", "min", "blank"): rec.setdefault(ren.get(k, k), val)
    return out

def parse_roster(page):
    """Name -> jersey number, listed position and class year from the roster page."""
    out = {}
    for t in tables(page):
        if not re.search(r"Roster", t["caption"], re.I): continue
        header, body = grid(t); hk = [norm_key(h) for h in header]
        ni = next((i for i, k in enumerate(hk) if k in ("FULL_NAME", "NAME", "PLAYER")), None)
        if ni is None: continue
        pi = next((i for i, k in enumerate(hk) if k in ("POS", "POSITION")), None); ji = hk.index("#") if "#" in hk else None
        yi = next((i for i, k in enumerate(hk) if k in ("YR", "CL", "YEAR", "ACADEMIC_YEAR")), None)
        for r in body:
            if len(r) != len(header) or not r[ni]: continue
            d = {}
            if pi is not None and r[pi]: d["pos"] = r[pi]
            if ji is not None and r[ji]: d["n"] = r[ji]
            if yi is not None and r[yi]: d["yr"] = r[yi]
            out[clean_name(r[ni])] = d
        if out: break
    return out

def canon_names(rows, season):
    """Away scorers sometimes shorten a first name ("Broc" for "Brock"). Where exactly one posted
    season name has the same last name and a first name that starts the same way, use the posted name."""
    posted = {n for g in season.values() for n in g}
    fixes = {}
    for nm in {r["p"] for r in rows} - posted:
        f, _, l = nm.partition(" ")
        c = [p for p in posted if p.partition(" ")[2].lower() == l.lower() and l and
             (p.partition(" ")[0].lower().startswith(f.lower()) or f.lower().startswith(p.partition(" ")[0].lower()))]
        if len(c) == 1: fixes[nm] = c[0]
    for r in rows:
        if r["p"] in fixes: r["p"] = fixes[r["p"]]
    return fixes

def verify(rows, season, sp):
    """Sum each player's game rows and compare with the posted season line."""
    res = {"compared": 0, "matched": 0, "mismatches": []}
    sums = {}
    for r in rows:
        d = sums.setdefault(r["grp"], {}).setdefault(r["p"], {})
        for k, v in r["s"].items():
            if isinstance(v, (int, float)): d[k] = d.get(k, 0) + v
    for grp in sp["groups"]:
        chk = grp.get("check", [])
        for name, posted in season.get(grp["id"], {}).items():
            mine = sums.get(grp["id"], {}).get(name)
            if mine is None:
                if any(posted.get(k) for k in chk): res["mismatches"].append({"grp": grp["id"], "p": name, "k": "(no game rows)", "posted": None, "summed": None})
                continue
            for k in chk:
                if k not in posted or k not in mine: continue
                res["compared"] += 1
                tol = 0.6 if k == "MIN" else 0.02
                if abs(posted[k] - mine[k]) <= tol: res["matched"] += 1
                else: res["mismatches"].append({"grp": grp["id"], "p": name, "k": k, "posted": posted[k], "summed": round(mine[k], 2)})
    return res

# ---------- run ----------
def pull_sport(sid, sp, cfg, outdir, cache=None, full=False):
    base = cfg["team"]["site"].rstrip("/")
    season_url = "%s/sports/%s/stats/%s" % (base, sp["slug"], sp["season"])
    page = fetch(season_url, None if not cache else cache, "%s-season.html" % sid if cache else None)
    # only this sport's games: the page also carries a site-wide scoreboard with other teams' links
    ids = sorted(set(re.findall(r"boxscore\.aspx\?id=(\d+)&(?:amp;)?path=" + re.escape(sp["path"]) + r"\b", page)), key=int)
    fp = os.path.join(outdir, "%s.json" % sid)
    old = json.load(open(fp)) if (os.path.exists(fp) and not full) else None
    have = {g["id"] for g in old["games"]} if old and old.get("season") == sp["season"] else set()
    games = [g for g in (old["games"] if have else [])]; rows = [r for r in (old["rows"] if have else [])]
    new = 0; failed = []
    for gid in ids:
        if gid in have: continue
        try:
            bp = fetch("%s/boxscore.aspx?id=%s&path=%s" % (base, gid, sp["path"]), cache, "%s-%s.html" % (sp["path"], gid) if cache else None)
            g, rr = parse_box(bp, gid, sp, cfg)
            if "pf" not in g or not rr: failed.append(gid); continue
            g["url"] = "%s/boxscore.aspx?id=%s&path=%s" % (base, gid, sp["path"])
            games.append(g); rows += rr; new += 1
        except Exception as e:
            failed.append("%s (%s)" % (gid, type(e).__name__))
    tlabels = dict(old.get("team_labels", {})) if have else {}
    for g in games: tlabels.update(g["team"].pop("_labels", {}))
    tlabels.update(sp.get("team_labels", {}))
    games.sort(key=lambda g: (g.get("date", ""), int(g["id"])))
    order = {g["id"]: i for i, g in enumerate(games)}
    rows.sort(key=lambda r: (order.get(r["g"], 0), r["grp"]))
    tc = dict(old.get("totals_check", {})) if have else {}
    tc = {"compared": tc.get("compared", 0), "matched": tc.get("matched", 0), "mismatches": tc.get("mismatches", [])}
    for g in games:
        c = g.pop("_tcheck", None)
        if c: tc["compared"] += c[0]; tc["matched"] += c[1]; tc["mismatches"] += [dict(m, g=g["id"]) for m in c[2]]
    season = parse_season(page, sp)
    merges = canon_names(rows, season)
    roster = {}
    try:
        rp = fetch("%s/sports/%s/roster/%s" % (base, sp["slug"], sp["season"]), cache, "%s-roster.html" % sid if cache else None)
        roster = parse_roster(rp)
        merges.update(canon_names(rows, {"r": roster}))
    except Exception as e:
        failed.append("roster (%s)" % type(e).__name__)
    logo_us = next((g["logo_us"] for g in games if g.get("logo_us")), None)
    for g in games: g.pop("logo_us", None)
    chk = verify(rows, season, sp)
    data = {"schema": 1, "sport": sid, "label": sp["label"], "season": sp["season"], "source": season_url,
            "pulled_at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "team_labels": tlabels, "logo": logo_us, "roster": roster, "games": games, "rows": rows, "check": chk, "totals_check": tc, "name_merges": merges, "failed": failed}
    json.dump(data, open(fp, "w"), separators=(",", ":"), ensure_ascii=False)
    return {"sport": sid, "label": sp["label"], "season": sp["season"], "games": len(games), "new_games": new,
            "rows": len(rows), "players": len({r["p"] for r in rows}), "pulled_at": data["pulled_at"],
            "last_game": games[-1].get("date") if games else None, "check": {k: chk[k] for k in ("compared", "matched")}, "totals_check": {k: tc[k] for k in ("compared", "matched")},
            "mismatches": len(chk["mismatches"]), "failed": failed, "file": "%s.json" % sid}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sport", action="append"); ap.add_argument("--full", action="store_true")
    ap.add_argument("--cache"); ap.add_argument("--config", default=os.path.join(HERE, "..", "sports.config.json"))
    ap.add_argument("--out", default=os.path.join(HERE, "..", "data"))
    a = ap.parse_args()
    cfg = json.load(open(a.config)); os.makedirs(a.out, exist_ok=True)
    ipath = os.path.join(a.out, "index.json")
    index = {x["sport"]: x for x in (json.load(open(ipath))["sports"] if os.path.exists(ipath) else [])}
    for sid, sp in cfg["sports"].items():
        if a.sport and sid not in a.sport: continue
        if not sp.get("enabled", True): continue
        s = pull_sport(sid, sp, cfg, a.out, a.cache, a.full); index[sid] = s
        print("%-8s games %2d (+%d new)  rows %4d  players %3d  check %d/%d  mismatches %d  failed %s" % (
            sid, s["games"], s["new_games"], s["rows"], s["players"], s["check"]["matched"], s["check"]["compared"], s["mismatches"], s["failed"] or "-"))
    json.dump({"schema": 1, "sports": [index[k] for k in cfg["sports"] if k in index]}, open(ipath, "w"), indent=1)

if __name__ == "__main__":
    main()
