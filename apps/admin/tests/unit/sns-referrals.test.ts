import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanupFixtureRoot, makeFixtureRoot } from "../helpers/fixture-root";

const header = "sessionSource,sessionMedium,sessionDefaultChannelGroup,sessions,engagedSessions,screenPageViews";
function windowFiles(week: string, periodStart: string, periodEnd: string, rows: string[], extra = {}) {
  const base = `data/ga4/snapshots/2026-${week}/referral-sources`;
  return {
    [base + ".meta.json"]: JSON.stringify({
      source: "ga4", status: "ok", countryFilter: "Japan", windowDays: 28, periodStart, periodEnd, rowCount: rows.length, ...extra,
    }),
    [base + ".csv"]: [header, ...rows].join("\n"),
  };
}

const current = windowFiles("W49", "2026-11-08", "2026-12-05", [
  "t.co,referral,Organic Social,89,65,124", "x,social,Organic Social,15,8,33",
  "not.co,referral,Referral,80,10,180", "ig,social,Organic Social,0,0,0",
]);
const overlapping = windowFiles("W48", "2026-11-01", "2026-11-28", ["x,social,Organic Social,99,90,120"]);
let root: string;
async function load(files: Record<string, string>) {
  root = makeFixtureRoot({
    posts: [
      { id: 1, platform: "x", status: "posted", posted_at: "2026-11-07T15:00:00Z" },
      { id: 2, platform: "x", status: "posted", posted_at: "2026-11-07T14:59:59Z" },
      { id: 3, platform: "x", status: "posted", posted_at: "2026-12-05T15:00:00Z" },
      { id: 4, platform: "x", status: "scheduled", posted_at: "2026-11-17T00:00:00Z" },
      { id: 5, platform: "x", status: "posted", posted_at: "2026-11-17T00:00:00Z", deleted_at: "2026-12-01" },
    ],
    stateFiles: files,
  });
  vi.stubEnv("STATS47_PROJECT_ROOT", root);
  vi.resetModules();
  return import("@/lib/server/sns-referrals");
}
afterEach(() => {
  vi.unstubAllEnvs();
  if (root) cleanupFixtureRoot(root);
});

describe("SNSからの訪問", () => {
  it("SNSの指標は媒体ごとの最新日とID欠損を表示し、過去の同一行を加算しない", async () => {
    const csv = "sns_post_id,platform,views\n";
    const report = await load({
      "data/business/domain-stances.json": JSON.stringify({ lanes: [{ domain: "channel", aim: "維持" }] }),
      "data/sns/metric-snapshots/2026-11-25/metrics.csv": csv + "1,x,12\n,instagram,1",
      "data/sns/metric-snapshots/2026-12-01/metrics.csv": csv + "6,instagram,10\n,instagram,4",
    });
    expect(report.snsContext()).toMatchObject({
      lane: { aim: "維持" },
      measurements: [
        { name: "Instagram", date: "2026-12-01", rows: 2, unlinked: 1 },
        { name: "X", date: "2026-11-25", rows: 1, unlinked: 0 },
      ],
    });
  });

  it("公開日を日本時間で区切り、UTMと参照元を合算。週の重なる記録は比較しない", async () => {
    const report = await load({
      ...current, ...overlapping,
      ...windowFiles("W45", "2026-10-11", "2026-11-07", ["x,social,Organic Social,77,40,175"]),
    });
    expect(report.snsReferrals()).toMatchObject({
      current: { media: [
        { name: "X", posts: 1, sessions: 104, engaged: 73, views: 157 },
        { name: "Instagram", posts: 0, sessions: 0 },
        { name: "Threads", sessions: null }, { name: "TikTok", sessions: null },
      ] },
      previous: { media: expect.arrayContaining([expect.objectContaining({ name: "X", posts: 1, sessions: 77 })]) },
    });
  });

  it("直前の28日がなければ比較を空にする", async () => {
    expect((await load({ ...current, ...overlapping })).snsReferrals()).toMatchObject({ previous: null });
  });

  it.each([{ countryFilter: "all" }, { status: "partial" }, { rowCount: 100 }])("不完全な計測をゼロ表示しない %o", async (meta) => {
    const files = windowFiles("W49", "2026-11-08", "2026-12-05", ["x,social,Organic Social,1,1,1"], meta);
    expect((await load({ ...files, ...overlapping })).snsReferrals()).toHaveProperty("error");
  });

  it("欠損セルをゼロと区別する", async () => {
    const files = windowFiles("W49", "2026-11-08", "2026-12-05", ["x,social,Organic Social,1,,1"]);
    expect((await load(files)).snsReferrals()).toHaveProperty("error");
  });
});

