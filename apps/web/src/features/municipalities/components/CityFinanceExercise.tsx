import { ChartPanel } from '@stats47/components';
import { getReferenceDataSource } from '@stats47/data-configs/data-source';

import { ExternalAnchor } from '@/components/atoms/ExternalAnchor';
import Link from '@/components/atoms/SiteLink';

import { financeGuideHref } from '@/config/local-finance-guide';

import type { CityFinanceTrendSnapshot } from '@stats47/ranking';

const card = getReferenceDataSource('municipal-settlement-card');

interface Props {
  areaCode: string;
  cityCode: string;
  cityName: string;
  specialWard: boolean;
  trend: CityFinanceTrendSnapshot | null;
}

/** 市区町村の決算カードを開き、経常収支比率の差を読み取る演習。全国の中央値も同じ年度に合わせる。 */
export function CityFinanceExercise({ areaCode, cityCode, cityName, specialWard, trend }: Props) {
  const key = 'current-balance-ratio-city';
  const index = (trend?.years.length ?? 0) - 1;
  const year = trend?.years[index];
  const city = trend?.prefectureCode === areaCode ? trend.cities[cityCode] : null;
  const own = city?.values[key]?.[index];
  const national = trend?.metrics[key]?.national[index];
  const comparison = own != null && national != null && year != null;
  const difference = comparison ? Math.round((own - national) * 100) / 100 : 0;
  const missingBurden = city && year != null && city.values['future-burden-ratio-city']?.[index] == null;

  return (
    <ChartPanel
      title={`${cityName}の決算カードを読む`}
      headingLevel={2}
      footer={
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-primary">
          <Link href={financeGuideHref(15, areaCode)}>第15講で経常収支比率を学ぶ ›</Link>
          <Link href={financeGuideHref(24, areaCode)}>第24講で決算を読み解く ›</Link>
          <ExternalAnchor href={card.url}>{card.organization}の決算カードを開く ›</ExternalAnchor>
        </div>
      }
    >
      {comparison ? (
        <details>
          <summary className="cursor-pointer text-primary">
            {year}年度の経常収支比率は{own}%です。全国の市区町村の中央値{national}%と何ポイント違いますか？
          </summary>
          <p className="mt-2">
            {difference === 0 ? '全国の中央値と同じです。' : `全国の中央値より${Math.abs(difference)}ポイント${difference > 0 ? '高い' : '低い'}値です。`}
            前年と比べるときは、毎年の経費に充てた一般財源と、毎年入る一般財源などの両方を確かめましょう。
          </p>
        </details>
      ) : (
        <p>決算カードの「経常収支比率」を探し、前年との違いを確かめましょう。</p>
      )}
      {specialWard && <p className="mt-2">特別区の財政力指数と実質収支比率は、このサイトでは未収録です。</p>}
      {missingBurden && <p className="mt-2">{year}年度の将来負担比率に数値がありません。決算カードの「―」は、0%と区別して読みましょう。</p>}
    </ChartPanel>
  );
}
