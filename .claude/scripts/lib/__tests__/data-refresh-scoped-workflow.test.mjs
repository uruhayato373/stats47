import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import YAML from 'yaml';
import { statsR2Key } from '../../../../packages/r2-storage/mirror/r2-keys.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const workflow = YAML.parse(fs.readFileSync(path.join(root, '.github/workflows/data-refresh.yml'), 'utf8'));
const steps = workflow.jobs.refresh.steps;
const step = name => steps.find(entry => entry.name.includes(name));
const resolveInputs = step('Resolve inputs');
const resolveScope = step('Resolve snapshot scope');
const validate = step('Validate ranking refresh scope');
const batch = step('page-data-batch');
const observations = step('Push observations');
const japan = step('Regenerate official national series');
const ranking = step('Regenerate scoped ranking');
const full = step('Regenerate derived');
const municipality = step('Regenerate scoped municipality');
// node_modules/.bin/tsx は Windows では tsx.cmd で spawnSync から直接起動できない (status: null)。
// node に tsx を読み込ませる形にして、どの OS でも同じ起動にする。
const tsxNodeArgs = ['--import', 'tsx'];
const keys = 'general-hospital-count,annual-precipitation';
const registryResult = spawnSync(process.execPath, [...tsxNodeArgs, '-r', './packages/ranking/src/scripts/setup-cli.js', '-e', `
  const { listAllMetrics } = require('@stats47/data-configs');
  const { GONE_RANKING_KEYS } = require('./packages/ranking/src/config/gone-ranking-keys.ts');
  const { activeNormalizationOptions } = require('./packages/ranking/src/scripts/generate-ranking-normalized-values.ts');
  console.log('FIXTURE:' + JSON.stringify(listAllMetrics().filter(c => c.entities.includes('prefecture') && !GONE_RANKING_KEYS.has(c.key)).map(c => ({ rankingKey: c.key, yearFormat: c.yearFormat, normTypes: activeNormalizationOptions(c).map(o => o.type) }))));
`], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); // 指標が増えると既定の 1MB を超えて status が null になる
assert.equal(registryResult.status, 0, registryResult.stderr);
const registry = JSON.parse(registryResult.stdout.split('\n').find(line => line.startsWith('FIXTURE:')).slice(8));
// 換算した値が欠けたときに止まるかも試すので、先頭は人口・面積の換算を持つ指標 (件数) でないと試験にならない
assert.ok(registry.find(c => c.rankingKey === keys.split(',')[0]).normTypes.length > 0);

