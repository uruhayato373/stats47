import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceCultivatedArea: MetricConfig = {
  "key": "rice-cultivated-area",
  "title": "水稲作付面積",
  "subtitle": "水稲（子実用）の作付面積",
  "unit": "ha",
  "category": "agriculture",
  "note": "農林水産省「作物統計」収穫量累年統計（水稲）の都道府県別の値。年は年産（収穫年の暦年）。水稲（子実用）は青刈り（飼料用米・WCS用稲等）を除く。10a当たり収量・収穫量は1.70mmのふるい目幅で選別した玄米の値で、令和2年産以降も同じ基準の列を使う（令和2年産から生産者が使用するふるい目幅ベースになったのは平年収量・作況指数・平均収量で、本指標の列ではない）。市町村の値は「作物統計」の市町村別データで、2021〜2024年産。作付けの無い市町村と、調査対象が少なく公表されない市町村には値が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「作物統計」収穫量累年統計 水稲（都道府県別）",
        "url": "https://www.maff.go.jp/j/tokei/kouhyou/sakumotu/",
        "license": "公共データ利用規約（第1.0版）(https://www.maff.go.jp/j/use/link.html)。出典を明記しstats47が抽出。e-Statの公開ページは政府標準利用規約（第2.0版）準拠（CC BY互換）。"
      },
      "description": "水稲の収穫量累年統計（都道府県別Excel）の「作付面積（子実用）」の列（ha）。2019〜2025年産の47都道府県。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&toukei=00500215&tstat=000001013427&cycle=0&tclass1=000001032288&tclass2=000001034728&tclass3val=0",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040433915&fileKind=0",
        "table": "収穫量累年統計 水稲（県ごとの.xls。全国 000040433903・北海道 000040433904・沖縄 000040433914・青森 000040433915・岩手〜鹿児島 000040434136〜000040434179）",
        "valueColumn": "「作付面積（子実用）」の列（ha）。令和2年産以降の収穫期のうち「ふるい目幅1.70mmで選別」の列",
        "dataYear": "2019〜2025年産（令和元年産〜令和7年産、2026-03-30公表の確報）",
        "accessedAt": "2026-12-17",
        "extraction": "県ごとの.xls 47本と全国の.xls 1本を取得し、packages/ops/src/open-data/ingest-rice-crop.mjs が見出し行の文言で列を確かめて値を取り出す（SHA-256 を固定）。",
        "verification": "2019年産は差し替え前の公開値（e-Stat 0003418934）と47県すべて一致。各年の47県の合計が全国の行と丸めの範囲で一致し、作付面積×10a当たり収量が収穫量と丸めの範囲で合うことを取り込みが毎回検査する。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-rice-crop.mjs --download <dir> を実行後、--src-dir <dir> --write-local --out /tmp/rice-crop.json（取得物はSHA-256で照合）"
      }
    },
    "displayName": "作物統計調査",
    "url": "https://www.maff.go.jp/j/tokei/kouhyou/sakumotu/"
  },
  "surveyId": "crop-statistics",
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004039028",
    "cdCat02": "1005",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "seq-municipality"
    },
    "displayName": "作物統計調査（市町村別データ）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004039028"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 1958,
    "to": 2025
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "entities": [
        "city"
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001994876",
        "cdCat02": "1005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "seq-municipality"
        },
        "displayName": "作物統計調査（市町村別データ）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001994876"
      },
      "reason": "市町村別の値は1年ごとに別の表で公表される。2021年産の水稲の作付面積。"
    },
    {
      "years": [
        2022
      ],
      "entities": [
        "city"
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111964",
        "cdCat02": "1005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "seq-municipality"
        },
        "displayName": "作物統計調査（市町村別データ）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111964"
      },
      "reason": "市町村別の値は1年ごとに別の表で公表される。2022年産の水稲の作付面積。"
    },
    {
      "years": [
        2023
      ],
      "entities": [
        "city"
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002112120",
        "cdCat02": "1005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "seq-municipality"
        },
        "displayName": "作物統計調査（市町村別データ）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002112120"
      },
      "reason": "市町村別の値は1年ごとに別の表で公表される。2023年産の水稲の作付面積。"
    },
    {
      "years": [
        1958,
        1959,
        1960,
        1961,
        1962,
        1963,
        1964,
        1965,
        1966,
        1967,
        1968,
        1969,
        1970,
        1971,
        1972,
        1973,
        1974,
        1975,
        1976,
        1977,
        1978,
        1979,
        1980,
        1981,
        1982,
        1983,
        1984,
        1985,
        1986,
        1987,
        1988,
        1989,
        1990,
        1991,
        1992,
        1993,
        1994,
        1995,
        1996,
        1997,
        1998,
        1999,
        2000,
        2001,
        2002,
        2003,
        2004,
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001999241",
        "cdCat02": "1001",
        "areaTables": "crop-harvest-paddy-rice",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001999241"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "ha/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "ha/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
