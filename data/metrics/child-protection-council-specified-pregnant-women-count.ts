import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childProtectionCouncilSpecifiedPregnantWomenCount: MetricConfig = {
  "key": "child-protection-council-specified-pregnant-women-count",
  "title": "出産前から支援の必要な妊婦（特定妊婦）の登録数",
  "unit": "件",
  "category": "socialsecurity",
  "description": "要保護児童対策地域協議会に年度末に登録されているケースのうち、出産前から支援が特に必要な特定妊婦の数。",
  "note": "市町村が置く要保護児童対策地域協議会に登録されたケースの数で、協議会に登録されない相談は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「子どもを守る地域ネットワーク等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "出産前から支援の必要な妊婦（特定妊婦）の登録数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000028819122",
        "table": "第25表 地域協議会登録ケース数（平成24年度末）－登録ケース数の割合，都道府県別×要保護児童ケース（うち児童虐待、非行、不登校・いじめ、その他）－要支援児童ケース－特定妊婦ケース別",
        "valueColumn": "特定妊婦",
        "dataYear": "2012年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450277 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric child-protection-council-specified-pregnant-women-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric child-protection-council-specified-pregnant-women-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/child-protection-council-specified-pregnant-women-count.json"
      }
    },
    "displayName": "厚生労働省「子どもを守る地域ネットワーク等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277"
  },
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "同じ内容の調査が e-Stat の表計算ファイルに置かれているのは2013年の回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2012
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
  "surveyId": "child-protection-network-survey",
  "isActive": false
};
