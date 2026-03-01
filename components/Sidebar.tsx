"use client";

import { AgebRecord, formatIndicator } from "@/lib/data";
import { INDICATOR_KEYS, INDICATOR_LABELS } from "@/lib/constants";
import { MARGINALIZATION_COLORS, MARGINALIZATION_TEXT_COLORS } from "@/lib/colors";
import { ClusterDef, ClusterData } from "@/lib/clusters";
import { MapMode } from "./Header";

interface SidebarProps {
  open: boolean;
  feature: AgebRecord | null;
  onClose: () => void;
  mode: MapMode;
  clusterNum: number | null;
  clusterDef: ClusterDef | null;
  clusterData: ClusterData | null;
}

// Mini bar chart for a single indicator
function IndicatorBar({
  label,
  value,
  indicatorKey,
}: {
  label: string;
  value: number;
  indicatorKey: string;
}) {
  const isTotal = indicatorKey === "POB_TOTAL";
  const pct = isTotal ? null : Math.min(value, 100);
  const barColor =
    pct !== null
      ? pct > 50
        ? "#bd0026"
        : pct > 25
        ? "#fd8d3c"
        : pct > 10
        ? "#fed976"
        : "#68abb8"
      : "#0d9488";

  return (
    <div className="py-2 border-b border-slate-100 last:border-0">
      <div className="flex justify-between items-baseline mb-1 gap-2">
        <span className="text-[11px] text-slate-600 leading-tight flex-1 min-w-0">
          {label}
        </span>
        <span
          className="font-mono text-xs font-semibold text-slate-800 flex-shrink-0"
          style={{ color: barColor }}
        >
          {formatIndicator(value, indicatorKey)}
        </span>
      </div>
      {pct !== null && (
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              backgroundColor: barColor,
            }}
          />
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ open, feature, onClose, mode, clusterNum, clusterDef, clusterData }: SidebarProps) {
  const bg = feature ? MARGINALIZATION_COLORS[feature.GM_2020] ?? "#ccc" : "#ccc";
  const fg = feature ? MARGINALIZATION_TEXT_COLORS[feature.GM_2020] ?? "#000" : "#000";
  const clusterBg = clusterDef?.color ?? "#d4d4d8";
  const clusterFg = "#1e293b";

  return (
    <>
      {/* Backdrop (mobile) */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/20 backdrop-blur-[1px] sm:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      {/* Panel */}
      <aside
        className={`
          fixed top-0 right-0 h-full z-30
          w-full sm:w-[340px]
          bg-white shadow-2xl
          flex flex-col
          transition-transform duration-350 ease-out
          ${open ? "translate-x-0" : "translate-x-full"}
        `}
        aria-label="Detalle de AGEB"
      >
        {/* ── Hero color header ── */}
        {feature && (
          <div
            className="px-6 py-5 flex-shrink-0"
            style={{ backgroundColor: mode === "clusters" ? clusterBg : bg }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                {mode === "clusters" ? (
                  <>
                    <div
                      className="text-[10px] font-semibold uppercase tracking-widest mb-1 opacity-70"
                      style={{ color: clusterFg }}
                    >
                      Cluster KMeans
                    </div>
                    <h2
                      className="text-2xl font-display font-bold leading-tight"
                      style={{ color: clusterFg }}
                    >
                      {clusterDef ? clusterDef.label : clusterNum !== null && clusterNum >= 0 ? `Grupo ${clusterNum + 1}` : "Sin cluster"}
                    </h2>
                    <div className="text-xs mt-0.5 opacity-60" style={{ color: clusterFg }}>
                      Perfil de indicadores de carencia
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      className="text-[10px] font-semibold uppercase tracking-widest mb-1 opacity-70"
                      style={{ color: fg }}
                    >
                      Grado de marginación
                    </div>
                    <h2
                      className="text-2xl font-display font-bold leading-tight"
                      style={{ color: fg }}
                    >
                      {feature.GM_2020}
                    </h2>
                  </>
                )}
              </div>
              <button
                onClick={onClose}
                className="flex-shrink-0 mt-0.5 w-8 h-8 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity"
                style={{ backgroundColor: `${mode === "clusters" ? clusterFg : fg}22` }}
                aria-label="Cerrar"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M1 1l12 12M13 1L1 13"
                    stroke={mode === "clusters" ? clusterFg : fg}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Close button when no feature */}
        {!feature && (
          <div className="px-6 py-4 flex justify-end border-b border-slate-100">
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 transition-colors"
              aria-label="Cerrar"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2 2l12 12M14 2L2 14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        )}

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto">
          {feature ? (
            <div className="px-6 py-5 font-body space-y-5">
              {/* Identifiers */}
              <section>
                <h3 className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-3">
                  Identificación
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">AGEB</dt>
                    <dd className="font-mono text-slate-800 font-medium text-right">
                      {feature.CVE_AGEB}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Estado</dt>
                    <dd className="text-slate-800 font-medium text-right">
                      {feature.NOM_ENT}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Municipio</dt>
                    <dd className="text-slate-800 font-medium text-right">
                      {feature.NOM_MUN}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Localidad</dt>
                    <dd className="text-slate-800 font-medium text-right">
                      {feature.NOM_LOC}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Población total</dt>
                    <dd className="text-slate-800 font-semibold font-mono text-right">
                      {feature.POB_TOTAL.toLocaleString("es-MX")}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* IMU score */}
              <section className="bg-slate-50 rounded-xl p-4">
                <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-2">
                  Índice de Marginación Urbana
                </div>
                <div className="flex items-end gap-3">
                  <span className="text-3xl font-display font-bold text-slate-900">
                    {feature.IM_2020.toFixed(2)}
                  </span>
                  <span className="text-xs text-slate-500 mb-1.5 leading-tight">
                    IMU 2020<br />
                    <span className="text-slate-400">
                      Normalizado: {(feature.IMN_2020 * 100).toFixed(1)}%
                    </span>
                  </span>
                </div>
                {/* IMU bar (using normalized 0–1 value) */}
                <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(feature.IMN_2020 * 100, 100)}%`,
                      backgroundColor: bg,
                    }}
                  />
                </div>
              </section>

              {/* Indicators / Cluster characteristics */}
              {mode === "clusters" && clusterDef ? (
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                      Características del {clusterDef.label}
                    </h3>
                    <span className="text-[10px] text-slate-400">
                      {clusterDef.n.toLocaleString("es-MX")} AGEBs
                    </span>
                  </div>

                  {/* Legend row */}
                  <div className="flex items-center gap-3 mb-3 text-[9px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <span className="inline-block w-3 h-1.5 rounded-full" style={{ backgroundColor: clusterBg }} />
                      Promedio del grupo
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="inline-block w-1.5 h-3 rounded-full bg-slate-400" />
                      Este AGEB
                    </span>
                  </div>

                  <div className="space-y-3">
                    {INDICATOR_KEYS.map((key) => {
                      const clusterVal = clusterDef.indicator_means[key] ?? 0;
                      const agebVal = feature[key as keyof AgebRecord] as number;
                      const nationalVal = clusterData?.national_means[key] ?? 0;
                      const diff = clusterVal - nationalVal;
                      const aboveAvg = diff > 0;
                      const barColor = aboveAvg ? "#fd8d3c" : "#68abb8";

                      return (
                        <div key={key} className="py-1.5 border-b border-slate-100 last:border-0">
                          <div className="flex justify-between items-baseline mb-1.5 gap-2">
                            <span className="text-[11px] text-slate-600 leading-tight flex-1 min-w-0">
                              {INDICATOR_LABELS[key] ?? key}
                            </span>
                            <div className="flex items-baseline gap-1.5 flex-shrink-0">
                              <span className="font-mono text-xs font-bold" style={{ color: barColor }}>
                                {clusterVal.toFixed(1)}%
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                ({aboveAvg ? "+" : ""}{diff.toFixed(1)})
                              </span>
                            </div>
                          </div>

                          {/* Stacked bar: cluster mean (filled) + AGEB marker */}
                          <div className="relative h-2 bg-slate-100 rounded-full overflow-visible">
                            {/* Cluster mean bar */}
                            <div
                              className="absolute inset-y-0 left-0 rounded-full"
                              style={{
                                width: `${Math.min(clusterVal, 100)}%`,
                                backgroundColor: barColor,
                                opacity: 0.7,
                              }}
                            />
                            {/* AGEB own value marker */}
                            <div
                              className="absolute top-1/2 -translate-y-1/2 w-1 h-3.5 rounded-sm bg-slate-500"
                              style={{
                                left: `${Math.min(agebVal, 100)}%`,
                                transform: "translateX(-50%) translateY(-50%)",
                              }}
                            />
                          </div>

                          <div className="flex justify-end mt-0.5">
                            <span className="text-[9px] text-slate-400 font-mono">
                              Este AGEB: {agebVal.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-2 text-[9px] text-slate-400 leading-snug">
                    +/− vs media nacional · barra=promedio del grupo · línea=este AGEB
                  </div>
                </section>
              ) : (
                <section>
                  <h3 className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-3">
                    Indicadores de carencia
                  </h3>
                  <div>
                    {INDICATOR_KEYS.map((key) => (
                      <IndicatorBar
                        key={key}
                        indicatorKey={key}
                        label={INDICATOR_LABELS[key] ?? key}
                        value={feature[key as keyof AgebRecord] as number}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 text-sm font-body p-8 text-center">
              Haz clic en un AGEB del mapa para ver sus indicadores de marginación
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 text-[10px] text-slate-400 font-body flex-shrink-0">
          CONAPO · Índice de Marginación Urbana 2020
        </div>
      </aside>
    </>
  );
}
