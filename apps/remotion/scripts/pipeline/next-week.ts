// 当日取得した観測値を固定して使う。本文と描画で別の年・地域を参照しない。
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from '@remotion/renderer';
import { to5DigitPrefCode } from '@stats47/area';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '@stats47/r2-storage/keys';
import { datasetPath, datasetDir } from '../../../../config/datasets.mjs';
import { observations, digest } from '../../src/features/sns-review/inputs';
import { createRequire } from 'node:module';
const load = createRequire(import.meta.url);
const { buildUtmUrl }: { buildUtmUrl: (p: Record<string, string>) => string } =
  load('../../../../packages/ops/src/sns/sns-utm.cjs');
const { foodUrl }: { foodUrl: string } = load(
  '../../../../packages/ops/src/sns/lib/shopping-reels.cjs'
);
const { weightedLength }: { weightedLength: (s: string) => number } = load(
  '../../../../packages/ops/src/sns/x-weighted-length.cjs'
);
const { SITE_ORIGIN }: { SITE_ORIGIN: string } = load(
  '../../../../packages/types/mirror/site-config.cjs'
);
import type { MapInput } from '../../src/features/sns-review/NextMap';
import type { ShoppingProps } from '../../src/features/sns-review/ShoppingRace';

const read = (s: string) => JSON.parse(fs.readFileSync(s, 'utf8'));
const dir = datasetDir('content.pages');
const pages = new Set(
  fs
    .readdirSync(dir)
    .filter((f) => /^ranking-[a-z]\.json$/.test(f))
    .flatMap((f) => read(dir + '/' + f).pages)
    .filter((p) => p.published && p.href === '/ranking/' + p.key)
    .map((p) => p.id)
);
const cities = new Map<string, string>(
  read(datasetPath('areas.capital-cities')).map(
    (c: { prefectureCode: string; name: string }) => [c.prefectureCode, c.name]
  )
);
const japan = read('apps/remotion/public/prefecture.topojson');
const fmt = (n: number) =>
  n.toLocaleString('ja-JP', { maximumFractionDigits: 6 });
