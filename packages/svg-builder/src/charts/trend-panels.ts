/**
 * 時系列パネル SVG 生成 (電子書籍向け・決定的)
 *
 * 1. generateTrendSmallMultiplesSvg — 47 都道府県のスパークライン格子 (6 列・共通縦軸)
 * 2. generateTrendPanelSvg — 1 都道府県の 4 指標 2×2 パネル
 *
 * null は欠測。線は欠測で分断し、補間しない。Date / 乱数は使わない。
 */

import { prefectureNameOf, prefectureShortName } from "@stats47/area";
import { FONT_FAMILY } from "../shared/color";
import { formatTick, formatValueLabel, linearScale, niceTicks } from "../shared/axis";

export type TrendPoint = { year: number; value: number | null };
export type TrendSeries = {
  label: string;
  points: TrendPoint[];
  role: "primary" | "secondary" | "reference";
};

export interface TrendSmallMultiplesPanel {
  /** 5 桁 (例 "28000") */
  areaCode: string;
  series: TrendSeries[];
}
export interface TrendSmallMultiplesOptions {
  title: string;
  subtitle: string;
  unit: string;
  decimals: number;
  yDomain?: [number, number];
  note?: string;
  /** 横軸の年の単位。会計年度の系列は "年度" を渡す。既定 "年" */
  yearSuffix?: string;
}

export interface TrendPanelSpec {
  title: string;
  unit: string;
  decimals: number;
  series: TrendSeries[];
  yDomain?: [number, number];
  thresholdLines?: { value: number; label: string }[];
}
export interface TrendPanelInput {
  areaCode: string;
  panels: TrendPanelSpec[];
}
export interface TrendPanelOptions {
  title: string;
  subtitle: string;
}

const INK = "#1f2937";
const MUTED = "#4b5563";
const GRID = "#e5e7eb";
const ROLE_STYLE: Record<TrendSeries["role"], { color: string; width: number; order: number }> = {
  reference: { color: "#9ca3af", width: 2.5, order: 0 },
  secondary: { color: "#d55e00", width: 3.5, order: 1 },
  primary: { color: INK, width: 4, order: 2 },
};

