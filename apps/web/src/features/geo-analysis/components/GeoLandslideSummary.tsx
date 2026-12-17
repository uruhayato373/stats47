'use client';

import { Button } from '@stats47/components/atoms/ui/button';
import { hrefFor } from '@stats47/data-configs/content/href';
import { LANDSLIDE_EXPOSURE_SOURCE as S } from '@stats47/data-configs/theme-catalog';
import {
  landslideNationalValues,
  type GeoAnalysisSnapshot,
} from '@stats47/gis';

import Link from '@/components/atoms/SiteLink';
import { ChartFooter } from '@/components/charts/ChartFooter';
import { SectionHeader } from '@/components/section';
import { SurfaceSection, ValueTable } from '@/components/surface';

import { navSurfaceProps } from '@/lib/analytics/events';

import { toGeoReaderTerms } from '../lib/geo-cross-analysis';

const number = (n: number | null | undefined) =>
  typeof n === 'number'
    ? n.toLocaleString('ja-JP', { maximumFractionDigits: 0 })
    : '対象外';
export function GeoLandslideSummary({
  snapshot,
  selectedAreaCode,
  regionOnly = false,
  onSelectArea,
}: {
  snapshot: GeoAnalysisSnapshot;
  selectedAreaCode?: string | null;
  /** テーマのページでは今の地域 (選んだ県、無ければ全国) の行だけを出す。47 都道府県を並べる表はランキングと Geo の分析ページ (2026-10-31) */
  regionOnly?: boolean;
  onSelectArea?: (code: string, name: string) => void;
}) {
  const selected = snapshot.rows.find((r) => r.areaCode === selectedAreaCode),
    rows = [...snapshot.rows].sort((a, b) =>
      a.areaCode.localeCompare(b.areaCode)
    );
  const national = {
    areaCode: 'all',
    areaName: '対象46県計（京都府除外）',
    values: landslideNationalValues(snapshot.rows),
  };
  const shown = selected ? [selected] : regionOnly ? [national] : [national, ...rows];
  const sources = [S.a33, S.population, S.facilities].map((s) => ({ label: s.title, url: s.pageUrl }));
  // 台帳の注記は定義の SHA に含まれるので書き換えず、画面に出すときに読者向けの語へ直す
  const notes = S.notes.map(toGeoReaderTerms);
  const prefectureNotes = S.prefectures
    .filter((p) => !selected || p.areaCode === selected.areaCode)
    .map((p) => `${p.areaName}の区域データの時点：${p.dataDate}。${p.attribution} ${p.conditions}`);
  return (
    <SurfaceSection data-landslide-summary>
      <SectionHeader
        title={
          selected
            ? `${selected.areaName}の指定区域面と人口・公共施設`
            : '土砂災害の指定区域面と人口・公共施設'
        }
        // テーマの章は注記と出典を見出しの右の Sheet へ寄せる (ほかの章と同じ形)。Geo の分析ページは本文に残す
        action={
          regionOnly ? (
            <ChartFooter placement="header" sourceLinks={sources} annotation={[...notes, ...prefectureNotes]} />
          ) : undefined
        }
        hideRule
      />
      <p className="text-sm text-muted-foreground">
        土砂災害の指定区域（2025年度版）の中に、250m四方の区画の中心が入る人口（2020年）と、公共施設の地点（2022年）を数えています。
      </p>
      {selected?.areaCode === '26000' ? (
        <p role="status" className="mt-3 text-sm">
          京都府は、国土数値情報の土砂災害警戒区域データを商用のサイトで使えないため、集計の対象外です。人口・施設の曝露が0という意味ではありません。
        </p>
      ) : null}
      <div
        className="mt-4 min-w-0 overflow-x-auto"
        tabIndex={0}
        aria-label="人口と施設の表。横方向にスクロールできます"
      >
        <ValueTable
          className="whitespace-nowrap"
          scrollRegion
          ariaLabel="指定区域面と人口・公共施設の県別集計"
          columns={[
            { key: 'area', header: '地域', rowHeader: true, className: 'whitespace-nowrap!' },
            {
              key: 'exposed',
              header: (
                <>
                  区域面の和集合
                  <br />
                  中心人口（人）
                </>
              ),
            },
            { key: 'population', header: '人口分母（人）' },
            { key: 'share', header: '割合' },
            {
              key: 'administrative',
              header: (
                <>
                  市町村役場等
                  <br />
                  区域内／全体
                </>
              ),
            },
            {
              key: 'meeting',
              header: (
                <>
                  公的集会施設
                  <br />
                  区域内／全体
                </>
              ),
            },
          ]}
          rows={shown.map((r) => {
            const v = r.values,
              share =
                typeof v.exposedCenterPopulation === 'number' &&
                typeof v.population2020 === 'number' &&
                v.population2020 > 0
                  ? (v.exposedCenterPopulation / v.population2020) * 100
                  : null;
            return {
              key: r.areaCode,
              attrs: { 'data-area-code': r.areaCode },
              cells: [
                onSelectArea && r.areaCode !== 'all' ? (
                  <Button
                    key="area"
                    variant="link"
                    className="p-0!"
                    onClick={() => onSelectArea(r.areaCode, r.areaName)}
                  >
                    {r.areaName}
                  </Button>
                ) : (
                  r.areaName
                ),
                number(v.exposedCenterPopulation),
                number(v.population2020),
                share === null ? '対象外' : `${share.toFixed(2)}%`,
                r.areaCode === '26000'
                  ? '対象外'
                  : `${number(v.exposedAdministrativeFacilities)}／${number(v.administrativeFacilities)}`,
                r.areaCode === '26000'
                  ? '対象外'
                  : `${number(v.exposedMeetingFacilities)}／${number(v.meetingFacilities)}`,
              ],
            };
          })}
        />
      </div>
      {selected && selected.areaCode !== '26000' ? (
        <p className="mt-3 text-xs text-muted-foreground">
          警戒区域面の中心人口 {number(selected.values.warningCenterPopulation)}{' '}
          人／特別警戒区域面の中心人口{' '}
          {number(selected.values.specialCenterPopulation)}{' '}
          人。重複するため合算できません。
        </p>
      ) : null}
      {!regionOnly && (
        <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
          {notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap gap-3 text-sm">
        {!regionOnly &&
          sources.map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              {s.label}
            </a>
          ))}
        <Link href={hrefFor('geo', { analysisSlug: S.slug })} className="text-primary underline" {...navSurfaceProps('geo_evidence')}>
          計算入力・県別途中データ・合計の検算を確認
        </Link>
      </div>
      {!regionOnly && (
        <div className="mt-4 space-y-2 text-xs text-muted-foreground">
          {prefectureNotes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      )}
    </SurfaceSection>
  );
}
