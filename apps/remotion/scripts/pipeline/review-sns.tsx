import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { bundle } from '@remotion/bundler';
import {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from '@remotion/renderer';
import { PREFECTURE_COUNT } from '@stats47/area/area-code';
import { statsR2Key } from '@stats47/r2-storage/keys';
import { SITE } from '@stats47/types';
import { assertMinimalChartCopy } from '@stats47/ops/media/image-copy.mjs';
import { computeBuzzMapGeo } from '../../src/features/buzz-map/geo';
import { BUZZ_MAP_THEMES } from '../../src/features/buzz-map/tokens';
import {
  digest,
  growth,
  observations,
} from '../../src/features/sns-review/inputs';
import {
  Frame,
  ramp,
  type StoryData,
} from '../../src/features/sns-review/Story';
import { trials } from '../../../../data/sns/experiments.json';

const root = path.resolve(__dirname, '../../../..');
const out = path.join(root, '.local/video-review');
const read = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
async function prepare(trial: (typeof trials)[number]): Promise<StoryData> {
  const { series, metricKeys, year, question } = trial;
  const map = series === 'map',
    life = series === 'life';
  const datasets = await Promise.all(
    metricKeys.map(async (key) => {
      const url =
        SITE.r2PublicBaseUrl +
        '/' +
        statsR2Key(key, map ? 'city' : 'prefecture');
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw Error(url + ' HTTP ' + res.status);
      return observations(await res.json(), key, year, map, life ? '円' : '％');
    })
  );
  const shapes = life
    ? []
    : (map
        ? ['web/public/municipalities', 'remotion/public/prefecture']
        : ['remotion/public/prefecture']
      ).map((f) => read(path.join(root, 'apps', f + '.topojson')));
  const hash = digest([year, metricKeys, datasets, shapes]);
  if (hash !== trial.inputHash)
    throw Error(series + ' 入力が変わりました。再照合が必要です ' + hash);
  const [rows] = datasets;
  const story: StoryData = {
    series,
    question,
    year,
    values: [],
    count: 0,
    total: 0,
    paths: [],
  };
  if (life) {
    story.values = ['01', '11', '26'].flatMap((k) =>
      datasets.map((v) => v[k]!)
    );
    const [a, b, c, d, e, f] = story.values;
    if (!(a > b && c < d && e > f))
      throw Error('米とパンの大小関係が異なります');
    return story;
  }
  const geo = computeBuzzMapGeo(shapes[0], shapes[1] ?? null, {
    level: map ? 'muni' : 'pref',
    ratio: '45',
    type: 'A',
    includeOffshore: map,
    insetBox: { x: 10, y: 287, width: 362, height: 235 },
  });
  const seen = new Set<string>();
  const { dark } = BUZZ_MAP_THEMES;
  for (const parts of [geo.mainland, geo.inset ?? []]) {
    const groups = new Map<string, string[]>();
    for (const { code, d } of parts) {
      const v = rows[code];
      if (v != null) seen.add(code);
      if (!map && v == null) throw Error('県の値がありません ' + code);
      const fill = map
        ? { up: dark.accentSocial, other: dark.land, missing: dark.ink2 }[
            growth(v)
          ]
        : ramp[v! < 70 ? 0 : v! < 80 ? 1 : v! < 90 ? 2 : 3];
      if (!groups.has(fill)) groups.set(fill, []);
      groups.get(fill)!.push(d);
    }
    for (const [fill, paths] of groups)
      story.paths.push({ fill, d: paths.join(''), inset: parts === geo.inset });
  }
  story.total = seen.size;
  if (map) {
    story.count = [...seen].filter((c) => growth(rows[c]) === 'up').length;
    story.values = ['08220', '12220'].map((c) => rows[c]!);
    if (seen.size !== 1718 || story.values.some((v) => !(v > 0)))
      throw Error('市区町村の突合を確認');
  } else {
    story.values = [rows['41']!];
    if (
      seen.size !== PREFECTURE_COUNT ||
      Object.values(rows).some((v) => v! > story.values[0])
    )
      throw Error('佐賀県の順位を確認');
  }
  return story;
}

async function main() {
  const active = trials.filter((t) => t.review !== 'retired');
  if (!active.length) throw Error('対象の比較企画がありません');
  const names = active.map((t) => t.series + '-' + t.inputHash.slice(0, 12));
  if (new Set(names).size !== names.length)
    throw Error('見本の出力先が重複しています');
  const stories = await Promise.all(active.map(prepare));
  for (const data of stories) {
    console.log(data.series, data.values, data.count, data.total);
    for (const t of [0, 2.5, 6, 10])
      assertMinimalChartCopy(
        renderToStaticMarkup(<Frame data={data} t={t} video={t !== 10} />)
      );
  }
  fs.mkdirSync(out, { recursive: true });
  const serveUrl = await bundle({
    entryPoint: path.join(
      root,
      'apps/remotion/src/features/sns-review/entry.tsx'
    ),
    publicDir: path.join(root, 'apps/remotion/public'),
  });
  const browser = await openBrowser('chrome', {
    browserExecutable: process.env.CHROME_PATH ?? null,
  });
  const items = [];
  const stage = fs.mkdtempSync(path.join(out, 'trial-'));
  try {
    for (const video of [false, true]) {
      for (const [i, data] of stories.entries()) {
        const { ideaId, inputHash } = active[i];
        const start = performance.now();
        const file =
          'trial-' +
          data.series +
          '-' +
          inputHash.slice(0, 12) +
          (video ? '.mp4' : '.png');
        const options = {
          serveUrl,
          inputProps: { data },
          puppeteerInstance: browser,
        };
        const composition = await selectComposition({
          ...options,
          id: video ? 'ReviewVideo' : 'ReviewStill',
        });
        const output = path.join(stage, file);
        if (video)
          await renderMedia({
            ...options,
            composition,
            codec: 'h264',
            outputLocation: output,
            concurrency: 4,
            muted: true,
          });
        else
          await renderStill({
            ...options,
            composition,
            output,
            imageFormat: 'png',
          });
        const seconds = Math.round((performance.now() - start) / 100) / 10;
        console.log(file, seconds);
        items.push({
          ideaId,
          inputHash,
          question: data.question,
          file,
          seconds,
        });
      }
    }
    for (const { file } of items)
      fs.renameSync(path.join(stage, file), path.join(out, file));
    fs.writeFileSync(
      path.join(stage, 'trials.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 2)
    );
    fs.renameSync(
      path.join(stage, 'trials.json'),
      path.join(out, 'trials.json')
    );
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
    await browser.close({ silent: true });
    fs.rmSync(serveUrl, { recursive: true, force: true });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
