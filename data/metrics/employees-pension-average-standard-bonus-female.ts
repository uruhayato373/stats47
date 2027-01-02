import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employeesPensionAverageStandardBonusFemale: MetricConfig = {
  "key": "employees-pension-average-standard-bonus-female",
  "title": "会社員の賞与1回当たりの平均額",
  "subtitle": "女性",
  "unit": "円",
  "category": "laborwage",
  "description": "厚生年金に加入して働く女性に支給された賞与（標準賞与額）の、1回当たりの平均額。",
  "note": "厚生年金に加入する事業所のある県で数え、毎年9月1日現在の値。支店の分を本社でまとめて届け出る会社もある。賞与が支給された人だけの平均で、支給の無い人は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「厚生年金保険適用状況調査（業態別・規模別適用状況調）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450464",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "会社員の賞与1回当たりの平均額（女性）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450464",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040440451",
        "table": "統計表（事業所集計）_3-2_都道府県別，賞与支給事業所数・賞与支給延被保険者数及び標準賞与額の１回当たりの平均",
        "valueColumn": "標準賞与額の1回当たりの平均/女子",
        "dataYear": "2013〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450464.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric employees-pension-average-standard-bonus-female --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric employees-pension-average-standard-bonus-female --src-dir /tmp/stats47-estat-files --write-local --out /tmp/employees-pension-average-standard-bonus-female.json"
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
    "from": 2013,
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
