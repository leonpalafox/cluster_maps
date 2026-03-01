#!/usr/bin/env bash
# generate_tiles.sh
# Converts data/ageb_urban_with_imu.geojson -> public/ageb_marginalization.pmtiles
#
# Requirements:
#   brew install tippecanoe
#
# Usage:
#   bash scripts/generate_tiles.sh

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INPUT="$ROOT/data/ageb_urban_with_imu.geojson"
OUTPUT="$ROOT/public/ageb_marginalization.pmtiles"

if [ ! -f "$INPUT" ]; then
  echo "ERROR: No se encontro $INPUT"
  echo "Primero ejecuta: uv run scripts/prepare_geodata.py"
  exit 1
fi

if ! command -v tippecanoe &>/dev/null; then
  echo "Instalando tippecanoe..."
  brew install tippecanoe
fi

mkdir -p "$ROOT/public"

echo "Generando PMTiles desde $INPUT..."
echo "Salida: $OUTPUT"

tippecanoe \
  --output="$OUTPUT" \
  --force \
  --layer=ageb \
  --minimum-zoom=4 \
  --maximum-zoom=14 \
  --drop-densest-as-needed \
  --extend-zooms-if-still-dropping \
  --generate-ids \
  --read-parallel \
  --name="Marginacion Urbana AGEB Mexico 2020" \
  "$INPUT"

SIZE=$(du -sh "$OUTPUT" | cut -f1)
echo ""
echo "PMTiles generado: $OUTPUT ($SIZE)"
echo ""
echo "Siguiente paso: npm run dev"
