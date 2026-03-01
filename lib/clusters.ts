export interface ClusterDef {
  id: number;
  label: string;
  color: string;
  n: number;
  imu_mean: number;
  indicator_means: Record<string, number>;
}

export interface ClusterData {
  numClusters: number;
  elbow_k: number;
  national_means: Record<string, number>;
  clusters: ClusterDef[];
}

let _clusterData: ClusterData | null = null;

export async function loadClusterData(): Promise<ClusterData | null> {
  if (_clusterData) return _clusterData;
  try {
    const res = await fetch("/cluster-info.json");
    if (!res.ok) return null;
    _clusterData = await res.json();
    return _clusterData;
  } catch {
    return null;
  }
}

/** MapLibre match expression: CLUSTER int → color hex */
export function getClusterColorExpression(clusters: ClusterDef[]): unknown[] {
  const expr: unknown[] = ["match", ["get", "CLUSTER"]];
  for (const c of clusters) {
    expr.push(c.id, c.color);
  }
  expr.push(-1, "#d4d4d8"); // no cluster data
  expr.push("#d4d4d8");     // fallback
  return expr;
}

/** MapLibre opacity expression — dims non-selected clusters */
export function getClusterOpacityExpression(
  filterCluster: number | null
): unknown[] {
  if (filterCluster === null) {
    return [
      "case",
      ["boolean", ["feature-state", "hover"], false],
      0.92,
      0.78,
    ];
  }
  return [
    "case",
    ["boolean", ["feature-state", "hover"], false],
    0.92,
    ["==", ["get", "CLUSTER"], filterCluster],
    0.85,
    0.12,
  ];
}