function run(scripts, overrides = {}, fixture = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'data-refresh-scope-'));
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin);
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(dir, 'node_modules'), 'dir');
  fs.symlinkSync(path.join(root, 'packages'), path.join(dir, 'packages'), 'dir');
  fs.writeFileSync(path.join(dir, 'fixture.json'), JSON.stringify({ registry, ...fixture }));
  if (fixture.request) {
    fs.mkdirSync(path.join(dir, 'data'));
    fs.writeFileSync(path.join(dir, 'data/data-refresh-requests.json'), JSON.stringify(fixture.request));
  }
  fs.writeFileSync(path.join(bin, 'npx'), `#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const args = process.argv.slice(2);
const fixture = JSON.parse(fs.readFileSync('fixture.json', 'utf8'));
const keys = process.env.REFRESH_METRIC.split(',');
fs.appendFileSync(process.env.CALL_LOG, JSON.stringify(args) + '\\n');
if (args.includes('-e') || args.some(arg => arg.endsWith('resolve-refresh-scope.ts'))) {
  const result = spawnSync(process.execPath, ['--import', 'tsx', ...args.slice(1)], { env: process.env, stdio: 'inherit' });
  process.exit(result.status ?? 1);
}
const has = file => args.some(arg => arg.endsWith(file));
const write = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(data)); };
const year = c => ({ yearCode: '2024', yearName: '2024' + (c.yearFormat === 'fiscal' || fixture.staleLabel ? '年度' : '年') });
const item = c => ({ rankingKey: c.rankingKey, latestYear: year(c), availableYears: [year(c)] });
const value = c => ({ ...year(c), areaCode: '01000', value: 1, rank: 1 });
if (has('page-data-batch.ts') && args.includes('city')) {
  if (!args.includes('--dry-run')) {
    for (const key of keys) {
      const rows = fixture.emptyStats ? [] : [{ areaCode: '01100', yearCode: '2024', value: 1 }];
      write('.local/r2/app/stats/' + key + '/cities.json', { metricKey: key, entityKind: fixture.wrongStats ? 'prefecture' : 'city', rows, meta: { rowCount: rows.length, recipe: {} } });
    }
  }
} else if (has('page-data-batch.ts')) {
  if (fixture.batchFails) process.exit(1);
  if (!args.includes('--dry-run')) {
    for (const key of keys) {
      if (key === fixture.missingStats) continue;
      const c = fixture.registry.find(c => c.rankingKey === key);
      const rows = fixture.emptyStats ? [] : [value(c)];
      write('.local/r2/app/stats/' + key + '/values.json', { metricKey: fixture.wrongStats ? 'wrong' : key, entityKind: 'prefecture', rows, meta: { rowCount: rows.length, recipe: {} } });
    }
    if (fixture.extraStats) write('.local/r2/app/stats/extra-key/values.json', {});
  }
}
if (has('refresh-japan-series.ts')) {
  if (fixture.japanFails) process.exit(1);
  if (fixture.japanKey) write('.local/r2/app/japan/' + fixture.japanKey + '/series.json', {});
}
if (has('generate-ranking-items.ts')) {
  if (fixture.itemsFail) process.exit(1);
  for (const key of keys) write('.local/r2/app/ranking/' + key + '/item.json', { item: item(fixture.registry.find(c => c.rankingKey === key)) });
  const items = (fixture.partialIndex ? fixture.registry.filter(c => keys.includes(c.rankingKey)) : fixture.registry).map(item);
  if (fixture.duplicateIndex) items[items.length - 1] = items[0];
  write('.local/r2/app/ranking-items/all.json', { count: items.length, items });
}
if (has('generate-ranking-values.ts') || has('generate-ranking-normalized-values.ts')) {
  if (fixture.valuesFail) process.exit(1);
  for (const key of keys) {
    const c = fixture.registry.find(c => c.rankingKey === key);
    const data = { rankingKey: key, areaType: 'prefecture', partitions: [{ yearCode: '2024', values: [value(c)] }] };
    if (has('generate-ranking-values.ts')) {
      write('.local/r2/app/ranking/' + key + '/values.json', data);
      if (fixture.extraRanking) write('.local/r2/app/ranking/' + key + '/unexpected.json', {});
    } else if (c.normTypes.length) {
      if (fixture.missingNormalized) continue;
      for (const type of c.normTypes) write('.local/r2/app/ranking/' + key + '/values-' + type.replaceAll('_', '-') + '.json', data);
      write('.local/r2/app/ranking/' + key + '/national-trend.json', { rankingKey: key, areaType: 'prefecture', series: [{ points: [year(c)] }] });
    }
  }
}
if (has('generate-municipality-ranking.ts')) {
  if (fixture.municipalityFails) process.exit(1);
  const generated = args[args.indexOf('--keys') + 1].split(',');
  for (const key of generated) for (const file of ['item.json', 'values.json']) write('.local/r2/app/municipalities/ranking/' + key + '/' + file, { rankingKey: key });
  if (fixture.extraMunicipality) write('.local/r2/app/municipalities/ranking/extra-key/item.json', { rankingKey: 'extra-key' });
}
if (has('generate-city-databooks.ts')) {
  if (fixture.databookFails) process.exit(1);
  write('.local/r2/app/areas/01000/cities/01100/databook.json', {});
}
if (has('diff-push-r2.ts') && fixture.pushFails) process.exit(1);
if (has('ingest-new-metrics.mjs') && fixture.notNew) process.exit(1);
`, { mode: 0o755 });
  // 本文を -c の引数で渡すと、Windows の Git bash には約 8,000 文字までしか届かず構文エラーになる。GitHub Actions と同じくファイルで渡す。
  fs.writeFileSync(path.join(dir, 'step.sh'), scripts);
  try {
    const result = spawnSync('bash', ['-e', '-o', 'pipefail', 'step.sh'], {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        CALL_LOG: path.join(dir, 'calls.jsonl'),
        NODE_ENV: 'production',
        SNAPSHOT_SCOPE: 'ranking',
        REFRESH_METRIC: keys,
        REFRESH_SINCE: '',
        REFRESH_ALLOW_EMPTY: '',
        REFRESH_DRY_RUN: 'false',
        MIGRATE_LEGACY_RECIPES: 'false',
        BATCH_OUTCOME: 'success',
        EVENT_NAME: 'workflow_dispatch',
        INPUT_METRIC: keys,
        INPUT_SNAPSHOT_SCOPE: '',
        INPUT_SINCE: '',
        INPUT_ALLOW_EMPTY: '',
        INPUT_DRY_RUN: 'true',
        INPUT_MIGRATE_LEGACY_RECIPES: 'false',
        GITHUB_OUTPUT: path.join(dir, 'outputs'),
        ...overrides,
      },
    });
    const log = path.join(dir, 'calls.jsonl');
    const outputs = path.join(dir, 'outputs');
    return {
      ...result,
      calls: fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [],
      outputs: fs.existsSync(outputs) ? fs.readFileSync(outputs, 'utf8') : '',
    };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
