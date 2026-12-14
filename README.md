<div align="center">

# 🍔 America’s Fast Food Footprint — US Fast Food & Adult Obesity Explorer

<p align="center">
  <strong>Interactive geospatial and statistical analytics dashboard exploring 49,999 US fast-food locations, ZIP code hotspots, chain co-location patterns, and state-level adult obesity prevalence (2007 snapshot).</strong>
</p>

<p align="center">
  <a href="https://github.com/saboye/us-fast-food/stargazers"><img src="https://img.shields.io/github/stars/saboye/us-fast-food?style=for-the-badge&color=gold" alt="Stars"/></a>
  <a href="https://github.com/saboye/us-fast-food/network/members"><img src="https://img.shields.io/github/forks/saboye/us-fast-food?style=for-the-badge&color=blue" alt="Forks"/></a>
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Flask-3.1-000000?style=for-the-badge&logo=flask&logoColor=white" alt="Flask" />
  <img src="https://img.shields.io/badge/Leaflet-1.6-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/OpenStreetMap-Streets-7EBC6F?style=for-the-badge&logo=openstreetmap&logoColor=white" alt="OpenStreetMap" />
  <img src="https://img.shields.io/badge/Playwright-POM_E2E-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright" />
</p>

<p align="center">
  <a href="#-quick-start--web-interface">Web Interface</a> •
  <a href="#-features">Key Features</a> •
  <a href="#-architecture--pipeline">Architecture</a> •
  <a href="#-key-analytical-findings">Findings</a> •
  <a href="#-rest-api-documentation">REST API</a> •
  <a href="#-publishing-online">Publish Online</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-testing">Testing</a>
