"use client";

import { ReactNode } from "react";

export type MapMode = "marginalization" | "clusters";

interface HeaderProps {
  children?: ReactNode;
  mode: MapMode;
  onModeChange: (mode: MapMode) => void;
  clustersAvailable: boolean;
}

export default function Header({ children, mode, onModeChange, clustersAvailable }: HeaderProps) {
  return (
    <header className="absolute top-0 left-0 right-0 z-20 pointer-events-none">
      {/* Gradient scrim so map content fades behind header */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.72) 60%, transparent 100%)",
        }}
      />

      <div className="relative pointer-events-auto px-5 pt-4 pb-6 flex items-start gap-4 flex-wrap sm:flex-nowrap">
        {/* Logo / title block */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            {/* Small accent bar */}
            <div className="w-1 h-8 rounded-full bg-teal-400 flex-shrink-0" />
            <h1
              className="text-white font-display leading-tight"
              style={{ fontSize: "clamp(0.9rem, 2.2vw, 1.25rem)", letterSpacing: "-0.01em" }}
            >
              Mapa de Marginación Urbana por AGEB
              <span className="text-teal-300 ml-2 font-body font-normal text-sm tracking-wide">
                México 2020
              </span>
            </h1>
          </div>
          <p className="text-slate-400 text-xs font-body pl-3" style={{ lineHeight: 1.4 }}>
            Fuente:{" "}
            <span className="text-slate-300">CONAPO</span>, Índice de Marginación Urbana 2020 ·
            Geometrías:{" "}
            <span className="text-slate-300">INEGI</span>, Marco Geoestadístico 2020
          </p>
        </div>

        {/* Controls row */}
        <div className="flex items-center gap-3 flex-shrink-0 pt-1">
          {/* Mode toggle (only shown when clusters are available) */}
          {clustersAvailable && (
            <div className="flex rounded-lg bg-white/10 p-0.5 text-xs">
              <button
                onClick={() => onModeChange("marginalization")}
                className={`px-3 py-1.5 rounded-md font-body font-medium transition-all ${
                  mode === "marginalization"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-white/70 hover:text-white"
                }`}
              >
                Marginación
              </button>
              <button
                onClick={() => onModeChange("clusters")}
                className={`px-3 py-1.5 rounded-md font-body font-medium transition-all ${
                  mode === "clusters"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-white/70 hover:text-white"
                }`}
              >
                Clusters
              </button>
            </div>
          )}

          {/* State selector */}
          {children}
        </div>
      </div>
    </header>
  );
}