const puts = result => result.calls.filter(args => args.some(arg => arg.endsWith('diff-push-r2.ts')));
const sequence = [validate, batch, observations, ranking].map(entry => entry.run).join('\n');

test('ranking scope fetches official observations before exact stats and derived PUTs; index remains full', () => {
  const result = run(sequence);
  assert.equal(result.status, 0, result.stderr);
  // 置き場の中身が対象の指標と一致することを確かめてから、段ごとに 1 回で送る
  assert.deepEqual(puts(result).map(args => args.slice(-2)), [
    ['--prefix', 'app/stats/'],
    ['--prefix', 'app/ranking/'],
    ['--prefix', 'app/ranking-items/'],
  ]);
  const fetched = result.calls.find(args => args.some(arg => arg.endsWith('page-data-batch.ts')));
  assert.deepEqual(fetched.slice(-4), ['--metric', keys, '--kind', 'prefecture']);
  for (const generator of ['generate-ranking-items.ts', 'generate-ranking-values.ts', 'generate-ranking-normalized-values.ts']) {
    const index = result.calls.findIndex(args => args.some(arg => arg.endsWith(generator)));
    assert.ok(index > result.calls.findIndex(args => args.includes('app/stats/')));
    assert.deepEqual(result.calls[index].slice(-2), ['--only', keys]);
  }
});

test('national series is pushed after observations and before ranking snapshots, only for keys that have one', () => {
  const result = run([validate, batch, observations, japan, ranking].map(entry => entry.run).join('\n'), {}, { japanKey: 'general-hospital-count' });
  assert.equal(result.status, 0, result.stderr);
  const prefixes = puts(result).map(args => args.at(-1));
  // 観測値の後、ranking と索引の前に 1 件だけ (系列の無い annual-precipitation は送らない)
  assert.equal(prefixes.length, 4);
  assert.equal(prefixes.indexOf('app/japan/general-hospital-count/'), 1);
  assert.equal(prefixes.filter(prefix => prefix.startsWith('app/japan/')).length, 1);
  assert.ok(puts(result)[1].includes('--allow-authoritative-overwrite'));
});

test('failed national series refresh stops before ranking snapshots', () => {
  const result = run([validate, batch, observations, japan, ranking].map(entry => entry.run).join('\n'), {}, { japanFails: true });
  assert.notEqual(result.status, 0);
  // 送ったのは観測値だけ
  assert.equal(puts(result).length, 1);
});

for (const metric of ['', '../key', 'general-hospital-count,', 'general-hospital-count,general-hospital-count', 'general-hospital-count\n', 'unknown-key', 'projected-population-2045', 'ambulance-hospital-arrival-time', Array.from({ length: 1501 }, (_, i) => `key-${i}`).join(',')]) {
  test(`invalid ranking scope fails before fetch and PUT: ${metric.slice(0, 55)}`, () => {
    const result = run(sequence, { REFRESH_METRIC: metric });
    assert.notEqual(result.status, 0);
    assert.equal(puts(result).length, 0);
    assert.equal(result.calls.some(args => args.some(arg => arg.endsWith('page-data-batch.ts'))), false);
  });
}

for (const overrides of [{ REFRESH_SINCE: '2024-01-01' }, { REFRESH_ALLOW_EMPTY: 'general-hospital-count' }, { MIGRATE_LEGACY_RECIPES: 'true' }]) {
  test(`scoped refresh rejects incomplete fetch or cross-scope migration: ${JSON.stringify(overrides)}`, () => {
    const result = run(sequence, overrides);
    assert.notEqual(result.status, 0);
    assert.equal(result.calls.length, 0);
  });
}