</p>

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-features)
- [Architecture & Pipeline](#-architecture--pipeline)
- [Quick Start & Web Interface](#-quick-start--web-interface)
- [Key Analytical Findings](#-key-analytical-findings)
- [REST API Documentation](#-rest-api-documentation)
- [Publishing Online](#-publishing-online)
- [Installation](#-installation)
- [CLI & Build Usage](#-cli--build-usage)
- [Testing](#-testing)
- [Project Directory Structure](#-project-directory-structure)
- [Data Sources & Methodology](#-data-sources--methodology)
- [Contributing](#-contributing)

---

## 🔎 Overview

**America’s Fast Food Footprint** is a full-stack and static-deployable data analytics platform built to investigate the geographic distribution of 10 major US fast-food chains across all 50 states and Washington, DC.

It joins **49,999 deduplicated restaurant listings** with **US Census 2007 state populations** and **CDC BRFSS 2007 adult obesity estimates (ages 20+)** to surface national correlations, local **ZIP code clustering hotspots**, and **brand-to-brand co-location affinities**—all inside a black-and-gold interactive web dashboard with zero database dependencies.

---

## ✨ Features

- **🗺️ Interactive Choropleth & OpenStreetMap Street Explorer**:
  - Toggle between **Listings per 100k**, **Adult obesity (%)**, **Listing count**, and **Restaurant locations** (clustered markers).
  - Click **Locate** on any restaurant or ZIP code hotspot to zoom directly to street level over **OpenStreetMap** tiles with a direct **Open in OpenStreetMap ↗** popup link.
  - Quick-focus shortcuts for **Alaska (AK)**, **Hawaii (HI)**, and the full **US view**.
- **📍 ZIP Code Hotspots Analysis**:
  - Live summary cards for **Covered ZIPs**, **Multi-chain ZIP share (%)**, **Average listings per ZIP**, and **Most chains in a single ZIP**.
  - Top 20 ZIP hotspots table showing listing volume, distinct chain count, brand mix badges, click-to-filter directory, map Locate, and one-click **Hotspots CSV** export.
- **🔗 Chain Co-Location & 10×10 Heatmap Matrix**:
  - Compare all 10 chains by **Most shared ZIPs**, **Highest overlap (Jaccard %)**, or **Strongest affinity (Lift)**.
  - Interactive **10×10 co-location matrix** with hover tooltips and click-to-filter brand headers.
- **📈 Statistical Correlation & Scatterplot**:
  - Live unweighted OLS linear fit, **Pearson’s r**, and **R²** explained variance recalculated dynamically for any selected chain.
- **🔍 Searchable Restaurant Directory & Exports**:
  - Instant search across city, street address, state, and 5-digit ZIP code.
  - One-click CSV downloads for **State comparisons**, **ZIP hotspots**, and **Filtered restaurant listings**.
- **🌐 Dual Deployment Ready**:
  - Publish as a zero-backend static site via [`docs/index.html`](docs/index.html) (GitHub Pages / Netlify / Vercel) or as a cloud Flask web app via Gunicorn (`Procfile` & `render.yaml`).

---

## 🏗️ Architecture & Pipeline

```
  Raw CSV Sources (fastfoodmaps.csv + reference.csv)
                          │
                          ▼
        ┌───────────────────────────────────┐
        │   analysis.py (ETL & Analytics)   │
        │  • Deduplicate 50,002 → 49,999    │
        │  • Join 2007 Census & CDC BRFSS   │
        │  • Compute ZIP Hotspots & Lift    │
        └─────────────────┬─────────────────┘
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
┌───────────────────────┐   ┌──────────────────────────┐
│  Static Site Builder  │   │   Flask Server (app.py)  │
│  → docs/index.html    │   │  • / (Dashboard UI)      │
│  (GitHub Pages / CDN) │   │  • /api/states           │
└───────────────────────┘   │  • /api/listings         │
                            │  • /api/zip-hotspots     │
                            │  • /api/colocation       │
                            │  • /data/<file>.csv      │
                            └─────────────┬────────────┘
                                          ▼
                   ┌─────────────────────────────────────┐
                   │   Interactive Browser Dashboard     │
                   │  • Black & Gold Editorial Theme     │
                   │  • Leaflet + OpenStreetMap Locate   │
                   │  • Scatterplot & Co-Location Matrix │
                   │  • Verified by Playwright POM E2E   │
                   └─────────────────────────────────────┘
```

---

## 🚀 Quick Start & Web Interface

### Option 1: Run the Local Flask Web App

```powershell
# Windows PowerShell
.\.venv\Scripts\python.exe app.py
```

```bash
# macOS / Linux
.venv/bin/python app.py
```

Once running, open **`http://127.0.0.1:5000`** in your browser.

### Option 2: Open the Standalone Static Bundle
Open [`docs/index.html`](docs/index.html) directly in any browser—all 49,999 records, Leaflet assets, and Natural Earth state boundaries are embedded inline (OpenStreetMap street tiles load online when using **Locate** or **Restaurant locations**).

---

## 📊 Key Analytical Findings

### National Snapshot Summary (2007)

| Metric | Value | Note |
| :--- | :---: | :--- |
| **Unique Listings** | **49,999** | 3 exact duplicates removed from 50,002 source rows |
| **Geographic Coverage** | **51 areas** | 50 US states + Washington, DC |
| **Chains Tracked** | **10** | McDonald’s, Burger King, Pizza Hut, Taco Bell, Wendy’s, KFC, Jack in the Box, Hardee’s, Carl’s Jr., In-N-Out |
| **Pearson Correlation (*r*)** | **0.601** | Density per 100k vs. adult obesity % (0.588 excluding DC; Spearman ρ = 0.594) |
| **Covered ZIP Codes** | **16,863** | Average of **2.96 listings** per covered ZIP |
| **Multi-Chain ZIP Codes** | **47.8%** | **8,065** ZIP codes contain 2 or more distinct chains |
| **Top ZIP Hotspots** | **21 listings** | `29607` (Greenville, SC · 7 chains) & `92335` (Fontana, CA · 9 chains) |
| **Most Co-Located Pair** | **Taco Bell + KFC** | **3,429 shared ZIPs** (53.0% Jaccard overlap · 2.36× lift) |
| **Strongest Affinity (Lift)** | **Carl’s Jr. + In-N-Out** | **9.92× lift** (strong West Coast regional overlap) |

> [!NOTE]
> These descriptive statistics compare restaurant listing density with state survey estimates without adjusting for income, urbanization, regional clustering, or survey uncertainty. Restaurant availability is an imperfect proxy for consumption, and individual risk or causal effects cannot be inferred.

---

## 📡 REST API Documentation

The Flask backend (`app.py`) exposes JSON and CSV endpoints for programmatic access:

### 1. State-Level Metrics & Chain Counts
`GET /api/states`

Returns all 51 areas with 2007 population, adult obesity prevalence (`obesity_pct_20plus`), 95% confidence limits, total listings, density per 100k residents, and per-chain counts.

### 2. Filtered Restaurant Listings
`GET /api/listings?state=NE&chain=MCD`

**Query Parameters (optional):**
- `state`: 2-letter state code (e.g., `CA`, `TX`, `NE`, `DC`).
- `chain`: 3-letter chain code (`MCD`, `BKG`, `PZH`, `TCB`, `WDY`, `KFC`, `JIB`, `HDE`, `CJR`, `INO`).

### 3. ZIP Code Hotspots
`GET /api/zip-hotspots?state=CA&limit=5`

**Query Parameters (optional):**
- `state`, `chain`: Filter by state and/or chain.
- `limit`: Number of top ZIPs to return (`1–100`, default `25`).

**Example Response:**
```json
{
  "total_zips": 16863,
  "multi_chain_zips": 8065,
  "multi_chain_pct": 47.8,
  "avg_listings_per_zip": 2.96,
  "max_chains_in_zip": 9,
  "hotspots": [
    {
      "zip": "29607",
      "state": "SC",
      "city": "Greenville",
      "listings": 21,
      "chains": 7,
      "top_chain": "MCD",
      "lat": 34.8254,
      "lon": -82.3401
    }
  ]
}
```

### 4. Chain Co-Location Analysis
`GET /api/colocation?state=CA&chain=INO`

Returns shared ZIP counts, Jaccard overlap percentages, and co-location lift for chain pairs within the selected scope.

### 5. CSV Dataset Downloads
`GET /data/<filename>`

Supports `states.csv`, `reference.csv`, and `fastfoodmaps.csv`.

---

## 🌐 Publishing Online

### Option 1: GitHub Pages / Netlify / Vercel (Static Site)
1. Rebuild the self-contained static bundle:
   ```bash
   python analysis.py
   ```
2. **GitHub Pages**: Go to **Repository Settings → Pages**, set Source to **Deploy from a branch**, and select `main` with the `/docs` folder.
3. **Netlify / Vercel / Cloudflare Pages**: Set the publish directory to `docs` (build command: `python analysis.py`).

### Option 2: Render / Railway / Heroku (Flask + Gunicorn)
The repository includes [`Procfile`](Procfile), [`render.yaml`](render.yaml), and `gunicorn` in [`requirements.txt`](requirements.txt), and `app.py` reads the `PORT` environment variable automatically:
- **Render**: Connect `saboye/us-fast-food` and deploy using `render.yaml`.
- **Railway / Heroku**: Push the repo; `Procfile` launches `gunicorn app:app --bind 0.0.0.0:$PORT`.

---

## 💻 Installation

### Prerequisites
- Python 3.10+
- Node.js 18+ (only required for Playwright E2E tests)
- Git

### Setup Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/saboye/us-fast-food.git
   cd us-fast-food
   ```

2. **Create and activate a Python virtual environment:**
   ```powershell
   # Windows PowerShell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
   ```bash
   # macOS / Linux
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **(Optional) Install Playwright for E2E tests:**
   ```bash
   npm install
   npx playwright install chromium
   ```

---

## 🛠️ CLI & Build Usage

### Rebuild Datasets & Static Bundle
```bash
python analysis.py
```
This regenerates `data/states.csv` and builds the publishable static dashboard at `docs/index.html`.

### Use Analytics Functions in Python
```python
from analysis import analyze, zip_hotspots, chain_colocation

states, points = analyze()
hotspots = zip_hotspots(points, state="CA", limit=5)
coloc = chain_colocation(points, state="CA", brand="INO")

print(hotspots["hotspots"][0])
print(coloc["pairs"][0])
```

---

## 🧪 Testing

### Python Unit & API Tests
```bash
python -m unittest -v
```
Covers dataset integrity (51 areas, 49,999 records, Pearson *r* = 0.6014), ZIP hotspot & co-location calculations, HTML rendering, and all Flask API routes (`3 passed`).

### Playwright End-to-End Tests (CommonJS + Page Object Model)
```bash
npm run test:e2e
```
Playwright automatically launches the Flask server (`app.py`) and runs 5 Chromium E2E tests structured with a CommonJS Page Object Model (`tests/pages/DashboardPage.js`):
- Branding, black-and-gold theme verification, and baseline KPI metrics with zero page errors.
- State (`CA`) and chain (`INO`) filtering and reset behavior.
- ZIP code hotspots KPIs, co-location metric switching (`shared` → `lift`), and click-to-filter directory.
- Interactive 10×10 co-location matrix filtering and restaurant directory search.
- **Locate** action loading OpenStreetMap tiles and external OpenStreetMap popup links.

---

## 📂 Project Directory Structure

```
us-fast-food/
├── app.py                      # Flask web server & REST API
├── analysis.py                 # Data pipeline, ZIP/co-location analytics & static builder
├── index.html                  # Dashboard HTML/CSS template (black & gold theme)
├── test_app.py                 # Python unit & Flask API tests
├── requirements.txt            # Python dependencies (Flask, Gunicorn)
├── Procfile                    # Gunicorn launch command for PaaS hosting
├── render.yaml                 # Render deployment blueprint
├── package.json                # CommonJS Node configuration & Playwright scripts
├── playwright.config.js        # Playwright runner config (auto-starts Flask webServer)
├── README.md                   # Project documentation
│
├── data/
│   ├── fastfoodmaps.csv        # Original 50,002 restaurant listings
│   ├── reference.csv           # 2007 US Census population & CDC BRFSS obesity data
│   └── states.csv              # Joined state-level summary output
│
├── docs/
│   └── index.html              # Self-contained static bundle for GitHub Pages / CDN
│
├── static/
│   ├── app.js                  # Client-side analytics, Leaflet/OSM map & UI logic
│   ├── leaflet.css             # Local Leaflet stylesheet
│   ├── leaflet.min.js          # Local Leaflet 1.6.0 library
│   ├── LICENSE-leaflet.txt     # Leaflet BSD-2-clause license
│   └── us.json                 # Simplified Natural Earth US state boundaries
│
└── tests/
    ├── dashboard.spec.js       # Playwright CommonJS E2E test suite
    └── pages/
        └── DashboardPage.js    # Page Object Model (POM) for the dashboard
```

---

## 📚 Data Sources & Methodology

- **Restaurant Listings**: `data/fastfoodmaps.csv` (undated; [historical dataset documentation](https://scmuncey.github.io/project_fastfoodZIP.html) supports a summer 2007 snapshot). ZIP codes are zero-padded to 5 digits.
- **Adult Obesity Prevalence**: [CDC BRFSS 2007, Table 40 (p. 129)](https://www.cdc.gov/mmwr/PDF/ss/ss5901.pdf#page=131) — self-reported BMI ≥30 prevalence for adults aged 20+ with 95% confidence intervals.
- **State Populations**: [US Census Statistical Abstract 2011, Table 12](https://www2.census.gov/library/publications/2010/compendia/statab/130ed/tables/pop.pdf#page=18) — July 2007 resident populations (301,579,000 total).
- **Geography & Mapping**: [Natural Earth](https://www.naturalearthdata.com/) public-domain state boundaries (simplified at 0.035°), [Leaflet](https://leafletjs.com/) 1.6.0, and [OpenStreetMap](https://www.openstreetmap.org/copyright) street tiles.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
1. Fork the Project: `https://github.com/saboye/us-fast-food`
2. Create your Feature Branch: `git checkout -b feature/AmazingFeature`
3. Commit your Changes: `git commit -m 'Add some AmazingFeature'`
4. Push to the Branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

---

<div align="center">
  <sub>Built for interactive US geospatial &amp; public health data exploration.</sub><br>
  <sub>GitHub: <a href="https://github.com/saboye/us-fast-food">saboye/us-fast-food</a></sub>
</div>
