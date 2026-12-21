import { GEO_SOURCE_PAGES } from '@stats47/data-configs/geo';
import { GIS_DATASETS, getKsjLicensePolicy } from '@stats47/gis/mlit-ksj/catalog';
import { describe, expect, it } from 'vitest';

import { buildPointKml, pointExportIssue } from '../geo-point-kml';
import { approvedAssets, datasetJson, pointExportFor } from '../geo-source-publication';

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
  const railway = GEO_SOURCE_PAGES.find(page => page.dataId === 'N02')!;
  const railMeta = GIS_DATASETS.find(entry => entry.dataId === 'N02')!;
  const line = pointExportFor(railMeta, railway)!;
  const section: Feature = {type:'Feature',geometry:{type:'LineString',coordinates:[[139.3,35.6],[139.31,35.61]]},
    properties:{lineName:'中央線',operatorName:'東日本旅客鉄道'}};
  it('台帳で線と確認した地図だけを線として保存させる', () => {
    expect(line.shape).toBe('line');
    expect(settings.shape).toBe('point');
    expect(pointExportFor({...railMeta,geometryType:'polygon'},railway)).toBeUndefined();
    expect(pointExportFor(railMeta,{...railway,rollout:{...railway.rollout,geometry:'check'}})).toBeUndefined();
  });
  it('線と複線を座標の順に書き、除外した件数を出典に添える', () => {
    const multi: Feature = {...section,geometry:{type:'MultiLineString',coordinates:[[[139,35],[139.1,35]],[[140,36],[140.1,36.1]]]}};
    const kml = buildPointKml(line,railway.fields,[section,multi],2,2,3);
    expect(kml).toContain('<name>中央線</name>');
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
