import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicAssistanceCaseworkerFillRate: MetricConfig = {
  "key": "public-assistance-caseworker-fill-rate",
  "title": "生活保護の担当職員（ケースワーカー）の充足率",
  "subtitle": "政令市・中核市の分を除く",
  "unit": "％",
  "category": "socialsecurity",
  "description": "社会福祉法が示す標準数に対する、生活保護の現業員（ケースワーカー）の人数の割合。",
  "note": "県の値は指定都市と中核市の福祉事務所を含まない（調査が別に集計している）。中核市になった市は新しい年の値から外れるため、年どうしの増減は比べにくい。100％を超えると標準数より多く配置している。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「福祉事務所人員体制調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "生活保護の担当職員（ケースワーカー）の充足率の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031626540",
        "table": "4_生活保護担当現業員（常勤）の配置人員及び充足率、（総数・郡部・市部）・都道府県－指定都市－中核市別",
        "valueColumn": "総数/充足率",
        "dataYear": "2009〜2016年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450304 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-assistance-caseworker-fill-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-assistance-caseworker-fill-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-assistance-caseworker-fill-rate.json"
      }
    },
    "displayName": "厚生労働省「福祉事務所人員体制調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304"
  },
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "福祉事務所の人員体制の調査は不定期で、e-Stat にある最も新しい回は2016年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2009, 2016]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "welfare-office-staffing-survey",
  "isActive": false
};
