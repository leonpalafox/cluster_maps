export const MARGINALIZATION_COLORS: Record<string, string> = {
  "Muy bajo": "#d1eeea",
  "Bajo": "#68abb8",
  "Medio": "#fed976",
  "Alto": "#fd8d3c",
  "Muy alto": "#bd0026",
  "Sin datos": "#d4d4d8",
};

export const MARGINALIZATION_ORDER = [
  "Muy bajo",
  "Bajo",
  "Medio",
  "Alto",
  "Muy alto",
] as const;

export type MarginalizationDegree = (typeof MARGINALIZATION_ORDER)[number];

// Text color for readability on each background
export const MARGINALIZATION_TEXT_COLORS: Record<string, string> = {
  "Muy bajo": "#0f4c46",
  "Bajo": "#0a2d35",
  "Medio": "#6b4c00",
  "Alto": "#7a2400",
  "Muy alto": "#fff0f0",
  "Sin datos": "#52525b",
};

// Maplibre expression for fill-color based on GM_2020 property
export const getMarginalizationColorExpression = () => [
  "match",
  ["get", "GM_2020"],
  "Muy bajo", "#d1eeea",
  "Bajo", "#68abb8",
  "Medio", "#fed976",
  "Alto", "#fd8d3c",
  "Muy alto", "#bd0026",
  "Sin datos", "#d4d4d8",
  "#d4d4d8", // fallback
];
