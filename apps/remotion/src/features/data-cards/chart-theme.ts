import type { ChartTheme } from '@stats47/types';

export { CHART_THEMES, LIGHT_THEME, type ChartTheme } from '@stats47/types';

/**
 * The smallest text size in a 1080-wide 4:5 image type. The same image goes to note, X, Instagram and
 * the blog, where a phone shows it about 360px wide (1/3): 30 stays at 10px on screen (owner decision
 * 2026-11-14, CHART-AXIS-READABILITY-01). Lay text out so it fits at this size; never shrink below it.
 */
export const TEMPLATE_MIN_FONT_SIZE = 30;

/** `stroke` attributes for an outlined shape, or nothing in a theme without outlines. */
export const outlineAttrs = (theme: ChartTheme, width = 2) =>
  theme.outline ? ` stroke="${theme.outline}" stroke-width="${width}"` : '';

const channels = (color: string) => {
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);
  return hex ? hex.slice(1).map((h) => parseInt(h, 16)) : (color.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
};
/** `color` moved toward `to` by `t` (0–1), as `#rrggbb`; accepts `#rrggbb` and `rgb(r, g, b)`. */
export function mixColor(color: string, to: string, t: number) {
  const a = channels(color), b = channels(to);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
/** `#rrggbb` form of an `#rrggbb` or `rgb(r, g, b)` colour (d3 interpolators return the latter). */
export const toHex = (color: string) => mixColor(color, color, 0);

/** Baselines of the definition line under the condition line: one line, or two in the same room. */
export const NOTE_BASELINES = { one: [230], two: [222, 260] } as const;

/**
 * The definition line, broken in two when it would run off the frame at the smallest text size
 * (capital-city metrics with a tie note ran past the right edge). Breaks at 「 / 」 when both halves fit;
 * text that does not fit two lines ends in 「…」 instead of leaving the frame.
 */
export function splitNote(note: string, widthOf: (text: string) => number, firstWidth: number, secondWidth = firstWidth): string[] {
  if (widthOf(note) <= firstWidth) return [note];
  const at = note.indexOf(' / ');
  if (at > 0 && widthOf(note.slice(0, at)) <= firstWidth && widthOf(note.slice(at + 3)) <= secondWidth) return [note.slice(0, at), note.slice(at + 3)];
  const take = (text: string, width: number) => {
    const chars = [...text];
    let end = chars.length;
    while (end > 1 && widthOf(chars.slice(0, end).join('')) > width) end -= 1;
    // A line never starts with closing punctuation.
    while (end > 1 && end < chars.length && '）」、。・'.includes(chars[end])) end -= 1;
    return [chars.slice(0, end).join(''), chars.slice(end).join('')];
  };
  const [first, rest] = take(note, firstWidth);
  if (widthOf(rest) <= secondWidth) return [first, rest.trimStart()];
  return [first, `${take(rest.trimStart(), secondWidth - widthOf('…'))[0]}…`];
}
