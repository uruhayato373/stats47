import data from '../../../../data/municipalities/catalog/survey-expansion.json';

/**
 * 社会・人口統計体系 (SSDS) 以外の調査から足す市区町村指標 (経済センサス・商業統計・国勢調査・住宅・土地統計調査など)。
 * 記録の正本は台帳 `municipalities.survey-expansion` (data/municipalities/catalog/survey-expansion.json + Schema。
 * 判定の基準と、値の取り込み後に公開へ切り替える手順は Schema の description)。`municipality-known-keys.ts` が読む。
 */
export interface MunicipalitySurveyExpansion {
  readonly batches: Readonly<
    Record<string, { readonly status: string; readonly reason?: string; readonly metricKeys: readonly string[] }>
  >;
  /** 束は公開済みでも、値が入らなかった指標 (key → 理由) */
  readonly candidateKeys: Readonly<Record<string, string>>;
  readonly positiveOnlyKeys: readonly string[];
}

export const MUNICIPALITY_SURVEY_EXPANSION: MunicipalitySurveyExpansion = data;