const taggedBase = 'data/ga4/snapshots/2026-W49/sns-inbound';
const taggedFiles = (extra={}) => ({
  ...current,
  [taggedBase+'.meta.json']: JSON.stringify({source:'ga4',status:'ok',countryFilter:'Japan',windowDays:28,periodStart:'2026-11-08',periodEnd:'2026-12-05',rowCount:1,...extra}),
  [taggedBase+'.csv']: 'sessionSource,sessionMedium,sessionCampaignName,sessionManualAdContent,sessions,engagedSessions,screenPageViews\nx,social,buzz-map-test,overview,3,0,5',
});
it('同期間のUTM付きリンクは媒体合計と分けて表示する',async()=>{
  expect((await load(taggedFiles())).snsReferrals()).toMatchObject({
    tagged:[{source:'x',campaign:'buzz-map-test',content:'overview',sessions:3,engaged:0,views:5}],
    current:{media:expect.arrayContaining([expect.objectContaining({name:'X',sessions:104})])},
  });
});
it('期間が異なるときにUTM集計だけを無効にする',async()=>{
  expect((await load(taggedFiles({periodStart:'2026-11-01',periodEnd:'2026-11-28'}))).snsReferrals()).toMatchObject({
    tagged:{error:expect.stringContaining('期間')},current:{periodStart:'2026-11-08'},
  });
});

it('UTMの同一組を二重集計せず、媒体集計だけを残す', async()=>{
 const files=taggedFiles({rowCount:2});
 const name=taggedBase+'.csv';
 files[name]+='\nx,social,buzz-map-test,overview,3,0,5';
 expect((await load(files)).snsReferrals()).toMatchObject({tagged:{error:expect.stringContaining('重複')},current:{periodEnd:'2026-12-05'}});
});

