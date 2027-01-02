import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const freeLowCostElderlyFacilityCount: MetricConfig = {
  "key": "free-low-cost-elderly-facility-count",
  "title": "利用料を減免する介護老人保健施設の数",
  "unit": "施設",
  "category": "socialsecurity",
  "description": "生計が困難な人に無料または低額の利用料でサービスを提供する事業を実施している介護老人保健施設の数。",
  "note": "2017年度までの実績である。実施の届け出をした施設の数。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「無料低額診療事業等に係る実施状況の報告」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450303",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "利用料を減免する介護老人保健施設の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450303",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031816616",
        "table": "平成30年度無料低額診療事業等に係る実施状況の報告（平成29年度実績）",
        "valueColumn": "無料低額老健事業/実施/施設数/人",
        "dataYear": "2015〜2017年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450303.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric free-low-cost-elderly-facility-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric free-low-cost-elderly-facility-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/free-low-cost-elderly-facility-count.json"
      }
    },
    "displayName": "厚生労働省「無料低額診療事業等に係る実施状況の報告」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450303"
  },
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "2018年度の実績からは指定都市と中核市を県と別に数える表に変わり、県全体の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2017
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "free-low-cost-medical-service-report",
  "isActive": false
};
