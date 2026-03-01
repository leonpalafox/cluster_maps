"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import MapGL, {
  MapRef,
  Source,
  Layer,
} from "react-map-gl/maplibre";
import type { MapLayerMouseEvent, ViewStateChangeEvent } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { AgebRecord, AgebLookup, loadAgebData } from "@/lib/data";
import { INITIAL_VIEW_STATE, CARTO_POSITRON_STYLE, PMTILES_URL } from "@/lib/constants";
import { getMarginalizationColorExpression } from "@/lib/colors";
import {
  ClusterData,
  ClusterDef,
  loadClusterData,
  getClusterColorExpression,
  getClusterOpacityExpression,
} from "@/lib/clusters";
import Tooltip from "./Tooltip";
import Sidebar from "./Sidebar";
import MapLegend from "./MapLegend";
import Header, { MapMode } from "./Header";
import StateSelector from "./StateSelector";

// ── types ────────────────────────────────────────────────────────────────────

interface TooltipInfo {
  x: number;
  y: number;
  feature: AgebRecord | null;
}

// ── PMTiles protocol registration ─────────────────────────────────────────────

let pmtilesRegistered = false;

function registerPmtilesProtocol() {
  if (pmtilesRegistered || typeof window === "undefined") return;
  pmtilesRegistered = true;

  import("pmtiles").then(({ Protocol }) => {
    import("maplibre-gl").then((maplibregl) => {
      const protocol = new Protocol();
      maplibregl.default.addProtocol(
        "pmtiles",
        protocol.tile.bind(protocol) as Parameters<typeof maplibregl.default.addProtocol>[1]
      );
    });
  });
}