const ffprobe = path.resolve(
  'node_modules/@remotion/compositor-' +
    process.platform +
    '-' +
    process.arch +
    (process.platform === 'win32' ? '-msvc' : '') +
    '/ffprobe'
);
type Topic = { parent: number; pageId: string; label: string };
// data/metrics/<key>.ts の指標の定義のうち、ここで読む項目だけ (MetricConfig の source は種類ごとに形が違う)
type MetricDefinition = {
  key: string;
  title: string;
  unit: string;
  isActive?: boolean;
  yearFormat?: string;
  source: {
    kind?: string;
    url?: string;
    statsDataId?: string;
    displayName?: string;
  };
};
export async function prepare(topic: Topic) {
  const key = topic.pageId.slice(8),
    ig = topic.parent >= 1213;
  if (!/^[-a-z0-9]+$/.test(key) || !pages.has(topic.pageId))
    throw Error('公開ページなし');
  const config = Object.values(
    (await import(
      pathToFileURL(
        path.resolve(datasetDir('metrics.definitions'), key + '.ts')
      ).href
    )) as Record<string, unknown>
  )
    .flatMap((v) =>
      (v as MetricDefinition | null)?.key
        ? [v as MetricDefinition]
        : (Object.values(v ?? {}) as MetricDefinition[])
    )
    .find((m) => m?.key === key);
  const sourceUrl =
    config?.source?.url ??
    (config?.source.kind === 'estat' &&
    /^\d+$/.test(config.source.statsDataId ?? '')
      ? 'https://www.e-stat.go.jp/dbview?sid=' + config.source.statsDataId
      : undefined);
  if (
    !config?.isActive ||
    !sourceUrl?.startsWith('https://') ||
    !config.source.displayName
  )
    throw Error('出典を確認');
  const get = async (url: string, method = 'GET') => {
    const res = await fetch(url, {
      method,
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
    if (res.status !== 200) throw Error(key + ' HTTP ' + res.status);
    return res;
  };
  const canonicalUrl = '/ranking/' + key;
  const payload = await (
    await get(R2_PUBLIC_ORIGIN + '/' + statsR2Key(key, 'prefecture'))
  ).json();
  const year = Math.max(
    ...payload.rows.map((r: { yearCode: string }) => Number(r.yearCode))
  );
  if (!Number.isInteger(year) || year < 2019 || year > new Date().getFullYear())
    return null;
  const unit = config.unit;
  const ranked = (year: number) => {
    const values = observations(payload, key, year, false, unit);
    return Object.entries(values)
      .map(([code, n]) => {
        const name = ig
          ? cities.get(to5DigitPrefCode(code))
          : payload.rows.find(
              (r: { areaCode: string }) =>
                r.areaCode === to5DigitPrefCode(code) || r.areaCode === code
            )?.areaName;
        if (
          !name ||
          !Number.isFinite(n) ||
          n === null ||
          n < 0 ||
          Number(n.toFixed(6)) !== n
        )
          throw Error(key + ' 地域名・値');
        return { name, value: n, code };
      })
      .sort((a, b) => b.value - a.value);
  };
  const rows = ranked(year);
  const [a, b] = rows;
  const title = topic.label;
  const period = year + (config.yearFormat === 'fiscal' ? '年度' : '年');
  const source = config.source.displayName;
  const provenance_urls = JSON.stringify(
    ig
      ? [sourceUrl]
      : [
          sourceUrl,
          'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2023.html',
        ]
  );
  const base = { key, ig, title, provenance_urls, parent: topic.parent };
  if (ig) {
    if (
      !['円', 'g'].includes(unit) ||
      config.source.kind !== 'kakei-chousa' ||
      !config.title.startsWith(title)
    )
      return null;
    const history = [year - 3, year - 2, year - 1, year].map((y) => ({
      year: y,
      top: ranked(y).slice(0, 4),
    }));
    if (
      history.some((h) =>
        h.top
          .slice(0, 3)
          .some(
            (r, i) =>
              !Number.isSafeInteger(r.value) || r.value === h.top[i + 1].value
          )
      )
    )
      return null;
    const changes = history.filter(
      (h, i) => i > 0 && h.top[0].name !== history[i - 1].top[0].name
    );
    if (!changes.length) return null;
    const kind = unit === '円' ? '支出額' : '購入量';
    const winners = history.map((h) => h.top[0].name);
    const openings = {
      predict: winners[0] + 'の次の首位は？',
      spoiler:
        a.name === winners[0]
          ? null
          : period + 'の首位は' + a.name + '。いつ逆転？',
    };
    const props: ShoppingProps = {
      food: title,
      unit,
      history: history.map((h) => ({ ...h, top: h.top.slice(0, 3) })),
      hook: openings.predict,
      answer: a.name + 'が' + period + 'の首位',
    };
    const caption =
      title +
      'の年間' +
      kind +
      '、４年で首位が' +
      changes.length +
      '回交代。\n' +
      winners.join(' → ') +
      '。\n' +
      period +
      'は' +
      a.name +
      'が' +
      fmt(a.value) +
      unit +
      '。２位の' +
      b.name +
      'とは' +
      fmt(a.value - b.value) +
      unit +
      '差です。\n\n地元は何位？ プロフィールの「食費」から「' +
      config.title +
      '」をチェック。\n総務省「家計調査」' +
      (year - 3) +
      '〜' +
      period +
      '。二人以上の世帯の１世帯当たり年間値。都道府県庁所在市と東京都区部の47地点で比較。\n#家計調査 #' +
      title;
    await get(SITE_ORIGIN + canonicalUrl, 'HEAD');
    return {
      ...base,
      caption,
      props,
      openings,
      utm_url: foodUrl,
      content_key: key,
      input: digest([key, history, unit]),
    };
  }
  if (a.value === b.value || b.value === rows[2].value) return null;
  const display = key.includes('density')
    ? '人/km²'
    : unit === 'ｍ2'
      ? 'm²'
      : unit === 'ｈａ'
        ? 'ha'
        : unit === '人口千対'
          ? '人'
          : unit;
  const text = (v: number) => fmt(v) + display;
  const ranks = Object.fromEntries(
    rows.map((r) => [r.code, rows.findIndex((o) => o.value === r.value) + 1])
  );
  const props: MapInput = {
    title,
    period,
    source,
    japan,
    ranks,
    top: rows.slice(0, 2).map((r) => ({ name: r.name, value: text(r.value) })),
  };
  const content_key = 'next7-' + key;
  const utm_url = buildUtmUrl({
    canonicalUrl,
    platform: 'x',
    campaign: 'buzz-map-' + content_key,
    variant: 'map',
  });
  const detail =
    key === 'actual-overnight-guests'
      ? '（従業者10人以上の施設）'
      : key === 'church-count'
        ? '（宗教法人）'
        : '';
  const caption =
    title +
    detail +
    '、１位は' +
    a.name +
    '。\n' +
    text(a.value) +
    'で、２位の' +
    b.name +
    'は' +
    text(b.value) +
    '。\n地元は何位？ 47都道府県を比較\n' +
    utm_url +
    '\n' +
    period +
    ' ' +
    source;
  if (weightedLength(caption) > 280) throw Error('文字数');
  await get(SITE_ORIGIN + canonicalUrl, 'HEAD');
  return {
    ...base,
    caption,
    props,
    utm_url,
    content_key,
    input: digest([key, period, rows, unit, japan]),
  };
}
export async function renderWeek(
  items: NonNullable<Awaited<ReturnType<typeof prepare>>>[],
  out: string
) {
  const browserExecutable =
    process.env.CHROME_PATH ??
    (process.platform === 'darwin'
      ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
      : null);
  const browser = await openBrowser('chrome', { browserExecutable });
  try {
    for (const ig of [false, true]) {
      const group = items.filter((i) => i.ig === ig);
      if (!group.length) continue;
      const id = ig ? 'ShoppingRace' : 'NextMap';
      const serveUrl = await bundle({
        entryPoint: path.resolve(
          'apps/remotion/src/features/sns-review/' + id + '.tsx'
        ),
        publicDir: path.resolve('apps/remotion/public'),
      });
      for (const item of group) {
        const options = {
          serveUrl,
          inputProps: item.props,
          puppeteerInstance: browser,
          browserExecutable,
        };
        const composition = await selectComposition({ ...options, id });
        const file = path.join(out, item.key + (ig ? '.mp4' : '.png'));
        if (ig)
          await renderMedia({
            ...options,
            composition,
            outputLocation: file,
            codec: 'h264',
            muted: true,
            concurrency: 3,
          });
        else
          await renderStill({
            ...options,
            composition,
            output: file,
            imageFormat: 'png',
          });
        const { streams } = JSON.parse(
          execFileSync(
            ffprobe,
            ['-v', 'error', '-show_streams', '-of', 'json', file],
            { encoding: 'utf8', cwd: path.dirname(ffprobe) }
          )
        );
        const [s] = streams;
        if (
          streams.length !== 1 ||
          s.width !== 1080 ||
          s.height !== (ig ? 1920 : 1350) ||
          s.codec_name !== (ig ? 'h264' : 'png') ||
          (ig && (Number(s.nb_frames) !== 300 || Number(s.duration) !== 10))
        )
          throw Error('出力検査 ' + item.key);
        console.log('審査済', item.key);
      }
    }
  } finally {
    await browser.close({ silent: true });
  }
}
