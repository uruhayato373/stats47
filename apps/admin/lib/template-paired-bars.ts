import { BRAND } from '../../web/src/features/ogp/brand';
import { LIGHT_THEME, TEMPLATE_MIN_FONT_SIZE, type ChartTheme } from '../../remotion/src/features/data-cards/chart-theme';
import { SAMPLE_FRAME, escapeXml, fitTitleSize, sampleBodyTop, sampleFrame, textWidth } from './template-sample-frame';

/**
 * The same few areas in the same order, once per metric. Each panel has its own unit and period, so
 * metrics that cannot share an axis are never drawn on one, and a mismatch of years stays visible.
 */
export interface PairedBarChart {
  title: string;
  /** What every panel shares, e.g. 「都道府県財政・2022年度」. */
  meta: string;
  note?: string;
  source: string;
  areas: string[];
  panels: { label: string; period: string; unit: string; values: number[]; decimals?: number }[];
}

const AREAS = { min: 2, max: 5 } as const;
const PANELS = { min: 2, max: 3 } as const;
const HEADING_HEIGHT = 62;
const PANEL_GAP = 44;
const BAR_MAX_HEIGHT = 74;
const LABEL_SIZE = 38;
const VALUE_SIZE = 40;

export function renderPairedBarsChart(chart: PairedBarChart, theme: ChartTheme = LIGHT_THEME) {
  const { areas, panels } = chart;
  if (areas.length < AREAS.min || areas.length > AREAS.max) throw Error(`並べる地域は ${AREAS.min}〜${AREAS.max} (${areas.length})`);
  if (panels.length < PANELS.min || panels.length > PANELS.max) throw Error(`並べる指標は ${PANELS.min}〜${PANELS.max} (${panels.length})`);
  for (const p of panels) {
    if (p.values.length !== areas.length || p.values.some((v) => !Number.isFinite(v) || v < 0)) throw Error(`${p.label}: 値の数か値を確認してください`);
    if (!p.period || !p.unit) throw Error(`${p.label}: 時点と単位が要ります`);
  }
  const top = sampleBodyTop(Boolean(chart.note)) + 24;
  const panelHeight = (SAMPLE_FRAME.bodyBottom - top - PANEL_GAP * (panels.length - 1)) / panels.length;
  const rowHeight = (panelHeight - HEADING_HEIGHT) / areas.length;
  const barHeight = Math.min(BAR_MAX_HEIGHT, rowHeight * 0.68);
  const barLeft = SAMPLE_FRAME.left + Math.max(...areas.map((a) => textWidth(a, LABEL_SIZE))) + 28;
  const body = panels.map((panel, i) => {
    const y0 = top + i * (panelHeight + PANEL_GAP);
    const format = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: panel.decimals ?? 0, maximumFractionDigits: panel.decimals ?? 2 });
    const labels = panel.values.map(format);
    const room = SAMPLE_FRAME.right - barLeft - Math.max(...labels.map((l) => textWidth(l, VALUE_SIZE))) - 20;
    const max = Math.max(...panel.values);
    const side = `${panel.period} · ${panel.unit}`;
    const labelSize = Math.max(TEMPLATE_MIN_FONT_SIZE, Math.min(40, Math.floor(40 * (SAMPLE_FRAME.right - SAMPLE_FRAME.left - textWidth(side, 30) - 40) / textWidth(panel.label, 40))));
    const rows = areas.map((area, r) => {
      const mid = y0 + HEADING_HEIGHT + rowHeight * (r + 0.5);
      const width = max > 0 ? panel.values[r] / max * room : 0;
      return `<g data-area="${escapeXml(area)}" data-value="${panel.values[r]}"><text x="${SAMPLE_FRAME.left}" y="${(mid + 14).toFixed(1)}" font-size="${LABEL_SIZE}" font-weight="600">${escapeXml(area)}</text><rect x="${barLeft}" y="${(mid - barHeight / 2).toFixed(1)}" width="${width.toFixed(1)}" height="${barHeight.toFixed(1)}" rx="4" fill="${BRAND.primary}"/><text x="${(barLeft + width + 16).toFixed(1)}" y="${(mid + 14).toFixed(1)}" font-size="${VALUE_SIZE}" font-weight="700">${labels[r]}</text></g>`;
    }).join('');
    return `<g data-panel="${escapeXml(panel.label)}"><text x="${SAMPLE_FRAME.left}" y="${(y0 + 36).toFixed(1)}" font-size="${labelSize}" font-weight="700">${escapeXml(panel.label)}</text><text x="${SAMPLE_FRAME.right}" y="${(y0 + 36).toFixed(1)}" text-anchor="end" font-size="30" fill="${theme.muted}">${escapeXml(side)}</text><line x1="${SAMPLE_FRAME.left}" x2="${SAMPLE_FRAME.right}" y1="${(y0 + 52).toFixed(1)}" y2="${(y0 + 52).toFixed(1)}" stroke="${theme.muted}" stroke-width="1.5" opacity="0.5"/>${rows}</g>`;
  }).join('');
  return sampleFrame({
    title: chart.title, titleSize: fitTitleSize(chart.title, 60), meta: chart.meta, note: chart.note, source: chart.source,
    attributes: `data-image-template="paired-bar" data-panels="${panels.length}"`, theme, body,
  });
}
