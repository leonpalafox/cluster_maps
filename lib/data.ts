export interface AgebRecord {
  CVE_AGEB: string;
  ENT: string;
  NOM_ENT: string;
  MUN: string;
  NOM_MUN: string;
  LOC: string;
  NOM_LOC: string;
  AGEB: string;
  POB_TOTAL: number;
  P6A14NAE: number;
  SBASC: number;
  PSDSS: number;
  OVSDE: number;
  OVSEE: number;
  OVSAE: number;
  OVPT: number;
  OVSREF: number;
  OVSINT: number;
  OVSCEL: number;
  OVHAC: number;
  IM_2020: number;
  GM_2020: string;
  IMN_2020: number;
}

// Lookup map from CVE_AGEB -> record for fast O(1) access from map click/hover
export type AgebLookup = Map<string, AgebRecord>;

let _lookup: AgebLookup | null = null;

export async function loadAgebData(): Promise<AgebLookup> {
  if (_lookup) return _lookup;

  const res = await fetch("/api/ageb-data");
  if (!res.ok) throw new Error("Failed to load AGEB data");
  const records: AgebRecord[] = await res.json();

  _lookup = new Map(records.map((r) => [r.CVE_AGEB, r]));
  return _lookup;
}

export function formatIndicator(value: number, key: string): string {
  if (key === "POB_TOTAL") return value.toLocaleString("es-MX");
  return `${value.toFixed(1)}%`;
}

export function formatIM(value: number): string {
  return value.toFixed(2);
}

export function getGMColor(gm: string): string {
  const colors: Record<string, string> = {
    "Muy bajo": "#d1eeea",
    "Bajo": "#68abb8",
    "Medio": "#fed976",
    "Alto": "#fd8d3c",
    "Muy alto": "#bd0026",
  };
  return colors[gm] ?? "#ccc";
}

export function getGMTextColor(gm: string): string {
  const dark = ["Muy alto", "Alto"];
  return dark.includes(gm) ? "#fff" : "#1e293b";
}
