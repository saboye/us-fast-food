import csv
import json
from pathlib import Path
from statistics import correlation
from collections import Counter, defaultdict

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
DOCS = ROOT / "docs"
BRANDS = dict(MCD="McDonald’s", BKG="Burger King", PZH="Pizza Hut", TCB="Taco Bell",
              WDY="Wendy’s", KFC="KFC", JIB="Jack in the Box", HDE="Hardee’s",
              CJR="Carl’s Jr.", INO="In-N-Out")

def analyze():
    with (DATA / "fastfoodmaps.csv").open(newline="", encoding="utf-8-sig") as f:
        source = csv.reader(f)
        next(source)
        unique = dict.fromkeys(map(tuple, source))
    points = [[b, float(y), float(x), a, c, s, z.zfill(5)] for b,y,x,a,c,s,z,_ in unique]
    totals = Counter((p[5], p[0]) for p in points)
    with (DATA / "reference.csv").open() as f:
        rows = list(csv.DictReader(f))
    assert {p[5] for p in points} == {s['state'] for s in rows}
    assert {p[0] for p in points} == set(BRANDS)
    for row in rows:
        for k in list(row)[2:]:
            row[k] = float(row[k]) if k != 'population_2007' else int(row[k])
        counts = {b: totals[row['state'], b] for b in BRANDS}
        row['listings'] = sum(counts.values())
        row['per_100k'] = row['listings'] * 100000 / row['population_2007']
        row.update(counts)
    return rows, points

def zip_hotspots(points, state="", brand="", limit=25):
    grouped = defaultdict(list)
    for p in points:
        if (state and p[5] != state) or (brand and p[0] != brand):
            continue
        grouped[(p[6], p[5])].append(p)
    summary = []
    for (zip_code, st), items in grouped.items():
        city = Counter(p[4].strip() for p in items).most_common(1)[0][0]
        chain_counts = Counter(p[0] for p in items)
        summary.append({
            "zip": zip_code,
            "state": st,
            "city": city,
            "listings": len(items),
            "chains": len(chain_counts),
            "top_chain": chain_counts.most_common(1)[0][0],
            "chain_counts": dict(chain_counts.most_common()),
            "lat": round(sum(p[1] for p in items) / len(items), 4),
            "lon": round(sum(p[2] for p in items) / len(items), 4),
        })
    summary.sort(key=lambda r: (-r["listings"], -r["chains"], r["zip"]))
    total_zips = len(summary)
    multi_chain_zips = sum(1 for r in summary if r["chains"] >= 2)
    return {
        "total_zips": total_zips,
        "multi_chain_zips": multi_chain_zips,
        "multi_chain_pct": round(100 * multi_chain_zips / total_zips, 1) if total_zips else 0.0,
        "avg_listings_per_zip": round(sum(r["listings"] for r in summary) / total_zips, 2) if total_zips else 0.0,
        "max_chains_in_zip": max((r["chains"] for r in summary), default=0),
        "hotspots": summary[:limit],
    }

def chain_colocation(points, state="", brand=""):
    zips = defaultdict(set)
    for p in points:
        if state and p[5] != state:
            continue
        zips[(p[6], p[5])].add(p[0])
    total_zips = len(zips)
    brand_zips = Counter(b for brands in zips.values() for b in brands)
    pair_counts = Counter()
    for brands in zips.values():
        ordered = sorted(brands)
        for i, a in enumerate(ordered):
            for b in ordered[i + 1:]:
                pair_counts[(a, b)] += 1
    pairs = []
    for (a, b), shared in pair_counts.items():
        if brand and brand not in (a, b):
            continue
        union = brand_zips[a] + brand_zips[b] - shared
        jaccard = shared / union if union else 0.0
        expected = (brand_zips[a] * brand_zips[b]) / total_zips if total_zips else 0.0
        lift = shared / expected if expected else 0.0
        pairs.append({
            "pair": [a, b],
            "names": [BRANDS[a], BRANDS[b]],
            "shared_zips": shared,
            "jaccard_pct": round(100 * jaccard, 1),
            "lift": round(lift, 2),
        })
    pairs.sort(key=lambda r: (-r["shared_zips"], -r["jaccard_pct"]))
    return {
        "total_zips": total_zips,
        "brand_zips": {b: brand_zips[b] for b in BRANDS},
        "pairs": pairs,
    }

def render(rows, points):
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    for name in ['leaflet.css','leaflet.min.js','us.json','app.js']:
        html = html.replace('@@'+name, (ROOT/'static'/name).read_text(encoding='utf8'))
    data = json.dumps([BRANDS, rows, points],separators=(',',':')).replace('<',r'\u003c')
    return html.replace('@@data',data)

def build_static(rows=None, points=None):
    if rows is None or points is None:
        rows, points = analyze()
    DOCS.mkdir(exist_ok=True)
    out = DOCS / "index.html"
    out.write_text(render(rows, points), encoding="utf8")
    return out

if __name__ == '__main__':
    rows, points = analyze()
    with (DATA/'states.csv').open('w',newline='') as f:
        writer = csv.DictWriter(f,fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
    out = build_static(rows, points)
    print(len(points), correlation([s['per_100k'] for s in rows],[s['obesity_pct_20plus'] for s in rows]), out)
