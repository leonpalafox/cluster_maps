# Mapa de Marginación Urbana por AGEB — México 2020

An interactive choropleth map of Mexico's **Urban Marginalization Index (IMU) 2020** at the AGEB (Basic Geostatistical Area) level, with a KMeans clustering mode for exploring which areas share similar deprivation profiles.

Built with Next.js 14, MapLibre GL, and PMTiles.

---

## Features

- **81,451 AGEBs** rendered nationally via vector tiles (PMTiles)
- **Two map modes:**
  - **Marginación** — 5-class CONAPO choropleth (Muy bajo → Muy alto)
  - **Clusters** — KMeans grouping of AGEBs by similar indicator profiles (elbow method, k=8)
- **Hover tooltip** — municipality, marginalization category, IMU value
- **Click sidebar** — full AGEB identifiers, IMU score, and either:
  - Marginación mode: individual indicator bars
  - Cluster mode: cluster's mean values per indicator + AGEB's own value as a marker
- **State selector** — fly-to dropdown for all 32 states
- **Cluster filter** — click any cluster in the legend to highlight/dim others
- State boundaries always visible for national context

---

## Data Sources

| Dataset | Source |
|---|---|
| Índice de Marginación Urbana 2020 | [CONAPO](https://www.gob.mx/conapo) |
| Marco Geoestadístico Nacional 2020 | [INEGI](https://www.inegi.org.mx/app/biblioteca/ficha.html?upc=889463807469) |

---

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Map:** react-map-gl v8 + MapLibre GL v4 (no API token needed)
- **Tiles:** PMTiles via `pmtiles` protocol plugin
- **Basemap:** CartoDB Positron (free, no token)
- **Styling:** Tailwind CSS + DM Serif Display / DM Sans
- **Data pipeline:** Python via `uv` (geopandas, scikit-learn, kneed)
- **Tile generation:** tippecanoe

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Get the data

**CONAPO IMU 2020** — place at `data/imu_2020.csv`
- Download from [CONAPO](https://www.gob.mx/conapo/documentos/indices-de-marginacion-2020-284372)

**INEGI Marco Geoestadístico 2020** — extract to `data/MG_2020_Integrado/`
- Download from [INEGI](https://www.inegi.org.mx/app/biblioteca/ficha.html?upc=889463807469)
- You need `conjunto_de_datos/00a.shp` (national AGEBs) and `00ent.shp` (state boundaries)

### 3. Run the data pipeline

Install `uv` (Python package manager) and `tippecanoe`:

```bash
brew install uv tippecanoe   # macOS
```

Then run in order:

```bash
# Optional — run first if you want cluster mode
uv run scripts/cluster_ageb.py

# Build the GeoJSON (joins IMU data + cluster assignments to AGEB geometries)
uv run scripts/prepare_geodata.py

# Generate PMTiles from the GeoJSON
bash scripts/generate_tiles.sh
```

This produces:
- `data/ageb_urban_with_imu.geojson` (~128 MB)
- `public/ageb_marginalization.pmtiles` (~225 MB)
- `public/estados.geojson` (32 state polygons)
- `public/cluster-info.json` (cluster metadata)
- `data/cluster_assignments.csv`

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
├── app/
│   ├── layout.tsx              # Root layout, fonts, metadata
│   ├── page.tsx                # Main page (dynamic import)
│   ├── globals.css             # Tailwind + full-screen map styles
│   └── api/ageb-data/route.ts  # Serves imu_2020.csv as JSON (cached)
├── components/
│   ├── Map.tsx                 # Main map component
│   ├── Header.tsx              # Header + mode toggle
│   ├── MapLegend.tsx           # Legend (marginalization or cluster)
│   ├── Tooltip.tsx             # Hover tooltip
│   ├── Sidebar.tsx             # Click detail panel
│   └── StateSelector.tsx       # Fly-to state dropdown
├── lib/
│   ├── colors.ts               # Marginalization color scale + MapLibre expression
│   ├── clusters.ts             # Cluster types, loader, MapLibre expressions
│   ├── data.ts                 # AgebRecord type, CSV loader
│   └── constants.ts            # Map config, state centers, indicator labels
├── scripts/
│   ├── cluster_ageb.py         # KMeans clustering with elbow method
│   ├── prepare_geodata.py      # Shapefile → GeoJSON pipeline
│   └── generate_tiles.sh       # tippecanoe command
└── data/
    └── imu_2020.csv            # CONAPO IMU 2020 (add manually)
```

---

## Clustering Methodology

The cluster mode uses **KMeans** on 11 raw deprivation indicators:

| Column | Description |
|---|---|
| P6A14NAE | % population 6–14 not attending school |
| SBASC | % without basic education |
| PSDSS | % without health coverage |
| OVSDE | % housing without drainage |
| OVSEE | % housing without electricity |
| OVSAE | % housing without piped water |
| OVPT | % housing with dirt floor |
| OVSREF | % housing without refrigerator |
| OVSINT | % housing without internet |
| OVSCEL | % housing without cell phone |
| OVHAC | % housing overcrowded |

The optimal number of clusters is found automatically using the **elbow method** (`kneed` library, k=2–12). Features are standardized with `StandardScaler` before clustering. Clusters are ordered by mean IMN_2020 (ascending) for consistent color mapping.

**Important:** Clusters represent AGEBs with similar indicator profiles — they are not equivalent to the official CONAPO marginalization categories, which use a composite PCA-based index with different variable weights.

---

## Key Implementation Notes

- `CVE_AGEB` is always a **zero-padded 13-character string** — never treat as a number
- The INEGI shapefile has its own 4-char `CVE_AGEB` column that must be dropped before merging with the CSV to avoid pandas column conflicts
- A **left join** is used so all 81,451 AGEBs are retained; the 30,661 without IMU data appear as "Sin datos" in gray
- PMTiles protocol is registered once via dynamic import of `pmtiles` + `maplibre-gl` before map load
- State boundaries (`estados.geojson`) are always rendered as a GeoJSON layer so national coverage is visible even at low zoom where PMTiles drops tiny AGEBs

---

## License

Data: CONAPO and INEGI data is public domain under Mexican open data policy.
Code: MIT
