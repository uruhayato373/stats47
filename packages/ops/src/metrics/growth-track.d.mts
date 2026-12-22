export const TARGET: number;
export const labels: Record<string, string>;
export type Observation = {
  id: string;
  date: string;
  state: string;
  evidence: string;
  decision: string;
  next: string | null;
  due: string | null;
};
type Progress = {
  id: string;
  phase: string;
  entries: Observation[];
  state: string;
  done: boolean;
  milestone: string | null;
  next?: string;
  due: string | null;
  overdue: boolean;
  upcoming: boolean;
};
type Action = Progress & {
  category: string;
  priority: string;
  title: string;
  plan: string;
  kpi: string;
  stop: string;
  task: string;
  owner: string;
};
type Target = Progress & {
  owner: string;
  task: string;
  groups: string;
  url: string;
  surface: string;
  previousClicks: string;
  clicks: string;
  loss: { exposure: number; ctr: number } | null;
  current: number | null;
  pv: string;
  depth: string;
  impressions: string;
  ctr: string;
};
export type Entry = Action | Target;
type Snapshot = {
  date: string;
  week: string;
  end: string;
  earnings: number | null;
  pv: number | null;
  sessions: number | null;
  adYield: number | null;
  searchEnd: string;
  clicks: number | null;
  impressions: number | null;
  warnings: string[];
  events: number;
  reviewed: number;
  stopped: number;
  overdue: string[];
};
export function readGrowthBoard(
  root: string,
  today?: string
): {
  phases: { due: string; title: string; gate: string }[];
  items: Action[];
  targets: Target[];
  snapshot: Snapshot;
  history: Snapshot[];
};
