/** svg-lint.mjs の型宣言。公開する関数を足したら、ここにも足す */
type LintResult = { errors: string[]; warnings: string[] };
type Canvas = { w: number; h: number };

export const THEME_DEPENDENT_COLORS: string[];
export const IMAGE_TYPE_CANVAS: Canvas;
export const TEMPLATE_MIN_FONT_SIZE: number;
export const SCATTER_CANVAS: Canvas;
export const PREFECTURE_SCATTER_POINT_COUNT: number;
export const TILE_GRID_CANVAS: Canvas;
export const CHART_TEXT_LAYOUT: Readonly<Record<string, number>>;

export function lintSvgContent(content: string, filename?: string): LintResult;
export function imageTemplateOf(svg: string): string | null;
export function findNonTemplateStatChart(filename: string, svg: string): string | null;
export function lintImageTypeSvg(filename: string, svg: string): LintResult;
export function findImageTypeCopyDefects(svg: string): string[];
/** 型の画像で、下限より小さい文字を `<大きさ> <文字>` の形で返す */
export function findTemplateFontFloorDefects(svg: string, floor?: number): string[];
export function lintDarkPair(filename: string, lightSvg: string, darkSvg?: string | null): LintResult;
export function classifyChartTypeFromName(filename: string): string | null;
export function lintResponsiveBarPair(filename: string, desktopContent: string, mobileContent?: string | null): LintResult;
export function lintSvgSize(filename: string, content: string): LintResult;
export function lintScatterData(filename: string, jsonData?: unknown, sourceData?: unknown): LintResult;
export function lintScatterParity(filename: string, svgContent: string, jsonData?: unknown): LintResult;
export function lintScatterQuality(filename: string, svgContent: string, jsonData?: unknown): LintResult;
export function extractInlineSvgs(md: string): string[];
export function lintChoroplethLegend(filename: string, svgContent: string, jsonData?: unknown): LintResult;
export function lintTileGridQuality(filename: string, svgContent: string, jsonData?: unknown): LintResult;
export function findTextOverflows(svg: string, canvasWidth: number): { text: string; right: number }[];
export function lintFindingsParity(filename: string, svgContent: string, jsonData?: unknown): LintResult;
export function estimateTextUnits(text: string): number;
export function findChartTextIssues(svgContent: string): { overflows: string[]; overlaps: string[] };
export function extractTextBoxes(svgContent: string): {
  viewBox: { x: number; y: number; w: number; h: number } | null;
  boxes: { label: string; el: number; poly: number[][] }[];
};
