import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { localAuthAllowed, fillApiKeys, registerItem } from '../credential-store.mjs';
import { interruptedSources, resumeRecovered } from '../auth-cli.mjs';
import { readAuthEvents } from '../auth-events.mjs';
import { overviewRows } from '../auth-setup.mjs';
import { scopedState } from '../sources.mjs';
import { sharedAspPlan } from '../shared-asp.mjs';

test('実機のログインは CI と GitHub Actions の両方で停止', () => {
  assert.equal(localAuthAllowed({}), true);
  assert.equal(localAuthAllowed({ CI: '1' }), false);
  assert.equal(localAuthAllowed({ GITHUB_ACTIONS: 'true' }), false);
});

test('専用の登録は値を引数に渡さず、既存の設定を優先する', () => {
  registerItem('item', 'account', (cmd, args, options) => {
    assert.equal(cmd, '/usr/bin/security');
    assert.deepEqual(args, ['add-generic-password', '-U', '-s', 'item', '-a', 'account', '-w']);
    assert.equal(options.stdio, 'inherit');
  });
  const env = { R2_ACCESS_KEY_ID: 'old' };
  const calls = [];
  const read = name => { calls.push(name); return { user: 'u', password: 'value' }; };
  fillApiKeys(['R2_ACCESS_KEY_ID','CLOUDFLARE_API_TOKEN','OTHER'], { env, platform: 'darwin', read });
  fillApiKeys(['R2_SECRET_ACCESS_KEY'], { env: { CI: '1' }, platform: 'darwin', read });
  assert.deepEqual(calls, ['stats47-env-CLOUDFLARE_API_TOKEN']);
  assert.deepEqual(env, { R2_ACCESS_KEY_ID: 'old', CLOUDFLARE_API_TOKEN: 'value' });
});
test('一覧にIDを含めずKDPの両画面のうち失敗を優先', () => {
  const rows = overviewRows({ services: { kdp: { storeItem: 'item', autoLogin: true } },
    sources: [{ source: 'kdp', state: 'valid' }, { source: 'kdp-reports', state: 'autologin_failed' }],
    lookup: () => ({ item: { stored: true, user: 'PRIVATE' } }) });
  assert.equal(rows[0].registered, true);
  assert.match(rows[0].next, /recover/);
  assert.doesNotMatch(JSON.stringify(rows), /PRIVATE/);
});

test('共用口座の確認が新しい時は再送せず、競合・期限不明でも停止', () => {
  const home = mkdtempSync(join(tmpdir(), 'asp-fixture-'));
  try {
    const root = join(home, 'stats47');
    const local = join(home, 'local');
    const base = join(home, 'Library/Application Support/doboku-note/playwright-auth');
    for (const name of ['states','metadata','locks']) mkdirSync(join(base,name),{recursive:true});
    const path = join(base,'states','playwright-a8-state.json');
    const now = Date.now();
    const check = () => sharedAspPlan('a8', root, local, { home, now });
    const report = status => writeFileSync(join(base,'metadata','a8.last-status.json'), JSON.stringify({ status, checkedAt: new Date(now).toISOString() }));
    assert.equal(check().hold, true);
    report('authenticated');
    writeFileSync(path,'{}');
    utimesSync(path, new Date(now - 2000), new Date(now - 2000));
    assert.deepEqual(check(), { path, hold: true });
    report('expired');
    assert.equal(check().hold, false);
    mkdirSync(join(base,'locks','a8.lock'));
    assert.equal(check().hold, true);
    assert.equal(sharedAspPlan('note', root, local, { home, now }), null);
    const st = scopedState('moshimo', { cookies: [{ domain: 'af.moshimo.com' },{ domain: 'notmoshimo.com' }], origins: [] });
    assert.deepEqual(st.cookies, [{ domain: 'af.moshimo.com' }]);
  } finally { rmSync(home,{recursive:true,force:true}); }
});

test('復旧した取得元だけ1回再開し、公開系・別の失敗・保存待ちを除外', () => {
  const root = mkdtempSync(join(tmpdir(),'resume-fixture-'));
  try {
    const at = new Date().toISOString();
    const events = ['note','a8','x','kdp'].map(source => ({ at, source, kind: 'collect', runId:'77', outcome: source === 'kdp' ? 'network_error' : 'auth_required' }));
    const recovered = ['note','kdp','x'];
    assert.deepEqual(interruptedSources(events, recovered), ['note']);
    assert.deepEqual(interruptedSources(events, recovered, Date.now()+8*86400000), []);
    assert.equal(resumeRecovered(root, recovered, { events, pending: { runId:'1', stage:'push', at } }), false);
    let calls = 0;
    const execute = ({ plan }) => {
      calls++;
      assert.deepEqual(plan.map(p => [p.source,p.login,p.collect,p.writes]), [['note',false,true,false]]);
      return { ok: true };
    };
    assert.ok(resumeRecovered(root, recovered, { events, pending: null, execute }));
    assert.ok(resumeRecovered(root, recovered, { events: [...events,...readAuthEvents(root)], pending: null, execute }));
    assert.equal(calls, 1);
  } finally { rmSync(root,{recursive:true,force:true}); }
});
