import { ChartPanel } from '@stats47/components';
import { hrefFor } from '@stats47/data-configs/content/href';
import { getReferenceDataSource } from '@stats47/data-configs/data-source';
import { municipalityLeafName, type CityIndustryLeadersSnapshot } from '@stats47/ranking';

import Link from '@/components/atoms/SiteLink';
import { ChartFooter } from '@/components/charts/ChartFooter';
import { ValueTable } from '@/components/surface';

import { navSurfaceProps } from '@/lib/analytics/events';

const percent = (value: number) => `${value.toLocaleString('ja-JP', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

/** 産業ごとに、働く人に占める割合が高い市区町村を並べる表 (REGION-PROFILE-ROLLOUT-01 F4)。 */
export function CityIndustryLeadersTable({ snapshot }: { snapshot: CityIndustryLeadersSnapshot }) {
  const places = snapshot.industries[0]!.leaders.map((_, index) => index);
  return (
    <ChartPanel
      title="産業ごとに、働く人の割合が高い市区町村"
      description={`${snapshot.yearCode}年・民営事業所の従業者に占める割合`}
      action={
        <ChartFooter
          placement="header"
          source="経済センサス-活動調査"
          sourceLink={getReferenceDataSource('ssds').url}
          annotation={[
            `民営事業所の従業者が${snapshot.minTotalEmployees.toLocaleString('ja-JP')}人以上の${snapshot.cityCount.toLocaleString('ja-JP')}市区町村を比べています。人数の少ない町村は、1つの事業所で割合が大きく変わるためです。`,
            '働く場所（事業所の所在地）で数えています。役所や公立の学校・病院などで働く人と、個人経営の農林漁業は含みません。',
          ]}
        />
      }
    >
      <div {...navSurfaceProps('municipalities_theme')}>
        <ValueTable
          scrollRegion
          ariaLabel="産業ごとに従業者の割合が高い市区町村"
          columns={[
            { key: 'industry', header: '産業', rowHeader: true, className: 'min-w-28' },
            ...places.map((index) => ({ key: `place-${index}`, header: `${index + 1}位`, className: 'min-w-24' })),
            { key: 'national', header: '全国' },
          ]}
          rows={snapshot.industries.map((industry) => ({
            key: industry.industryCode,
            cells: [
              industry.name,
              ...industry.leaders.map((leader) => (
                <span key={leader.areaCode}>
                  <Link
                    href={`${hrefFor('city', { areaCode: leader.prefectureCode, cityCode: leader.areaCode })}#city-industry`}
                    data-nav-label={`city:${leader.areaCode}`}
                  >
                    {municipalityLeafName(leader.areaName)}
                  </Link>
                  <small className="block">{`${leader.areaName.split(/\s+/)[0]} ${percent(leader.sharePercent)}`}</small>
                </span>
              )),
              percent(industry.nationalSharePercent),
            ],
          }))}
        />
      </div>
    </ChartPanel>
  );
}
