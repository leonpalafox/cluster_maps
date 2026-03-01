"use client";

import { AgebRecord } from "@/lib/data";
import { MARGINALIZATION_COLORS, MARGINALIZATION_TEXT_COLORS } from "@/lib/colors";

interface TooltipProps {
  x: number;
  y: number;
  feature: AgebRecord;
}

export default function Tooltip({ x, y, feature }: TooltipProps) {
  const bg = MARGINALIZATION_COLORS[feature.GM_2020] ?? "#ccc";
  const fg = MARGINALIZATION_TEXT_COLORS[feature.GM_2020] ?? "#000";

  // Offset so tooltip doesn't sit right under cursor
  const offsetX = 14;
  const offsetY = -8;

  return (
    <div
      className="absolute z-30 pointer-events-none select-none"
      style={{
        left: x + offsetX,
        top: y + offsetY,
        transform: "translateY(-100%)",
      }}
    >
      <div
        className="
          bg-white/95 backdrop-blur-sm
          rounded-xl shadow-xl
          border border-slate-200/80
          overflow-hidden
          text-xs font-body
          min-w-[180px] max-w-[240px]
          animate-fade-up
        "
      >
        {/* Degree badge */}
        <div
          className="px-3 py-1.5 font-semibold tracking-wide"
          style={{ backgroundColor: bg, color: fg, fontSize: "0.7rem" }}
        >
          {feature.GM_2020.toUpperCase()}
        </div>

        <div className="px-3 py-2 space-y-0.5">
          <p className="font-semibold text-slate-800 leading-tight">
            {feature.NOM_MUN}
          </p>
          <p className="text-slate-500 text-[10px] leading-tight">
            {feature.NOM_ENT}
          </p>
          <div className="border-t border-slate-100 mt-2 pt-2 flex justify-between items-center">
            <span className="text-slate-500">IMU 2020</span>
            <span className="font-mono font-semibold text-slate-800">
              {feature.IM_2020.toFixed(2)}
            </span>
          </div>
          <p className="text-slate-400 text-[10px] pt-0.5">
            AGEB: {feature.CVE_AGEB}
          </p>
        </div>
      </div>
    </div>
  );
}
