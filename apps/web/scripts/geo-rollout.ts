/** 版・許諾・実装と巡回結果をその都度突合する。公開済みの自己申告欄は持たない。 */
import { GIS_DATASETS, getKsjLicensePolicy } from '@stats47/gis/mlit-ksj/catalog';
import { R2_PUBLIC_ORIGIN } from '@stats47/r2-storage/keys';
import { SITE } from '@stats47/types';

import { GEO_SOURCE_PAGES } from '../../../packages/data-configs/src/geo/source-pages';
import { datasetJson, itemIndexIssue, pointExportFor } from '../src/features/geo-analysis/lib/geo-source-publication';

import type { Browser } from 'playwright';

const args = process.argv.slice(2);
const base = args.includes('--production') ? SITE.origin : args.find(v => v.startsWith('--local='))?.slice(8);
if (base && base !== SITE.origin && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base)) throw Error('ローカルのURLを指定してください');
const wave = Number(args.find(v => v.startsWith('--wave='))?.slice(7) ?? '0');
const only = args.find(v => v.startsWith('--id='))?.slice(5);
const eligible = GIS_DATASETS.filter(m => getKsjLicensePolicy(m.license).sourcePublication === 'public-r2-eligible');
const pages = GEO_SOURCE_PAGES.slice().sort((a,b) => a.rollout.wave - b.rollout.wave);
if (eligible.length !== pages.length || new Set(pages.map(p => p.dataId)).size !== pages.length)
  throw Error('公開対象と地図台帳が一致しません');

async function verifyMap(browser: Browser, url: string, repair: boolean) {
  const tab = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    // 外部の背景タイルとアクセス計測は巡回の対象外。
    await tab.route('**/*', route => {
      const target = route.request().url();
      return target.startsWith(base + '/') || target.startsWith('blob:') ? route.continue() : route.abort();
    });
    await tab.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const panel = tab.locator('[data-geo-asset]');
    await panel.getByText(/区画内 [\d,]+地物/).first().waitFor({timeout:45000});
    const match = (await panel.innerText()).match(/形状を確認できない([\d,]+)件/);
    if (match && !repair) throw Error('台帳外の形状欠損 ' + match[1] + '件');
    await tab.waitForFunction(() => Array.from(document.querySelectorAll<HTMLCanvasElement>('.leaflet-overlay-pane canvas'))
      .some(canvas => {
        const ctx = canvas.getContext('2d');
        return ctx && canvas.width && canvas.height &&
          ctx.getImageData(0, 0, canvas.width, canvas.height).data.some((v,i) => i%4 === 3 && v > 0);
      }), undefined, {timeout:10000});
    if (await tab.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw Error('横はみ出し');
    return match ? '一部表示・除外' + match[1] + '件' : '描画確認';
  } finally { await tab.close(); }
}