async function pmtilesExists(): Promise<boolean> {
  try {
    const res = await fetch(PMTILES_URL, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

// ── component ─────────────────────────────────────────────────────────────────

export default function MapView() {
  const mapRef = useRef<MapRef>(null);
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);
  const [lookup, setLookup] = useState<AgebLookup | null>(null);
  const [hasPmtiles, setHasPmtiles] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipInfo | null>(null);
  const [selected, setSelected] = useState<AgebRecord | null>(null);
  const [selectedClusterNum, setSelectedClusterNum] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const hoveredIdRef = useRef<string | number | null>(null);

  // ── cluster state ──────────────────────────────────────────────────────────
  const [mode, setMode] = useState<MapMode>("marginalization");
  const [clusterData, setClusterData] = useState<ClusterData | null>(null);
  const [filterCluster, setFilterCluster] = useState<number | null>(null);

  // ── init ──────────────────────────────────────────────────────────────────

  useEffect(() => {
    registerPmtilesProtocol();
    loadAgebData().then(setLookup).catch(console.error);
    pmtilesExists().then(setHasPmtiles);
    loadClusterData().then(setClusterData).catch(console.error);
  }, []);

  const onMapLoad = useCallback(() => {
    setMapLoaded(true);
  }, []);

  // ── hover ─────────────────────────────────────────────────────────────────

  const onMouseMove = useCallback(
    (e: MapLayerMouseEvent) => {
      if (!lookup) return;
      const features = e.features;
      if (!features || features.length === 0) {
        setTooltip(null);
        const map = mapRef.current?.getMap();
        if (hoveredIdRef.current !== null && map) {
          map.setFeatureState(
            { source: "ageb", sourceLayer: "ageb", id: hoveredIdRef.current },
            { hover: false }
          );
          hoveredIdRef.current = null;
        }
        return;
      }

      // Only handle ageb-layer features (ignore state boundary features)
      const f = features.find((feat) => feat.layer.id === "ageb-fill" || feat.layer.id === "ageb-hover");
      if (!f) return;

      const cve = f.properties?.CVE_AGEB as string | undefined;
      if (!cve) return;

      const record = lookup.get(cve) ?? null;
      setTooltip({ x: e.point.x, y: e.point.y, feature: record });

      const map = mapRef.current?.getMap();
      if (f.id !== undefined && f.id !== hoveredIdRef.current && map) {
        if (hoveredIdRef.current !== null) {
          map.setFeatureState(
            { source: "ageb", sourceLayer: "ageb", id: hoveredIdRef.current },
            { hover: false }
          );
        }
        map.setFeatureState(
          { source: "ageb", sourceLayer: "ageb", id: f.id as string | number },
          { hover: true }
        );
        hoveredIdRef.current = f.id as string | number;
      }
    },
    [lookup]
  );

  const onMouseLeave = useCallback(() => {
    setTooltip(null);
    const map = mapRef.current?.getMap();
    if (hoveredIdRef.current !== null && map) {
      map.setFeatureState(
        { source: "ageb", sourceLayer: "ageb", id: hoveredIdRef.current },
        { hover: false }
      );
      hoveredIdRef.current = null;
    }
  }, []);

  // ── click ─────────────────────────────────────────────────────────────────

  const onMapClick = useCallback(
    (e: MapLayerMouseEvent) => {
      // Only handle clicks on the AGEB fill layer, not state borders
      const f = e.features?.find(
        (feat) => feat.layer.id === "ageb-fill" || feat.layer.id === "ageb-hover"
      );

      if (!f) {
        setSidebarOpen(false);
        setSelected(null);
        return;
      }

      const cve = f.properties?.CVE_AGEB as string | undefined;
      if (!cve || !lookup) return;

      // CVE_AGEB from tiles may need zero-padding to match lookup key
      const paddedCve = cve.padStart(13, "0");
      const record = lookup.get(paddedCve) ?? lookup.get(cve) ?? null;

      const clusterProp = f.properties?.CLUSTER;
      const clusterNum = typeof clusterProp === "number" ? clusterProp : null;

      setSelected(record);
      setSelectedClusterNum(clusterNum);
      setSidebarOpen(true);
    },
    [lookup]
  );

  // ── fly-to ────────────────────────────────────────────────────────────────

  const flyTo = useCallback(
    (longitude: number, latitude: number, zoom: number) => {
      mapRef.current?.getMap().flyTo({
        center: [longitude, latitude],
        zoom,
        duration: 1600,
      });
    },
    []
  );

  // ── mode change ───────────────────────────────────────────────────────────

  const handleModeChange = useCallback((newMode: MapMode) => {
    setMode(newMode);
    setFilterCluster(null); // reset filter when switching modes
  }, []);

  // ── derived values ────────────────────────────────────────────────────────

  const interactiveLayers = hasPmtiles ? ["ageb-fill"] : [];
  const clusters: ClusterDef[] = clusterData?.clusters ?? [];

  // Build the fill-color expression based on current mode
  const fillColorExpression =
    mode === "clusters" && clusters.length > 0
      ? getClusterColorExpression(clusters)
      : getMarginalizationColorExpression();

  // Build the fill-opacity expression
  const fillOpacityExpression =
    mode === "clusters"
      ? getClusterOpacityExpression(filterCluster)
      : [
          "case",
          ["boolean", ["feature-state", "hover"], false],
          0.92,
          0.78,
        ];

  // Look up cluster definition for clicked AGEB
  const selectedClusterDef: ClusterDef | null =
    selectedClusterNum !== null && selectedClusterNum >= 0
      ? clusters.find((c) => c.id === selectedClusterNum) ?? null
      : null;

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <MapGL
        ref={mapRef}
        {...viewState}
        onMove={(e: ViewStateChangeEvent) =>
          setViewState((prev) => ({ ...prev, ...e.viewState }))
        }
        mapStyle={CARTO_POSITRON_STYLE}
        onLoad={onMapLoad}
        interactiveLayerIds={interactiveLayers}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        onClick={onMapClick}
        cursor={tooltip ? "pointer" : "grab"}
        style={{ width: "100%", height: "100%" }}
      >
        {/* ── State boundaries — always visible for national context ── */}
        {mapLoaded && (
          <Source id="estados" type="geojson" data="/estados.geojson">
            {/* Light state fill at low zoom so users see full coverage */}
            <Layer
              id="estados-fill"
              type="fill"
              maxzoom={7}
              paint={{
                "fill-color": "#e0f2f1",
                "fill-opacity": 0.45,
              }}
            />
            {/* State borders always visible */}
            <Layer
              id="estados-border"
              type="line"
              paint={{
                "line-color": "#64748b",
                "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.6, 10, 1.2] as never,
                "line-opacity": 0.5,
              }}
            />
          </Source>
        )}

        {/* ── PMTiles vector tile source + AGEB layers ── */}
        {hasPmtiles && mapLoaded && (
          <Source
            id="ageb"
            type="vector"
            url={`pmtiles://${PMTILES_URL}`}
          >
            {/* Choropleth fill — color and opacity switch based on mode */}
            <Layer
              id="ageb-fill"
              type="fill"
              source="ageb"
              source-layer="ageb"
              paint={{
                "fill-color": fillColorExpression as never,
                "fill-opacity": fillOpacityExpression as never,
              }}
            />
            {/* Borders at higher zoom */}
            <Layer
              id="ageb-border"
              type="line"
              source="ageb"
              source-layer="ageb"
              minzoom={9}
              paint={{
                "line-color": "#1e293b",
                "line-width": 0.5,
                "line-opacity": 0.25,
              }}
            />
            {/* Hover outline */}
            <Layer
              id="ageb-hover"
              type="line"
              source="ageb"
              source-layer="ageb"
              paint={{
                "line-color": "#0d9488",
                "line-width": [
                  "case",
                  ["boolean", ["feature-state", "hover"], false],
                  2.5,
                  0,
                ] as never,
                "line-opacity": 0.9,
              }}
            />
          </Source>
        )}
      </MapGL>

      {/* ── UI overlays ──────────────────────────────────────────────────── */}

      <Header
        mode={mode}
        onModeChange={handleModeChange}
        clustersAvailable={clusters.length > 0}
      >
        <StateSelector onSelect={flyTo} />
      </Header>

      {tooltip && tooltip.feature && (
        <Tooltip x={tooltip.x} y={tooltip.y} feature={tooltip.feature} />
      )}

      <Sidebar
        open={sidebarOpen}
        feature={selected}
        mode={mode}
        clusterNum={selectedClusterNum}
        clusterDef={selectedClusterDef}
        clusterData={clusterData}
        onClose={() => {
          setSidebarOpen(false);
          setSelected(null);
        }}
      />

      <MapLegend
        mode={mode}
        clusters={clusters}
        filterCluster={filterCluster}
        onFilterCluster={setFilterCluster}
      />

      {!hasPmtiles && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-max max-w-[90vw]">
          <div className="bg-slate-900/90 backdrop-blur text-white text-xs font-body px-4 py-2.5 rounded-xl shadow-lg text-center leading-relaxed">
            Tiles no disponibles. Ejecuta:
            <br />
            <code className="font-mono bg-white/10 px-1.5 py-0.5 rounded mt-1 inline-block">
              uv run scripts/prepare_geodata.py &amp;&amp; bash scripts/generate_tiles.sh
            </code>
          </div>
        </div>
      )}
    </div>
  );
}