it('実際の4企画から6本を生成し、Xの2案とInstagram共用リンクを国内集計と照合する',async()=>{
 const {trials}=await import('../../../../data/sns/experiments.json');
 const {MEASUREMENT_REPORTS,measurementRow}=await import('@stats47/ops/metrics/lib/journey-ga4-reports.mjs');
 const schema=MEASUREMENT_REPORTS['sns-inbound'];
 const test=trials.filter(t=>t.channel) as import('@/lib/server/sns-experiments').Trial[];
 const {trialLinks}=await import('@/lib/server/sns-experiments');
 const links=test.flatMap(t=>trialLinks(t,{error:'no data'}));
 expect(links).toHaveLength(6);
 expect(new Set(links.map(l=>l.url)).size).toBe(6);
 const rows=links.map(({url},i)=>{
   const {pathname,searchParams:q}=new URL(url);
   const source=q.get('utm_source');
   expect(q.get('utm_medium')).toBe('social');
   if(source==='x'){
      expect(pathname).toMatch(/^\/municipalities\/ranking\//);
      expect(q.get('utm_content')).toMatch(/^edit-[ab]-[a-f0-9]{12}$/);
      expect(q.get('utm_campaign')).toMatch(/^buzz-map-/);
   }else{
      expect(source).toBe('instagram');
      expect(q.get('utm_content')).toBe('profile');
      expect(pathname).toBe('/ranking/'+q.get('utm_campaign'));
   }
   const row=measurementRow({sessionSource:source,sessionMedium:'social',sessionCampaignName:q.get('utm_campaign'),sessionManualAdContent:q.get('utm_content'),sessions:i,engagedSessions:0,screenPageViews:i*2},schema);
   const cells=new Map(Object.entries(row));
   return schema.columns.map((c:string)=>cells.get(c)).join(',');
 });
 const files=taggedFiles({rowCount:rows.length});
 files[taggedBase+'.csv']=[schema.columns.join(','),...rows].join('\n');
 const report=(await load(files)).snsReferrals();
 const measured=test.flatMap(t=>trialLinks(t,report));
 expect(measured.map(l=>l.metrics?.views)).toEqual([0,2,4,6,8,10]);
 if('error' in report)throw Error(report.error);
 expect(trialLinks(test[0],{...report,tagged:null})[0]).toMatchObject({metrics:null,status:expect.stringContaining('未取得')});
 expect(trialLinks(test[0],{...report,tagged:[]})[0]).toMatchObject({metrics:null,status:expect.stringContaining('該当行なし')});
});

it('第一候補だけに４枠を割り付け、未公開の共用リンクに過去の成果を付けない',async()=>{
  await load(taggedFiles());
  const {trials}=await import('../../../../data/sns/experiments.json');
  const {trialLinks,pilotPlan}=await import('@/lib/server/sns-experiments');
  const {weightedLength,MAX_WEIGHTED_LENGTH}=await import('@stats47/ops/sns/x-weighted-length.cjs');
  const slots=[];
  for(const trial of trials.filter(t=>t.channel) as import('@/lib/server/sns-experiments').Trial[]){
    const designs=trial.variants.filter(v=>v.pilot);
    expect(designs).toHaveLength(1);
    const [v]=designs;
    const plan=pilotPlan(trial,v,trialLinks(trial,{error:'offline'}),[],[]);
    expect(plan.traffic).toBeNull();
    expect(plan.text).not.toContain('{{url}}');
    if(trial.channel==='x'){
      expect(plan.text).toContain(plan.url);
      expect(weightedLength(plan.text)).toBeLessThanOrEqual(MAX_WEIGHTED_LENGTH);
    }else{
      expect(plan.text).toContain('「'+plan.profileLabel+'」');
      expect(plan.text).not.toContain('https://');
    }
    slots.push(plan.proposedAt);
  }
  expect(new Set(slots).size).toBe(4);
});

it('実公開日と一致する判定週だけを参照し、異なる案や欠損を訪問ゼロ扱いしない',async()=>{
  const files=taggedFiles();
  files[taggedBase+'.csv']=files[taggedBase+'.csv'].replace('buzz-map-test,overview,3,0,5','buzz-map-test,edit-a-aaaaaaaaaaaa,0,0,0');
  await load({...files,...windowFiles('W50','2026-11-15','2026-12-12',[])});
  const {trialLinks,pilotPlan}=await import('@/lib/server/sns-experiments');
  const {trials}=await import('../../../../data/sns/experiments.json');
  const t={...trials[0],ideaId:'test',inputHash:'a'.repeat(64)} as import('@/lib/server/sns-experiments').Trial;
  const v={...t.variants.find(v=>v.pilot)!,postIds:[11]};
  const links=trialLinks(t,{error:'offline'});
  const url=links.find(l=>l.design===v.id)!.url;
  const post={id:11,platform:'x',domain:'buzz-map',content_key:'test',utm_url:url,caption:'地元は？ '+url,status:'posted',posted_at:'2026-11-25T23:10:00Z'} as import('@/lib/server/posts-store').Post;
  const read=(patch={})=>pilotPlan(t,v,links,[{...post,...patch}],[]);
  expect(read()).toMatchObject({periodEnd:'2026-12-05', reviewDay:'2026-12-12',traffic:{sessions:0}, status:expect.stringContaining('訪問ゼロ')});
  const reservation={status:'scheduled',posted_at:null,scheduled_at:v.pilot!.proposedAt};
  expect(read(reservation)).toMatchObject({postId:11,scheduled:true,traffic:null,social:null});
  expect(read({...reservation,scheduled_at:'2026-11-25'}).scheduled).toBe(false);
  expect(read({...reservation,deleted_at:'2026-11-25'}).postId).toBeNull();
  for(const patch of [{utm_url:links[1].url},{status:'scheduled'},{deleted_at:'2026-11-27'},{caption:'別のリンク'},{content_key:'other'},{posted_at:'2026-12-03T10:00:00Z'}])
    expect(read(patch).traffic).toBeNull();
});

it('Instagramは外部IDとリールを照合し、同じランキングの別形式に流入を誤って付けない',async()=>{
  const files=taggedFiles();
  files[taggedBase+'.csv']=files[taggedBase+'.csv'].replace('x,social,buzz-map-test,overview','instagram,social,public-bath-count,profile');
  await load(files);
  const {trialLinks,pilotPlan}=await import('@/lib/server/sns-experiments');
  const {trials}=await import('../../../../data/sns/experiments.json');
  const t=trials.find(t=>t.ideaId==='bathhouse-lead-changes') as import('@/lib/server/sns-experiments').Trial;
  const v={...t.variants.find(v=>v.pilot)!,postIds:[12]};
  const post={id:12,platform:'instagram',domain:'ranking',content_key:'public-bath-count',post_type:'reel',external_id:'123',status:'posted',posted_at:'2026-11-26T10:03:00Z'} as import('@/lib/server/posts-store').Post;
  const read=(patch={})=>pilotPlan(t,v,trialLinks(t,{error:'offline'}),[{...post,...patch}],[]);
  expect(read()).toMatchObject({traffic:{sessions:3,engaged:0,views:5},status:expect.stringContaining('関与なし')});
  expect(read({status:'draft',posted_at:null,external_id:null,scheduled_at:v.pilot!.proposedAt,approval:{state:'approved'}}))
    .toMatchObject({postId:12,scheduled:false,status:expect.stringContaining('未予約'),traffic:null,social:null});
  expect(read({external_id:null}).traffic).toBeNull();
  expect(read({post_type:'carousel'}).traffic).toBeNull();
});
