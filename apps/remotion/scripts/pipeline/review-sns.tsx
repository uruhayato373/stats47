import { createHash } from 'node:crypto';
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
import {
  buildMunicipalityEntityPolicy,
  listSpecialWardCodes,
  resolveWardModeAreas,
} from '@stats47/area';
import { prefectureShortName } from '@stats47/area/short-name';
import { to2DigitPrefCode, PREFECTURE_COUNT } from '@stats47/area/area-code';
import { statsR2Key } from '@stats47/r2-storage/keys';
import { SITE } from '@stats47/types';
import { findTemplateFontFloorDefects } from '@stats47/svg-builder/lint/svg-lint.mjs';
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
import {
  races,
  mapTopics,
  mapFacts,
  validateRace,
  type MapTopic,
  type CountRace,
} from '../../src/features/sns-review/topics';
import { trials } from '../../../../data/sns/experiments.json';

const root = path.resolve(__dirname, '../../../..');
const pilot = process.argv.includes('--pilot');
const out = path.join(
  root,
  pilot ? '.local/r2/sns/pilot-2027-01' : '.local/video-review'
);
const read = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
async function prepare(trial: (typeof trials)[number]): Promise<StoryData> {
  const { series, metricKeys, year, question } = trial;
  const map = series === 'map',
    life = series === 'life';
  const years = 'years' in trial ? trial.years : undefined;
  if (
    years &&
    (years.at(-1) !== year || years.some((y, i) => i > 0 && y <= years[i - 1]))
  )
    throw Error('年度の順序を確認');
  const raw = await Promise.all(
    metricKeys.map(async (key) => {
      const url =
        SITE.r2PublicBaseUrl +
        '/' +
        statsR2Key(key, map ? 'city' : 'prefecture');
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw Error(url + ' HTTP ' + res.status);
      return res.json();
    })
  );
  const key = metricKeys[0];
  const countRace = key in races ? (key as CountRace) : undefined;
  const topic = key in mapTopics ? (key as MapTopic) : undefined;
  const datasets = years
    ? years.map((y) =>
        observations(
          raw[0],
          key,
          y,
          false,
          countRace ? races[countRace].unit : '％'
        )
      )
    : raw.map((d, i) =>
        observations(d, metricKeys[i], year, map, life ? '円' : '％')
      );
  const shapes =
    life || series === 'race'
      ? []
      : (map
          ? [
              'web/public/municipalities',
              'remotion/public/prefecture',
              'remotion/public/buzz-map/municipalities',
            ]
          : ['remotion/public/prefecture']
        ).map((f) => read(path.join(root, 'apps', f + '.topojson')));
  const hash = digest([years ?? year, metricKeys, datasets, shapes]);
  if (hash !== trial.inputHash)
    throw Error(series + ' 入力が変わりました。再照合が必要です ' + hash);
  const [rows] = datasets;
  const story: StoryData = {
    series,
    countRace,
    topic,
    question,
    year,
    values: [],
    count: 0,
    total: 0,
    paths: [],
  };
  if (years) {
    story.history = years.map((y, i) => {
      const values = datasets[i];
      if (
        Object.values(values).some(
          (v) =>
            v == null ||
            v < 0 ||
            (countRace ? !Number.isSafeInteger(v) : v > 100)
        )
      )
        throw Error('割合を確認');
      return { year: y, values: values as Record<string, number> };
    });
    if (series === 'race') {
      if (countRace) {
        validateRace(countRace, story.history);
        return story;
      }
      const initial = story.history[0].values;
      if (
        year - years[0] !== 48 ||
        initial['13'] !== Math.max(...Object.values(initial))
      )
        throw Error('東京の起点順位と比較年数を確認');
      return story;
    }
    story.names = Object.fromEntries(
      raw[0].rows
        .filter((r: { yearCode: string }) => r.yearCode === String(year))
        .map((r: { areaCode: string; areaName: string }) => [
          to2DigitPrefCode(r.areaCode),
          prefectureShortName(r.areaName),
        ])
    );
  }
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
    insetBox: years
      ? { x: 40, y: 270, width: 280, height: 185 }
      : { x: 10, y: 287, width: 362, height: 235 },
  });
  // 既存の全国図は特別区部を統合。公開表と同じ単位になるよう、同じ全国投影の区境に入れ替える。
  const expected = new Set<string>();
  if (map) {
    const policy = buildMunicipalityEntityPolicy();
    const wards = listSpecialWardCodes(policy);
    const { codes } = resolveWardModeAreas(policy, 'merged');
    const aggregate = policy.entities.find(
      (e) => e.kind === 'special-wards-aggregate'
    );
    if (!aggregate) throw Error('特別区部の分類がありません');
    const split = computeBuzzMapGeo(shapes[2], null, {
      level: 'muni',
      ratio: '45',
      type: 'A',
      includeOffshore: true,
    });
    if (
      topic === 'young-population-ratio' &&
      [...wards].some(
        (code) => rows[code] != null && mapTopics[topic].matches(rows[code]!)
      )
    )
      throw Error('該当に特別区を含むため市町村の表記を再確認');
    const wardPaths = split.mainland.filter((p) => wards.has(p.code));
    if (new Set(wardPaths.map((p) => p.code)).size !== wards.size)
      throw Error('特別区の境界を確認');
    geo.mainland = geo.mainland
      .filter((p) => p.code !== aggregate.code && !wards.has(p.code))
      .concat(wardPaths);
    for (const code of codes) if (rows[code] != null) expected.add(code);
  }
  const seen = new Set<string>();
  const { dark } = BUZZ_MAP_THEMES;
  for (const parts of [geo.mainland, geo.inset ?? []]) {
    const groups = new Map<string, string[]>();
    for (const { code, d } of parts) {
      const v = map && !expected.has(code) ? null : rows[code];
      if (v != null) seen.add(code);
      if (!map && v == null) throw Error('県の値がありません ' + code);
      if (years) {
        story.paths.push({ code, d, fill: '', inset: parts === geo.inset });
        continue;
      }
      const fill = map
        ? { up: dark.accentSocial, other: dark.land, missing: dark.ink2 }[
            topic && v != null
              ? mapTopics[topic].matches(v)
                ? 'up'
                : 'other'
              : growth(v)
          ]
        : ramp[v! < 70 ? 0 : v! < 80 ? 1 : v! < 90 ? 2 : 3];
      if (!groups.has(fill)) groups.set(fill, []);
      groups.get(fill)!.push(d);
    }
    for (const [fill, paths] of groups)
      story.paths.push({ fill, d: paths.join(''), inset: parts === geo.inset });
  }
  story.total = seen.size;
  if (years) {
    if (seen.size !== PREFECTURE_COUNT) throw Error('地図の対応を確認');
    return story;
  }
  if (map) {
    if (topic) {
      if (seen.size !== expected.size)
        throw Error('対象地域に境界の欠測があります');
      return { ...story, ...mapFacts(topic, rows, seen) };
    }
    story.count = [...seen].filter((c) => growth(rows[c]) === 'up').length;
    story.values = ['08220', '12220'].map((c) => rows[c]!);
    if (
      seen.size !== expected.size ||
      seen.size !== 1740 ||
      story.values.some((v) => !(v > 0))
    )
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
  const active = trials.filter(
    (t) =>
      t.review !== 'retired' && (!pilot || t.variants.some((v) => 'pilot' in v))
  );
  if (!active.length) throw Error('対象の比較企画がありません');
  const names = active.map((t) => t.series + '-' + t.inputHash.slice(0, 12));
  if (new Set(names).size !== names.length)
    throw Error('見本の出力先が重複しています');
  const stories = await Promise.all(active.map(prepare));
  const samples = stories.flatMap((data, i) => {
    const { ideaId, inputHash, variants } = active[i];
    if (new Set(variants.map((v) => v.id)).size !== variants.length)
      throw Error('見本ID重複');
    return variants
      .filter((v) => !pilot || 'pilot' in v)
      .map((v) => {
        if (
          pilot &&
          (!('assessment' in v) ||
            v.assessment?.result !== 'keep' ||
            active[i].review !== v.format)
        )
          throw Error('採用と審査を確認 ' + ideaId);
        return {
          data: {
            ...data,
            publication: pilot,
            design: v.id,
            revised: 'revisionOf' in v,
            headline: 'headline' in v ? v.headline : undefined,
          },
          ideaId,
          inputHash,
          video: v.format === 'video',
          id: v.id,
        };
      });
  });
  if (
    pilot &&
    (samples.length !== 4 ||
      active.length !== 4 ||
      samples.filter((s) => s.video).length !== 2)
  )
    throw Error('配信対象は地図２件と動画２件のみ');
  for (const { data, video } of samples) {
    console.log(data.series, data.values, data.count, data.total);
    for (const t of video ? [0, 1.32, 2.5, 4.9, 6, 8, 9.95] : [10]) {
      const svg = renderToStaticMarkup(
        <Frame data={data} t={t} video={video} />
      );
      assertMinimalChartCopy(svg);
      const issues = findTemplateFontFloorDefects(svg);
      if (issues.length)
        throw Error(data.series + ' 文字サイズを確認 ' + issues.join(', '));
    }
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
    for (const { data, video, id, ideaId, inputHash } of samples) {
      const start = performance.now();
      const file =
        (pilot ? 'pilot-' : 'trial-') +
        data.series +
        '-' +
        inputHash.slice(0, 12) +
        '-' +
        id +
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
      if (pilot && video) {
        composition.fps = 30;
        composition.durationInFrames = 300;
      }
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
        id,
        sha256: createHash('sha256')
          .update(fs.readFileSync(output))
          .digest('hex'),
        ideaId,
        inputHash,
        question: data.question,
        headline: data.headline,
        file,
        seconds,
      });
    }
    for (const { file, sha256 } of items) {
      const current = path.join(out, file);
      if (
        pilot &&
        fs.existsSync(current) &&
        createHash('sha256').update(fs.readFileSync(current)).digest('hex') !==
          sha256
      )
        throw Error('既存の配信版と異なります ' + file);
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
