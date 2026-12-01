/* eslint-disable no-console -- CLI なので結果と使い方を標準出力へ出す (.claude/scripts から移した。SCRIPTS-TO-PACKAGES-02) */
/**
 * ランキング note 記事の本文 3 枚を、サイトと同じ共通の型の画像で chart-data.json から作る。
 *
 * 地図・棒はサイトと X の型、箱ひげは本文の「地域中央値」に合わせた地方別の型。色と単位は指標定義から決める。
 * 呼び元は render-ranking-images.mjs。入力は chart-data.json だけで、R2 は読まない。
 *
 * Usage: npx tsx apps/admin/scripts/build-ranking-type-images.ts --chart-data <path> --out <dir>
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { renderRankingBarsChart } from '../lib/template-ranking-bars';
import { renderRegionalBoxplotChart } from '../lib/template-regional-boxplot';
import { renderTileMapChart } from '../lib/template-ranking-tile-map';
import type { RankingChart } from '../lib/template-ranking-data';
import { getMetricConfig } from '../../../packages/data-configs/src/registry';
import { rankingChartFromArticleData } from '../lib/type-chart-input';
import { NOTE_RANKING_IMAGES } from '../../../packages/ops/src/note/lib/note-render-spec.mjs';

const RENDERERS: Record<string, (chart: RankingChart) => string> = {
  'ranking-tile-map': renderTileMapChart,
  'ranking-bars': renderRankingBarsChart,
  'regional-boxplot': renderRegionalBoxplotChart,
};

type ChartData = {
  _meta: { rankingKey: string; year: number | string; source?: string };
  copy?: { canonicalTitle?: string };
  unit?: string;
  data: { area_code: string; value: number }[];
};

/** chart-data.json を書く生成器。値は R2 の観測値そのもの (指標定義の表示換算 conversionFactor は掛けない) */
const CHART_DATA_GENERATOR = 'post-note-ranking';
const PERCENT_UNITS = new Set(['%', '％']);

/**
 * 画像に書く単位。chart-data の単位が空のとき (古い ranking item に単位が無かった記事) だけ指標定義から補う。
 * 補ってよいのは、値が定義の単位と同じ基準だと言える場合だけ:
 *  - 値を書いた生成器が観測値をそのまま入れている (R2 の行の単位は指標定義の単位と一致することが
 *    rankingInputFromStats で検査される。conversionFactor は表示にだけ効き、値には掛からない)
 *  - 割合の単位 (％) は全値が 0〜100 に収まる (別の尺度の値に ％ を付けない)
 * どちらかが言えなければ単位を書かない (「単位：」ごと省く)。単位を持たない指標 (unitless) は、
 * chart-data が何と書いていても省く。
 */
export function noteImageUnit(chartData: ChartData, metric?: { unit?: string; unitless?: boolean }): string {
  if (metric?.unitless) return '';
  const written = chartData.unit?.trim() ?? '';
  if (written) return written;
  const defined = metric?.unit?.trim() ?? '';
  if (!defined || chartData._meta.source !== CHART_DATA_GENERATOR) return '';
  if (PERCENT_UNITS.has(defined) && chartData.data.some((row) => row.value < 0 || row.value > 100)) return '';
  return defined;
}

/** chart-data.json を、型の画像の入力へ。同値の県の順位は入力側で計算し直される */
export function rankingChartFromNoteData(chartData: ChartData): RankingChart {
  const metric = getMetricConfig(chartData._meta.rankingKey);
  const source = metric?.source && 'displayName' in metric.source ? metric.source.displayName : '';
  const chart = rankingChartFromArticleData({
    title: metric?.title ?? chartData.copy?.canonicalTitle,
    year: String(chartData._meta.year),
    unit: noteImageUnit(chartData, metric),
    source,
    rankingKey: chartData._meta.rankingKey,
    data: chartData.data.map((row) => ({ areaCode: row.area_code, value: row.value })),
  }, {
    metric,
    prefCodeOf: () => '',
    prefNameOf: (code) => prefectureName(chartData, code),
  });
  if ('skip' in chart) throw new Error(`${chartData._meta.rankingKey}: 型の画像にできない (${chart.skip})`);
  return chart;
}

const prefectureName = (chartData: ChartData, code: string) =>
  (chartData.data as { area_code: string; area_name?: string }[]).find((row) => row.area_code.startsWith(code))?.area_name ?? code;

/** PNG にする librsvg は「°C」の 2 文字を離して描くので、1 文字の「℃」へ置き換える */
export const rasterSafeSvg = (svg: string) => svg.replaceAll('°C', '℃');

export async function main(argv: string[]) {
  const arg = (flag: string) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined);
  const input = arg('--chart-data'), out = arg('--out');
  if (!input || !out) throw new Error('--chart-data と --out が要る');
  const chart = rankingChartFromNoteData(JSON.parse(fs.readFileSync(input, 'utf8')));
  fs.mkdirSync(out, { recursive: true });
  for (const image of NOTE_RANKING_IMAGES) {
    const svg = rasterSafeSvg(RENDERERS[image.renderer](chart));
    await sharp(Buffer.from(svg), { density: 144 }).resize(image.width, image.height).png().toFile(path.join(out, path.basename(image.file)));
  }
}

if (require.main === module) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
