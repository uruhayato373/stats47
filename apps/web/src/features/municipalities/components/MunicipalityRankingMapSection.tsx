import { lookupArea, to2DigitPrefCode } from '@stats47/area';
import { hrefFor } from '@stats47/data-configs/content/href';
import { municipalityLeafName } from '@stats47/ranking';

import { SectionHeader } from '@/components/section';

import { UrlPolicy } from '@/lib/url-policy';

import { MunicipalityNationalMap } from './MunicipalityNationalMap';

import type { MunicipalityRankingValue } from '@stats47/ranking/types';
import type { MetricPresentation } from '@stats47/types';

interface Props {
  /** 指標の名前 (地図の読み上げ用の名前に使う) */
  title?: string;
  visualization: MetricPresentation;
  unit: string;
  /** 表と同じ小数桁 (凡例の境界値をこの桁で丸める) */
  decimalPlaces: number;
  /** 5 桁の都道府県コード  */
  prefectureCode: string;
  values: readonly MunicipalityRankingValue[];
}

/** 島しょ部を地図に描かない都道府県 (小笠原が 1,000km 南にあり、含めると本土が極小になる。表には出す) */
const TOKYO_CODE = '13000';

/**
 * 県別ページの県内コロプレス。形データは HTML に載せず、地図が画面に入る前にブラウザが読む
 * (CF-CPU-FOLLOWUP-01。サーバーで読むと、描画ごとに形を組み立てて HTML に埋め込み、取得の失敗も ISR が保存する)。
 * 形は /api/mf-topo が WardMode の merged で返す: 政令指定都市は市全体・特別区は区ごとで、値の単位と同じ。
 */
export function MunicipalityRankingMapSection({
  title,
  visualization,
  unit,
  decimalPlaces,
  prefectureCode,
  values,
}: Props) {
  const rows = values.filter((v) => v.prefectureCode === prefectureCode);
  if (rows.length === 0) return null;

  const prefName = lookupArea(prefectureCode)?.areaName ?? '';

  const hrefByCode: Record<string, string> = {};
  for (const row of rows) {
    if (UrlPolicy.city.isIndexable(row.prefectureCode, row.areaCode)) {
      hrefByCode[row.areaCode] =
        hrefFor('city', { areaCode: row.prefectureCode, cityCode: row.areaCode });
    }
  }

  return (
    <section aria-label={`${prefName}の分布地図`} className="mt-5">
      <SectionHeader title={`${prefName}の分布地図`} hideRule className="mb-0" />
      <div className="mt-2 border border-border p-2">
        {/* 地図は全国版・都道府県のランキングと同じ部品で描く。島嶼部は範囲の計算から外し、押すと市区町村のページへ (2026-10-30) */}
        <div className="h-[420px]">
          <MunicipalityNationalMap
            title={title ?? `${prefName}の分布`}
            visualization={visualization}
            unit={unit}
            decimalPlaces={decimalPlaces}
            values={rows.map((row) => ({
              areaCode: row.areaCode,
              areaName: municipalityLeafName(row.areaName),
              value: row.value,
            }))}
            topologyPath={`/api/mf-topo/${to2DigitPrefCode(prefectureCode)}`}
            areaHrefs={hrefByCode}
            navSurface="municipalities_map"
          />
        </div>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        政令指定都市は市単位で表示しています。灰色は比較対象外
        (データなし) の地域です。
        {prefectureCode === TOKYO_CODE
          ? '島嶼部は地図に表示していません (値は表で確認できます)。'
          : ''}
      </p>
    </section>
  );
}
