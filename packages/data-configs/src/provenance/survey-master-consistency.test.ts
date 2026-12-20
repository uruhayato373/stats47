import { describe, expect, it } from 'vitest';

import sourceNames from '../../../../data/surveys/master/source-names.json';
import surveysMaster from '../../../../data/surveys/master/surveys.json';
import { METRICS_REGISTRY } from '../registry';
import estatProvenanceJson from '../ssds/estat-provenance.generated.json';
import ssdsProvenanceJson from '../ssds/ssds-provenance.generated.json';
import {
  isSyntheticSurveyId,
  resolveMetricProvenance,
  resolveProvenanceByParams,
} from './resolve-metric-provenance';

/**
 * 調査名の正本は surveys.json。生成 JSON の調査 id は実在し、配信される調査名はマスタの name と一致する。
 * 合成 id (`ssds-src:` / `src:`) は /survey/<id> に着地しないので件数を縮小専用ラチェットで管理する。
 */

/**
 * 合成 id のラチェット (2026-10-26 実測)。**増えたら fail、減ったら定数を下げる** (縮小専用)。
 * 減らし方: 原典を調査マスタ (surveys.master) に足し、対応表 (surveys.source-names) へ写像する。
 *
 * 数えるのは合成 id の種類だけ。合成 id を持つ指標の本数の上限 (157 本) は 2026-11-13 にオーナー決定で廃止した。
 * 既にある出典 (例: NDB オープンデータ) から指標を足すだけで落ち、調査マスタへの登録が済むまで指標を足せなくなるため。
 * 新しい出典 (新しい合成 id) が増えたときは、これまでどおりここで止まる。
 * 行政業務の集計が原典で、対応表の administrativeSources に理由を書いた出典 (消防年報・旅券統計など) は数えない。
 * 統計調査でないので調査マスタへ登録せず、指標に surveyScope: "not-applicable" を書く規約 (survey-linkage-standards.md)。
 */
const MAX_SYNTHETIC_SURVEY_IDS = 44;

const MASTER_NAME = new Map(
  (surveysMaster as Array<{ id: string; name: string }>).map((s) => [s.id, s.name])
);

const ESTAT = estatProvenanceJson as {
  statsDataIdToSurvey: Record<string, { id: string; name: string }>;
};
const SSDS = ssdsProvenanceJson as Record<string, { originalSurveys: { id: string; name: string }[] }>;

function resolveAll() {
  return Object.values(METRICS_REGISTRY).map((metric) => ({
    key: metric.key,
    surveys: resolveMetricProvenance(metric, METRICS_REGISTRY),
  }));
}

describe('生成 provenance ⇄ surveys.json', () => {
  it('estat-provenance の調査 id はすべてマスタに実在し、解決後の名前はマスタの name', () => {
    for (const [statsDataId, survey] of Object.entries(ESTAT.statsDataIdToSurvey)) {
      expect(MASTER_NAME.has(survey.id), `${statsDataId} → ${survey.id}`).toBe(true);
      expect(resolveProvenanceByParams(statsDataId, undefined)).toEqual([
        { id: survey.id, name: MASTER_NAME.get(survey.id) },
      ]);
    }
  });

  it('ssds-provenance の非合成 id はすべてマスタに実在する', () => {
    const missing = Object.values(SSDS)
      .flatMap((entry) => entry.originalSurveys)
      .filter((s) => !isSyntheticSurveyId(s.id) && !MASTER_NAME.has(s.id))
      .map((s) => s.id);
    expect([...new Set(missing)]).toEqual([]);
  });

  it('全 metric の解決結果: 非合成 id の名前はマスタの name と一致する', () => {
    const mismatched = resolveAll().flatMap(({ key, surveys }) =>
      surveys
        .filter((s) => !isSyntheticSurveyId(s.id) && MASTER_NAME.has(s.id))
        .filter((s) => s.name !== MASTER_NAME.get(s.id))
        .map((s) => `${key}: ${s.id} "${s.name}" ≠ "${MASTER_NAME.get(s.id)}"`)
    );
    expect(mismatched).toEqual([]);
  }, 60000);
});

describe('合成 survey id の縮小専用ラチェット', () => {
  it(`合成 id は ${MAX_SYNTHETIC_SURVEY_IDS} 種を超えない (減ったら定数を下げる)`, () => {
    const all = resolveAll();
    const administrative = new Set(Object.keys(sourceNames.administrativeSources ?? {}));
    const ids = new Set(
      all.flatMap(({ surveys }) =>
        surveys.filter((s) => isSyntheticSurveyId(s.id) && !administrative.has(s.name)).map((s) => s.id)
      )
    );
    expect(ids.size, '合成 id が増えた。原典を surveys.json と辞書へ登録する').toBeLessThanOrEqual(
      MAX_SYNTHETIC_SURVEY_IDS
    );
    // 縮小したらラチェットを締める (緩いまま放置すると次の増加を見逃す)
    expect(ids.size, '合成 id が減った。MAX_SYNTHETIC_SURVEY_IDS を下げる').toBe(MAX_SYNTHETIC_SURVEY_IDS);
  }, 60000);
});