function esc(s: string | undefined | null): string {
  if (typeof s !== "string") return "";
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const n1 = (v: number) => v.toFixed(1);

function ordered(series: TrendSeries[]): TrendSeries[] {
  return [...series].sort((a, b) => ROLE_STYLE[a.role].order - ROLE_STYLE[b.role].order);
}

/** null で分断した連続区間 */
function runs(points: TrendPoint[]): TrendPoint[][] {
  const out: TrendPoint[][] = [];
  let cur: TrendPoint[] = [];
  for (const p of [...points].sort((a, b) => a.year - b.year)) {
    if (p.value === null || !Number.isFinite(p.value)) {
      if (cur.length) out.push(cur);
      cur = [];
    } else cur.push(p);
  }
  if (cur.length) out.push(cur);
  return out;
}

function drawSeries(
  s: TrendSeries,
  x: (y: number) => number,
  y: (v: number) => number,
  widthScale = 1,
): string {
  const st = ROLE_STYLE[s.role];
  const w = st.width * widthScale;
  return runs(s.points)
    .map((run) => {
      if (run.length === 1) {
        return `<circle class="trend-single" cx="${n1(x(run[0].year))}" cy="${n1(y(run[0].value as number))}" r="${n1(w * 0.9)}" fill="${st.color}"/>`;
      }
      const d = run
        .map((p, i) => `${i === 0 ? "M" : "L"}${n1(x(p.year))} ${n1(y(p.value as number))}`)
        .join(" ");
      return `<path class="trend-line" d="${d}" fill="none" stroke="${st.color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    })
    .join("");
}

function lastValue(s: TrendSeries): TrendPoint | null {
  const r = runs(s.points);
  const lastRun = r[r.length - 1];
  return lastRun ? lastRun[lastRun.length - 1] : null;
}

function allValues(series: TrendSeries[]): number[] {
  return series.flatMap((s) =>
    s.points.map((p) => p.value).filter((v): v is number => v !== null && Number.isFinite(v)),
  );
}

function resolveDomain(values: number[], explicit?: [number, number], pad = 0.08): [number, number] {
  if (explicit) return explicit;
  if (values.length === 0) return [0, 1];
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (hi === lo) {
    lo -= 0.5;
    hi += 0.5;
  }
  const p = (hi - lo) * pad;
  return [lo - p, hi + p];
}

function yearRange(series: TrendSeries[]): [number, number] {
  const ys = series.flatMap((s) =>
    s.points.filter((p) => p.value !== null).map((p) => p.year),
  );
  if (ys.length === 0) return [0, 1];
  return [Math.min(...ys), Math.max(...ys)];
}

function legendSvg(labels: { label: string; role: TrendSeries["role"] }[], x0: number, y: number, font: number): string {
  let x = x0;
  const parts: string[] = [];
  for (const l of labels) {
    const st = ROLE_STYLE[l.role];
    parts.push(
      `<line x1="${x}" y1="${y - font * 0.35}" x2="${x + 36}" y2="${y - font * 0.35}" stroke="${st.color}" stroke-width="${st.width}" stroke-linecap="round"/>`,
      `<text x="${x + 44}" y="${y}" font-family="${FONT_FAMILY}" font-size="${font}" fill="${INK}">${esc(l.label)}</text>`,
    );
    x += 44 + l.label.length * font * 1.05 + 28;
  }
  return parts.join("");
}

function header(title: string, subtitle: string): string {
  return [
    `<text x="30" y="46" font-family="${FONT_FAMILY}" font-size="32" font-weight="bold" fill="${INK}">${esc(title)}</text>`,
    `<text x="30" y="80" font-family="${FONT_FAMILY}" font-size="22" fill="${MUTED}">${esc(subtitle)}</text>`,
  ].join("");
}

function wrap(width: number, height: number, label: string, body: string): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(label)}">`,
    `<title>${esc(label)}</title>`,
    `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
    body,
    `</svg>`,
  ].join("\n");
}

// ─── 1. 47 都道府県スモールマルチプル ───────────────────────────

export function generateTrendSmallMultiplesSvg(
  panels: TrendSmallMultiplesPanel[],
  opts: TrendSmallMultiplesOptions,
): string {
  const W = 1200;
  const COLS = 6;
  const MX = 30;
  const CELL_W = (W - MX * 2) / COLS; // 190
  const CELL_H = 150;
  const TOP = 150;
  const rows = Math.ceil(panels.length / COLS);
  const H = TOP + rows * CELL_H + 80;

  const sorted = [...panels].sort((a, b) => a.areaCode.localeCompare(b.areaCode));
  const allSeries = sorted.flatMap((p) => p.series);
  const [yLo, yHi] = resolveDomain(allValues(allSeries), opts.yDomain);
  const [x0, x1] = yearRange(allSeries);
  const xSpan = x1 === x0 ? 1 : x1 - x0;

  const out: string[] = [header(opts.title, opts.subtitle)];
  const legendSeries = ordered(sorted[0]?.series ?? []).reverse();
  out.push(legendSvg(legendSeries, 30, 122, 22));

  sorted.forEach((panel, i) => {
    const cx = MX + (i % COLS) * CELL_W;
    const cy = TOP + Math.floor(i / COLS) * CELL_H;
    const full = prefectureNameOf(panel.areaCode);
    const name = full ? prefectureShortName(full) : panel.areaCode;
    const plotL = cx + 8;
    const plotR = cx + CELL_W - 66;
    const plotT = cy + 42;
    const plotB = cy + CELL_H - 14;
    const px = linearScale(x0, x0 + xSpan, plotL, plotR);
    const py = linearScale(yLo, yHi, plotB, plotT);

    out.push(
      `<g class="trend-cell" data-area="${esc(panel.areaCode)}">`,
      `<rect x="${n1(cx + 2)}" y="${n1(cy + 2)}" width="${n1(CELL_W - 4)}" height="${CELL_H - 4}" fill="none" stroke="${GRID}" stroke-width="1"/>`,
      `<text class="trend-name" x="${n1(cx + 10)}" y="${n1(cy + 30)}" font-family="${FONT_FAMILY}" font-size="24" font-weight="bold" fill="${INK}">${esc(name)}</text>`,
    );
    for (const s of ordered(panel.series)) out.push(drawSeries(s, px, py));
    const prim = panel.series.find((s) => s.role === "primary");
    const lv = prim ? lastValue(prim) : null;
    if (lv && lv.value !== null) {
      const ex = px(lv.year);
      const ey = py(lv.value);
      out.push(
        `<circle cx="${n1(ex)}" cy="${n1(ey)}" r="5" fill="${INK}"/>`,
        `<text class="trend-value" x="${n1(ex + 9)}" y="${n1(Math.min(Math.max(ey + 7, plotT + 8), plotB))}" font-family="${FONT_FAMILY}" font-size="20" font-weight="bold" fill="${INK}">${esc(formatValueLabel(lv.value, opts.decimals))}</text>`,
      );
    }
    out.push(`</g>`);
  });

  const fmt = (v: number) => formatValueLabel(v, opts.decimals);
  const key = `縦軸: ${fmt(yLo)}〜${fmt(yHi)} ${opts.unit}(全県共通)／横軸: ${x0}${opts.yearSuffix ?? "年"}〜${x1}${opts.yearSuffix ?? "年"}`;
  const noteY = TOP + rows * CELL_H + 34;
  out.push(
    `<text x="30" y="${noteY}" font-family="${FONT_FAMILY}" font-size="22" fill="${MUTED}">${esc(key)}</text>`,
  );
  if (opts.note) {
    out.push(
      `<text x="30" y="${noteY + 32}" font-family="${FONT_FAMILY}" font-size="20" fill="${MUTED}">${esc(opts.note)}</text>`,
    );
  }
  return wrap(W, H, `${opts.title} ${opts.subtitle}`, out.join("\n"));
}

// ─── 2. 1 都道府県の 2×2 トレンドパネル ─────────────────────────

export function generateTrendPanelSvg(input: TrendPanelInput, opts: TrendPanelOptions): string {
  if (input.panels.length !== 4) {
    throw new Error(`generateTrendPanelSvg: panels must be exactly 4 (got ${input.panels.length})`);
  }
  const W = 1200;
  const H = 1000;
  const MX = 30;
  const GAP = 30;
  const PW = (W - MX * 2 - GAP) / 2;
  const TOP = 130;
  const PH = (H - TOP - 30 - GAP) / 2;

  const full = prefectureNameOf(input.areaCode);
  const out: string[] = [header(opts.title, opts.subtitle)];
  if (full) {
    out.push(
      `<text x="${W - MX}" y="46" text-anchor="end" font-family="${FONT_FAMILY}" font-size="32" font-weight="bold" fill="${INK}">${esc(full)}</text>`,
    );
  }
  const first = input.panels[0].series;
  const seen = new Set<string>();
  const legend = ordered(first)
    .reverse()
    .filter((s) => (seen.has(s.label) ? false : (seen.add(s.label), true)));
  out.push(legendSvg(legend, 30, 112, 22));

  input.panels.forEach((p, i) => {
    const bx = MX + (i % 2) * (PW + GAP);
    const by = TOP + Math.floor(i / 2) * (PH + GAP);
    const plotL = bx + 74;
    const plotR = bx + PW - 24;
    const plotT = by + 56;
    const plotB = by + PH - 50;
    const thresholds = p.thresholdLines ?? [];
    const values = [...allValues(p.series), ...thresholds.map((t) => t.value)];
    const [lo, hi] = resolveDomain(values, p.yDomain);
    const [x0, x1] = yearRange(p.series);
    const xs = x1 === x0 ? 1 : x1 - x0;
    const px = linearScale(x0, x0 + xs, plotL, plotR);
    const py = linearScale(lo, hi, plotB, plotT);

    out.push(
      `<g class="trend-panel">`,
      `<text x="${bx}" y="${by + 28}" font-family="${FONT_FAMILY}" font-size="24" font-weight="bold" fill="${INK}">${esc(p.title)}</text>`,
      `<text x="${bx + PW}" y="${by + 28}" text-anchor="end" font-family="${FONT_FAMILY}" font-size="20" fill="${MUTED}">${esc(p.unit)}</text>`,
    );
    const ticks = niceTicks(lo, hi, 4).filter((t) => t >= lo && t <= hi);
    for (const t of ticks) {
      const ty = py(t);
      out.push(
        `<line class="trend-grid" x1="${plotL}" y1="${n1(ty)}" x2="${plotR}" y2="${n1(ty)}" stroke="${GRID}" stroke-width="1.5"/>`,
        `<text x="${plotL - 8}" y="${n1(ty + 7)}" text-anchor="end" font-family="${FONT_FAMILY}" font-size="20" fill="${MUTED}">${esc(formatTick(t, p.decimals))}</text>`,
      );
    }
    const mid = Math.round((x0 + x1) / 2);
    const xt = x1 === x0 ? [x0] : [...new Set([x0, mid, x1])];
    xt.forEach((yr, k) => {
      const anchor = k === 0 && xt.length > 1 ? "start" : k === xt.length - 1 && xt.length > 1 ? "end" : "middle";
      out.push(
        `<text x="${n1(px(yr))}" y="${plotB + 30}" text-anchor="${anchor}" font-family="${FONT_FAMILY}" font-size="20" fill="${MUTED}">${yr}</text>`,
      );
    });
    out.push(
      `<line x1="${plotL}" y1="${plotB}" x2="${plotR}" y2="${plotB}" stroke="${MUTED}" stroke-width="1.5"/>`,
    );
    for (const t of thresholds) {
      const ty = py(t.value);
      out.push(
        `<line class="trend-threshold" x1="${plotL}" y1="${n1(ty)}" x2="${plotR}" y2="${n1(ty)}" stroke="#c62828" stroke-width="2.5" stroke-dasharray="10 6"/>`,
        `<text x="${plotR}" y="${n1(ty - 8)}" text-anchor="end" font-family="${FONT_FAMILY}" font-size="20" fill="#c62828">${esc(t.label)}</text>`,
      );
    }
    for (const s of ordered(p.series)) out.push(drawSeries(s, px, py));
    const prim = p.series.find((s) => s.role === "primary");
    const lv = prim ? lastValue(prim) : null;
    if (lv && lv.value !== null) {
      out.push(
        `<circle cx="${n1(px(lv.year))}" cy="${n1(py(lv.value))}" r="5.5" fill="${INK}"/>`,
        `<text x="${n1(px(lv.year) - 8)}" y="${n1(py(lv.value) - 12)}" text-anchor="end" font-family="${FONT_FAMILY}" font-size="22" font-weight="bold" fill="${INK}">${esc(formatValueLabel(lv.value, p.decimals))}</text>`,
      );
    }
    out.push(`</g>`);
  });

  return wrap(W, H, `${opts.title} ${opts.subtitle}`, out.join("\n"));
}
