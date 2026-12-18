import { render, screen, within, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { PageComponent } from '@/components/stat-charts';

import { DEFAULT_METRIC_PRESENTATION } from '../../../../../../../data/metrics/defaults/presentation';
import { ThemeMetricsDashboard } from '../ThemeMetricsDashboard';

import type { ThemeConfig, ThemeIndicatorData } from '../../types';

/**
 * ThemeMetricsDashboard が KPI をどう描くかの契約。
 *
 * 2026-09-17 に件数契約へ置換: 1 件=SingleMetricCard / 2 件以上=MetricSwitcherPanel /
 * 判定は観測不足フィルタ後の実件数 / テーマ固有分岐なし。
 */

vi.mock('../MetricSwitcherPanel', () => ({
  MetricSwitcherPanel: ({
    metrics,
    title,
    defaultCheckedKeys,
  }: {
    metrics: { metricKey: string; title: string }[];
    title?: string;
    defaultCheckedKeys?: string[];
  }) => (
    <div
      data-testid="switcher-panel"
      data-keys={metrics.map((m) => m.metricKey).join(',')}
      data-metric-titles={metrics.map((m) => m.title).join(',')}
      data-title={title ?? ''}
      data-default={(defaultCheckedKeys ?? []).join(',')}
    />
  ),
}));
vi.mock('../SingleMetricCard', () => ({
  SingleMetricCard: ({
    metric,
    title,
  }: {
    metric: { metricKey: string; title: string; yearName?: string; nationalValue?: number };
    title?: string;
  }) => (
    <div
      data-testid="single-card"
      data-keys={metric.metricKey}
      data-year={metric.yearName}
      data-national={metric.nationalValue}
      data-metric-titles={metric.title}
      data-title={title ?? ''}
    />
  ),
}));
vi.mock('../ThemeDbChartRenderer', () => ({
  ThemeDbChartRenderer: () => <div />,
}));

const { fetchMock } = vi.hoisted(() => ({ fetchMock: vi.fn() }));
vi.mock('../../actions', () => ({
  fetchMetricTimeseriesAction: (...args: unknown[]) => fetchMock(...args),
}));




const METRIC_KEY = 'wage';

/** KPI に採用されるには MIN_VALUES_FOR_KPI (=10) 以上の観測が要る */
function indicatorData(
  title: string,
  unit: string,
  valueCount = 12,
  readerLabel?: string
): ThemeIndicatorData {
  return {
    rankingItem: { title, readerLabel, unit, visualization: { ...DEFAULT_METRIC_PRESENTATION, colorScheme: 'interpolateBlues', colorSchemeType: 'sequential' } },
    rankingValues: Array.from({ length: valueCount }, (_, i) => ({
      areaCode: String(i + 1).padStart(5, '0'),
      value: 100 + i,
      rank: i + 1,
    })),
    nationalSeries: [
      { year: 2020, value: 1 },
      { year: 2021, value: 2 },
    ],
    // 全国のページは公式の全国の値がある指標だけを出す (2026-11-01)。全国の表示を見るテストのために持たせる
    nationalValue: 50,
  } as unknown as ThemeIndicatorData;
}

const indicatorDataMap: Record<string, ThemeIndicatorData> = {
  [METRIC_KEY]: indicatorData('賃金', '円'),
  ratio: indicatorData('有効求人辺率', '倍'),
  telework: indicatorData('テレワーク率', '％'),
  /** 観測 3 件 = MIN_VALUES_FOR_KPI 未満なので KPI に採用されない */
  thin: indicatorData('観測不足', '円', 3),
};

function themeConfig(
  themeKey: string,
  keys: string[] = [METRIC_KEY]
): ThemeConfig {
  return {
    themeKey,
    tabIndicators: keys.map((k) => ({ rankingKey: k, tabLabel: k })),
    defaultRankingKey: keys[0],
  } as unknown as ThemeConfig;
}

function renderDashboard(
  themeKey: string,
  over: Partial<React.ComponentProps<typeof ThemeMetricsDashboard>> = {}
) {
  return render(
    <ThemeMetricsDashboard
      themeConfig={themeConfig(themeKey)}
      indicatorDataMap={indicatorDataMap}
      selectedPrefectureCode={null}
      {...over}
    />
  );
}

function panels() {
  return screen.queryAllByTestId('switcher-panel');
}

function singleCards() {
  return screen.queryAllByTestId('single-card');
}

describe('ThemeMetricsDashboard — KPI の描画', () => {
  it.each([
    'labor-wages',
    'population-dynamics',
    'safety',
    'occupation-salary',
  ])(
    '%s は複数指標で切替パネル・単一指標でカードになる (テーマ別の分岐を持たない)',
    (themeKey) => {
      const { unmount } = renderDashboard(themeKey, {
        themeConfig: themeConfig(themeKey, [METRIC_KEY, 'ratio', 'telework']),
      });
      expect(screen.getByTestId('switcher-panel')).toBeInTheDocument();
      expect(screen.queryByTestId('single-card')).toBeNull();
      unmount();

      renderDashboard(themeKey);
      expect(screen.getByTestId('single-card')).toBeInTheDocument();
      expect(screen.queryByTestId('switcher-panel')).toBeNull();
    }
  );

  it('全国では全国の最新年を示し、県の比較には同じ時点の全国値だけを渡す', () => {
    const data = indicatorData('賃金', '円');
    data.rankingValues[0].yearCode = '2024';
    data.rankingValues[0].yearName = '2024年';
    data.nationalYearName = '2025年';
    data.nationalComparison = { yearCode: '2024', value: 42 };
    const props = { indicatorDataMap: { wage: data } };
    renderDashboard('labor-wages', props);
    expect(screen.getByTestId('single-card')).toHaveAttribute('data-year', '2025年');
    expect(screen.getByTestId('single-card')).toHaveAttribute('data-national', '50');
    cleanup();
    renderDashboard('labor-wages', { ...props, selectedPrefectureCode: '00001' });
    expect(screen.getByTestId('single-card')).toHaveAttribute('data-year', '2024年');
    expect(screen.getByTestId('single-card')).toHaveAttribute('data-national', '42');
    cleanup();
    data.nationalComparison = undefined;
    renderDashboard('labor-wages', { ...props, selectedPrefectureCode: '00001' });
    expect(screen.getByTestId('single-card')).not.toHaveAttribute('data-national');
  });

  it('旧 ChartCard グリッドの導線を描かない (二重表示の復活防止)', () => {
    renderDashboard('population-dynamics');
    // 旧グリッドは各カード footer に /ranking/<key> リンクを持っていた。
    // 現在この導線はパネル内のフッター 1 本だけが担う (パネルは mock 済 = 0 本)
    expect(screen.queryByRole('link', { name: /ランキングを見る/ })).toBeNull();
  });

  it('★KPI の一括全国 fetch を行わない (選択指標だけをパネルが遅延取得する)', () => {
    fetchMock.mockClear();
    renderDashboard('population-dynamics');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("主要指標の重複見出しは読み上げ用だけに残す (県を選んでいなければ全国)", () => {
    renderDashboard('education-culture');
    expect(
      screen.getByRole('heading', { name: '全国の主要指標' })
    ).toHaveClass('sr-only');
  });

  it('カードには tabIndicators 由来の指標が渡る', () => {
    renderDashboard('labor-wages');
    expect(screen.getByTestId('single-card')).toHaveAttribute(
      'data-keys',
      METRIC_KEY
    );
  });

  it('正式指標名ではなく読者向けラベルをカードへ渡す', () => {
    renderDashboard('education-culture', {
      indicatorDataMap: {
        [METRIC_KEY]: indicatorData(
          '日曜大工の行動者率',
          '％',
          12,
          '日曜大工をした人の割合'
        ),
      },
    });
    expect(screen.getByTestId('single-card')).toHaveAttribute(
      'data-metric-titles',
      '日曜大工をした人の割合'
    );
  });
});

describe('ThemeMetricsDashboard — 指標カードの編成 (metricGroups)', () => {
  const THREE = [METRIC_KEY, 'ratio', 'telework'];

  it('metricGroups があればグループ数ぶんのカードに分かれ、件数で種類が決まる', () => {
    render(
      <ThemeMetricsDashboard
        themeConfig={themeConfig('labor-wages', THREE)}
        metricGroups={[
          {
            key: 'level',
            title: '賃金の水準',
            rankingKeys: [METRIC_KEY],
            defaultCheckedKeys: [METRIC_KEY],
          },
          {
            key: 'market',
            title: '労働市場',
            rankingKeys: ['ratio', 'telework'],
            defaultCheckedKeys: ['ratio', 'telework'],
          },
        ]}
        indicatorDataMap={indicatorDataMap}
        selectedPrefectureCode={null}
      />
    );
    const single = singleCards();
    const multi = panels();
    expect(single).toHaveLength(1);
    expect(single[0]).toHaveAttribute('data-title', '賃金の水準');
    expect(single[0]).toHaveAttribute('data-keys', METRIC_KEY);
    expect(multi).toHaveLength(1);
    expect(multi[0]).toHaveAttribute('data-title', '労働市場');
    expect(multi[0]).toHaveAttribute('data-keys', 'ratio,telework');
    expect(multi[0]).toHaveAttribute('data-default', 'ratio,telework');
  });

  it('metricGroups 未定義なら全 KPI を 1 枚に倒す (カタログ未登録テーマを壊さない)', () => {
    render(
      <ThemeMetricsDashboard
        themeConfig={themeConfig('climate', THREE)}
        indicatorDataMap={indicatorDataMap}
        selectedPrefectureCode={null}
      />
    );
    const found = panels();
    expect(found).toHaveLength(1);
    expect(found[0]).toHaveAttribute('data-keys', THREE.join(','));
    // 見出しは section の h2 が言うのでパネル側には渡さない
    expect(found[0]).toHaveAttribute('data-title', '');
    expect(found[0]).toHaveAttribute('data-default', METRIC_KEY);
  });

  it('観測不足で KPI から落ちたキーはグループからも除き、生存 1 件なら SingleMetricCard になる', () => {
    render(
      <ThemeMetricsDashboard
        themeConfig={themeConfig('labor-wages', [METRIC_KEY, 'thin'])}
        metricGroups={[
          {
            key: 'level',
            title: '賃金の水準',
            rankingKeys: [METRIC_KEY, 'thin'],
            defaultCheckedKeys: [METRIC_KEY, 'thin'],
          },
        ]}
        indicatorDataMap={indicatorDataMap}
        selectedPrefectureCode={null}
      />
    );
    expect(panels()).toHaveLength(0);
    const found = singleCards();
    expect(found).toHaveLength(1);
    expect(found[0]).toHaveAttribute('data-keys', METRIC_KEY);
  });

  it('グループの指標が全滅したらそのカードは描かない (空カードを置かない)', () => {
    render(
      <ThemeMetricsDashboard
        themeConfig={themeConfig('labor-wages', [METRIC_KEY, 'thin'])}
        metricGroups={[
          {
            key: 'level',
            title: '賃金の水準',
            rankingKeys: [METRIC_KEY],
            defaultCheckedKeys: [METRIC_KEY],
          },
          {
            key: 'dead',
            title: '観測不足のみ',
            rankingKeys: ['thin'],
            defaultCheckedKeys: ['thin'],
          },
        ]}
        indicatorDataMap={indicatorDataMap}
        selectedPrefectureCode={null}
      />
    );
    const found = singleCards();
    expect(found).toHaveLength(1);
    expect(found[0]).toHaveAttribute('data-title', '賃金の水準');
    expect(panels()).toHaveLength(0);
  });
});

describe('ThemeMetricsDashboard — 連続する 1 指標カードのグリッド化', () => {
  const compactIndicatorDataMap: Record<string, ThemeIndicatorData> = {
    a1: indicatorData('A指標', '円'),
    b1: indicatorData('B指標', '円'),
    c1: indicatorData('C1指標', '円'),
    c2: indicatorData('C2指標', '円'),
    d1: indicatorData('D指標', '円'),
  };

  it('連続する 1 指標カードを compact grid で包み (1 件の run も包む)、順序を保ち、切替パネルは grid の外', () => {
    const { container } = render(
      <ThemeMetricsDashboard
        themeConfig={themeConfig('labor-wages', ['a1', 'b1', 'c1', 'c2', 'd1'])}
        metricGroups={[
          { key: 'a', title: 'A', rankingKeys: ['a1'], defaultCheckedKeys: ['a1'] },
          { key: 'b', title: 'B', rankingKeys: ['b1'], defaultCheckedKeys: ['b1'] },
          {
            key: 'c',
            title: 'C',
            rankingKeys: ['c1', 'c2'],
            defaultCheckedKeys: ['c1', 'c2'],
          },
          { key: 'd', title: 'D', rankingKeys: ['d1'], defaultCheckedKeys: ['d1'] },
        ]}
        indicatorDataMap={compactIndicatorDataMap}
        selectedPrefectureCode={null}
      />
    );

    // DOM 順は metricGroups の定義順 (A, B, C, D) のまま
    const order = [...container.querySelectorAll('[data-testid]')].map((el) =>
      el.getAttribute('data-keys')
    );
    expect(order).toEqual(['a1', 'b1', 'c1,c2', 'd1']);

    // A・B の run と、切替パネルの後の単独の D の run で 2 つ (2026-10-29「幅を 4 列にそろえる」)
    const grids = container.querySelectorAll('[data-theme-panel-grid="compact"]');
    expect(grids).toHaveLength(2);
    const grid = grids[0] as HTMLElement;
    // 数値タイルの格子 (StatTileGrid) で並べる: 列の数は部品が本文の幅で決め (2 / 4 列)、ページは指定しない。
    // 同じ行のカードは同じ高さに伸びる (items-start で縮めると、格子の地 (線の色) がカードの下に見えてしまう)
    expect(grid.querySelector('[data-slot-kind="stat-tile-grid"]')).not.toBeNull();
    const lineGrid = grid.querySelector('[data-slot="panel-grid"]') as HTMLElement;
    expect(lineGrid).toHaveClass('grid', 'gap-px', 'grid-cols-2', '@md:grid-cols-4');
    expect(lineGrid).not.toHaveClass('items-start');
    expect(
      within(grid)
        .getAllByTestId('single-card')
        .map((el) => el.getAttribute('data-keys'))
    ).toEqual(['a1', 'b1']);

    // 切替パネル (C) は grid の外
    expect(grid.contains(screen.getByTestId('switcher-panel'))).toBe(false);
    // 単独の D は A・B と連続しないので別の格子に入る (1 枚でも 4 列の 1 マスの幅にそろえる)
    const dCard = screen
      .getAllByTestId('single-card')
      .find((el) => el.getAttribute('data-keys') === 'd1');
    expect(dCard).toBeDefined();
    expect(grid.contains(dCard!)).toBe(false);
    expect(grids[1].contains(dCard!)).toBe(true);
  });

  it('1 指標カードが 1 枚だけでも数値タイルの格子に入れる (幅を 4 列の 1 マスにそろえる)', () => {
    renderDashboard('labor-wages');
    const grid = document.querySelector('[data-theme-panel-grid="compact"]');
    expect(grid).not.toBeNull();
    expect(grid!.contains(screen.getByTestId('single-card'))).toBe(true);
  });
});

describe('ThemeMetricsDashboard — 未割当チャートのグリッド', () => {
  const minimalChart = (key: string): PageComponent => ({
    componentKey: key,
    componentType: 'line-chart',
    title: key,
    description: null,
    componentProps: {},
    sourceName: null,
    sourceLink: null,
    rankingLink: null,
    gridColumnSpan: 12,
    gridColumnSpanTablet: null,
    gridColumnSpanSm: null,
    dataSource: null,
    section: null,
    sortOrder: 0,
  });

  // 章の図は県のページで描く (全国のページは 47 県の平均になるので出さない。2026-11-01)
  it('1 chart しか無い未割当チャートは 2 列 grid にしない', () => {
    renderDashboard('population-dynamics', {
      selectedPrefectureCode: '13000',
      pageCharts: [minimalChart('only-chart')],
    });
    const grid = document.getElementById('theme-charts');
    expect(grid).not.toBeNull();
    expect(grid?.className).not.toContain('@md:grid-cols-2');
  });

  it('2 chart 以上の未割当チャートは 2 列 grid にする', () => {
    renderDashboard('population-dynamics', {
      selectedPrefectureCode: '13000',
      pageCharts: [minimalChart('chart-a'), minimalChart('chart-b')],
    });
    const grid = document.getElementById('theme-charts');
    expect(grid?.className).toContain('@md:grid-cols-2');
  });
});

describe('ThemeMetricsDashboard — chart編集情報', () => {
  const chart: PageComponent = {
    componentKey: 'test-trend',
    componentType: 'line-chart',
    title: '出生率の推移',
    description: '線の傾きから変化を確認できます。',
    componentProps: {
      annotation: '2020年に系列が接続しません。',
      rankingLinks: [
        { label: '第2指標の定義・ランキング', url: '/ranking/second' },
        { label: '第3指標の定義・ランキング', url: '/ranking/third' },
        { label: '第4指標の定義・ランキング', url: '/ranking/fourth' },
      ],
    },
    sourceName: '人口動態統計',
    sourceLink: null,
    rankingLink: '/ranking/primary',
    gridColumnSpan: 12,
    gridColumnSpanTablet: null,
    gridColumnSpanSm: null,
    dataSource: null,
    section: null,
    sortOrder: 0,
  };

  it('定型文を出さず、固有注釈・全hub・調査導線を見出しのアイコンの Sheet に入れる', async () => {
    const user = userEvent.setup();
    renderDashboard('population-dynamics', {
      selectedPrefectureCode: '13000',
      pageCharts: [chart],
      chartSourceLinks: {
        'test-trend': [
          { label: '人口動態統計', url: '/survey/vital-statistics' },
        ],
      },
    });

    expect(screen.getByRole('region', { name: '出生率の推移' })).toBeVisible();
    expect(screen.queryByText('線の傾きから変化を確認できます。')).toBeNull();
    // 注記は図の周りに文章で置かず、見出しのアイコンから開く Sheet の先頭に入れる (2026-11-01。見本のチャートのカード)
    expect(screen.queryByText('2020年に系列が接続しません。')).toBeNull();
    expect(screen.queryByRole('link', { name: '出典: 人口動態統計' })).toBeNull();
    await user.click(screen.getByRole('button', { name: '出典・指標の定義・読むときの注意' }));
    const sheet = within(await screen.findByRole('dialog'));
    expect(sheet.getByText('2020年に系列が接続しません。')).toBeVisible();
    expect(sheet.getByRole('link', { name: '出典: 人口動態統計' })).toHaveAttribute(
      'href',
      '/survey/vital-statistics'
    );
    expect(sheet.getByRole('link', { name: '指標の定義・ランキング' })).toHaveAttribute('href', '/ranking/primary');
    expect(sheet.getByRole('link', { name: '第2指標の定義・ランキング' })).toBeVisible();
    expect(sheet.getByRole('link', { name: '第3指標の定義・ランキング' })).toBeVisible();
    expect(sheet.getByRole('link', { name: '第4指標の定義・ランキング' })).toBeVisible();
  });

  it('先頭の指標ハブもテーマの短い名前で「〇〇の定義・ランキング」にする', async () => {
    const user = userEvent.setup();
    renderDashboard('population-dynamics', {
      themeConfig: { ...themeConfig('population-dynamics'), tabIndicators: [{ rankingKey: 'primary', tabLabel: '出生数' }] },
      selectedPrefectureCode: '13000',
      pageCharts: [chart],
    });
    await user.click(screen.getByRole('button', { name: /^出典・指標の定義/ }));
    const sheet = within(await screen.findByRole('dialog'));
    expect(sheet.getByRole('link', { name: '出生数の定義・ランキング' })).toHaveAttribute('href', '/ranking/primary');
  });
});

describe('地域ごとに出す指標 (2026-11-01 オーナー決定)', () => {
  it('全国のページは公式の全国の値が無い指標を出さず、県のページでは出す', () => {
    const noNational = { ...indicatorData('賃金', '円'), nationalValue: undefined } as ThemeIndicatorData;
    renderDashboard('labor-wages', { indicatorDataMap: { ...indicatorDataMap, [METRIC_KEY]: noNational } });
    expect(screen.queryByTestId('single-card')).toBeNull();
    cleanup();
    const withTokyo = {
      ...noNational,
      rankingValues: [...noNational.rankingValues, { areaCode: '13000', value: 300, rank: 1 }],
    } as ThemeIndicatorData;
    renderDashboard('labor-wages', { indicatorDataMap: { ...indicatorDataMap, [METRIC_KEY]: withTokyo }, selectedPrefectureCode: '13000' });
    expect(screen.getByTestId('single-card')).toBeInTheDocument();
  });

  it('県のページは、その県の値が無い指標を出さない (値の無いタイルを並べない。2026-11-14)', () => {
    // 見本の観測は 13000 (東京都) の行を持たない
    renderDashboard('labor-wages', { selectedPrefectureCode: '13000' });
    expect(screen.queryByTestId('single-card')).toBeNull();
  });
});

describe('問いごとの章', () => {
  it('指標と埋込を指定した章に置き、残余も脱落させず一度だけ描画する', () => {
    renderDashboard('population-dynamics', {
      sections: [
        { key: 'change', title: '人口はどう変わったか', description: '自然増減と社会増減を確認します。', metricGroupKeys: ['default'], embeddedSectionKeys: ['migration'] },
        { key: 'age', title: '年齢構成はどう変わったか', metricGroupKeys: ['default'], embeddedSectionKeys: ['migration'] },
      ],
      embeddedSections: { migration: <div>人口移動の地図</div>, extra: <div>補足の地図</div> },
    });
    const chapter = screen.getByRole('region', { name: '人口はどう変わったか' });
    expect(chapter).toContainElement(screen.getByTestId('single-card'));
    expect(chapter).toContainElement(screen.getByText('人口移動の地図'));
    expect(screen.getAllByText('人口移動の地図')).toHaveLength(1);
    expect(screen.getByText('補足の地図')).toBeInTheDocument();
  });
});