for (const fixture of [{ missingStats: 'annual-precipitation' }, { emptyStats: true }, { wrongStats: true }, { extraStats: true }]) {
  test(`missing or unexpected observations prevent the first PUT: ${JSON.stringify(fixture)}`, () => {
    const result = run(sequence, {}, fixture);
    assert.notEqual(result.status, 0);
    assert.equal(puts(result).length, 0);
  });
}

test('failed batch outcome prevents partial-publish in ranking scope', () => {
  const result = run([batch.run, observations.run, ranking.run].join('\n'), { BATCH_OUTCOME: 'failure' });
  assert.notEqual(result.status, 0);
  assert.equal(puts(result).length, 0);
});

for (const fixture of [{ itemsFail: true }, { valuesFail: true }, { partialIndex: true }, { duplicateIndex: true }, { extraRanking: true }, { missingNormalized: true }, { staleLabel: true }]) {
  test(`incomplete derived snapshots cannot publish ranking or all.json: ${JSON.stringify(fixture)}`, () => {
    const result = run(sequence, {}, fixture);
    assert.notEqual(result.status, 0);
    assert.equal(puts(result).length, 1, 'only prerequisite stats PUTs may have completed');
    assert.ok(puts(result).every(args => args.at(-1).startsWith('app/stats/')));
  });
}

test('a failed observation PUT stops generation and stays failed', () => {
  const result = run(sequence, {}, { pushFails: true });
  assert.notEqual(result.status, 0);
  assert.equal(puts(result).length, 1);
  assert.equal(result.calls.some(args => args.some(arg => arg.endsWith('generate-ranking-items.ts'))), false);
});

test('dry-run still validates and fetches, while workflow conditions skip every R2 publishing step', () => {
  const result = run(validate.run + '\n' + batch.run, { REFRESH_DRY_RUN: 'true' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(puts(result).length, 0);
  assert.ok(result.calls.find(args => args.some(arg => arg.endsWith('page-data-batch.ts'))).includes('--dry-run'));
  for (const entry of [observations, ranking, full]) assert.match(entry.if, /steps\.resolve\.outputs\.dry_run != 'true'/);
});

test('default all scope retains existing full/partial-publish path and shared writer lock', () => {
  assert.equal(workflow.on.workflow_dispatch.inputs.snapshot_scope.default, 'auto');
  assert.equal(workflow.concurrency.group, 'r2-write');
  assert.equal(batch['continue-on-error'], true);
  assert.match(full.run, /bash \.claude\/skills\/db\/sync-snapshots\/run\.sh "\$\{ARGS\[@\]\}"/);
  assert.match(full.if, /snapshot_scope == 'all'/);
  assert.match(ranking.if, /snapshot_scope == 'ranking'/);
  assert.equal(ranking.env.NODE_ENV, 'production');
  assert.ok(steps.indexOf(validate) < steps.indexOf(batch));
  assert.ok(steps.indexOf(observations) < steps.indexOf(ranking));
  const result = run(observations.run, { SNAPSHOT_SCOPE: 'all', BATCH_OUTCOME: 'failure' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(puts(result)[0].slice(-2), ['--prefix', 'app/stats']);
});

test('dispatch/schedule omission defaults to auto; request supports explicit ranking', () => {
  for (const event of ['workflow_dispatch', 'schedule']) {
    const result = run(resolveInputs.run, { EVENT_NAME: event });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.outputs, /^snapshot_scope=auto$/m);
  }
  const result = run(resolveInputs.run, { EVENT_NAME: 'push' }, { request: { metric: keys, snapshotScope: 'ranking', dryRun: false } });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.outputs, /^snapshot_scope=ranking$/m);
  assert.match(result.outputs, /^dry_run=false$/m);
});

for (const overrides of [{ INPUT_SNAPSHOT_SCOPE: 'invalid' }, { INPUT_SNAPSHOT_SCOPE: 'ranking', INPUT_METRIC: '' }, { INPUT_SNAPSHOT_SCOPE: 'ranking', INPUT_METRIC: 'general-hospital-count\nskip=true' }]) {
  test(`invalid scope cannot enter GITHUB_OUTPUT: ${JSON.stringify(overrides)}`, () => {
    const result = run(resolveInputs.run, overrides);
    assert.notEqual(result.status, 0);
    assert.equal(result.outputs, '');
  });
}

test('develop への push で起動したときだけ、派生 snapshot から page-components を除外する', () => {
  assert.equal(full.env.EVENT_NAME, '${{ github.event_name }}');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'data-refresh-skip-'));
  const fakeRoot = path.join(dir, '.claude/skills/db/sync-snapshots');
  fs.mkdirSync(fakeRoot, { recursive: true });
  // run.sh の代わりに、渡された引数だけを記録する
  fs.writeFileSync(path.join(fakeRoot, 'run.sh'), 'printf "%s\\n" "$*" > "$ARGS_LOG"\n');
  const argsOf = (eventName) => {
    const log = path.join(dir, `${eventName}.log`);
    const res = spawnSync('bash', ['-e', '-c', full.run], { cwd: dir, encoding: 'utf8', env: { ...process.env, EVENT_NAME: eventName, ARGS_LOG: log } });
    assert.equal(res.status, 0, res.stderr);
    return fs.readFileSync(log, 'utf8').trim();
  };
  assert.equal(argsOf('push'), '--skip page-components');
  assert.equal(argsOf('schedule'), '');
  assert.equal(argsOf('workflow_dispatch'), '');
});

