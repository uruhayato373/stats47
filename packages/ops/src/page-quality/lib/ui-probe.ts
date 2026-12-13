import AxeBuilder from "@axe-core/playwright";
import type { Page } from "playwright";

import type { MetricValue } from "../types";
import { evaluateLineGridIssues } from "./line-grid-probe.mjs";

export const MAX_UI_FINDINGS = 10;
/** 検査前に遅延描画を起こすためにスクロールする深さの上限 (撮影の maxHeight と同程度) */
const PROBE_SCROLL_LIMIT_PX = 12_000;

export interface LayoutIssues {
  clipped: string[];
  overlaps: string[];
  /** SVG チャートの文字 (目盛り・凡例・単位・軸タイトル) の切れと重なり */
  chartText: string[];
}

/**
 * ページ内で実行するレイアウト検査。page.evaluate に渡すため外側の変数を参照しない。
 * - clipped: overflow を hidden/clip にした要素で、中の文字が枠からはみ出して切れているもの
 *   (text-overflow: ellipsis と line-clamp は意図した省略なので除外)
 * - overlaps: タップできる要素どうしが、小さい方の面積の 25% 以上重なっているもの (入れ子は除外)
 * - chartText: ページに直接描かれた SVG チャートの <text> が、SVG の描画範囲の外へ出て切れているもの
 *   (overflow: visible の SVG は切れないので除外) と、同じ SVG 内の <text> どうしが重なっているもの。
 *   <img> で埋め込んだ静的 SVG は DOM から中身が見えないので、静的検査 (findChartTextIssues) が見る
 */
