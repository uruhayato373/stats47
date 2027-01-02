import { GEO_SOURCE_PAGES } from '@stats47/data-configs/geo';
import { GIS_DATASETS, getKsjLicensePolicy } from '@stats47/gis/mlit-ksj/catalog';
import { describe, expect, it } from 'vitest';

import { invalidDatasetDescriptions } from '@/lib/structured-data/dataset';

import { buildPointKml, pointExportIssue } from '../geo-point-kml';
import { approvedAssets, datasetJson, itemIndexIssue, pointExportFor } from '../geo-source-publication';

import type { Feature } from 'geojson';

const school = GEO_SOURCE_PAGES.find(page => page.dataId === 'P29')!;
const meta = GIS_DATASETS.find(entry => entry.dataId === school.dataId)!;
const settings = pointExportFor(meta, school)!;
const point: Feature = {type:'Feature',geometry:{type:'Point',coordinates:[139.3,35.6]},
  properties:{P29_004:'A & B <学校>', P29_005:'八王子', privateField:'secret'}};

describe('GIS原典ページとKMLの配布条件', () => {
  it('公開候補を過不足なく説明し、登録済みの同じ版だけを出す', () => {
    const allowed = GIS_DATASETS.filter(d=>getKsjLicensePolicy(d.license).sourcePublication === 'public-r2-eligible');
    expect(GEO_SOURCE_PAGES.map(p=>p.dataId).sort()).toEqual(allowed.map(d=>d.dataId).sort());
    for (const entry of allowed) {
      const page = GEO_SOURCE_PAGES.find(p=>p.dataId === entry.dataId)!;
      if(page.rollout.delivery==='hold'){
        expect(datasetJson(entry,page,'https://stats47.jp')).toBeNull();
        expect(pointExportFor(entry,page)).toBeUndefined();
        continue;
      }
      const json = JSON.parse(datasetJson(entry,page,'https://stats47.jp')!);
      expect(json.identifier).toBe(entry.dataId + '-' + entry.latestVersion);
      expect(json.distribution).toBeUndefined();
      expect(invalidDatasetDescriptions(json), entry.dataId).toEqual([]);
      expect(Boolean(pointExportFor(entry,page))).toBe(page.rollout.kml === 'viewport');
    }
  });
  it('版変更・非商用・未確認条件・出典なし・原典台帳不一致で保存させない', () => {
    expect(pointExportFor({...meta,latestVersion:'99'},school)).toBeUndefined();
    expect(pointExportFor({...meta,license:'non-commercial'},school)).toBeUndefined();
    expect(pointExportFor({...meta,sourcePageUrl:undefined},school)).toBeUndefined();
    expect(pointExportFor(meta,{...school,rollout:{...school.rollout,rights:'review'}})).toBeUndefined();
    expect(pointExportFor(meta,{...school,rollout:{...school.rollout,reviewedVersion:'21'}})).toBeUndefined();
    expect(datasetJson({...meta,license:'non-commercial'},school,'https://stats47.jp')).toBeNull();
    expect(datasetJson(meta,{...school,summary:'</script>'},'https://stats47.jp')).not.toContain('</script>');
  });
  it('表示項目だけをXMLにして属性・単位・出典を残す', () => {
    const kml = buildPointKml(settings,school.fields,[point],1,1);
    expect(kml).toContain('A &amp; B &lt;学校&gt;');
    expect(kml).toContain('<coordinates>139.3,35.6</coordinates>');
    expect(kml).toContain('CC BY 4.0');
    expect(kml).toContain(meta.sourcePageUrl);
    expect(kml).not.toContain('secret');
  });
  it('間引き、容量超過、地点なし、不正な位置をダウンロードに含めない', () => {
    expect(pointExportIssue(2000,2000,1500)).toBe('');
    expect(pointExportIssue(2000,2000,1501)).not.toBe('');
    expect(pointExportIssue(0,0,0)).not.toBe('');
    expect(() => buildPointKml(settings,school.fields,[point],2,1)).toThrow('拡大');
    expect(() => buildPointKml(settings,school.fields,[{...point,geometry:{type:'Point',coordinates:[181,0]}}],1,1)).toThrow('座標');
    const large = {...point,properties:{P29_004:'長'.repeat(1000)}};
    expect(() => buildPointKml(settings,school.fields,Array(800).fill(large),800,800)).toThrow('4MB');
  });
});

