const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

test('Instagramの週次収集からCSVまで明示のゼロと欠測を分ける', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sns-counters-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const script = require.resolve('../instagram-fetch-metrics.cjs');
  execFileSync(
    process.execPath,
    [
      '-e',
      `
    global.fetch = async url => ({json:async()=>url.includes('fields=username') ? {username:'stats47jp'} : ({data:url.includes('/insights?')
      ? [{name:'saved', values:[{value:0}]}, {name:'shares',value:0}, {name:'reach',values:[]}]
      : [{id:'123', like_count:0}]})});
    require(process.argv[1]);
  `,
      script,
    ],
    {
      env: {
        SNS_METRICS_REPO_ROOT: dir,
        INSTAGRAM_ACCESS_TOKEN: 'fake',
        INSTAGRAM_BUSINESS_ACCOUNT_ID: 'test',
      },
    }
  );
  const root = path.join(dir, 'data/sns/metric-snapshots');
  const [header, line] = fs
    .readFileSync(path.join(root, fs.readdirSync(root)[0], 'metrics.csv'), 'utf8')
    .trim()
    .split('\n');
  const row = Object.fromEntries(header.split(',').map((k, i) => [k, line.split(',')[i]]));
  for (const key of ['shares', 'saves', 'likes']) assert.equal(row[key], '0');
  for (const key of ['reach', 'views', 'comments']) assert.equal(row[key], '');
});

for (const [name, media, insights, reason] of [
  ['メディア0件', [], [], /メディア0件/],
  ['全件欠測', [{ id: '1' }], [{ name: 'reach', values: [] }], /全件欠測/],
  ['指標取得途中で認証失効', [{ id: '1' }], null, /再認証.*190/],
]) {
  test('Instagramの週次収集が成功扱いにならない ' + name, (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sns-counters-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const script = require.resolve('../instagram-fetch-metrics.cjs');
    const result = require('node:child_process').spawnSync(
      process.execPath,
      [
        '-e',
        `
      const data = [${JSON.stringify(media)}, ${JSON.stringify(insights)}];
      global.fetch = async url => ({json:async()=>{
        if (url.includes('fields=username')) return {username:'stats47jp'};
        // 権限の読み取り (投稿の上限・アカウントの指標) は通す。投稿数は返さないので、一覧が空なら失敗のまま
        if (url.includes('/content_publishing_limit') || url.includes('/test/insights')) return {data:[]};
        const value = data.shift();
        return value ? {data:value} : {error:{code:190,message:'sensitive'}};
      }});
      require(process.argv[1]);
    `,
        script,
      ],
      {
        encoding: 'utf8',
        env: {
          SNS_METRICS_REPO_ROOT: dir,
          INSTAGRAM_ACCESS_TOKEN: 'fake',
          INSTAGRAM_BUSINESS_ACCOUNT_ID: 'test',
        },
      }
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, reason);
    assert.doesNotMatch(result.stderr, /sensitive/);
    assert.doesNotMatch(result.stdout, /記録完了/);
  });
}

test('対象外のアカウントから投稿や実績を取得しない', () => {
  const script = require.resolve('../instagram-fetch-metrics.cjs');
  const r = require('node:child_process').spawnSync(
    process.execPath,
    [
      '-e',
      `
    global.fetch = async url => {
      if (!url.includes('fields=username')) process.exit(2);
      return {json:async()=>({username:'other'})};
    };
    require(process.argv[1]);
  `,
      script,
    ],
    { encoding: 'utf8', env: { INSTAGRAM_ACCESS_TOKEN: 'fake', INSTAGRAM_BUSINESS_ACCOUNT_ID: 'test' } }
  );
  assert.equal(r.status, 1);
  assert.match(r.stderr, /対象アカウント/);
});