// 市区町村だけの指標 (都道府県の値を持たない) で公開中のもの。taxable-income-total は 2026-12-08 に都道府県の値を持ったので差し替えた
const cityKeys = 'fiscal-strength-index,real-balance-ratio-city';
const citySequence = [validate, batch, observations, municipality].map(entry => entry.run).join('\n');
const statsPrefix = path.posix.dirname(path.posix.dirname(statsR2Key(cityKeys.split(',')[0], 'city'))) + '/';
const citySequenceValuesOnly = [validate, batch, observations].map(entry => entry.run).join('\n');
// 市区町村の値を取るが、市区町村ランキングとしては公開していない指標
const unpublishedCityKeys = (() => {
  const found = spawnSync(process.execPath, [...tsxNodeArgs, '-e', `
    const { listAllMetrics } = require('@stats47/data-configs');
    const { KNOWN_MUNICIPALITY_RANKING_KEYS } = require('@stats47/data-configs/geo-scope');
    const keys = listAllMetrics().filter(c => c.isActive && c.source.kind === 'estat' && c.entities.includes('city') && !KNOWN_MUNICIPALITY_RANKING_KEYS.has(c.key));
    process.stdout.write(keys.slice(0, 2).map(c => c.key).join(','));
  `], { cwd: root, encoding: 'utf8' });
  assert.equal(found.status, 0, found.stderr);
  return found.stdout;
})();
const cityEnv = { SNAPSHOT_SCOPE: 'municipality', REFRESH_METRIC: cityKeys };

test('municipality scope fetches city observations, then publishes only those rankings and the databooks', () => {
  const result = run(citySequence, cityEnv);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(puts(result).map(args => args.slice(-2)), [
    ['--prefix', statsPrefix],
    ['--prefix', 'app/municipalities/'],
    ['--prefix', 'app/areas/'],
  ]);
  const fetched = result.calls.find(args => args.some(arg => arg.endsWith('page-data-batch.ts')));
  assert.deepEqual(fetched.slice(-4), ['--metric', cityKeys, '--kind', 'city']);
  const generated = result.calls.find(args => args.some(arg => arg.endsWith('generate-municipality-ranking.ts')));
  assert.deepEqual(generated.slice(-2), ['--keys', cityKeys]);
  assert.match(municipality.if, /snapshot_scope == 'municipality'/);
  assert.match(municipality.if, /steps\.resolve\.outputs\.dry_run != 'true'/);
});

for (const metric of ['', 'annual-clear-days', 'unknown-key', 'fiscal-strength-index,fiscal-strength-index']) {
  test(`invalid municipality scope fails before fetch and PUT: ${metric}`, () => {
    const result = run(citySequence, { ...cityEnv, REFRESH_METRIC: metric });
    assert.notEqual(result.status, 0);
    assert.equal(puts(result).length, 0);
    assert.equal(result.calls.some(args => args.some(arg => arg.endsWith('page-data-batch.ts'))), false);
  });
}

