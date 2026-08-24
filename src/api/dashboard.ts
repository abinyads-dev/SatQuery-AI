export type AnalysisStatus = "complete" | "processing" | "failed";

export type Exploration = {
  id: string;
  title: string;
  type: string;
  imageCount: number;
  timestamp: string;
  status: AnalysisStatus;
};

export type Operator = {
  id: string;
  displayName: string;
};

export type SystemStatus = "nominal" | "syncing" | "offline";

export type DashboardData = {
  totalAnalyses: number;
  imagesProcessed: number;
  questionsAsked: number;
  recentExplorations: Exploration[];
  systemStatus: SystemStatus;
  operator: Operator | null;
};

const EMPTY: DashboardData = {
  totalAnalyses: 0,
  imagesProcessed: 0,
  questionsAsked: 0,
  recentExplorations: [],
  systemStatus: "offline",
  operator: null,
};

const STATUSES = new Set<AnalysisStatus>(["complete", "processing", "failed"]);
const SYSTEM = new Set<SystemStatus>(["nominal", "syncing", "offline"]);

function asNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function parseExploration(raw: unknown): Exploration | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const id = asString(row.id);
  const title = asString(row.title);
  const timestamp = asString(row.timestamp);
  const status = asString(row.status) as AnalysisStatus;
  if (!id || !title || !timestamp || !STATUSES.has(status)) return null;
  return {
    id,
    title,
    type: asString(row.type) || "Analysis",
    imageCount: asNumber(row.imageCount ?? row.image_count),
    timestamp,
    status,
  };
}

function parseDashboard(raw: unknown): DashboardData {
  if (!raw || typeof raw !== "object") return EMPTY;
  const body = raw as Record<string, unknown>;
  const system = asString(body.systemStatus ?? body.system_status) as SystemStatus;
  const operatorRaw = body.operator;
  let operator: Operator | null = null;
  if (operatorRaw && typeof operatorRaw === "object") {
    const op = operatorRaw as Record<string, unknown>;
    const id = asString(op.id);
    const displayName = asString(op.displayName ?? op.display_name);
    if (id && displayName) operator = { id, displayName };
  }

  const list = Array.isArray(body.recentExplorations)
    ? body.recentExplorations
    : Array.isArray(body.recent_explorations)
      ? body.recent_explorations
      : [];

  return {
    totalAnalyses: asNumber(body.totalAnalyses ?? body.total_analyses),
    imagesProcessed: asNumber(body.imagesProcessed ?? body.images_processed),
    questionsAsked: asNumber(body.questionsAsked ?? body.questions_asked),
    recentExplorations: list.map(parseExploration).filter((row): row is Exploration => row !== null),
    systemStatus: SYSTEM.has(system) ? system : "offline",
    operator,
  };
}

/** Loads live Command Center metrics. Point VITE_API_BASE_URL at the backend. */
export async function fetchDashboard(): Promise<DashboardData> {
  const base = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
  const response = await fetch(`${base}/api/command-center`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`command-center ${response.status}`);
  }
  return parseDashboard(await response.json());
}

export const emptyDashboard = EMPTY;
