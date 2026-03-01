#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "geopandas>=1.0",
#   "pandas>=2.0",
#   "shapely>=2.0",
# ]
# ///
"""
prepare_geodata.py
==================
Reads the INEGI Marco Geoestadístico 2020 AGEB shapefile and the CONAPO
IMU 2020 CSV, joins them, reprojects to WGS84, simplifies geometries,
and exports a GeoJSON ready for tippecanoe.

Usage
-----
    uv run scripts/prepare_geodata.py

Output
------
    data/ageb_urban_with_imu.geojson
"""

from pathlib import Path
import sys

import geopandas as gpd
import pandas as pd

# ── paths ──────────────────────────────────────────────────────────────────

ROOT = Path(__file__).parent.parent
SHP_PATH          = ROOT / "data" / "MG_2020_Integrado" / "conjunto_de_datos" / "00a.shp"
ENT_SHP_PATH      = ROOT / "data" / "MG_2020_Integrado" / "conjunto_de_datos" / "00ent.shp"
CSV_PATH          = ROOT / "data" / "imu_2020.csv"
CLUSTER_CSV_PATH  = ROOT / "data" / "cluster_assignments.csv"
OUT_PATH          = ROOT / "data" / "ageb_urban_with_imu.geojson"
OUT_STATES        = ROOT / "public" / "estados.geojson"

# Simplification tolerance in degrees (~55 m at Mexico's latitude)
SIMPLIFY_TOLERANCE = 0.0005

# ── 1. Load shapefile ───────────────────────────────────────────────────────

print("[1/5] Leyendo shapefile de AGEB urbanas (Marco Geoestadístico 2020)…")
if not SHP_PATH.exists():
    sys.exit(f"No encontrado: {SHP_PATH}")

gdf = gpd.read_file(SHP_PATH)
print(f"      {len(gdf):,} AGEBs · CRS: {gdf.crs.to_epsg() or gdf.crs.name}")

# ── 2. Reproject to WGS84 ──────────────────────────────────────────────────

print("[2/5] Reproyectando a WGS84 (EPSG:4326)…")
gdf = gdf.to_crs(epsg=4326)

# ── 3. Normalise join key ──────────────────────────────────────────────────

print("[3/5] Normalizando clave CVEGEO…")
# CVEGEO is the full 13-char key: ENT(2)+MUN(3)+LOC(4)+AGEB(4)
# The shapefile also has a 4-char CVE_AGEB column — we keep only CVEGEO for the join
# to avoid name collisions after the merge.
gdf["CVEGEO"] = gdf["CVEGEO"].astype(str).str.strip().str.zfill(13)
# Drop the shapefile's own 4-char CVE_AGEB to prevent merge conflicts
gdf = gdf.drop(columns=["CVE_AGEB"], errors="ignore")

# ── 4. Load and join CSV ────────────────────────────────────────────────────

print("[4/5] Cargando y uniendo datos IMU 2020…")
if not CSV_PATH.exists():
    sys.exit(f"No encontrado: {CSV_PATH}")

numeric_cols = [
    "POB_TOTAL", "P6A14NAE", "SBASC", "PSDSS",
    "OVSDE", "OVSEE", "OVSAE", "OVPT",
    "OVSREF", "OVSINT", "OVSCEL", "OVHAC",
    "IM_2020", "IMN_2020",
]
imu = pd.read_csv(
    CSV_PATH,
    dtype={"CVE_AGEB": str},
    low_memory=False,
)
# Rename the CSV key to avoid conflict with shapefile columns
imu = imu.rename(columns={"CVE_AGEB": "CVEGEO"})
imu["CVEGEO"] = imu["CVEGEO"].astype(str).str.strip().str.zfill(13)
for col in numeric_cols:
    if col in imu.columns:
        imu[col] = pd.to_numeric(imu[col], errors="coerce").fillna(0)

keep = ["CVEGEO", "NOM_ENT", "NOM_MUN", "NOM_LOC",
        "GM_2020", "IM_2020", "IMN_2020", "POB_TOTAL",
        "P6A14NAE", "SBASC", "PSDSS",
        "OVSDE", "OVSEE", "OVSAE", "OVPT",
        "OVSREF", "OVSINT", "OVSCEL", "OVHAC"]
imu = imu[[c for c in keep if c in imu.columns]]

