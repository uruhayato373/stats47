import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamageTotal: MetricConfig = {
  "key": "flood-damage-total",
  "title": "水害被害額合計",
  "unit": "百万円",
  "category": "safetyenvironment",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「水害統計調査」",
        "url": "https://www.mlit.go.jp/river/toukei_chousa/kasen/suigaitoukei/index.html"
      },
      "description": "水害統計調査 都道府県別水害被害（表-2）の列AF「被害額」の「合計」（百万円・当年価格）。2014年以前は e-Stat データベース（statsDataId 0003155647）の値、2015年以降は同じ表-2 の年ごとの公表 Excel の値。",
      "estat": {
        "statsDataId": "0003155647",
        "cdCat01": "1400",
        "years": "2006〜2014（この年までは公開中の値をそのまま残す）"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600590",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040302337&fileKind=0",
        "table": "都道府県別水害被害（表-2）。e-Stat 統計コード 00600590 の各年（平成27年〜令和5年）の Excel、シート hyo2",
        "valueColumn": "列AF「被害額」の「合計」（百万円・当年価格）",
        "dataYear": "2015〜2023年（暦年）。2014年以前は e-Stat データベース 0003155647 の値を変えずに維持",
        "accessedAt": "2026-12-14",
        "extraction": "年ごとの表-2 の Excel 9 本（statInfId と SHA-256 は取り込みスクリプトに固定）から、見出し・単位を検査したうえで 47 都道府県の行の該当列を読み、百万円未満（被害額）を四捨五入した整数にする。空欄・「-」・数値でないセルがあれば 0 で埋めず止まる。公開中の 2014 年以前の行（値なしを含む）は変えずに残し、2015〜2023年の行を足す（packages/ops/src/data/ingest-flood-statistics.mjs）。",
        "verification": "各年で 47 県の合計が表-2 の全国の行と一致することを取り込みが毎回検査する。2014年の連続性: 公開中の e-Stat データベースの値を平成26年表-2（Excel）の四捨五入値と 47 県で突き合わせ、47 県中 40 県が一致し、7 県は e-Stat データベースの値が 1〜2 大きい（最大 2 百万円）。平成26年表-2 の全国の合計は令和5年 表-31-1（名目額）の 2014 年と整合。2015〜2023年の表-2 に空欄・「-」は無く、該当のない県は 0 と公表されている（2014年以前は値なしの県がある）。被害額は当年価格（名目）で、令和5年 表-31-1（過去10年間都道府県別水害被害額（名目額））の被害額合計と一致する。",
        "restore": "node --import tsx packages/ops/src/data/ingest-flood-statistics.mjs --stage-dir /tmp/flood-stage --out /tmp/flood-report.json（公開中の 2014 年以前の値と原典の SHA-256 を照合し、2015〜2023年を足す。R2 への反映は external-metric-ingest.yml の ingest: flood-statistics）"
      }
    },
    "displayName": "水害統計調査",
    "url": "https://www.mlit.go.jp/river/toukei_chousa/kasen/suigaitoukei/index.html"
  },
  "supplementalSources": [
    {
      "years": [
        2006,
        2007,
        2008,
        2010,
        2011,
        2012,
        2013,
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003155647",
        "cdCat01": "1400",
        "displayName": "水害統計調査",
        "url": "https://www.mlit.go.jp/river/toukei_chousa/kasen/suigaitoukei/index.html"
      },
      "reason": "2014年以前は e-Stat データベース（statsDataId 0003155647）の値をそのまま公開している。2015年以降は国土交通省の公表 Excel（表-2）から取り込む (2026-12-14)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003155647",
        "cdTab": "0130",
        "cdCat01": "1400",
        "displayName": "水害統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003155647"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "surveyId": "flood-statistics",
  "note": "2014年以前は e-Stat データベース、2015年以降は国土交通省の公表 Excel（表-2）の値。2014年以前は該当する値のない県が値なし（空欄）、2015年以降は 0 と公表されている。年は暦年。市区町村の値は2006〜2014年だけ。",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2006,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "domain": {
      "mode": "zero"
    },
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 0.01,
    "decimalPlaces": 0,
    "displayUnit": "億円"
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "百万円/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003155664",
    "cdTab": "0130",
    "cdCat01": "1800",
    "valueScale": 0.001,
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003155664"
  }
};
