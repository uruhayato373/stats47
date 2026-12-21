import { NATIONAL_AREA_CODE } from '@stats47/area/area-code';
import { CAPITAL_CITY_SCOPE, PREFECTURE_SCOPE, type RankingValue } from '@stats47/ranking';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';


import { RankingAnswerLine } from '../RankingAnswerLine';

const row = (areaCode: string, areaName: string, value: number | null, rank: number): RankingValue =>
  ({ areaCode, areaName, value, rank, yearCode: '2025', yearName: '2025年', unit: 'kg' }) as RankingValue;

const ITEM = { unit: 'kg', valueDisplay: undefined };

describe('RankingAnswerLine (RANKING-FIRST-VIEW-RELEASE-01)', () => {
  it('年・1位・最下位を表と同じ単位と桁で 1 行に書く', () => {
    const values = [row(NATIONAL_AREA_CODE, '全国', 60, 0), row('07000', '福島市', 75, 1), row('18000', '福井市', 72.82, 2), row('34000', '広島市', 47.24, 3)];
    render(<RankingAnswerLine rankingItem={ITEM} rankingValues={values} areaScope={CAPITAL_CITY_SCOPE} yearName="2025年" />);

    const line = screen.getByText((_, el) => el?.hasAttribute('data-ranking-answer') ?? false);
    // 桁は 3 件の観測値から 1 度だけ決める (75 も 75.00 と書く)。全国の行は順位に含めない
    expect(line).toHaveTextContent('2025年1位 福島市 75.00kg ・ 最下位 広島市 47.24kg');
  });

  it('同率の 1 位は並べて書き、1 件だけ選ばない', () => {
    const values = [row('15000', '新潟県', 10, 1), row('18000', '福井県', 10, 1), row('47000', '沖縄県', 2, 3)];
    render(<RankingAnswerLine rankingItem={ITEM} rankingValues={values} areaScope={PREFECTURE_SCOPE} yearName="2025年" />);

    expect(screen.getByText('新潟県・福井県')).toBeInTheDocument();
  });

  it('値の無い地域は 1 位にも最下位にもしない', () => {
    const values = [row('13000', '東京都', 5, 1), row('01000', '北海道', null, 2), row('27000', '大阪府', 3, 2)];
    render(<RankingAnswerLine rankingItem={ITEM} rankingValues={values} areaScope={PREFECTURE_SCOPE} yearName={null} />);

    expect(screen.getByText('大阪府')).toBeInTheDocument();
    expect(screen.queryByText('北海道')).toBeNull();
  });

  it('順位の付いた値が無いときは何も描かない (空の行を残さない)', () => {
    const { container } = render(
      <RankingAnswerLine rankingItem={ITEM} rankingValues={[row('01000', '北海道', null, 1)]} areaScope={PREFECTURE_SCOPE} yearName="2025年" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('サーバーの描画に含まれる (表示後に現れて地図を押し下げない)', () => {
    const html = renderToString(
      <RankingAnswerLine rankingItem={ITEM} rankingValues={[row('07000', '福島市', 75, 1), row('34000', '広島市', 47, 2)]} areaScope={CAPITAL_CITY_SCOPE} yearName="2025年" />,
    );
    expect(html).toContain('data-ranking-answer');
    expect(html).toContain('福島市');
  });
});
