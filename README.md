# America’s Fast Food Footprint

Interactive US fast-food density, ZIP code hotspot, chain co-location, and adult obesity explorer (2007 snapshot).

Use Python 3.10 or newer.

## Local setup

### Windows PowerShell

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

### macOS or Linux

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

Visit http://127.0.0.1:5000/ and stop with Ctrl+C. The dashboard embeds all listings and uses local Leaflet assets—no map API key, database, or external tile service is required. Use the state selector for small areas or AK and HI, choose **Restaurant locations** to explore clustered records, click a city or ZIP code to filter the directory, and explore the **ZIP code hotspots & chain co-location** section to inspect local clustering and brand overlap.

Using your environment's Python, run `python -m unittest` for checks or `python analysis.py` to rebuild `data/states.csv` and the standalone static bundle at `docs/index.html`. Restart Flask after changes—the web page is assembled at startup from `index.html` and `static/*`.

## Publishing online

This project supports both **zero-backend static hosting** and **Flask cloud hosting**:

### Option 1: Static hosting (GitHub Pages, Netlify, Vercel, Cloudflare Pages)
1. Run `python analysis.py` to generate the self-contained bundle at `docs/index.html`.
2. **GitHub Pages**: Push this repository to GitHub, open **Settings → Pages**, set Source to **Deploy from a branch**, and select `main` with the `/docs` folder.
3. **Netlify / Vercel / Cloudflare Pages**: Set the publish/output directory to `docs` (no build command needed if `docs/index.html` is committed, or set build command to `python analysis.py`).

### Option 2: Flask web app (Render, Railway, Fly.io, Heroku)
The repository includes `Procfile`, `render.yaml`, and `gunicorn` in `requirements.txt`, and `app.py` reads `PORT` automatically:
- **Render**: Connect the repo and deploy using `render.yaml` (or set Start Command to `gunicorn app:app --bind 0.0.0.0:$PORT`).
- **Railway / Heroku**: Push the repo; the included `Procfile` launches Gunicorn automatically.

## Data access

- `/api/states` returns all 51 areas and chain counts.
- `/api/listings?state=NE&chain=MCD` filters the directory. Both parameters are optional.
- `/api/zip-hotspots?state=CA&chain=MCD&limit=25` returns ZIP hotspot summary metrics and top ZIP codes by listing count.
- `/api/colocation?state=CA&chain=KFC` returns ZIP-level brand co-location pairs with shared ZIP counts, Jaccard overlap %, and lift.
- `/data/states.csv`, `/data/reference.csv` and `/data/fastfoodmaps.csv` provide joined, reference and original data. The original includes phone numbers. Review rights and accuracy before redistribution.
- Chain columns correspond to the `BRANDS` mapping in `analysis.py`. ZIP codes are padded to five digits for display. Import as text to preserve leading zeros.

## Reading the results

49,999 distinct records remain after removing three exact duplicates. Multiple records with the same coordinates may represent separate outlets or geocoding artifacts. Coordinates are used for dots, while the state field determines totals. City ranks use trimmed uppercase city names within each state.

ZIP hotspots group records by 5-digit padded ZIP code and state (16,863 covered ZIPs nationally; 47.8% contain 2+ chains). Chain co-location evaluates how frequently two brands appear in the same ZIP code using shared ZIP count, Jaccard overlap (shared / union ZIPs), and lift (observed vs. expected co-occurrence under independence).

Pearson r is 0.601 across the states plus DC and 0.588 excluding DC. Spearman rank correlation with DC is 0.594. These descriptive results compare listing density with survey estimates, without adjustment for regional clustering, population characteristics or survey uncertainty. Restaurant availability is an imperfect proxy for consumption. Individual risk and causal effects cannot be inferred. A state selection focuses the map, rankings, ZIP hotspots, co-location, and directory. Chain selection recalculates density and association across all 51 areas including zeros. The national prevalence card displays an unweighted median.

## Sources

- Supplied fastfoodmaps.csv has no date. [Historical description](https://scmuncey.github.io/project_fastfoodZIP.html) supports the assumed 2007 snapshot.
- [CDC BRFSS 2007, Table 40, printed page 129](https://www.cdc.gov/mmwr/PDF/ss/ss5901.pdf#page=131) provides BMI ≥30 prevalence for adults aged 20+ and 95% confidence limits in percentage points. Height and weight were self-reported.
- [Census Statistical Abstract 2011, Table 12](https://www2.census.gov/library/publications/2010/compendia/statab/130ed/tables/pop.pdf#page=18) provides July 2007 resident population in thousands. The reference CSV multiplies by 1,000. Rounded area totals sum to 301,579,000.
- [Natural Earth](https://www.naturalearthdata.com/) public-domain state boundaries from QGIS world_map.gpkg, simplified for display at 0.035 degrees. [Leaflet](https://leafletjs.com/) 1.6.0 is included with its license.