async function main(browser?: Browser) {
  let total = 0, enabled = 0, failed = 0, repairs = 0, reviews = 0;
  const tasks = new Map<string,string[]>();
  for (const page of pages) {
    const id = page.dataId, plan = page.rollout;
    const meta = eligible.find(m => m.dataId === id);
    const held=plan.delivery==='hold';
    if (!meta || Boolean(datasetJson(meta, page, SITE.origin))===held) throw Error(id + ' 版・公開条件・原典URLを確認');
    const config = pointExportFor(meta, page);
    if (plan.kml === 'viewport' && !config) throw Error(id + ' KML配布条件が未確認');
    if ((wave && plan.wave !== wave) || (only && id !== only)) continue;
    total++;
    if (config) enabled++;
    if (plan.geometry === 'repair') repairs++;
    if (plan.rights === 'review' || plan.rights === 'conditions') reviews++;
    const path = '/geo/datasets/' + id;
    let status = '未巡回';
    if (base) {
      try {
        const res = await fetch(base + path, {redirect:'error',signal:AbortSignal.timeout(60000)});
        const html = await res.text();
        const schema = Array.from(html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
          m => JSON.parse(m[1])).find(data => data['@type'] === 'Dataset');
        const actual = withoutScripts(html);
        const issues = [
          !res.ok && String(res.status),
          !actual.includes(`rel="canonical" href="${SITE.origin}${path}"`) && 'canonical',
          (/<meta name="robots"[^>]*noindex/i.test(actual) || /noindex/i.test(res.headers.get('x-robots-tag') ?? '')) && 'noindex',
          held && (schema || !actual.includes('data-geo-held="'+id+'"') || actual.includes('data-geo-asset=')) && '保留違反',
          !held && (!schema || schema.identifier !== id+'-'+page.version || schema.url !== SITE.origin+path) && 'Dataset',
          !held && (!actual.includes('data-geo-reading="'+id+'"') || !actual.includes('data-geo-asset=') ||
            /地図ファイルを確認できませんでした/.test(actual)) && '表示入力',
        ].filter(Boolean);
        if (issues.length) throw Error(issues.join('/'));
        status = held ? '配信保留確認' : browser ? await verifyMap(browser, base + path, false) : 'HTML確認';
      } catch(e) {
        status = e instanceof Error ? e.message : String(e);
        failed++;
      }
    }
    const ids = [
      ...(plan.geometry === 'repair' ? ['GIS-POLYGON-RINGS-01'] : []),
      ...(['review','conditions'].includes(plan.rights) ? ['GEO-KML-RIGHTS-01'] : []),
      ...(config ? ['GEO-KML-DEVICE-01'] : plan.kml === 'planned' ? ['GEO-KML-SCOPE-01'] : []),
      ...(plan.cityField ? ['NOTE-KML-MEMBER-01'] : []),
      ...(!['HTML確認', '描画確認','配信保留確認'].includes(status) ? ['GEO-DATASET-CRAWL-01'] : []),
    ];
    for (const card of ids) {
      if (!tasks.has(card)) tasks.set(card, []);
      tasks.get(card)!.push(id);
    }
    console.log([plan.wave, id, page.version, meta.name, plan.rights, plan.geometry, plan.kml, status, path].join('\t'));
  }
  if (!total) throw Error('該当なし');
  for(const [task,ids] of tasks) console.log(task, ids.length, ids.join(' '));
  console.log({total, enabled, repairs, reviews, crawl:base ?? 'off', failed});
  if(failed) process.exitCode=1;
}
// 承認済み区画をR2の公開URLから読み戻し、gzipを一度だけ展開して台帳のハッシュと照合する。
async function verifyR2() {
  const { createHash } = await import('node:crypto');
  const { gunzipSync } = await import('node:zlib');
  const origin = process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN;
  const jobs = pages.filter(p => (!only || p.dataId === only) && p.rollout.repairs?.length).flatMap(p =>
    p.rollout.repairs!.flatMap(a => a.files.map(f => ({ id: p.dataId, held: p.rollout.delivery === 'hold', ...f }))));
  const rows = new Map<string, { held: boolean; ok: number; missing: number; mismatch: number; sample: string[] }>();
  const stamp = Date.now();
  let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const row = rows.get(job.id) ?? { held: job.held, ok: 0, missing: 0, mismatch: 0, sample: [] };
      rows.set(job.id, row);
      // CDNが作成前の404を保持するため、照合ごとにキャッシュを避ける。
      const res = await fetch(`${origin}/app/geo/datasets/${job.id}/areas/${job.hash}.bin?verify=${stamp}`, { signal: AbortSignal.timeout(120000) });
      if (res.status === 404) { row.missing++; if (row.sample.length < 3) row.sample.push(job.file); continue; }
      const bytes = Buffer.from(await res.arrayBuffer());
      const body = bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes) : bytes;
      if (res.ok && createHash('sha256').update(body).digest('hex') === job.hash) row.ok++;
      else { row.mismatch++; if (row.sample.length < 3) row.sample.push(job.file + ':' + res.status); }
    }
  }));
  // サイトは区画一覧 item.json の版と区画が台帳と揃わないと地図を出さない。実体だけ揃っても公開できていない。
  const broken: string[] = [];
  for (const page of pages.filter(p => rows.has(p.dataId) && p.rollout.delivery !== 'hold')) {
    const res = await fetch(`${origin}/app/geo/datasets/${page.dataId}/item.json?verify=${stamp}`, { signal: AbortSignal.timeout(120000) });
    const issue = res.ok ? itemIndexIssue(page, await res.json()) : 'HTTP ' + res.status;
    if (issue) { broken.push(page.dataId); console.log([page.dataId, '区画一覧', issue].join('\t')); }
  }
  const sum = { ok: 0, missing: 0, mismatch: 0, held: 0 };
  for (const [id, r] of rows) {
    console.log([id, r.held ? 'hold' : 'serve', 'ok=' + r.ok, 'missing=' + r.missing, 'mismatch=' + r.mismatch, r.sample.join(' ')].join('\t'));
    if (r.held) sum.held += r.ok + r.missing + r.mismatch;
    else { sum.ok += r.ok; sum.missing += r.missing; sum.mismatch += r.mismatch; }
  }
  console.log({ files: jobs.length, ...sum, brokenIndex: broken.length });
  if (sum.missing || sum.mismatch || broken.length) process.exitCode = 1;
}

async function run() {
  if (args.includes('--r2')) return verifyR2();
  const render = args.includes('--render');
  if (render && !base) throw Error('--render は --local または --production と組み合わせてください');
  if (!Number.isInteger(wave) || wave < 0 || wave > 6) throw Error('wave は 1〜6');
  const browser = render ? await (await import('playwright')).chromium.launch() : undefined;
  try { await main(browser); } finally { await browser?.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});

/** 照合用に、自サイトの HTML から <script>…</script> を取り除いた本文を返す (表示の検査用。サニタイズではない) */
function withoutScripts(html: string): string {
  const lower = html.toLowerCase();
  let out = '';
  let i = 0;
  for (;;) {
    const start = lower.indexOf('<script', i);
    if (start < 0) return out + html.slice(i);
    out += html.slice(i, start);
    const end = lower.indexOf('</script', start);
    if (end < 0) return out;
    const close = lower.indexOf('>', end);
    if (close < 0) return out;
    i = close + 1;
  }
}
