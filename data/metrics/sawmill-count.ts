import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sawmillCount: MetricConfig = {
  "key": "sawmill-count",
  "title": "製材工場数",
  "description": "製材工場数を都道府県別に比較する。",
  "note": "確報。製材用動力7.5kW以上の製材工場。工場数は12月31日現在に操業又は3か月未満休業中の工場、出荷量は1年間に出荷のあった工場の合計。工場所在地別。出荷量は国産材・輸入材の両方を含み、素材生産量の県帰属と異なる。表示単位未満四捨五入。数値0は単位未満を含む。",
  "unit": "工場",
  "category": "agriculture",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "displayName": "農林水産省「令和6年木材需給報告書」",
    "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040431170",
    "config": {
      "source": {
        "name": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040431170"
      },
      "provenance": {
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040431170",
        "table": "f010-06-046",
        "valueColumn": "F列 / 17〜63行",
        "dataYear": "2024",
        "accessedAt": "2026-09-10",
        "sourceSha256": "6c9e36f0765eea479d1c06ec735a813dd8de1c215ba7900505e89348513ac219",
        "extraction": "公式原表のSHAと定義、47県を検証して抽出。原単位の数値を保持。",
        "verification": "全国合計、重複、欠測、表行列、母集団、対象年を決定的に検算。",
        "restore": "node --env-file=apps/web/.env.development --import tsx .claude/scripts/themes/ingest-industry-core.mjs --write-local",
        "sheet": "f010-06-046",
        "column": 6,
        "prefectureRows": [
          17,
          63
        ],
        "nationalRow": 15,
        "releaseStatus": "final",
        "definitionUrl": "https://www.maff.go.jp/j/tokei/kouhyou/mokuzai/gaiyou/"
      }
    }
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217426",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217426"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218382",
        "cdCat01": "001",
        "displayName": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218382"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218358",
        "cdCat01": "001",
        "displayName": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218358"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003121963",
        "cdCat01": "001",
        "displayName": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003121963"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097573",
        "cdCat01": "001",
        "displayName": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097573"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094137",
        "cdCat01": "001",
        "displayName": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094137"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003071203",
        "cdCat01": "001",
        "displayName": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003071203"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003070050",
        "cdCat01": "001",
        "displayName": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003070050"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055366",
        "cdCat01": "001",
        "displayName": "農林水産省「令和6年木材需給報告書」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055366"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004042000",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004042000"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119482",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066022",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066022"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017617",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017617"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001935384",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001935384"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003415786",
        "cdCat01": "100",
        "cdTab": "140",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003415786"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001705260",
        "cdCat03": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001705260"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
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
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234709",
        "cdCat01": "100",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "years": {
    "from": 1960,
    "to": 2024
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true
};
