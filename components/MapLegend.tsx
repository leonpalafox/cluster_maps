"use client";

import { MARGINALIZATION_COLORS, MARGINALIZATION_ORDER } from "@/lib/colors";
import { ClusterDef } from "@/lib/clusters";
import { MapMode } from "./Header";

interface MapLegendProps {
  mode: MapMode;
  clusters: ClusterDef[];
  filterCluster: number | null;
  onFilterCluster: (id: number | null) => void;
}

export default function MapLegend({
  mode,
  clusters,
  filterCluster,
  onFilterCluster,
}: MapLegendProps) {
  return (
    <aside
      className="
        absolute bottom-8 right-4 z-20
        bg-white/95 backdrop-blur-sm
        rounded-2xl shadow-xl border border-slate-200/60
        p-4 w-56
        font-body
      "
      role="complementary"
      aria-label="Leyenda"
    >
      {mode === "marginalization" ? (
        <>
          <p
            className="text-slate-500 text-[10px] uppercase tracking-widest mb-3 font-semibold"
            style={{ letterSpacing: "0.12em" }}
          >
            Grado de Marginación<br />
            <span className="text-teal-600">Urbana 2020</span>
          </p>

          <ul className="space-y-2">
            {MARGINALIZATION_ORDER.map((gm) => (
              <li key={gm} className="flex items-center gap-2.5">
                <span
                  className="w-5 h-5 rounded flex-shrink-0 shadow-sm ring-1 ring-black/10"
                  style={{ backgroundColor: MARGINALIZATION_COLORS[gm] }}
                />
                <span className="text-xs text-slate-700">{gm}</span>
              </li>
            ))}
            <li className="flex items-center gap-2.5 border-t border-slate-100 pt-2 mt-1">
              <span
                className="w-5 h-5 rounded flex-shrink-0 shadow-sm ring-1 ring-black/10"
                style={{ backgroundColor: MARGINALIZATION_COLORS["Sin datos"] }}
              />
              <span className="text-xs text-slate-400">Sin datos IMU</span>
            </li>
          </ul>

          <div className="border-t border-slate-100 mt-3 pt-2.5 text-[10px] text-slate-400 leading-snug">
            Fuente: CONAPO · INEGI
          </div>
        </>
      ) : (
        <>
          <p
            className="text-slate-500 text-[10px] uppercase tracking-widest mb-1 font-semibold"
            style={{ letterSpacing: "0.12em" }}
          >
            Clusters KMeans
          </p>
          <p className="text-[10px] text-slate-400 mb-3">
            Clic para filtrar · {clusters.length} grupos
          </p>

          <ul className="space-y-1">
            {clusters.map((c) => {
              const isSelected = filterCluster === c.id;
              const isDimmed = filterCluster !== null && !isSelected;
              return (
                <li key={c.id}>
                  <button
                    onClick={() => onFilterCluster(isSelected ? null : c.id)}
                    className={`flex items-start gap-2.5 w-full text-left rounded-lg px-1.5 py-1 transition-all duration-200 hover:bg-slate-50 ${
                      isDimmed ? "opacity-35" : "opacity-100"
                    } ${isSelected ? "ring-1 ring-teal-400 bg-teal-50" : ""}`}
                  >
                    <span
                      className="w-5 h-5 rounded flex-shrink-0 shadow-sm ring-1 ring-black/10 mt-0.5"
                      style={{ backgroundColor: c.color }}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-700 font-medium leading-tight">
                        {c.label}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {c.n.toLocaleString("es-MX")} AGEBs
                      </div>
                    </div>

                  </button>
                </li>
              );
            })}

            <li className="flex items-center gap-2.5 border-t border-slate-100 pt-2 mt-1">
              <span
                className="w-5 h-5 rounded flex-shrink-0 shadow-sm ring-1 ring-black/10"
                style={{ backgroundColor: "#d4d4d8" }}
              />
              <span className="text-xs text-slate-400">Sin datos</span>
            </li>
          </ul>

          {filterCluster !== null && (
            <button
              onClick={() => onFilterCluster(null)}
              className="mt-2 w-full text-[10px] text-teal-600 hover:text-teal-800 text-center transition-colors"
            >
              Ver todos los clusters
            </button>
          )}
        </>
      )}
    </aside>
  );
}
