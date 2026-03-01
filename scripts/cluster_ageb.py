#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "pandas>=2.0",
#   "scikit-learn>=1.3",
#   "kneed>=0.8",
# ]
# ///
"""
cluster_ageb.py
===============
Applies KMeans clustering to AGEB indicators from the IMU 2020 CSV.
Uses the elbow method (kneed library) to find the optimal number of clusters.
Clusters are ordered by mean marginalization index (ascending).

Usage
-----
    uv run scripts/cluster_ageb.py

Outputs
-------
    data/cluster_assignments.csv   — CVE_AGEB, CLUSTER columns
    public/cluster-info.json       — cluster metadata for the frontend
"""

import json
from pathlib import Path
import sys

import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from kneed import KneeLocator

# ── paths ──────────────────────────────────────────────────────────────────────

ROOT = Path(__file__).parent.parent
CSV_PATH         = ROOT / "data" / "imu_2020.csv"
ASSIGNMENTS_PATH = ROOT / "data" / "cluster_assignments.csv"
CLUSTER_INFO_PATH = ROOT / "public" / "cluster-info.json"

# Feature columns: the 11 raw carencia indicators only.
# Clustering captures which AGEBs have similar deprivation profiles,
# independent of the official CONAPO composite index.
INDICATOR_COLS = [
    "P6A14NAE", "SBASC", "PSDSS",                    # education / health
    "OVSDE", "OVSEE", "OVSAE", "OVPT",               # basic housing services
    "OVSREF", "OVSINT", "OVSCEL", "OVHAC",           # assets / overcrowding
]

K_MIN, K_MAX = 2, 12
RANDOM_STATE = 42

# ── color palette (teal → red, mirroring marginalization scale) ────────────────

# Anchor colors matching the 5-class marginalization palette
_ANCHORS = [
    (0xd1, 0xee, 0xea),  # Muy bajo  — light teal
    (0x68, 0xab, 0xb8),  # Bajo      — medium teal
    (0xfe, 0xd9, 0x76),  # Medio     — yellow
    (0xfd, 0x8d, 0x3c),  # Alto      — orange
    (0xbd, 0x00, 0x26),  # Muy alto  — dark red
]


def _interpolate_color(t: float) -> str:
    """Interpolate across anchor colors; t ∈ [0, 1]."""
    n = len(_ANCHORS) - 1
    idx = min(int(t * n), n - 1)
    frac = t * n - idx
    c0, c1 = _ANCHORS[idx], _ANCHORS[min(idx + 1, n)]
    r = int(c0[0] + (c1[0] - c0[0]) * frac)
    g = int(c0[1] + (c1[1] - c0[1]) * frac)
    b = int(c0[2] + (c1[2] - c0[2]) * frac)
    return f"#{r:02x}{g:02x}{b:02x}"


def cluster_colors(k: int) -> list[str]:
    return [_interpolate_color(i / (k - 1) if k > 1 else 0.0) for i in range(k)]


# ── label generator ────────────────────────────────────────────────────────────

def cluster_label(rank: int, k: int) -> str:
    return f"Grupo {rank + 1}"


# ── main ───────────────────────────────────────────────────────────────────────

print("[1/5] Cargando datos IMU 2020…")
if not CSV_PATH.exists():
    sys.exit(f"No encontrado: {CSV_PATH}")

df = pd.read_csv(CSV_PATH, dtype={"CVE_AGEB": str}, low_memory=False)
df["CVE_AGEB"] = df["CVE_AGEB"].astype(str).str.strip().str.zfill(13)
print(f"      {len(df):,} AGEBs")

# Keep only rows with all indicator values
df_clean = df.dropna(subset=INDICATOR_COLS).copy()
for col in INDICATOR_COLS:
    df_clean[col] = pd.to_numeric(df_clean[col], errors="coerce")
df_clean = df_clean.dropna(subset=INDICATOR_COLS)
print(f"      {len(df_clean):,} AGEBs con datos completos")

X = df_clean[INDICATOR_COLS].values

print("[2/5] Escalando variables…")
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

print(f"[3/5] Calculando inercia para k={K_MIN}…{K_MAX} (elbow method)…")
inertias: list[float] = []
ks = list(range(K_MIN, K_MAX + 1))

for k in ks:
    km = KMeans(n_clusters=k, random_state=RANDOM_STATE, n_init="auto")
    km.fit(X_scaled)
    inertias.append(float(km.inertia_))
    print(f"      k={k}: inercia={km.inertia_:,.0f}")

# Find elbow
kl = KneeLocator(ks, inertias, curve="convex", direction="decreasing")
best_k = int(kl.knee or 5)
print(f"\n      → k óptimo por elbow: {best_k}")

print(f"[4/5] Ajustando KMeans final (k={best_k})…")
km_final = KMeans(n_clusters=best_k, random_state=RANDOM_STATE, n_init=20)
df_clean = df_clean.copy()
df_clean["CLUSTER_RAW"] = km_final.fit_predict(X_scaled)

# Order clusters by mean IMN_2020 ascending (rank 0 = lowest marginalization)
imu_col = "IMN_2020" if "IMN_2020" in df_clean.columns else "IM_2020"
cluster_means = (
    df_clean.groupby("CLUSTER_RAW")[imu_col]
    .mean()
    .sort_values()
)
rank_map = {old: new for new, old in enumerate(cluster_means.index)}
df_clean["CLUSTER"] = df_clean["CLUSTER_RAW"].map(rank_map)

print("[5/5] Guardando resultados…")

# Save cluster assignments
assignments = df_clean[["CVE_AGEB", "CLUSTER"]].copy()
assignments.to_csv(ASSIGNMENTS_PATH, index=False)
print(f"  ✔ {ASSIGNMENTS_PATH.name} — {len(assignments):,} filas")

# Build cluster-info.json
colors = cluster_colors(best_k)

# Compute national mean for each indicator (for z-score display in frontend)
national_means = {col: float(df_clean[col].mean()) for col in INDICATOR_COLS}

clusters_meta = []
for rank in range(best_k):
    subset = df_clean[df_clean["CLUSTER"] == rank]
    # Mean value of each indicator in this cluster
    indicator_means = {col: float(subset[col].mean()) for col in INDICATOR_COLS}
    clusters_meta.append({
        "id": rank,
        "label": cluster_label(rank, best_k),
        "color": colors[rank],
        "n": int(len(subset)),
        "imu_mean": float(subset[imu_col].mean()),
        "indicator_means": indicator_means,
    })

cluster_info = {
    "numClusters": best_k,
    "elbow_k": best_k,
    "inertias": [{"k": k, "inertia": v} for k, v in zip(ks, inertias)],
    "national_means": national_means,
    "clusters": clusters_meta,
}

CLUSTER_INFO_PATH.parent.mkdir(parents=True, exist_ok=True)
with open(CLUSTER_INFO_PATH, "w", encoding="utf-8") as f:
    json.dump(cluster_info, f, ensure_ascii=False, indent=2)
print(f"  ✔ {CLUSTER_INFO_PATH.name}")

print(f"""
Resumen de clusters (k={best_k}):
""")
for c in clusters_meta:
    print(f"  Cluster {c['id']} — {c['label']}: {c['n']:,} AGEBs, IMN medio={c['imu_mean']:.4f}")

print("""
Siguiente paso:
  uv run scripts/prepare_geodata.py
  bash scripts/generate_tiles.sh
""")
