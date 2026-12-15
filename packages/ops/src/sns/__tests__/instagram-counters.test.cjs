const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

test('Instagramの週次収集からCSVまで明示のゼロと欠測を分ける', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sns-counters-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const script = require.resolve('../../../../../.claude/scripts/instagram/fetch-metrics-ci.cjs');
  execFileSync(process.execPath, ['-e', `
    global.fetch = async url => ({json:async()=>({data:url.includes('/insights?')
      ? [{name:'saved', values:[{value:0}]}, {name:'shares',value:0}, {name:'reach',values:[]}]
      : [{id:'123', like_count:0}]})});
    require(process.argv[1]);
  `,script], {env:{SNS_METRICS_REPO_ROOT:dir, INSTAGRAM_ACCESS_TOKEN:'fake', INSTAGRAM_BUSINESS_ACCOUNT_ID:'test'}});
  const root = path.join(dir,'data/sns/metric-snapshots');
  const [header, line] = fs.readFileSync(path.join(root,fs.readdirSync(root)[0],'metrics.csv'),'utf8').trim().split('\n');
  const row = Object.fromEntries(header.split(',').map((k,i)=>[k,line.split(',')[i]]));
  for (const key of ['shares','saves','likes']) assert.equal(row[key],'0');
  for (const key of ['reach','views','comments']) assert.equal(row[key],'');
});
