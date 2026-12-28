import fs from 'node:fs';
import path from 'node:path';

import { PREFECTURE_SCOPE, type CityDatabookSnapshot, type CityProfileSnapshot, type RankingItem, type RankingValue } from '@stats47/ranking';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_METRIC_PRESENTATION } from '../../../../data/metrics/defaults/presentation';
import AreaCodeLayout from '../app/areas/[areaCode]/layout';
import { CityDatabookView } from '../features/area-profile/components/CityDatabookView';
import { CityProfileSections } from '../features/area-profile/components/CityProfileSections';
import { RelatedContentNavigation } from '../features/content-navigation/RelatedContentNavigation';
import { RankingVisualizationSection } from '../features/ranking/components/RankingKeyPage/RankingVisualizationSection';
import { RankingThemeLinks } from '../features/ranking/components/RankingSidebar/RankingThemeLinks';
import { ThemePrefectureProvider } from '../features/theme-dashboard/components/ThemePrefectureContext';
import { writeThemePrefecturePreference } from '../features/theme-dashboard/lib/theme-prefecture-preference';
import { RememberViewedPrefecture } from '../features/theme-dashboard/region-memory';
import { municipalityMetricHref, municipalityThemeHrefInPrefecture } from '../lib/municipality-scope-href';

/**
 * 守る意図: テーマ・県・市区町村・ランキングを行き来しても、見ていた県が消えない (GROWTH-QUEUE B3・2026-12-26)。
 * 県の条件はパス (県内のページ) か Cookie で持ち、リンクのクエリには載せない。
 */

vi.mock('../features/ranking/components/RankingMapChart/RankingMapChartClient', () => ({
  RankingMapChartClient: ({ selectedPrefectureCode }: { selectedPrefectureCode?: string | null }) => (
    <div data-testid="map" data-selected={selectedPrefectureCode ?? ''} />
  ),
}));

vi.mock('../features/content-navigation/server', () => ({
  readRankingRelatedArticles: async () => [],
  readContentRecommendations: async () => [
    { id: 'theme:labor-wages', kind: 'theme', key: 'labor-wages', title: '労働・賃金', href: '/themes/labor-wages', published: true, relation: 'same-metric', reason: '' },
  ],
}));

const COOKIE = 'preferred-prefecture';
const VIEWED = 'viewed-prefecture';
const hrefs = (container: HTMLElement) => [...container.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '');

afterEach(() => {
  window.sessionStorage.clear();
  document.cookie = `${COOKIE}=;max-age=0;path=/`;
  window.history.replaceState(null, '', '/');
});

describe('市区町村の行き先', () => {
  it('県内ランキングがある指標は県内へ、無い指標は全国版へ', () => {
    expect(municipalityMetricHref('total-population', '28000')).toBe('/municipalities/ranking/total-population/28000');
    expect(municipalityMetricHref('no-such-metric', '28000')).toBe('/municipalities/ranking/no-such-metric');
  });

  it('分野は県内の市区町村を比べるページへ (市区町村テーマの slug でも対応する県テーマへ寄せる)', () => {
    expect(municipalityThemeHrefInPrefecture('labor', '28000')).toBe('/areas/28000/labor-wages/cities');
    expect(municipalityThemeHrefInPrefecture('households', '28000')).toBe('/areas/28000/population-dynamics/cities');
  });
});

describe('市区町村のページ', () => {
  const metric = {
    rankingKey: 'total-population',
    label: '総人口',
    value: 500000,
    unit: '人',
    yearName: '2020年',
    nationalRank: 40,
    nationalCount: 1741,
    prefectureRank: 4,
    prefectureCount: 49,
  };
  const databook = {
    areaCode: '28204',
    prefectureCode: '28000',
    metrics: { 'total-population': metric },
    headlineKeys: ['total-population'],
    sections: [{ themeSlug: 'population', title: '人口', metricKeys: ['total-population'] }],
    neighbors: [],
  } as unknown as CityDatabookSnapshot;

  it('指標と分野のリンクが全国版に落ちない', () => {
    const { container } = render(<CityDatabookView databook={databook} cityShortName="西宮市" prefName="兵庫県" />);
    const links = hrefs(container);
    expect(links.filter((href) => href === '/municipalities/ranking/total-population/28000').length).toBeGreaterThan(1);
    expect(links).not.toContain('/municipalities/ranking/total-population');
    expect(links.filter((href) => href.startsWith('/municipalities/themes/'))).toEqual([]);
    expect(links).toContain('/areas/28000/population-dynamics/cities');
    expect(links.filter((href) => href.includes('?'))).toEqual([]);
  });

  it('産業の表のリンクも県内ランキングへ', () => {
    const profile = {
      population: null,
      industry: {
        yearCode: '2021',
        totalEmployees: 100,
        industries: [{ industryCode: 'A', name: '総人口の行', rankingKey: 'total-population', employees: 10, sharePercent: 10, nationalSharePercent: 9 }],
      },
    } as unknown as CityProfileSnapshot;
    const { container } = render(<CityProfileSections profile={profile} cityShortName="西宮市" prefectureCode="28000" />);
    expect(hrefs(container)).toContain('/municipalities/ranking/total-population/28000');
    expect(hrefs(container)).not.toContain('/municipalities/ranking/total-population');
  });
});

