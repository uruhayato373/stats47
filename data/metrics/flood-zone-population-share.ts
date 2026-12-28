import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodZonePopulationShare: MetricConfig = {
  "key": "flood-zone-population-share",
  "title": "洪水浸水想定区域に住む人口の割合",
  "subtitle": "想定最大規模の浸水想定区域に中心点が入る1kmメッシュの人口 / 総人口",
  "note": "想定最大規模（千年に一度程度の大雨）の区域で、実際に浸水した割合や洪水の起きやすさではない。元の地図は河川管理者から資料の提供を受けられた河川だけを含むため、県の差には作成済みの河川の範囲の差も混ざる。1kmメッシュの中心点で区域の内外を分けており、避難の判断や個別の地点の安全の確認には使えない。市区町村の値は、境をまたぐ区画を中心のある側に数え、人の住む区画が20以上あり、区画から足した人口と国勢調査の差が1割未満の自治体に限る。",
  "description": "国土数値情報の洪水浸水想定区域（想定最大規模）の中に中心点が入る1kmメッシュの人口を、2020年人口（令和2年国勢調査）の1kmメッシュから合計し、総人口で割った割合。2050年の推計人口で計算した値は /geo/population-flood-risk にある。",
  "unit": "%",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 洪水浸水想定区域（1次メッシュ単位）× 1kmメッシュ別将来推計人口（mesh1000r6, R6国政局推計の2020年人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31b-2025.html",
        "license": "A31b: CC BY 4.0 / mesh1000r6: CC BY 4.0",
      },
      "description": "公開中の地域分析 population-flood-risk の県別の集計（exposedPopulation2020 ÷ population2020）から、桁を落とさずに計算する",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh1000r6.html",
        "url": "https://stats47.jp/geo/population-flood-risk",
        "table": "app/geo/population-flood-risk/pref/<県>.json の summary",
        "valueColumn": "exposedPopulation2020 ÷ population2020 × 100",
        "dataYear": "人口: 令和2年(2020)国勢調査 / 区域: manifest.json の inputs に記録した版",
        "accessedAt": "2026-12-17",
        "extraction": "1kmメッシュの中心点が区域のポリゴンに入るかで分ける。区域と一部だけ重なるメッシュの人口は按分しない",
        "verification": "県別の集計を地域分析の公開値（小数第1位）と47県すべてで照合する。人口の合計は県別の途中の値と一致する",
        "restore": "node --import tsx packages/ops/src/data/ingest-flood-zone-population.mjs --write-local --out <report>（市区町村は packages/gis/src/geo-analysis/growth/flood-municipalities.ts のあと ingest-geo-growth-metrics.mjs）",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31b-2025.html",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 2020,
    "to": 2020,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "国土数値情報の区域と国勢調査基準のメッシュ人口を空間結合した派生値で、統計調査そのものの集計表ではないため",
  "isActive": false,
};
