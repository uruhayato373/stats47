'use strict';

// STATE-R2-MIGRATION-01: cloudflare・url-inspection・search-growth の生 snapshot を git から R2 state/ へ移した契約を固定する。
// 「日次の commit-back から生 snapshot が消えたこと」「読み手が新しい置き場から読むこと」「R2 が空の初回でも落ちないこと」を確かめる。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { pathToFileURL } = require('node:url');
const yaml = require('js-yaml');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const workflow = (name) => yaml.load(read(`.github/workflows/${name}`));
const stepsOf = (doc, job) => doc.jobs[job].steps;
const runOf = (step) => String(step.run || '');
const indexOfStep = (steps, re) => steps.findIndex((s) => re.test(runOf(s)));

// Windows の絶対パスは import() に渡せないので file URL にする
const importRepo = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

async function datasets() {
  return importRepo('config/datasets.mjs');
}

test('3 つの置き場は R2 state/ を正本にし、git 管理外の live/ に置いて、git の寿命は持たない', async () => {
  const { DATASETS } = await datasets();
  const byId = new Map(DATASETS.map((d) => [d.id, d]));
  const expected = [
    ['cloudflare.snapshots', 'data/cloudflare/live/snapshots/{date}.json', 'state/cloudflare/snapshots/', 'data/cloudflare/.gitignore'],
    ['gsc.url-inspection', 'data/gsc/live/url-inspection/{date}.csv', 'state/gsc/url-inspection/', 'data/gsc/.gitignore'],
    ['search-growth.live-observations', 'data/search-growth/live/{name}.json', 'state/search-growth/', 'data/search-growth/.gitignore'],
  ];
  for (const [id, pathPattern, r2State, ignoreFile] of expected) {
    const d = byId.get(id);
    assert.ok(d, `${id} が無い`);
    assert.equal(d.path, pathPattern);
    assert.equal(d.r2State, r2State);
    assert.equal(d.retain, undefined, `${id}: git の寿命 (retain) を持たない`);
    assert.match(read(ignoreFile), /^live\/$/m, `${ignoreFile}: live/ を除外していない`);
  }
  // 要約 (history・LATEST) は git に残る
  assert.equal(byId.get('gsc.url-inspection-latest').path, 'data/gsc/url-inspection/LATEST.md');
  assert.equal(byId.get('cloudflare.history').path, 'data/cloudflare/history.csv');
});

test('git の寿命 (RETENTION_POLICIES) から cloudflare と gsc を外した', async () => {
  const { RETENTION_POLICIES } = await importRepo('.claude/scripts/lib/prune-state-snapshots.mjs');
  assert.equal(RETENTION_POLICIES.cloudflare, undefined);
  assert.equal(RETENTION_POLICIES.gsc, undefined);
});

