import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childRearingSupportVisitMunicipalityRate: MetricConfig = {
  "key": "child-rearing-support-visit-municipality-rate",
  "title": "養育支援訪問を行う市町村の割合",
  "unit": "％",
  "category": "socialsecurity",
  "description": "市町村のうち、養育支援訪問事業を行っている市町村の割合。",
  "note": "4月1日時点の割合。母子保健法による訪問など別の事業で対応している市町村もある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「子どもを守る地域ネットワーク等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "養育支援訪問を行う市町村の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000028831604",
        "table": "第61表 市町村数（平成25年４月１日）－市町村の割合，都道府県別×養育支援訪問事業実施の有無別×無の場合の理由（複数回答）別",
        "valueColumn": "養育支援訪問事業を実施",
        "dataYear": "2013年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450277 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric child-rearing-support-visit-municipality-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric child-rearing-support-visit-municipality-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/child-rearing-support-visit-municipality-rate.json"
      }
    },
    "displayName": "厚生労働省「子どもを守る地域ネットワーク等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277"
  },
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "同じ内容の調査が e-Stat の表計算ファイルに置かれているのは2013年の回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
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
  "surveyId": "child-protection-network-survey",
  "isActive": false
};
