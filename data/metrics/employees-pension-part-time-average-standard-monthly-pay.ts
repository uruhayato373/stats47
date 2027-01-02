import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employeesPensionPartTimeAverageStandardMonthlyPay: MetricConfig = {
  "key": "employees-pension-part-time-average-standard-monthly-pay",
  "title": "厚生年金に加入する短時間労働者の平均月収",
  "unit": "円",
  "category": "laborwage",
  "description": "厚生年金に加入して働く短時間労働者の標準報酬月額の平均。",
  "note": "厚生年金に加入する事業所のある県で数え、毎年9月1日現在の値。支店の分を本社でまとめて届け出る会社もある。短時間労働者は、週20時間以上などの条件を満たして厚生年金に加入するパートなどの人である。加入の対象になる会社の規模は2022年10月と2024年10月に広がった。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「厚生年金保険適用状況調査（業態別・規模別適用状況調）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450464",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "厚生年金に加入する短時間労働者の平均月収の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450464",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040440463",
        "table": "統計表（事業所集計）_11-1_都道府県別，事業所数・被保険者数及び標準報酬月額の平均《短時間労働者(再掲)》",
        "valueColumn": "標準報酬月額の平均/計",
        "dataYear": "2017〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450464.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric employees-pension-part-time-average-standard-monthly-pay --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric employees-pension-part-time-average-standard-monthly-pay --src-dir /tmp/stats47-estat-files --write-local --out /tmp/employees-pension-part-time-average-standard-monthly-pay.json"
      }
    },
    "displayName": "厚生労働省「厚生年金保険適用状況調査（業態別・規模別適用状況調）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450464"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の統計表は、2025年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "employees-pension-covered-establishment-survey",
  "isActive": false
};