for (const fixture of [{ emptyStats: true }, { wrongStats: true }]) {
  test(`wrong city observations prevent the first PUT: ${JSON.stringify(fixture)}`, () => {
    const result = run(citySequence, cityEnv, fixture);
    assert.notEqual(result.status, 0);
    assert.equal(puts(result).length, 0);
  });
}

for (const fixture of [{ municipalityFails: true }, { databookFails: true }, { extraMunicipality: true }]) {
  test(`failed municipality snapshots publish nothing beyond observations: ${JSON.stringify(fixture)}`, () => {
    const result = run(citySequence, cityEnv, fixture);
    assert.notEqual(result.status, 0);
    assert.ok(puts(result).every(args => args.at(-1).startsWith('app/stats/')));
  });
}

test('city-values は未公開の市区町村の値だけを、上書きを許さずに 1 回で入れる', () => {
  const env = { SNAPSHOT_SCOPE: 'city-values', REFRESH_METRIC: unpublishedCityKeys, SOURCE_REF: 'develop' };
  const result = run(citySequenceValuesOnly, env);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(puts(result).map(args => args.slice(-2)), [['--prefix', statsPrefix]]);
  assert.equal(puts(result)[0].includes('--allow-authoritative-overwrite'), false);
  const fetched = result.calls.find(args => args.some(arg => arg.endsWith('page-data-batch.ts')));
  assert.deepEqual(fetched.slice(-4), ['--metric', unpublishedCityKeys, '--kind', 'city']);
  // 都道府県の「新しい指標だけ」の判定は通さない (都道府県の値は既にある)
  assert.equal(result.calls.some(args => args.includes('assert-new')), false);
  for (const step of [ranking, municipality]) assert.doesNotMatch(step.if, /city-values/);
});

for (const metric of ['', 'fiscal-strength-index', 'annual-clear-days', 'unknown-key']) {
  test(`city-values は公開中・市区町村の無い指標を取得の前に断る: ${metric}`, () => {
    const result = run(citySequenceValuesOnly, { SNAPSHOT_SCOPE: 'city-values', REFRESH_METRIC: metric, SOURCE_REF: 'develop' });
    assert.notEqual(result.status, 0);
    assert.equal(puts(result).length, 0);
    assert.equal(result.calls.some(args => args.some(arg => arg.endsWith('page-data-batch.ts'))), false);
  });
}

test('request file can ask for municipality scope', () => {
  const result = run(resolveInputs.run, { EVENT_NAME: 'push' }, { request: { metric: cityKeys, snapshotScope: 'municipality', dryRun: false } });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.outputs, /^snapshot_scope=municipality$/m);
});

const scopeOf = (overrides) => {
  const result = run(resolveScope.run, overrides);
  assert.equal(result.status, 0, result.stderr);
  return result.outputs.match(/^snapshot_scope=(.*)$/m)?.[1];
};

test('auto はすべて公開中の市区町村だけの指標なら municipality を選ぶ', () => {
  assert.equal(scopeOf({ REQUESTED_SCOPE: 'auto', REFRESH_METRIC: cityKeys }), 'municipality');
});

test('auto は都道府県の値を持つ指標・指定なしでは all に倒し、ranking を自動では選ばない', () => {
  for (const metric of ['fiscal-strength-index,total-population', 'annual-clear-days', '']) {
    assert.equal(scopeOf({ REQUESTED_SCOPE: 'auto', REFRESH_METRIC: metric }), 'all', metric);
  }
});

test('明示した範囲は auto の判定を通さずそのまま使う', () => {
  for (const scope of ['all', 'ranking', 'municipality']) {
    assert.equal(scopeOf({ REQUESTED_SCOPE: scope, REFRESH_METRIC: keys }), scope);
  }
});

test('範囲を使う後続ステップはすべて確定後の範囲 (steps.scope) を読む', () => {
  const text = fs.readFileSync(path.join(root, '.github/workflows/data-refresh.yml'), 'utf8');
  const stale = text.split('\n').filter(line => line.includes('steps.resolve.outputs.snapshot_scope') && !line.includes('REQUESTED_SCOPE'));
  assert.deepEqual(stale, []);
  assert.ok(steps.indexOf(step('Install dependencies')) < steps.indexOf(resolveScope));
  assert.ok(steps.indexOf(resolveScope) < steps.indexOf(validate));
});

