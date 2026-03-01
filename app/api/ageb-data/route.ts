import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// Cache parsed CSV in memory (parsed once per server process)
let _cache: Record<string, unknown>[] | null = null;

function parseCSV(text: string): Record<string, unknown>[] {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",");
  const numericKeys = new Set([
    "ENT", "MUN", "LOC",
    "POB_TOTAL", "P6A14NAE", "SBASC", "PSDSS",
    "OVSDE", "OVSEE", "OVSAE", "OVPT",
    "OVSREF", "OVSINT", "OVSCEL", "OVHAC",
    "IM_2020", "IMN_2020",
  ]);

  return lines.slice(1).map((line) => {
    const values = line.split(",");
    const record: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      const key = h.trim();
      const val = values[i]?.trim() ?? "";
      if (numericKeys.has(key)) {
        record[key] = parseFloat(val) || 0;
      } else {
        record[key] = val;
      }
    });
    // Ensure CVE_AGEB is always zero-padded to 13 chars to match CVEGEO in tiles
    if (typeof record["CVE_AGEB"] === "string") {
      record["CVE_AGEB"] = (record["CVE_AGEB"] as string).padStart(13, "0");
    }
    return record;
  });
}

export async function GET() {
  if (_cache) {
    return NextResponse.json(_cache);
  }

  const csvPath = path.join(process.cwd(), "data", "imu_2020.csv");
  if (!fs.existsSync(csvPath)) {
    return NextResponse.json({ error: "Data file not found" }, { status: 404 });
  }

  const text = fs.readFileSync(csvPath, "utf-8");
  _cache = parseCSV(text);

  return NextResponse.json(_cache);
}