export function collectLayoutIssues(): LayoutIssues {
  const describe = (el: Element): string => {
    let label = el.tagName.toLowerCase();
    const cls = (el.getAttribute("class") ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 3).join(".");
    if (cls) label += `.${cls}`;
    const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    return text ? `${label} "${text}"` : label;
  };
  const isVisible = (el: Element): boolean => {
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    return rect.right > 0 && rect.left < document.documentElement.clientWidth;
  };
  // 閉じた <details> の中身は描画されないのにレイアウト上の位置を持つ (Chrome の content-visibility)。
  const inClosedDetails = (el: Element): boolean => {
    const details = el.closest("details:not([open])");
    if (!details) return false;
    const summary = details.querySelector(":scope > summary");
    return !(summary && summary.contains(el));
  };
  const excluded = (el: Element): boolean =>
    el.closest('[aria-hidden="true"], .sr-only, [hidden]') !== null || inClosedDetails(el);

  // 枠の外へ出ている文字があるか。地図タイルのように文字以外がはみ出す要素を誤検知しない。
  const textOverflows = (el: Element): boolean => {
    const box = el.getBoundingClientRect();
    const left = box.left + el.clientLeft;
    const top = box.top + el.clientTop;
    const right = left + el.clientWidth;
    const bottom = top + el.clientHeight;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if ((node.textContent ?? "").trim() === "") continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of Array.from(range.getClientRects())) {
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > right + 2 || r.bottom > bottom + 2 || r.left < left - 2 || r.top < top - 2) return true;
      }
    }
    return false;
  };

  const clipped: string[] = [];
  for (const el of Array.from(document.body.querySelectorAll("*"))) {
    const style = getComputedStyle(el);
    const hidesX = style.overflowX === "hidden" || style.overflowX === "clip";
    const hidesY = style.overflowY === "hidden" || style.overflowY === "clip";
    if (!hidesX && !hidesY) continue;
    if (style.textOverflow === "ellipsis") continue;
    const lineClamp = style.getPropertyValue("-webkit-line-clamp");
    if (lineClamp && lineClamp !== "none") continue;
    if ((el.textContent ?? "").trim() === "") continue;
    if (excluded(el) || !isVisible(el)) continue;
    const overX = hidesX && el.scrollWidth > el.clientWidth + 2;
    const overY = hidesY && el.scrollHeight > el.clientHeight + 2;
    if ((overX || overY) && textOverflows(el)) clipped.push(describe(el));
  }

  // 画面に固定表示される要素 (同意バナー・追従ヘッダー) は本文に重なるのが仕様なので除外する。
  const isPinned = (el: Element): boolean => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      const position = getComputedStyle(node).position;
      if (position === "fixed" || position === "sticky") return true;
    }
    return false;
  };
  // 親の overflow で切り取られた後に実際に見えている範囲。折りたたまれたメニュー内のリンクは空になる。
  type Box = { left: number; top: number; right: number; bottom: number };
  const clipToAncestors = (el: Element, r: DOMRect): Box | null => {
    let left = r.left;
    let top = r.top;
    let right = r.right;
    let bottom = r.bottom;
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.overflowX === "visible" && style.overflowY === "visible") continue;
      const p = node.getBoundingClientRect();
      if (style.overflowX !== "visible") {
        left = Math.max(left, p.left);
        right = Math.min(right, p.right);
      }
      if (style.overflowY !== "visible") {
        top = Math.max(top, p.top);
        bottom = Math.min(bottom, p.bottom);
      }
      if (right - left <= 0 || bottom - top <= 0) return null;
    }
    return { left, top, right, bottom };
  };
  // 折り返したインラインのリンクは外接矩形が2行分に広がるので、行ごとの矩形で比べる。
  const visibleBoxes = (el: Element): Box[] =>
    Array.from(el.getClientRects())
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => clipToAncestors(el, r))
      .filter((b): b is Box => b !== null);
  const area = (b: Box) => (b.right - b.left) * (b.bottom - b.top);
  const overlapsEnough = (a: Box, b: Box): boolean => {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 0 && h > 0 && w * h >= Math.min(area(a), area(b)) * 0.25;
  };

  const candidates = Array.from(
    document.querySelectorAll('a[href], button, input, select, textarea, [role="button"]')
  ).filter((el) => !excluded(el) && isVisible(el) && !isPinned(el));
  const targets: Element[] = [];
  const boxes: Box[][] = [];
  for (const el of candidates) {
    const list = visibleBoxes(el);
    if (list.length === 0) continue;
    targets.push(el);
    boxes.push(list);
  }
  const overlaps: string[] = [];
  for (let i = 0; i < targets.length; i++) {
    for (let j = i + 1; j < targets.length; j++) {
      const a = targets[i];
      const b = targets[j];
      if (a.contains(b) || b.contains(a)) continue;
      if (boxes[i].some((ba) => boxes[j].some((bb) => overlapsEnough(ba, bb)))) {
        overlaps.push(`${describe(a)} ⇄ ${describe(b)}`);
      }
    }
  }

  // SVG チャートの文字。実フォントで描画された座標 (回転・text-anchor 反映済み) で判定する。
  // 文字の外接矩形は推定より正確だが字形の余白を含むので、切れは 2px・重なりは 25% かつ 3px 四方の許容を置く。
  const chartText: string[] = [];
  const label = (t: Element) => `"${(t.textContent ?? "").trim().slice(0, 16)}"`;
  const describeSvg = (svg: Element): string => {
    const aria = svg.getAttribute("aria-label") ?? svg.querySelector("title")?.textContent ?? "";
    const owner = svg.closest("[class]");
    const cls = (owner?.getAttribute("class") ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 2).join(".");
    return `svg${aria ? `[${aria.trim().slice(0, 24)}]` : cls ? `(in .${cls})` : ""}`;
  };
  for (const svg of Array.from(document.body.querySelectorAll("svg"))) {
    if (svg.parentElement?.closest("svg")) continue; // 入れ子の svg は外側でまとめて見る
    if (inClosedDetails(svg) || !isVisible(svg)) continue;
    const texts = Array.from(svg.querySelectorAll("text")).filter(
      (t) => (t.textContent ?? "").trim() !== "" && !t.closest("title, desc, defs, clipPath, mask") && isVisible(t)
    );
    if (texts.length === 0) continue; // アイコン等の文字を持たない svg
    const frame = svg.getBoundingClientRect();
    const clipsContent = getComputedStyle(svg).overflow !== "visible";
    const rects = texts.map((t) => t.getBoundingClientRect());
    const where = describeSvg(svg);
    texts.forEach((t, i) => {
      const r = rects[i];
      if (!clipsContent) return;
      const out = Math.max(frame.left - r.left, r.right - frame.right, frame.top - r.top, r.bottom - frame.bottom);
      if (out > 2) chartText.push(`${where} ${label(t)} が描画範囲から ${Math.round(out)}px はみ出して切れている`);
    });
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) {
        const a = rects[i];
        const b = rects[j];
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w < 3 || h < 3) continue;
        const smaller = Math.min(a.width * a.height, b.width * b.height);
        if (smaller > 0 && w * h >= smaller * 0.25) chartText.push(`${where} ${label(texts[i])} と ${label(texts[j])} が重なっている`);
      }
    }
  }

  return { clipped, overlaps, chartText };
}

/** ページをビューポート単位でスクロールし、遅延読み込み (画面に入ってから描くチャート等) を描かせてから先頭へ戻る。 */
export async function scrollThroughPage(page: Page, maxHeight: number): Promise<void> {
  const viewportHeight = page.viewportSize()?.height ?? 800;
  const limit = Math.min(maxHeight, await page.evaluate(() => document.documentElement.scrollHeight));
  for (let y = 0; y < limit; y += viewportHeight) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(250);
  }
  await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => undefined);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

/**
 * tsx (esbuild keepNames) は関数本体に `__name(...)` を差し込むため、page.evaluate へ関数をそのまま
 * 渡すとブラウザ側で ReferenceError になる。文字列化し、同名の恒等関数を定義してから評価する。
 */
export function evaluateLayoutIssues(page: Page): Promise<LayoutIssues> {
  return page.evaluate(
    `(() => { const __name = (fn) => fn; return (${collectLayoutIssues.toString()})(); })()`
  ) as Promise<LayoutIssues>;
}