describe('線のKML', () => {
  const railway = GEO_SOURCE_PAGES.find(page => page.dataId === 'S12')!;
  const railMeta = GIS_DATASETS.find(entry => entry.dataId === 'S12')!;
  const line = pointExportFor(railMeta, railway)!;
  const section: Feature = {type:'Feature',geometry:{type:'LineString',coordinates:[[139.3,35.6],[139.31,35.61]]},
    properties:{stationName:'八王子',operatorName:'東日本旅客鉄道'}};
  it('台帳で線と確認した地図だけを線として保存させる', () => {
    expect(line.shape).toBe('line');
    expect(settings.shape).toBe('point');
    expect(pointExportFor({...railMeta,geometryType:'polygon'},railway)).toBeUndefined();
    expect(pointExportFor(railMeta,{...railway,rollout:{...railway.rollout,geometry:'check'}})).toBeUndefined();
  });
  it('線と複線を座標の順に書き、除外した件数を出典に添える', () => {
    const multi: Feature = {...section,geometry:{type:'MultiLineString',coordinates:[[[139,35],[139.1,35]],[[140,36],[140.1,36.1]]]}};
    const kml = buildPointKml(line,railway.fields,[section,multi],2,2,3);
    expect(kml).toContain('<name>八王子</name>');
    expect(kml).toContain('<LineString><tessellate>1</tessellate><coordinates>139.3,35.6 139.31,35.61</coordinates></LineString>');
    expect(kml).toContain('<MultiGeometry><LineString><tessellate>1</tessellate><coordinates>139,35 139.1,35</coordinates></LineString>');
    expect(kml).toContain('形状を確認できない3件は含みません');
    expect(buildPointKml(line,railway.fields,[section],1,1)).not.toContain('含みません');
  });
  it('異なる2点のない線、形の違う地物、不正な座標を書かない', () => {
    expect(() => buildPointKml(line,railway.fields,[{...section,geometry:{type:'LineString',coordinates:[[139,35],[139,35]]}}],1,1)).toThrow('形状');
    expect(() => buildPointKml(line,railway.fields,[point],1,1)).toThrow('形');
    expect(() => buildPointKml(settings,school.fields,[section],1,1)).toThrow('形');
    expect(() => buildPointKml(line,railway.fields,[{...section,geometry:{type:'LineString',coordinates:[[139,35],[200,35]]}}],1,1)).toThrow('座標');
  });
});

describe('面・混在・旧約款のKML', () => {
  const pick = (id: string) => [GIS_DATASETS.find(m => m.dataId === id)!, GEO_SOURCE_PAGES.find(p => p.dataId === id)!] as const;
  const square = (x: number): number[][] => [[x,35],[x+0.1,35],[x+0.1,35.1],[x,35.1],[x,35]];
  const area = (props: Record<string, string>, coordinates = [square(139), square(139.02)]): Feature =>
    ({type:'Feature',geometry:{type:'Polygon',coordinates},properties:props});
  it('原典照合済みの面と、全件で形を確かめた面・混在・線を、台帳で開いた種類だけ保存させる', () => {
    const [m, p] = pick('A43');
    expect(pointExportFor(m, p)).toMatchObject({shape:'area',terms:'cc-by-4.0'});
    expect(pointExportFor(...pick('G04-a'))).toMatchObject({shape:'area',terms:'commercial-ok'});
    expect(pointExportFor(...pick('C28'))).toMatchObject({shape:'mixed'});
    expect(pointExportFor(...pick('S10a'))).toMatchObject({shape:'line',terms:'commercial-ok'});
    expect(pointExportFor(m, {...p, rollout:{...p.rollout, geometry:'check'}})).toBeUndefined();
    expect(pointExportFor({...m, license:'commercial-ok'}, p)).toBeUndefined();
  });
  it('原典から作り直した線は、承認した区画だけを線として保存させる', () => {
    for (const id of ['N02','N07']) {
      const [m, p] = pick(id);
      expect(pointExportFor(m, p), id).toMatchObject({shape:'line',terms:'cc-by-4.0'});
      expect(p.rollout.repairs?.length, id).toBeGreaterThan(0);
    }
  });
  it('原典に破損がある種類、閲覧のみの種類、1地物が大きすぎる種類はKMLを出さない', () => {
    for (const id of ['A24','A31b','A19','A51','A53','A31a','A22','A09','A18','A23','A38','A30a5'])
      expect(pointExportFor(...pick(id)), id).toBeUndefined();
  });
  it('面は外周と穴を書き、旧約款は商用可の約款を出典に書く', () => {
    const [, p] = pick('A43');
    const kml = buildPointKml(pointExportFor(...pick('A43'))!, p.fields, [area({A43_004:'川越'})], 1, 1);
    expect(kml).toContain('<name>川越</name>');
    expect(kml).toContain('<Polygon><outerBoundaryIs><LinearRing><coordinates>139,35 139.1,35');
    expect(kml).toContain('</outerBoundaryIs><innerBoundaryIs><LinearRing><coordinates>139.02,35');
    expect(kml).toContain('CC BY 4.0');
    const [, g] = pick('G04-a');
    const legacy = buildPointKml(pointExportFor(...pick('G04-a'))!, g.fields, [area({G04a_001:'53394611'},[square(139)])], 1, 1);
    expect(legacy).toContain('agreement_02.html');
    expect(legacy).not.toContain('CC BY');
  });
  it('混在は点と面を地物ごとに書き、面積のない面と線は書かない', () => {
    const [, p] = pick('C28');
    const mixed = pointExportFor(...pick('C28'))!;
    const kml = buildPointKml(mixed, p.fields, [area({C28_005:'長崎空港'},[square(129)]), {...point, properties:{C28_005:'長崎空港'}}], 2, 2);
    expect(kml).toContain('<Polygon>');
    expect(kml).toContain('<Point>');
    expect(() => buildPointKml(mixed, p.fields, [area({}, [[[129,35],[129,35],[129,35],[129,35]]])], 1, 1)).toThrow('形状');
    expect(() => buildPointKml(mixed, p.fields, [{...point, geometry:{type:'LineString',coordinates:[[129,35],[129.1,35]]}}], 1, 1)).toThrow('形');
    expect(() => buildPointKml(pointExportFor(...pick('A43'))!, p.fields, [point], 1, 1)).toThrow('形');
  });
});

