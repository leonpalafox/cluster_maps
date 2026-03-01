"use client";

import { useState } from "react";
import { STATE_CENTERS } from "@/lib/constants";

interface StateSelectorProps {
  onSelect: (longitude: number, latitude: number, zoom: number) => void;
}

const states = Object.entries(STATE_CENTERS).sort((a, b) =>
  a[1].name.localeCompare(b[1].name, "es")
);

export default function StateSelector({ onSelect }: StateSelectorProps) {
  const [value, setValue] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const key = e.target.value;
    setValue(key);
    if (!key) return;
    const center = STATE_CENTERS[key];
    if (center) onSelect(center.longitude, center.latitude, center.zoom);
  };

  return (
    <div className="relative">
      <select
        value={value}
        onChange={handleChange}
        className="
          appearance-none
          bg-slate-800/80 backdrop-blur
          border border-slate-600/60
          text-slate-200 text-sm font-body
          pl-3 pr-8 py-2
          rounded-lg
          cursor-pointer
          focus:outline-none focus:ring-1 focus:ring-teal-400/60
          hover:border-teal-500/60 transition-colors duration-150
          shadow-lg
        "
        aria-label="Ir a un estado"
      >
        <option value="" className="bg-slate-800">
          — Ir a un estado —
        </option>
        {states.map(([key, s]) => (
          <option key={key} value={key} className="bg-slate-800">
            {s.name}
          </option>
        ))}
      </select>
      {/* Custom chevron */}
      <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2 4l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