before = len(gdf)
# Left join: keep ALL AGEBs; those without IMU data get NaN → "Sin datos"
gdf = gdf.merge(imu, on="CVEGEO", how="left")
matched = gdf["GM_2020"].notna().sum()
print(f"      {before:,} geometrías → {len(gdf):,} total "
      f"({matched:,} con IMU, {len(gdf)-matched:,} sin datos)")

# Fill missing IMU values
gdf["GM_2020"] = gdf["GM_2020"].fillna("Sin datos")
gdf["IM_2020"] = gdf["IM_2020"].fillna(0)
gdf["IMN_2020"] = gdf["IMN_2020"].fillna(0)
for col in ["NOM_ENT","NOM_MUN","NOM_LOC","POB_TOTAL",
            "P6A14NAE","SBASC","PSDSS","OVSDE","OVSEE",
            "OVSAE","OVPT","OVSREF","OVSINT","OVSCEL","OVHAC"]:
    if col in gdf.columns:
        gdf[col] = gdf[col].fillna("" if gdf[col].dtype == object else 0)

# Rename CVEGEO → CVE_AGEB for the output (this is what the map uses for lookup)
gdf = gdf.rename(columns={"CVEGEO": "CVE_AGEB"})

# ── 4b. Join cluster assignments (optional) ────────────────────────────────

if CLUSTER_CSV_PATH.exists():
    print("[4b] Uniendo asignaciones de clusters KMeans…")
    clusters = pd.read_csv(CLUSTER_CSV_PATH, dtype={"CVE_AGEB": str})
    clusters["CVE_AGEB"] = clusters["CVE_AGEB"].astype(str).str.strip().str.zfill(13)
    # gdf already has CVE_AGEB at this point (renamed from CVEGEO above)
    gdf = gdf.merge(clusters, on="CVE_AGEB", how="left")
    gdf["CLUSTER"] = gdf["CLUSTER"].fillna(-1).astype(int)
    n_clustered = (gdf["CLUSTER"] >= 0).sum()
    print(f"      {n_clustered:,} AGEBs con cluster, {(gdf['CLUSTER'] < 0).sum():,} sin cluster")
else:
    print("[4b] Sin archivo de clusters (ejecuta cluster_ageb.py primero). CLUSTER=-1 para todos.")
    gdf["CLUSTER"] = -1

# ── 5. Simplify and export ─────────────────────────────────────────────────

print("[5/5] Simplificando geometrías y exportando GeoJSON…")
gdf["geometry"] = gdf["geometry"].simplify(SIMPLIFY_TOLERANCE, preserve_topology=True)
gdf = gdf.dropna(subset=["geometry"])

# Final column selection — CVE_AGEB is now the full 13-char key
out_cols = [
    "CVE_AGEB", "NOM_ENT", "NOM_MUN", "NOM_LOC",
    "GM_2020", "IM_2020", "IMN_2020", "POB_TOTAL",
    "P6A14NAE", "SBASC", "PSDSS",
    "OVSDE", "OVSEE", "OVSAE", "OVPT",
    "OVSREF", "OVSINT", "OVSCEL", "OVHAC",
    "CLUSTER",
    "geometry",
]
gdf = gdf[[c for c in out_cols if c in gdf.columns]]

gdf.to_file(OUT_PATH, driver="GeoJSON")

size_mb = OUT_PATH.stat().st_size / 1_048_576
print(f"\n  ✔ {OUT_PATH.name}")
print(f"    {len(gdf):,} AGEBs · {size_mb:.1f} MB")

# ── 6. Export simplified state polygons for national-zoom background ────────

print("\n[+] Exportando polígonos estatales para zoom nacional…")
if ENT_SHP_PATH.exists():
    ent = gpd.read_file(ENT_SHP_PATH)
    ent = ent.to_crs(epsg=4326)
    ent["geometry"] = ent["geometry"].simplify(0.005, preserve_topology=True)
    keep_ent = [c for c in ["CVEGEO", "NOM_ENT", "geometry"] if c in ent.columns]
    ent = ent[keep_ent]
    OUT_STATES.parent.mkdir(parents=True, exist_ok=True)
    ent.to_file(OUT_STATES, driver="GeoJSON")
    print(f"  ✔ {OUT_STATES.name} · {len(ent)} estados")
else:
    print(f"  Saltado (no encontrado: {ENT_SHP_PATH})")

print("\nSiguiente paso:")
print("  bash scripts/generate_tiles.sh")
