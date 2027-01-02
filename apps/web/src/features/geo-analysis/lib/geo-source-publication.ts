import { getKsjLicensePolicy, type GisDatasetMeta } from '@stats47/gis/mlit-ksj/catalog';

import type { GeoSourceItem } from './geo-source-catalog';
import type { GeoSourcePageContent } from '@stats47/data-configs/geo';

export function permitsSourceMap(meta:GisDatasetMeta,page?:GeoSourcePageContent) {
  if(!page || page.dataId!==meta.dataId || page.version!==meta.latestVersion ||
      getKsjLicensePolicy(meta.license).sourcePublication!=='public-r2-eligible')return false;
  const r=page.rollout;
  if(r.delivery==='hold'||r.rights==='conditions'||r.rights==='review')return false;
  if(r.rights!=='source' && (!r.reviewedAt || r.reviewedVersion!==page.version ||
     (r.rights==='verified-cc' ? meta.license!=='cc-by-4.0' : meta.license!=='commercial-ok')))return false;
  return r.geometry!=='repair'||(r.repairVersion===page.version && Boolean(r.repairs?.length));
}

// 選択中の地域名とファイル名は元の区画に対応。配信キーは常にサーバー側で確定する。
export function approvedAssets(item:GeoSourceItem,meta:GisDatasetMeta,page?:GeoSourcePageContent):GeoSourceItem|null {
  if(!page||!permitsSourceMap(meta,page)||item.version!==page.version||item.dataId!==page.dataId)return null;
  const r=page.rollout;
  const assets=item.assets.map(({key,label,bytes})=>({key,label,bytes}));
  if(r.geometry!=='repair')return {...item,assets};
  const prefix='gis/mlit-ksj/'+item.dataId+'/'+page.version+'/';
  const entries=r.repairs!.flatMap(a=>a.files);
  const approved=new Map(entries.map(f=>[prefix+f.file,f]));
  if(approved.size!==entries.length)return null;
  const selected=assets.flatMap(asset=>{
    const file=approved.get(asset.key);
    if(!file||!/^[0-9a-f]{64}$/.test(file.hash))return [];
    return [{...asset,bytes:file.bytes,displayHash:file.hash}];
  });
  if(!selected.length || selected.length!==entries.length)return null;
  return {...item,assets:selected,sourceCount:assets.length};
}

/** 台帳の版と区画が R2 の区画一覧に揃っているか。揃わないと approvedAssets が地図を出さない。 */
export function itemIndexIssue(page:GeoSourcePageContent,item:Pick<GeoSourceItem,'version'|'assets'>):string|undefined {
  if(item.version!==page.version)return `版が ${item.version} のまま（台帳は ${page.version}）`;
  const prefix='gis/mlit-ksj/'+page.dataId+'/'+page.version+'/';
  const listed=new Set(item.assets.map(a=>a.key));
  const missing=(page.rollout.repairs??[]).flatMap(a=>a.files).filter(f=>!listed.has(prefix+f.file));
  return missing.length ? `台帳の${missing.length}区画が一覧に無い（${missing[0].file}）` : undefined;
}

export type KmlShape = 'point' | 'line' | 'area' | 'mixed';

/** 台帳で確認した形と原典の形が一致するときだけ、KML に書く形を決める。repair は原典照合済みの区画だけを配信する。 */
function kmlShape(checked: string, type: GisDatasetMeta['geometryType']): KmlShape | undefined {
  if (checked === 'point' && type === 'point') return 'point';
  if ((checked === 'line' || checked === 'repair') && type === 'line') return 'line';
  if ((checked === 'area' || checked === 'repair') && (type === 'polygon' || type === 'mesh')) return 'area';
  if (checked === 'mixed' && type === 'mixed') return 'mixed';
  return undefined;
}

export interface PointExport {
  id: string;
  /** 保存する地物の形。台帳の形の確認と原典の形が一致したものだけ */
  shape: KmlShape;
  /** 出典欄の利用条件。CC BY 4.0 か商用可の旧約款 */
  terms: 'cc-by-4.0' | 'commercial-ok';
  version: string;
  name: string;
  period: string;
  source: string;
  nameField: string;
  cityField?: string;
}

export function pointExportFor(meta: GisDatasetMeta, content?: GeoSourcePageContent): PointExport | undefined {
  const plan = content?.rollout;
  const policy = getKsjLicensePolicy(meta.license);
  if (!content || !plan || !permitsSourceMap(meta,content) || plan.delivery==='web-only' || meta.dataId !== content.dataId ||
      meta.latestVersion !== content.version || plan.reviewedVersion !== content.version ||
      !plan.reviewedAt || !plan.nameField || !content.fields.some(f => f.key === plan.nameField) ||
      plan.kml !== 'viewport' || !kmlShape(plan.geometry, meta.geometryType) ||
      !((plan.rights === 'verified-cc' && meta.license === 'cc-by-4.0') || (plan.rights === 'verified-legacy' && meta.license === 'commercial-ok')) ||
      policy.sourcePublication !== 'public-r2-eligible' || !policy.publicStructuredOutputAllowed ||
      !meta.sourcePageUrl?.startsWith('https://nlftp.mlit.go.jp/ksj/')) return;
  return { id: meta.dataId, shape: kmlShape(plan.geometry, meta.geometryType)!, terms: meta.license === 'cc-by-4.0' ? 'cc-by-4.0' : 'commercial-ok', name: meta.name, version: content.version, period: content.period,
    source: meta.sourcePageUrl, nameField: plan.nameField, cityField: plan.cityField };
}

/** 動的に選ぶ範囲には固定の配布 URL がないため distribution は付けない。 */
export function datasetJson(meta: GisDatasetMeta, content: GeoSourcePageContent, origin: string) {
  if (!permitsSourceMap(meta,content) || !meta.sourcePageUrl || content.dataId !== meta.dataId || content.version !== meta.latestVersion ||
      getKsjLicensePolicy(meta.license).sourcePublication !== 'public-r2-eligible') return null;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: meta.name + '（国土数値情報・stats47地図）',
    identifier: meta.dataId + '-' + content.version,
    url: origin + '/geo/datasets/' + meta.dataId,
    description: [content.summary, content.period, content.coverage, content.limitations].join(' '),
    creator: { '@type': 'Organization', name: 'stats47', url: origin },
    isBasedOn: { '@type': 'Dataset', name: '国土数値情報（' + meta.name + '）',
      // 入れ子の Dataset にも 50 字以上の description が要る (invalidDatasetDescriptions)
      description: `国土交通省が国土数値情報として公開する「${meta.name}」の原典データ（原典版 ${content.version}）です。${content.period}` +
        'stats47では、この原典の位置・形状と属性を地図で確認できる形式に変換して掲載しています。',
      creator: { '@type': 'Organization', name: '国土交通省' }, url: meta.sourcePageUrl,
      ...(content.rollout.rights==='verified-cc' ? {license:'https://creativecommons.org/licenses/by/4.0/'} :
        content.rollout.rights==='verified-legacy' ? {license:'https://nlftp.mlit.go.jp/ksj/other/agreement_02.html'} : {}) },
    variableMeasured: content.fields.map(field => field.label),
  }).replaceAll('<', '\\u003c');
}
