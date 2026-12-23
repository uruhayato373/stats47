import { describe, expect, it } from 'vitest';
import { CONTENT_NAVIGATION, contentIdFromHref, contentTagIds, resolveContentTag, type ContentLink, type ContentPage } from '../index';
import { selectContentRecommendations, selectNeighborMunicipalityRankings } from '../navigation';

const page = (id: string, kind: string, rankingKeys: string[] = [], published = true): ContentPage => ({ id, kind, key: id.split(':')[1]!, title: id, href: `/${kind}/${id.split(':')[1]}`, published, rankingKeys });

describe('content identity and navigation', () => {
  it('県の特徴には制作手順を自動混入させず、明示した編集関係は尊重する', () => {
    const source = page('area:39000', 'area');
    const guide = { ...page('blog:guide', 'blog', ['manufacturing']), tagIds: ['tag:t-a8cd52d0d273'] };
    const story = page('blog:story', 'blog', ['manufacturing']);
    const context = { sourceId: source.id, kinds: ['blog'], rankingKeys: ['manufacturing'] };
    expect(selectContentRecommendations([source, guide, story], [], context).map(row => row.id)).toEqual(['blog:story']);
    expect(selectContentRecommendations([source, guide], [{ from: source.id, to: guide.id, relation: 'explains' }], context).map(row => row.id)).toEqual(['blog:guide']);
  });
  it('表示名・英語の旧キー・IDを同じタグへ解決し、URLのクエリはIDを変えない', () => {
    expect(contentTagIds(['気候', 'climate', 'tag:climate'])).toEqual(['tag:climate']);
    expect(resolveContentTag('climate')?.key).toBe('気候');
    expect(contentIdFromHref('/tag/%E6%B0%97%E5%80%99')).toBe('tag:climate');
    expect(contentIdFromHref('/ranking/annual-sunshine-duration?year=2024#map')).toBe('ranking:annual-sunshine-duration');
    expect(contentIdFromHref('/areas/39000/climate')).toBe('area-theme:39000:climate');
    expect(contentIdFromHref('/municipalities/themes/population')).toBe('municipality-theme:population');
    expect(contentIdFromHref('/geo/population-land-price/39/overlap')).toBe('geo:population-land-price:39:overlap');
  });
  it('直接の指標一致をタグ一致より先に出し、自分・非公開・重複・無関係な新着を除外する', () => {
    const source = {...page('blog:source', 'blog', ['sunshine']), tagIds:['tag:climate']};
    const direct = page('blog:direct', 'blog', ['sunshine']);
    const tagged = {...page('blog:tagged', 'blog'), tagIds:['tag:climate']};
    const selected = selectContentRecommendations([source, tagged, direct, direct, page('blog:draft','blog',['sunshine'],false), page('blog:latest','blog')], [], {sourceId:source.id,kinds:['blog']});
    expect(selected.map(item=>item.id)).toEqual(['blog:direct','blog:tagged']);
    expect(selected.map(item=>item.relation)).toEqual(['sharedMetric','tag']);
  });
  it('記事が使った非公開ランキングは、古い索引に残っていても出さない', () => {
    const pages = [page('blog:source','blog',['visible','closed']), page('ranking:visible','ranking'), page('ranking:closed','ranking',[],false)];
    expect(selectContentRecommendations(pages, [], {sourceId:'blog:source',kinds:['ranking']}).map(item=>item.id)).toEqual(['ranking:visible']);
  });
  it('Geoの明示的な紐付けは公開対象だけを出し、タグからGeoを推測しない', () => {
    const pages = [page('geo:analysis','geo'),page('blog:explainer','blog'),page('blog:draft','blog',[],false)];
    const links = [{from:'geo:analysis',to:'blog:explainer',relation:'explains' as const},{from:'geo:analysis',to:'blog:draft',relation:'explains' as const}];
    expect(selectContentRecommendations(pages,links,{sourceId:'geo:analysis',kinds:['blog']}).map(item=>item.id)).toEqual(['blog:explainer']);
  });
  it('同点ではその指標に絞った記事を先に出し、多くの指標を使う記事にID順で押し出させない', () => {
    // 2026-10-20 実測: 納豆のランキングに福島・茨城の食文化記事 (指標を多数使う) が並び、納豆そのものの記事が出なかった
    const source = page('ranking:natto', 'ranking');
    const broadA = page('blog:aichi-food-culture', 'blog', ['natto', 'tuna', 'rice', 'miso']);
    const broadB = page('blog:aomori-food-culture', 'blog', ['natto', 'apple', 'rice']);
    const pair = page('blog:natto-vs-weight', 'blog', ['natto', 'weight']);
    const focused = page('blog:natto-east-west', 'blog', ['natto']);
    const selected = selectContentRecommendations([source, broadA, broadB, pair, focused], [], { sourceId: source.id, kinds: ['blog'], limit: 2 });
    expect(selected.map(row => row.id)).toEqual(['blog:natto-east-west', 'blog:natto-vs-weight']);
    // 関係の強さ (一致数) は同点の切り方より優先する
    const both = page('blog:natto-and-tuna', 'blog', ['natto', 'tuna', 'rice', 'miso', 'apple']);
    const multi = selectContentRecommendations([page('blog:src', 'blog', ['natto', 'tuna']), both, focused], [], { sourceId: 'blog:src', kinds: ['blog'] });
    expect(multi[0]?.id).toBe('blog:natto-and-tuna');
  });
  it('都道府県と市区町村の同じ指標を結び、市区町村ランキングにも記事とテーマを出す', () => {
    const prefecture = page('ranking:households', 'ranking');
    const municipality = page('municipality-ranking:households', 'municipality-ranking');
    const theme = page('municipality-theme:households', 'municipality-theme', ['households']);
    const article = page('blog:households-story', 'blog', ['households']);
    const pages = [prefecture, municipality, theme, article];
    const toMunicipality = selectContentRecommendations(pages, [], { sourceId: prefecture.id, kinds: ['municipality-ranking'] });
    expect(toMunicipality.map(row => [row.id, row.relation])).toEqual([['municipality-ranking:households', 'sameMetric']]);
    const fromMunicipality = selectContentRecommendations(pages, [], { sourceId: municipality.id, kinds: ['ranking', 'blog', 'municipality-theme'], limit: 3 });
    expect(fromMunicipality.map(row => [row.id, row.relation])).toEqual([
      ['ranking:households', 'sameMetric'],
      ['blog:households-story', 'explains'],
      ['municipality-theme:households', 'contains'],
    ]);
  });
  it('同点は呼び出し側が並べた種別の順に出す (記事のデータ欄で都道府県版を市区町村版より先に)', () => {
    const pages = [page('blog:src', 'blog', ['households']), page('municipality-ranking:households', 'municipality-ranking'), page('ranking:households', 'ranking')];
    const selected = selectContentRecommendations(pages, [], { sourceId: 'blog:src', kinds: ['ranking', 'municipality-ranking'] });
    expect(selected.map(row => [row.id, row.relation])).toEqual([['ranking:households', 'uses'], ['municipality-ranking:households', 'uses']]);
  });
  it('編集者が navigation.json の links で明示した記事は、同じ関係の自動の候補より先に出す', () => {
    // 2026-10-20 実測: 出生率のランキングに、出生率そのものを扱う fertility-rate-prefecture-gap (指標 2 つ) が
    // 指標 1 つの記事に絞り込みの同点で負けて出なかった (RELATED-ARTICLES-TIEBREAK-01)。指標と記事は data/content/pages/blog.json の実物
    const source = page('ranking:total-fertility-rate', 'ranking');
    const editorial = page('blog:fertility-rate-prefecture-gap', 'blog', ['average-age-of-first-marriage-wife', 'total-fertility-rate']);
    const merged = page('blog:total-fertility-rate', 'blog', ['total-fertility-rate']);
    const line = page('blog:cc-estat-07-birthrate-line', 'blog', ['total-fertility-rate']);
    const fiscal = page('blog:fertility-fiscal-nexus', 'blog', ['fiscal-strength-index-prefecture', 'moving-in-excess-rate-japanese', 'total-fertility-rate']);
    const links = CONTENT_NAVIGATION.links as ContentLink[];
    const context = { sourceId: source.id, kinds: ['blog'], limit: 3 };
    const ids = (pages: ContentPage[]) => selectContentRecommendations(pages, links, context).map(row => row.id);
    expect(ids([source, merged, line, fiscal, editorial])).toEqual([editorial.id, line.id, merged.id]);
    // BLOG-DUPLICATE-AUDIT-01 で total-fertility-rate の記事が 301 で統合された後 (非公開) も先頭に残る
    expect(ids([source, { ...merged, published: false }, line, fiscal, editorial])).toEqual([editorial.id, line.id, fiscal.id]);
    // 加点は関係を変えず、自動の一致と同じ表示名を使う
    expect(selectContentRecommendations([source, editorial], links, context)[0]?.relation).toBe('explains');
  });
  it('明示の加点は navigation.json の編集関係だけに付け、生成された entities の関係には付けない', () => {
    const source = page('ranking:sunshine', 'ranking');
    const generated = page('theme:weather', 'theme', ['sunshine', 'rain']);
    const matched = page('theme:sunshine-only', 'theme', ['sunshine']);
    const links: ContentLink[] = [{ from: source.id, to: generated.id, relation: 'contains' }];
    const context = { sourceId: source.id, kinds: ['theme'] };
    expect(selectContentRecommendations([source, generated, matched], links, context, []).map(row => row.id)).toEqual(['theme:sunshine-only', 'theme:weather']);
    expect(selectContentRecommendations([source, generated, matched], links, context, links).map(row => row.id)).toEqual(['theme:weather', 'theme:sunshine-only']);
  });
  it('同順位は不変IDで並び、件数上限と候補が空の状態を守る', () => {
    const pages = [page('ranking:sunshine','ranking'),page('blog:z','blog',['sunshine']),page('blog:a','blog',['sunshine'])];
    expect(selectContentRecommendations(pages,[],{sourceId:'ranking:sunshine',kinds:['blog'],limit:1})[0]?.id).toBe('blog:a');
    expect(selectContentRecommendations(pages,[],{sourceId:'missing',kinds:['blog']})).toEqual([]);
  });
});

