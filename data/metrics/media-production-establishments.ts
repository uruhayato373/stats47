import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const mediaProductionEstablishments: MetricConfig = {
  "key": "media-production-establishments",
  "title": "映像・音声・文字情報制作業の事業所数",
  "description": "映像・音声・文字情報制作業の事業所数を都道府県別に比較します。値は事業所所在地別です。",
  "note": "調査日現在の民営事業所（外国の会社及び法人でない団体を除く）。事業所所在地別で、企業本所所在地別の経理表とは集計単位が異なります。従業者数は男女不詳を含むため男女の既知内訳だけの合計とは一致しません。日本標準産業分類の中分類41を対象とし、文化産業全体や地域GDPではありません。",
  "unit": "事業所",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004005665",
    "cdTab": "102-2021",
    "cdCat01": "41",
    "cdCat02": "0",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004005665"
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218700",
        "cdTab": "004",
        "cdCat02": "09780",
        "cdCat01": "000",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085525",
        "cdTab": "004",
        "cdCat01": "11770",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085525"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "years": [
      2012,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true
};
