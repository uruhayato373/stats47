import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inPrefectureInheritedSecondResidentialParcelCount: MetricConfig = {
  "key": "in-prefecture-inherited-second-residential-parcel-count",
  "title": "県内にある、相続や贈与で得た自宅以外の宅地の件数",
  "unit": "件",
  "category": "landweather",
  "description": "県内にある宅地などのうち、世帯が相続か贈与で手に入れ、自分の住む家の敷地とは別に所有しているものの件数。",
  "note": "土地のある都道府県で数え、県外に住む世帯が持つ土地も含む。標本調査にもとづく推計値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「世帯土地統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県内にある、相続や贈与で得た自宅以外の宅地の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000040349121",
        "table": "４．宅地など取得状況に関する事項_81_土地の所在地(55区分)，取得方法(5区分)別現住居の敷地以外の宅地などの所有件数",
        "valueColumn": "取得方法(5区分)A/相続・贈与で取得/MethodofAcquisition(5Groups)A/Acquiredbyinheritanceorgrant",
        "dataYear": "2018〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600475.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric in-prefecture-inherited-second-residential-parcel-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric in-prefecture-inherited-second-residential-parcel-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/in-prefecture-inherited-second-residential-parcel-count.json"
      }
    },
    "displayName": "国土交通省「世帯土地統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "この調査の最も新しい回が2023年である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2018, 2023]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "household-land-statistics",
  "isActive": false
};