test('auto で指標を渡すときも、GITHUB_OUTPUT へ渡す前に key の形を限定する', () => {
  const result = run(resolveInputs.run, { INPUT_SNAPSHOT_SCOPE: 'auto', INPUT_METRIC: 'fiscal-strength-index\nskip=true' });
  assert.notEqual(result.status, 0);
  assert.equal(result.outputs, '');
});

// デプロイの後の取り込み (2026-11-23)。指標の設定を変えても、リリースの後に人が data-refresh を起動しないと本番に値が入らなかった。
// 守る意図: (1) デプロイが通ってから走る (2) 変えた指標のうち R2 の記録と設定が違うものだけを渡す (全範囲に倒さない)
// (3) 機械が起動した取り込みの失敗は Issue になる (誰も画面を見ていないので)
test('デプロイの後に、設定を変えた指標だけを data-refresh へ渡す', () => {
  const deploy = YAML.parse(fs.readFileSync(path.join(root, '.github/workflows/deploy-workers.yml'), 'utf8'));
  const job = deploy.jobs['ingest-changed-metrics'];
  assert.equal(job.needs, 'deploy');
  assert.equal(job.permissions.actions, 'write');
  const byId = Object.fromEntries(job.steps.filter(s => s.id).map(s => [s.id, s]));
  assert.match(byId.changed.run, /plan-metric-ingest\.mjs "\$BEFORE" "\$GITHUB_SHA"/);
  assert.match(byId.plan.run, /--select-only --metric-file "\$RUNNER_TEMP\/metric-keys\.txt"/);
  assert.match(byId.plan.run, /filter\(\(r\)=>r\.configHashChanged\)/);
  const dispatch = job.steps.at(-1);
  assert.equal(dispatch.if, "steps.plan.outputs.metric != '' || steps.plan.outputs.auto == 'true'");
  assert.match(dispatch.run, /gh workflow run data-refresh\.yml [^\n]*--ref main -f metric="\$METRIC" -f dry_run=false -f snapshot_scope=auto/);
  // 指標を空で渡すと data-refresh は自動選択 (表の更新 + 記録の差) になり、変えていない指標まで取り込む
  assert.ok(job.steps.filter(s => s.if?.includes('changed.outputs.count')).length >= 3, '指標の定義を変えていない push で依存を入れない');
});

test('機械が起動した取り込みの失敗と回復は Issue で知らせ、人の手の起動では立てない', () => {
  const open = step('Open issue on failure');
  const close = step('Close recovered data refresh alert');
  for (const entry of [open, close]) {
    assert.match(entry.if, /github\.event_name != 'workflow_dispatch' \|\| github\.actor == 'github-actions\[bot\]'/);
  }
});

/**
 * 守る意図 (source_ref=develop): 定義を含む 1 回のリリースで新しい指標を公開するため、リリース前に develop のコードで値を入れる。
 * ただし develop のコードで本番 R2 に書くのは、まだ観測値の無い新しい指標の都道府県ランキングだけにする。
 * 値のある指標や全範囲の派生を develop のコードで書くと、観測値の正本と本番の派生をマージ前の定義で書き換える。
 */
test('source_ref は main が既定で、develop のときだけ develop を checkout し、R2 の正本の上書きを強制で止める', () => {
  const input = workflow.on.workflow_dispatch.inputs.source_ref;
  assert.deepEqual([input.type, input.default, input.options], ['choice', 'main', ['main', 'develop']]);
  const checkout = steps.find(entry => entry.name.includes('Checkout'));
  assert.equal(checkout.with.ref, "${{ github.event_name == 'push' && github.ref_name || (inputs.source_ref == 'develop' && 'develop') || 'main' }}");
  assert.equal(workflow.env.R2_AUTHORITATIVE_GUARD, "${{ inputs.source_ref == 'develop' && 'enforce' || '' }}");
});