/** これ未満の文字を「小さすぎる文字」と数える (SITE-DISPLAY-SEMANTICS-AUDIT-01 の実測基準 11px)。 */
export const SMALL_TEXT_PX = 11;

export interface TypographyMetrics {
  /** 画面に見える文字を持つ要素のうち、文字の大きさが SMALL_TEXT_PX 未満の数。 */
  small_text_count: number;
  /** ページ全体の高さ (px)。 */
  page_height: number;
  /** 小さい文字の例 (最大 10 件)。 */
  samples: string[];
}

/**
 * ブラウザ内で評価する。チャートの SVG 内の文字は UI-CHART-TEXT-LOOP-01 (chart_text_issues) の担当なので除く。
 * 見えない要素 (display:none・大きさ 0・sr-only のような 1px の枠) と、文字を直接持たない要素は数えない。
 */
export function collectTypographyMetrics(): TypographyMetrics {
  const limit = 11;
  const samples: string[] = [];
  let count = 0;
  const elements = Array.from(document.body.querySelectorAll("*"));
  for (const el of elements) {
    if (el.closest("svg, script, style, noscript, template")) continue;
    const ownText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent ?? "")
      .join("")
      .trim();
    if (ownText === "") continue;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) continue;
    const size = parseFloat(style.fontSize);
    if (!(size < limit)) continue;
    count += 1;
    if (samples.length < 10) samples.push(`${size}px「${ownText.slice(0, 20)}」`);
  }
  return { small_text_count: count, page_height: document.documentElement.scrollHeight, samples };
}

export function evaluateTypography(page: Page): Promise<TypographyMetrics> {
  return page.evaluate(
    `(() => { const __name = (fn) => fn; return (${collectTypographyMetrics.toString()})(); })()`
  ) as Promise<TypographyMetrics>;
}

export interface UiProbeResult {
  clipped_text: MetricValue;
  overlapping_tap_targets: MetricValue;
  chart_text_issues: MetricValue;
  /** 本文の列の線の格子の違反数 (格子の外のパネル・パネルを含むセルの直下の文章)。判定は lib/line-grid-probe.mjs。 */
  line_grid_issues: MetricValue;
  a11y_violations: MetricValue;
  ui_findings: string[];
}

const IMPACTS_COUNTED = new Set(["critical", "serious"]);

export async function probeUi(page: Page): Promise<UiProbeResult> {
  const findings: string[] = [];
  // CSS・Web フォントの適用前に測ると、非表示のはずの要素 (PC 用サイドバー等) が見えている扱いになる。
  await page.waitForLoadState("load").catch(() => undefined);
  await page.evaluate("document.fonts.ready.then(() => true)").catch(() => undefined);
  // 画面外のチャートは表示範囲に入ってから描かれる。描かせてから測らないとチャートの文字を見逃す
  await scrollThroughPage(page, PROBE_SCROLL_LIMIT_PX).catch(() => undefined);
  let clipped: MetricValue;
  let overlapping: MetricValue;
  let chartText: MetricValue;
  try {
    const layout = await evaluateLayoutIssues(page);
    clipped = layout.clipped.length;
    overlapping = layout.overlaps.length;
    chartText = layout.chartText.length;
    findings.push(...layout.clipped.slice(0, MAX_UI_FINDINGS).map((d) => `clipped_text: ${d}`));
    findings.push(...layout.overlaps.slice(0, MAX_UI_FINDINGS).map((d) => `overlapping_tap_target: ${d}`));
    findings.push(...layout.chartText.slice(0, MAX_UI_FINDINGS).map((d) => `chart_text: ${d}`));
  } catch (e) {
    const reason = `layout probe failed: ${(e as Error).message}`;
    clipped = { value: null, reason };
    overlapping = { value: null, reason };
    chartText = { value: null, reason };
  }

  let lineGrid: MetricValue;
  try {
    const grid = await evaluateLineGridIssues(page);
    lineGrid = grid.issues.length;
    findings.push(...grid.issues.slice(0, MAX_UI_FINDINGS).map((d) => `line_grid: ${d}`));
  } catch (e) {
    lineGrid = { value: null, reason: `line grid probe failed: ${(e as Error).message}` };
  }

  let a11y: MetricValue;
  try {
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const counted = result.violations.filter((v) => IMPACTS_COUNTED.has(v.impact ?? ""));
    a11y = counted.length;
    findings.push(
      // 最初の要素のセレクタを添える。件数だけでは、自分たちの部品か広告の枠かを次の人が切り分けられない
      ...counted
        .slice(0, MAX_UI_FINDINGS)
        .map((v) => `a11y: ${v.id} (${v.impact}, ${v.nodes.length} 箇所) 例: ${String(v.nodes[0]?.target?.[0] ?? "?").slice(0, 120)}`)
    );
  } catch (e) {
    a11y = { value: null, reason: `axe failed: ${(e as Error).message}` };
  }

  return {
    clipped_text: clipped,
    overlapping_tap_targets: overlapping,
    chart_text_issues: chartText,
    line_grid_issues: lineGrid,
    a11y_violations: a11y,
    ui_findings: findings,
  };
}
