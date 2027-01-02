import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const crushedStoneShipmentOutsidePrefectureWeight: MetricConfig = {
  "key": "crushed-stone-shipment-outside-prefecture-weight",
  "title": "県外へ出荷した砕石の量",
  "unit": "千t",
  "category": "miningindustry",
  "description": "県内の事業所が1年間に生産して、県外へ出荷した砕石の重さ。",
  "note": "砕石の事業所への調査から推計した値。事業所が少ない県は数字が伏せられ、値が無い。2011年と2017年に集計のしかたが変わり、その前後には数％ほどの差がある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「砕石等動態統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550600",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県外へ出荷した砕石の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550600",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031946147",
        "table": "平成31年(令和元年）砕石等統計年報_調査結果",
        "valueColumn": "(5)砕石の都道府県別生産・出荷(年計)/出荷計/県外/-",
        "dataYear": "2007〜2019年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550600 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric crushed-stone-shipment-outside-prefecture-weight --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric crushed-stone-shipment-outside-prefecture-weight --src-dir /tmp/stats47-estat-files --write-local --out /tmp/crushed-stone-shipment-outside-prefecture-weight.json"
      }
    },
    "displayName": "経済産業省「砕石等動態統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550600"
  },
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "年ごとの県別の表は、e-Stat では2019年の年報が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2019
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
  "surveyId": "crushed-stone-statistics",
  "isActive": false
};