describe('見ていた県を覚える', () => {
  it('県のページを開くと覚える。県でないコードは覚えない', () => {
    render(<RememberViewedPrefecture areaCode="13000" />);
    expect(window.sessionStorage.getItem(VIEWED)).toBe('13000');
    render(<RememberViewedPrefecture areaCode="13101" />);
    expect(window.sessionStorage.getItem(VIEWED)).toBe('13000');
  });

  it('見ただけでは、テーマのページを転送する Cookie を書かず、選んだ県も上書きしない', () => {
    render(<RememberViewedPrefecture areaCode="13000" />);
    expect(document.cookie).not.toContain(COOKIE);
    document.cookie = `${COOKIE}=28000;path=/`;
    render(<RememberViewedPrefecture areaCode="01000" />);
    expect(document.cookie).toContain(`${COOKIE}=28000`);
  });

  it('テーマで県か全国を選び直すと、前に見ていた県は使わない', () => {
    render(<RememberViewedPrefecture areaCode="13000" />);
    writeThemePrefecturePreference(null);
    expect(window.sessionStorage.getItem(VIEWED)).toBeNull();
  });

  it('県の下のページは layout が覚える。県内ランキングのページも覚える', async () => {
    render(await AreaCodeLayout({ children: null, params: Promise.resolve({ areaCode: '01000' }) }));
    expect(window.sessionStorage.getItem(VIEWED)).toBe('01000');
    const source = fs.readFileSync(path.resolve(__dirname, '../app/municipalities/ranking/[rankingKey]/[prefCode]/page.tsx'), 'utf8');
    expect(source).toContain('<RememberViewedPrefecture areaCode={prefecture.prefCode} />');
  });

  it('市区町村×テーマのページから、同じ市区町村のページへ戻る入口がある', () => {
    const source = fs.readFileSync(path.resolve(__dirname, '../app/areas/[areaCode]/cities/[cityCode]/[themeSlug]/page.tsx'), 'utf8');
    expect(source).toContain("<Link href={hrefFor('city', { areaCode, cityCode })}");
  });

  it('利用者が選んでいない既定の県は覚えない', () => {
    render(<ThemePrefectureProvider initialAreaCode="28000" rememberInitial={false}>x</ThemePrefectureProvider>);
    expect(document.cookie).not.toContain(COOKIE);
  });
});

describe('ランキングからテーマへ', () => {
  it('テーマの中の、見ていた指標の場所へ着く (クエリは足さない)', async () => {
    const element = RankingThemeLinks({ rankingKey: 'minimum-wage-by-region' });
    const { container } = render(await RelatedContentNavigation(element.props));
    expect(hrefs(container)).toContain('/themes/labor-wages#theme-labor-wages-panel-minimum-wage');
  });
});

describe('ランキングのページ', () => {
  const item = {
    rankingKey: 'total-population',
    title: '総人口',
    unit: '人',
    areaType: 'prefecture',
    visualization: { ...DEFAULT_METRIC_PRESENTATION },
  } as unknown as RankingItem;
  const values = [
    { areaCode: '13000', areaName: '東京都', value: 300, rank: 1, unit: '人' },
    { areaCode: '28000', areaName: '兵庫県', value: 200, rank: 2, unit: '人' },
  ] as unknown as RankingValue[];
  const renderSection = () =>
    render(
      <RankingVisualizationSection
        rankingItem={item}
        activeRankingItem={item}
        rankingValues={values}
        areaType="prefecture"
        areaScope={PREFECTURE_SCOPE}
      />
    );

  it('覚えている県を地図で強調し、順位のボタンから詳細を開ける', () => {
    document.cookie = `${COOKIE}=28000;path=/`;
    renderSection();
    expect(screen.getByTestId('map').getAttribute('data-selected')).toBe('28000');
    fireEvent.click(screen.getByRole('button', { name: '兵庫県は2位。詳細を開く' }));
    expect(window.location.search).toBe('?pref=28');
  });

  it('このタブで見た県を、テーマで選んだ県より先に使う', () => {
    document.cookie = `${COOKIE}=28000;path=/`;
    window.sessionStorage.setItem(VIEWED, '13000');
    renderSection();
    expect(screen.getByTestId('map').getAttribute('data-selected')).toBe('13000');
  });

  it('覚えていなければ何も足さない', () => {
    renderSection();
    expect(screen.queryByRole('button', { name: /位。詳細を開く/ })).toBeNull();
    expect(screen.getByTestId('map').getAttribute('data-selected')).toBe('');
  });
});