test('cloudflare-usage-daily は日次に git へ commit-back せず、R2 へ出して、出せなければ job を落とす', () => {
  const doc = workflow('cloudflare-usage-daily.yml');
  const steps = stepsOf(doc, 'audit');
  const all = steps.map(runOf).join('\n');
  assert.doesNotMatch(all, /git (add|commit|push)/, '日次の commit-back が残っている');
  assert.doesNotMatch(all, /cloudflare-usage:digest/, 'digest は週次へ移した');
  assert.equal(doc.permissions.contents, 'read');
  const pull = indexOfStep(steps, /state:pull -- cloudflare\/snapshots/);
  const fetch = indexOfStep(steps, /cloudflare-usage:fetch/);
  const publish = indexOfStep(steps, /state-publish\.mjs prepare cloudflare\/snapshots/);
  assert.ok(pull >= 0 && pull < fetch && fetch < publish, 'pull → fetch → publish の順');
  assert.match(runOf(steps[pull]), /\|\| echo "::warning::/, 'R2 が空の初回で pull が落ちて job が止まる');
  assert.match(runOf(steps[publish]), /diff-push-r2\.ts --prefix "state\/cloudflare\/snapshots\/"/);
  assert.match(runOf(steps[publish]), /state-publish\.mjs verify cloudflare\/snapshots/);
  // pull が latest.json も置くので、出す 1 件は日付名から選ぶ (*.json だと latest.json を選んで prepare が拒否する・2026-12-19 の run)
  assert.match(runOf(steps[publish]), /FILES=\(data\/cloudflare\/live\/snapshots\/\[0-9\]/);
  assert.doesNotMatch(runOf(steps[publish]), /snapshots\/\*\.json/);
  assert.ok(steps.some((s) => /published != 'true'/.test(String(s.if || '')) && /exit 1/.test(runOf(s))), '出せなかった回を赤にする step が無い');
  // 閾値アラートは publish の成否に依らず起票できる (publish は warning で進み、起票 step は publish の後ろでも if だけで動く)
  const alert = steps.find((s) => /Open issue on threshold/.test(s.name || ''));
  assert.ok(alert && String(alert.if).includes('steps.check.outputs.exit_code'));
});

test('週次の fetch job は R2 から日次 snapshot を取って digest し、無ければ history.csv を触らない', () => {
  const steps = stepsOf(workflow('fetch-metrics-weekly.yml'), 'fetch');
  const i = steps.findIndex((s) => /state:pull -- cloudflare\/snapshots/.test(runOf(s)));
  assert.ok(i >= 0, 'fetch job に cloudflare の pull が無い');
  assert.match(runOf(steps[i]), /cloudflare-usage:digest/);
  assert.match(runOf(steps[i]), /\|\| echo "::warning::/);
  assert.match(runOf(steps[i]), /ls data\/cloudflare\/live\/snapshots\/\*\.json/, 'snapshot が 1 件も無いときに digest が history を作り直してしまう');
  const commit = steps.findIndex((s) => /Commit & push to develop/.test(s.name || ''));
  assert.ok(i < commit, 'digest は commit より前');
});

test('cloudflare-monthly-snapshot は集計の前に日次 snapshot を R2 から取る', () => {
  const steps = stepsOf(workflow('cloudflare-monthly-snapshot.yml'), 'snapshot');
  const pull = indexOfStep(steps, /state-pull\.mjs cloudflare\/snapshots/);
  const run = indexOfStep(steps, /monthly-snapshot\.mjs/);
  assert.ok(pull >= 0 && pull < run);
});

test('url-inspection job: 前回分を取ってから検査し、詳細 CSV は R2 へ出して git には要約だけを commit する', () => {
  const doc = workflow('fetch-metrics-weekly.yml');
  const steps = stepsOf(doc, 'url-inspection');
  const pull = indexOfStep(steps, /state:pull -- gsc\/url-inspection/);
  const run = indexOfStep(steps, /url-inspection-daily\.cjs/);
  const publish = indexOfStep(steps, /state-publish\.mjs prepare gsc\/url-inspection/);
  const commit = indexOfStep(steps, /git commit/);
  assert.ok(pull >= 0 && pull < run && run < publish && publish < commit, 'pull → 検査 → R2 → commit の順');
  assert.match(runOf(steps[pull]), /\|\| echo "::warning::/);
  assert.match(runOf(steps[publish]), /diff-push-r2\.ts --prefix "state\/gsc\/url-inspection\/"/);
  assert.doesNotMatch(steps.map(runOf).join('\n'), /prune-state-snapshots\.mjs --scope gsc/);
  assert.ok(steps.some((s) => /published != 'true'/.test(String(s.if || '')) && /exit 1/.test(runOf(s))));
  // commit の対象は要約のディレクトリで、live/ (data/gsc/live/) を含まない
  assert.match(runOf(steps[commit]), /git add data\/gsc\/url-inspection\//);
  assert.doesNotMatch(runOf(steps[commit]), /data\/gsc\/live/);
});

test('是正キューの再構築 (fetch job) と search-growth の読み手は、検査 CSV を R2 から取ってから読む', () => {
  const fetchSteps = stepsOf(workflow('fetch-metrics-weekly.yml'), 'fetch');
  const pull = indexOfStep(fetchSteps, /state:pull -- gsc\/url-inspection/);
  const rebuild = fetchSteps.findIndex((s) => /Rebuild GSC coverage queue/.test(s.name || ''));
  assert.ok(pull >= 0 && pull < rebuild);
  const sg = workflow('search-growth-weekly.yml');
  const sgSteps = stepsOf(sg, 'rebuild');
  const collect = indexOfStep(sgSteps, /search-growth\/collect\.mjs/);
  for (const re of [/state:pull -- gsc\/url-inspection/, /state:pull -- cloudflare\/snapshots --latest/]) {
    const i = indexOfStep(sgSteps, re);
    assert.ok(i >= 0 && i < collect, `${re} が collect の前に無い`);
    assert.match(runOf(sgSteps[i]), /\|\| echo "::warning::/);
  }
});

test('search-growth-weekly は正規化済みの観測を R2 へ出し、出せなくても候補の再構築を止めない', () => {
  const steps = stepsOf(workflow('search-growth-weekly.yml'), 'rebuild');
  const normalize = indexOfStep(steps, /search-growth\/normalize\.mjs/);
  const publish = indexOfStep(steps, /state-publish\.mjs prepare search-growth/);
  const analyze = indexOfStep(steps, /search-growth\/analyze\.mjs/);
  assert.ok(normalize < publish && publish < analyze);
  assert.match(runOf(steps[publish]), /diff-push-r2\.ts --prefix "state\/search-growth\/"/);
  assert.match(runOf(steps[publish]), /\|\| echo "::warning::/);
  // git には candidates などの derived state だけで、live/ と latest.json は入らない
  assert.match(read('data/search-growth/.gitignore'), /^latest\.json$/m);
});

test('update-digest の history は、手元に snapshot の無い日の既存の行を消さず、日付で上書き・追加して昇順にする', async () => {
  const { mergeHistoryRows } = await importRepo('.claude/scripts/cloudflare/update-digest.mjs');
  const existing = ['2026-12-01,1', '2026-12-02,2', '2026-12-03,3'];
  const snapshots = new Map([['2026-12-03', '2026-12-03,33'], ['2026-12-04', '2026-12-04,4']]);
  assert.deepEqual(mergeHistoryRows(existing, snapshots), ['2026-12-01,1', '2026-12-02,2', '2026-12-03,33', '2026-12-04,4']);
  assert.deepEqual(mergeHistoryRows([], new Map()), []);
});

test('読み手は R2 の写し (live/) から読み、無いときは落ちずに missing として扱う', async () => {
  const { NORMALIZE_SOURCES, PROJECT_ROOT } = await importRepo('packages/ops/src/search-growth/lib/sources.mjs');
  assert.ok(PROJECT_ROOT);
  const cloudflare = NORMALIZE_SOURCES.find((s) => s.name === 'cloudflare');
  const inspection = NORMALIZE_SOURCES.find((s) => s.name === 'inspection');
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'stats47-state-r2-'));
  // R2 から何も取っていない初回
  assert.equal(cloudflare.normalize(empty, new Date()).observedAt, null);
  assert.equal(inspection.normalize(empty, new Date()).observedAt, null);
  // state:pull --latest は live/snapshots/latest.json だけを置く
  const dir = path.join(empty, 'data/cloudflare/live/snapshots');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'latest.json'), JSON.stringify({ date: '2026-12-16', fetched_at: '2026-12-16T17:30:00Z', workers: { totalRequests: 10, totalErrors: 1 } }));
  const got = cloudflare.normalize(empty, new Date('2026-12-17T00:00:00Z'));
  assert.equal(got.observedAt, '2026-12-16T17:30:00Z');
  assert.ok(got.observations.length >= 1);
});

test('search-growth の正規化済み観測は、手元の latest.json が無ければ R2 から取った live/latest.json を読む', async () => {
  const { PATHS, readLatestObservations } = await importRepo('packages/ops/src/search-growth/lib/state.mjs');
  assert.match(PATHS.latestPulled.split(path.sep).join('/'), /data\/search-growth\/live\/latest\.json$/);
  assert.equal(typeof readLatestObservations, 'function');
  if (!fs.existsSync(PATHS.latest) && !fs.existsSync(PATHS.latestPulled)) {
    assert.deepEqual(readLatestObservations({ observations: [] }), { observations: [] });
  }
});