test('source_ref=develop は ranking と city-values の範囲だけを受け付け、push の起動では develop の指定を読まない', () => {
  for (const scope of ['ranking', 'city-values']) {
    const ok = run(resolveInputs.run, { INPUT_SNAPSHOT_SCOPE: scope, INPUT_SOURCE_REF: 'develop', INPUT_DRY_RUN: 'false' });
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.outputs, /^source_ref=develop$/m);
  }
  for (const scope of ['auto', 'all', 'municipality']) {
    const rejected = run(resolveInputs.run, { INPUT_SNAPSHOT_SCOPE: scope, INPUT_SOURCE_REF: 'develop' });
    assert.notEqual(rejected.status, 0, scope);
    assert.equal(rejected.outputs, '', scope);
  }
  const main = run(resolveInputs.run, { INPUT_SNAPSHOT_SCOPE: 'ranking' });
  assert.match(main.outputs, /^source_ref=main$/m);
  const push = run(resolveInputs.run, { EVENT_NAME: 'push', INPUT_SOURCE_REF: 'develop' }, { request: { metric: keys, snapshotScope: 'all', dryRun: false } });
  assert.equal(push.status, 0, push.stderr);
  assert.match(push.outputs, /^source_ref=push$/m);
});

test('source_ref=develop で値のある指標が混じれば、取得の前に止まり R2 に何も書かない', () => {
  const result = run(sequence, { SOURCE_REF: 'develop' }, { notNew: true });
  assert.notEqual(result.status, 0);
  const assertNew = result.calls.find(args => args.some(arg => arg.endsWith('ingest-new-metrics.mjs')));
  assert.deepEqual(assertNew.slice(-3), ['assert-new', '--keys', keys]);
  assert.equal(result.calls.some(args => args.some(arg => arg.endsWith('page-data-batch.ts'))), false);
  assert.deepEqual(puts(result), []);
});

test('source_ref=develop の観測値と全国の系列の push は上書きを許す印を付けない (main のコードのときは付ける)', () => {
  const japanSequence = [validate, batch, observations, japan].map(entry => entry.run).join('\n');
  const develop = run(japanSequence, { SOURCE_REF: 'develop' }, { japanKey: keys.split(',')[0] });
  assert.equal(develop.status, 0, develop.stderr);
  const developPuts = puts(develop);
  assert.ok(developPuts.some(args => args.includes('app/japan/' + keys.split(',')[0] + '/')));
  const statsPrefix = path.posix.dirname(path.posix.dirname(statsR2Key(keys.split(',')[0], 'prefecture'))) + '/';
  assert.equal(developPuts.filter(args => args.includes(statsPrefix)).length, 1);
  assert.equal(developPuts.some(args => args.includes('--allow-authoritative-overwrite')), false);
  const main = run(japanSequence, { SOURCE_REF: 'main' }, { japanKey: keys.split(',')[0] });
  assert.equal(main.status, 0, main.stderr);
  assert.ok(puts(main).every(args => args.includes('--allow-authoritative-overwrite')));
  assert.equal(main.calls.some(args => args.some(arg => arg.endsWith('ingest-new-metrics.mjs'))), false);
  for (const entry of [validate, observations, japan]) assert.equal(entry.env.SOURCE_REF, '${{ steps.resolve.outputs.source_ref }}');
});

test('リリース前の取り込みの起動役は develop の指標の定義の push で動き、r2-write を持たずに data-refresh を待つ', () => {
  const ingest = YAML.parse(fs.readFileSync(path.join(root, '.github/workflows/ingest-new-metrics.yml'), 'utf8'));
  assert.deepEqual(ingest.on.push, { branches: ['develop'], paths: ['data/metrics/*.ts'] });
  assert.ok(ingest.on.workflow_dispatch);
  // 起動役が r2-write を持つと、起動した data-refresh が起動役の終わりを待ち、どちらも進まない
  assert.notEqual(ingest.concurrency.group, 'r2-write');
  assert.equal(ingest.concurrency['cancel-in-progress'], false);
  assert.equal(ingest.permissions.actions, 'write');
  const job = ingest.jobs.ingest;
  assert.equal(job.steps.find(entry => entry.name.includes('Checkout')).with.ref, 'develop');
  assert.match(job.steps.find(entry => entry.name.includes('Changed metric')).run, /plan-metric-ingest\.mjs origin\/main HEAD/);
  const runStep = job.steps.find(entry => entry.name.includes('Ingest new metrics via data-refresh'));
  assert.match(runStep.run, /ingest-new-metrics\.mjs run --keys-file "\$RUNNER_TEMP\/metric-keys\.txt"/);
  // 1.2 万件の鍵は環境変数・引数の上限 (128KB) を超えて段が起動できない
  assert.equal(runStep.env.KEYS, undefined);
  assert.match(runStep.run, /set -o pipefail/);
  assert.equal(runStep.env.GH_TOKEN, '${{ github.token }}');
});