describe('原典照合を済ませた配信ファイルの選別', () => {
  const page = GEO_SOURCE_PAGES.find(p=>p.dataId==='A52')!;
  const entry = GIS_DATASETS.find(m=>m.dataId===page.dataId)!;
  const reviewed = page.rollout.repairs!.flatMap(a=>a.files);
  const item = {
    dataId:page.dataId,version:page.version,sourceUrl:entry.sourcePageUrl!,
    assets:[...reviewed.map(f=>f.file),'99/unreviewed.topojson'].map(file=>({
      key:'gis/mlit-ksj/A52/'+page.version+'/'+file,bytes:1,label:file,displayHash:'untrusted',
    })),
  };
  it('台帳の区画だけを読み、R2一覧から渡された配信先を信用しない',()=>{
    const selected=approvedAssets(item,entry,page)!;
    expect(selected.assets).toHaveLength(reviewed.length);
    expect(selected.sourceCount).toBe(reviewed.length+1);
    expect(selected.assets.map(a=>a.displayHash)).toEqual(reviewed.map(f=>f.hash));
    expect(selected.assets[0].bytes).toBe(reviewed[0].bytes);
  });
  it('版ずれ、未確認の許諾、対応する元ファイルの欠損では旧データへ戻らない',()=>{
    expect(approvedAssets({...item,assets:item.assets.slice(1)},entry,page)).toBeNull();
    for (const change of [{repairVersion:'00'}, {reviewedVersion:'00'}, {delivery:'hold' as const}, {repairs:[]}]){
      expect(approvedAssets(item,entry,{...page,rollout:{...page.rollout,...change}})).toBeNull();
    }
    expect(approvedAssets(item,{...entry,license:'commercial-ok'},page)).toBeNull();
  });
  it('区画一覧が前の版のまま、または台帳の区画が載っていないと、地図が出ない原因として報告する',()=>{
    expect(itemIndexIssue(page,item)).toBeUndefined();
    expect(itemIndexIssue(page,{...item,version:'22'})).toContain('版');
    expect(itemIndexIssue(page,{...item,assets:item.assets.slice(1)})).toContain('1区画');
  });
  it('原典のURL・版・ファイル・照合値が一意で、保留時は配信できない',()=>{
    for(const p of GEO_SOURCE_PAGES){
      const r=p.rollout;
      if(r.basis){
        expect(r.reviewedVersion).toBe(p.version);
        expect(r.delivery).toBeTruthy();
        expect(r.reviewedAt).toBeTruthy();
      }
      if(r.geometry!=='repair')continue;
      expect(r.repairVersion).toBe(p.version);
      const seen=new Set<string>();
      for(const a of r.repairs!){
        expect(a.sha256).toMatch(/^[a-f0-9]{64}$/);
        expect(a.archive).toMatch(/^[a-zA-Z0-9_/-]+\.zip$/);
        for(const f of a.files){
          expect(f.hash).toMatch(/^[a-f0-9]{64}$/);
          expect(seen.has(f.file)).toBe(false);
          seen.add(f.file);
        }
      }
      expect(seen.size).toBeGreaterThan(0);
    }
  });
});
