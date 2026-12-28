import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const domesticTravelConsumptionByDestination: MetricConfig = {
  "key": "domestic-travel-consumption-by-destination",
  "title": "日本人旅行者の県内消費額",
  "subtitle": "全目的・宿泊と日帰り",
  "description": "日本人の国内旅行について、訪問先の都道府県で生じた旅行消費額を推計したものです。宿泊旅行と日帰り旅行を含む全目的の参考集計です。",
  "note": "標本調査による訪問先都道府県別の推計で、県ごとに標本数が異なります。観光以外の業務・家事・知人訪問等も含みます。都道府県間交通費を除き、パッケージ料金は訪問地収入分を含みます。県内に残る所得・地域への還元率・経済波及効果を示す値ではありません。旅行前後支出、旅行会社マージン、都道府県間交通費を各県に加算しないため、47県合計は全国の国内旅行消費額と一致しません。その他訪問地支出やパッケージの訪問地収入分は、泊数や地域別の支出水準で配分されます。都道府県別集計は観光庁が2018年から参考値として公表しています。調査では2020年に政府統計共同利用システムによるオンライン回答を導入し、2024年に調査対象者数を1四半期約25,000人から約29,000人へ拡大して手配方法の設問の形式を変えています。年の差にはこれらの変更と標本誤差の影響が含まれる可能性があります。",
  "unit": "億円",
  "category": "tourism",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "displayName": "観光庁「旅行・観光消費動向調査」都道府県別集計",
    "url": "https://www.mlit.go.jp/kankocho/content/002027511.xlsx",
    "config": {
      "source": {
        "name": "観光庁「旅行・観光消費動向調査」都道府県別集計",
        "url": "https://www.mlit.go.jp/kankocho/content/002027511.xlsx"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.mlit.go.jp/kankocho/tokei_hakusyo/shohidoko.html",
        "url": "https://www.mlit.go.jp/kankocho/content/002027511.xlsx",
        "table": "表1-3「都道府県（47区分）別，費目（7区分）別 旅行消費額【全目的】」",
        "valueColumn": "C9:C55（訪問地B列、7費目D:J列。県間交通費の56行を除外）",
        "dataYear": "2018〜2025年（暦年）",
        "accessedAt": "2026-12-25",
        "extraction": "公表ページの【参考】都道府県別集計表を年ごとにSHA固定し (2018年 002027519、2019年 002027517、2020年 002027516、2021年 002027515、2022年 002027514、2023年 002027513、2024年 002027512、2025年 002027511)、ExcelJSで読み、人口区分・全目的・年・単位・訪問県番号と県名を47県照合。C列の公表値を原表精度で保持し、表1-1/1-2の訪問者数・消費単価と7費目を検算。配賦は原典の推計済み値を用い、独自の再配賦はしない。",
        "verification": "2018〜2025年の各年で全47県、欠測・重複なし。7費目合計と訪問者数×単価は原表の丸め許容内。2025年は県別合計195,502.128億円で、全国確報267,845億円とは除外費目が異なり一致を要求しない。調査の変遷は観光庁「旅行・観光消費動向調査」調査の沿革 (https://www.mlit.go.jp/kankocho/content/002021199.pdf、2026-12-25取得)。",
        "restore": "node --import tsx packages/ops/src/themes/ingest-tourism-consumption.mjs --write-local"
      }
    }
  },
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "from": 2018,
    "to": 2025
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "isActive": true
};
