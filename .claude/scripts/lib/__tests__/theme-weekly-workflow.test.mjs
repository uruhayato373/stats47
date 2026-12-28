import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const workflow = yaml.load(
  fs.readFileSync(
    new URL(
      '../../../../.github/workflows/quality-suite-weekly.yml', // 2026-10-26 から theme job
      import.meta.url
    ),
    'utf8'
  )
);
const commitStep = workflow.jobs.theme.steps.find((step) =>
  step.name.includes('Commit observations')
);

test('weekly planner gates heavy work, while failure artifacts and exit codes survive', () => {
  assert.equal(workflow.on.schedule[0].cron, '0 16 * * 5'); // 土曜 01:00 JST の週 1 回 (2026-10-26)
  const steps = workflow.jobs.theme.steps;
  assert.ok(
    steps.findIndex((s) => s.id === 'plan') <
      steps.findIndex((s) => s.name === 'Install audit dependencies')
  );
  assert.match(
    steps.find((s) => s.name === 'Install audit dependencies').if,
    /plan.outputs.run/
  );
  const check = steps.find((s) => s.id === 'check');
  assert.match(check.run, /audit-theme-runtime.ts/);
  assert.match(check.run, /runtime_code=\$\{PIPESTATUS\[0\]\}/);
  const artifact = steps.find((s) =>
    s.uses?.startsWith('actions/upload-artifact@')
  );
  assert.match(artifact.if, /always\(\)/);
  assert.equal(artifact.with['include-hidden-files'], true);
  assert.ok(
    steps.indexOf(artifact) < steps.findIndex((s) => s.id === 'review'),
    'Failure evidence must be available before model review'
  );
  const verdict = steps.find((s) => s.name === 'Propagate audit failures');
  assert.match(verdict.run, /test "\$RUNTIME_CODE" = 0/);
  assert.match(verdict.if, /plan.outputs.run/);
});

test('review publishes only after guards and never deploys or auto-merges', () => {
  const steps = workflow.jobs.theme.steps;
  const verify = steps.findIndex((s) => s.id === 'review_check');
  const publish = steps.findIndex((s) => s.name === 'Publish verified review');
  assert.ok(verify < publish);
  assert.match(steps[publish].if, /success\(\)/);
  assert.match(steps[publish].run, /gh pr create --draft --base develop/);
  assert.doesNotMatch(
    steps[publish].run,
    /gh pr merge|push origin main|--force/
  );
  assert.match(steps.find((s) => s.id === 'review_plan').run, /--state open/);
  assert.match(
    steps[verify].run,
    /git diff --exit-code HEAD --.*check-theme-review.mjs/
  );
});

test('weekly observation commit preserves experiment checkpoints without staging unrelated files', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'theme-weekly-commit-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const observations = [
    'data/themes/charts/live-audit.json',
    'data/themes/quality.json',
    'data/themes/quality.*.json', // 詳細のファイルは分割されうるので、名前の並びでなくパターンで拾う
    'data/themes/portfolio.json',
    'data/themes/experiments.json',
    'data/themes/ci-followup.json',
  ];
  // パターンの * は Windows のファイル名に使えないので、実在する形の名前で置く
  const files = observations.map((file) => file.replace('*', 'observations'));
  for (const file of [...files, 'data/themes/unrelated.json']) {
    fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    fs.writeFileSync(path.join(cwd, file), '{}\n');
  }
  // Run the workflow shell; replace Git transport/index operations only.
  const stub = `git() {
    case "$1" in
      add) printf '%s\\n' "$3" >> staged ;;
      diff) return 1 ;;
      *) printf '%s\\n' "$1" >> calls ;;
    esac
  }\n`;
  const result = spawnSync('bash', ['-e', '-c', stub + commitStep.run], {
    cwd,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.deepEqual(
    fs.readFileSync(path.join(cwd, 'staged'), 'utf8').trim().split('\n').sort(),
    observations.sort()
  );
  assert.deepEqual(
    fs
      .readFileSync(path.join(cwd, 'calls'), 'utf8')
      .trim()
      .split('\n')
      .slice(-3),
    ['commit', 'pull', 'push']
  );
});

test('model results use typed structured output instead of prose JSON parsing', () => {
  const args = workflow.jobs.theme.steps.find(s => s.id === 'review').with.claude_args;
  const schema = JSON.parse(args.match(/--json-schema '([^']+)'/)[1]);
  assert.equal(schema.type, 'object');
  assert.deepEqual(schema.required, ['status', 'summary', 'findings', 'sourceReviews', 'tests']);
  assert.equal(schema.additionalProperties, false);
});

test('saved review retry is explicit, restores only evidence and uses the same publication guards', () => {
  const steps = workflow.jobs.theme.steps;
  assert.equal(workflow.on.workflow_dispatch.inputs.review_run.required, false);
  assert.match(steps.find(s => s.id === 'plan').run, /echo "run=false"/);
  const replay = steps.find(s => s.id === 'replay');
  assert.match(replay.run, /--jq \.path/);
  assert.match(replay.run, /record-theme-review.mjs --replay/);
  assert.match(steps.find(s => s.id === 'review_check').if, /steps.replay.outcome == 'success'/);
  assert.match(steps.find(s => s.id === 'review_check').run, /check-theme-review.mjs/);
  assert.doesNotMatch(steps.find(s => s.name === 'Install browser').if, /replay/);
});

test('a fresh review cannot silently reuse an old report when execution output is missing', () => {
  const verify = workflow.jobs.theme.steps.find(s => s.id === 'review_check');
  const prefix = verify.run.slice(0, verify.run.indexOf('node .claude/scripts/themes/check-theme-review.mjs'));
  const script = 'git() { return 0; }; node() { return 77; };\n' + prefix;
  const run = replay => spawnSync('bash', ['-e', '-c', script], {env:{...process.env, CLAUDE_EXECUTION_FILE:'', REPLAY_MODE:replay}}).status;
  assert.equal(run(''), 1, 'missing fresh execution file must fail before existing report validation');
  assert.equal(run('true'), 0, 'explicit replay already restored and bound its report');
});

test('skipped or replay-only observations cannot publish observations or resolve an alert', () => {
  const alert = workflow.jobs.theme.steps.find(s => s.name === 'Update actionable alert');
  for (const step of [commitStep, alert]) {
    assert.match(step.if, /steps\.plan\.outputs\.run == 'true'/);
    assert.match(step.if, /steps\.check\.outcome == 'success'/);
  }
});

test('only an explicit healthy alert result can close an existing issue', (t) => {
  const alert = workflow.jobs.theme.steps.find(s => s.name === 'Update actionable alert');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'theme-alert-state-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  // Exercise the workflow shell without contacting GitHub or altering files.
  const stub = `gh() {
    case "$1 $2" in
      'issue list') printf '957' ;;
      'issue view') return 0 ;;
      *) printf '%s\\n' "$1 $2" >&2 ;;
    esac
  }
  diff() { return 0; }
  `;
  for (const state of ['', 'unknown', 'true', 'false']) {
    const result = spawnSync('bash', ['-e', '-c', stub + alert.run.replaceAll('/tmp/theme-', './theme-')], {
      cwd, encoding: 'utf8', env: { ...process.env, ALERT_OPEN: state },
    });
    assert.equal(result.status, ['', 'unknown'].includes(state) ? 1 : 0);
    assert.equal(result.stderr.includes('issue close'), state === 'false');
    if (!['true', 'false'].includes(state)) assert.equal(result.stderr, '');
  }
});
