import { PREFECTURE_COUNT, prefectureNameOf } from '@stats47/area';
import { ChartPanel } from '@stats47/components';
import { hrefFor } from '@stats47/data-configs/content/href';
import { getReferenceDataSource } from '@stats47/data-configs/data-source';
import { readStatsValues } from '@stats47/stats-r2/readers';

import { ExternalAnchor } from '@/components/atoms/ExternalAnchor';
import Link from '@/components/atoms/SiteLink';
import { ValueTable } from '@/components/surface';

import { readCityFinanceTrend } from '@/features/municipalities/server';

import { financeGuideHref } from '@/config/local-finance-guide';

import { allocationTaxExercise, cityFinanceSummary } from '../lib/finance-exercise';

const ssds = getReferenceDataSource('ssds');
const card = getReferenceDataSource('municipal-settlement-card');

const linkClass = 'text-primary underline-offset-4 hover:underline';
const number = (value: number, digits = 0) => value.toLocaleString('ja-JP', { maximumFractionDigits: digits });

export async function AllocationTaxExercise({ areaCode }: { areaCode: string }) {
  const [amount, population, revenue, share] = await Promise.all([
    readStatsValues('local-allocation-tax-prefecture', 'prefecture'),
    readStatsValues('total-population', 'prefecture'),
    readStatsValues('total-revenue-prefecture', 'prefecture'),
    readStatsValues('local-allocation-tax-ratio-pref-finance', 'prefecture'),
  ]);
  const data = allocationTaxExercise(areaCode, amount?.rows ?? [], population?.rows ?? [], revenue?.rows ?? [], share?.rows ?? []);
  if (!data) return null;
  const { ranks, peer } = data;
  const peerName = peer && prefectureNameOf(peer.code);
  const name = prefectureNameOf(areaCode);


  return (
    <ChartPanel
      id="allocation-tax-exercise"
      className="scroll-mt-16"
      title={`${name}の地方交付税を3通りで比べる`}
      description={`${data.year}年度の都道府県の会計。市区町村が受け取った分は含みません。`}
      footer={<span>{ssds.organization}「<ExternalAnchor className={linkClass} href={ssds.url}>{ssds.label}</ExternalAnchor>」から算出。順位は丸める前の値で比較。1人当たりは比較用の換算額で、個人への給付額とは異なります。</span>}
    >
      <ValueTable
        scrollRegion
        ariaLabel={`${name}の地方交付税の総額と分母別の順位`}
        columns={[
          { key: 'method', header: '比べ方', rowHeader: true },
          { key: 'value', header: name },
          { key: 'rank', header: `${PREFECTURE_COUNT}都道府県中` },
        ]}
        rows={[
          { key: 'total', cells: [<Link key="amount" href={hrefFor('ranking', { rankingKey: 'local-allocation-tax-prefecture' })}>総額</Link>, `${number(data.amount / 100000, 1)}億円`, `${ranks.amount}位`] },
          { key: 'population', cells: ['1人当たり', `${number(data.perCapita)}円`, `${ranks.perCapita}位`] },
          { key: 'share', cells: [<Link key="share" href={hrefFor('ranking', { rankingKey: 'local-allocation-tax-ratio-pref-finance' })}>歳入比</Link>, `${number(data.share, 2)}%`, `${ranks.share}位`] },
        ]}
      />
      <p className="mt-2">
        分母は{data.year}年の人口{number(data.population)}人と、同年度の歳入総額{number(data.revenue / 100000, 1)}億円です。
      </p>
      <details className="my-2">
        <summary className="cursor-pointer text-primary">
          {peer
            ? `${peerName}は総額${number(peer.amount / 100000, 1)}億円です。${name}との順番は1人当たりでも同じですか？`
            : data.amount === 0
              ? `${name}の交付税が0円なら、市区町村も0円でしょうか？`
              : `${name}の歳入100円のうち、交付税は何円ですか？`}
        </summary>
        {peer ? (
          <p className="mt-2">
            順番は逆になります。
            <Link className={linkClass} href={hrefFor('area-theme', { areaCode: peer.code, themeSlug: 'local-finance' }) + '#allocation-tax-exercise'}>
              {peerName}
            </Link>
            の人口は{number(peer.population)}人で、1人当たり{number(peer.perCapita)}円です。
            {name}の総額はそれより{data.amount > peer.amount ? '多くても、人口が多いため1人当たりは少なく' : '少なくても、人口が少ないため1人当たりは多く'}なります。
          </p>
        ) : (
          <p className="mt-2">
            {data.amount === 0
              ? '市区町村はそれぞれ別の決算です。市区町村の歳入で地方交付税の欄を確かめましょう。'
              : `交付税を歳入総額で割って100を掛けると、約${number(data.share, 2)}円です。`}
          </p>
        )}
      </details>
      <Link className={linkClass} href={financeGuideHref(7, areaCode)}>第7講で分母の選び方を学ぶ ›</Link>
    </ChartPanel>
  );
}

export async function CityFinanceSummary({ areaCode }: { areaCode: string }) {
  const trend = await readCityFinanceTrend(areaCode);
  if (!trend || trend.prefectureCode !== areaCode || !trend.years.length) return null;
  const { year, rows, count } = cityFinanceSummary(trend);
  if (!count) return null;
  const name = prefectureNameOf(areaCode);
  const format = (value: number | null, unit: string) => value == null ? '値なし' : number(value, 3) + unit;

  return (
    <ChartPanel
      title={`${name}内の市区町村と全国の中央値`}
      description={`${year}年度の市区町村決算。域内${count}団体のうち、値のある団体を1件ずつ数えています。`}
      footer={<span>{card.organization}「<ExternalAnchor className={linkClass} href={card.url}>{card.label}</ExternalAnchor>」から集計。原表の「―」や未収録の値は除き、0は含めています。</span>}
    >
      <ValueTable
        ariaLabel={`${year}年度の${name}内と全国の市区町村別決算の中央値`}
        scrollRegion
        columns={[
          { key: 'metric', header: '指標', rowHeader: true },
          { key: 'median', header: '域内' },
          { key: 'count', header: '域内の件数' },
          { key: 'national', header: '全国' },
        ]}
        rows={rows.map((row) => ({
          key: row.key,
          cells: [row.label, format(row.median, row.unit), `${row.count}団体`, format(row.national, row.unit)],
        }))}
      />
      <p className="mt-2">人口にかかわらず1団体の重みは同じです。都道府県そのものの決算とは区別して読みます。</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <Link className={linkClass} href={hrefFor('area-theme-cities', { areaCode, themeSlug: 'local-finance' })}>{name}の市区町村を比較する ›</Link>
        <Link className={linkClass} href={financeGuideHref(22, areaCode)}>第22講で比較相手を選ぶ ›</Link>
      </div>
    </ChartPanel>
  );
}
