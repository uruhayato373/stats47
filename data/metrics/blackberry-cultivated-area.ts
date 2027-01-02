import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const blackberryCultivatedArea: MetricConfig = {
  "key": "blackberry-cultivated-area",
  "title": "ブラックベリーの栽培面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "ブラックベリーを育てている畑や園地の面積。",
  "note": "特産果樹を調べる統計で、表に載る県だけの値。載っていない県は、作っていないのか報告が無いのかを区別できない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「特産果樹生産動態等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ブラックベリーの栽培面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040042784",
        "table": "特産果樹生産出荷実績調査_2-2_種類別栽培状況（都道府県）_２） かんきつ類以外の果樹【落葉果樹】",
        "valueColumn": "栽培面積/ha",
        "dataYear": "2004〜2020年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500503.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric blackberry-cultivated-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric blackberry-cultivated-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/blackberry-cultivated-area.json"
      }
    },
    "displayName": "農林水産省「特産果樹生産動態等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503"
  },
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "値のある県が5つ以上ある最後の回が2020年産"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2004, 2005, 2006, 2008, 2009, 2010, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020]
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
  "surveyId": "special-fruit-production-survey",
  "isActive": false
};