describe('selectNeighborMunicipalityRankings', () => {
  const rankings = ['shipment', 'employees', 'value-added', 'ratio', 'draft', 'population'].map((key) => page(`municipality-ranking:${key}`, 'municipality-ranking', [], key !== 'draft'));
  const pages = [
    ...rankings,
    page('municipality-theme:manufacturing', 'municipality-theme', ['employees', 'shipment', 'draft', 'value-added', 'ratio']),
    page('municipality-theme:economy', 'municipality-theme', ['population', 'shipment', 'employees', 'value-added', 'ratio', 'draft']),
  ];
  const keys = (options: Parameters<typeof selectNeighborMunicipalityRankings>[1]) => selectNeighborMunicipalityRankings(pages, options).map((row) => row.key);

  it('話題の絞られたテーマの近い指標から並べ、足りない分だけ次のテーマで補う。自分と非公開は出さない', () => {
    expect(keys({ rankingKey: 'shipment', limit: 2 })).toEqual(['employees', 'value-added']);
    expect(keys({ rankingKey: 'shipment', limit: 9 })).toEqual(['employees', 'value-added', 'ratio', 'population']);
  });
  it('県内ランキングを公開していない指標は出さず、テーマに無い指標には何も出さない', () => {
    expect(keys({ rankingKey: 'shipment', limit: 2, isAvailable: (key) => key !== 'employees' })).toEqual(['value-added', 'ratio']);
    expect(keys({ rankingKey: 'unknown', limit: 2 })).toEqual([]);
  });
});
