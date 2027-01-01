import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const nonregularJobChangeWishRate: MetricConfig = {
  key: 'nonregular-job-change-wish-rate',
  title: '非正規雇用者の転職希望割合',
  subtitle: '現在の仕事を辞めて他の仕事を希望',
  description:
    '非正規の職員・従業員総数に占める、現在の仕事を辞めて別の仕事へ移ることを希望する人の割合。',
  note: "調査年の10月1日現在の就業構造基本調査。居住地別の15歳以上、男女計、非正規の職員・従業員が対象。会社などの役員を含まない。継続・追加・転職・休止の希望は別区分で、継続希望は現在の仕事を続けながら他の仕事も希望する追加就業希望者を含まない。希望意識であって、その後の転職実績や雇用継続の保証ではない。標本調査の推計値で、総数と希望4区分の差は不詳と丸めを含む残差として保持する。 割合は転職希望者÷非正規の職員・従業員総数×100。分母には希望不詳を含む。",
  unit: '％',
  category: 'laborwage',
  source: {
    kind: 'estat',
    statsDataId: '0004008518',
    cdTab: '001-2022',
    cdCat01: '0',
    cdCat02: '00',
    cdCat04: '222',
    displayName: '就業構造基本調査',
    url: 'https://www.e-stat.go.jp/dbview?sid=0004008518',
    axisRatio: {
      axis: 'cat03',
      numeratorCodes: ['3'],
      denominatorCodes: ['0'],
    },
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222830",
        "cdTab": "001-2017",
        "cdCat04": "12",
        "cdCat01": "0",
        "cdCat03": "00",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222830"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086534",
        "cdCat03": "015",
        "cdCat01": "000",
        "cdCat04": "001",
        "cdTab": "021",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "017"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086534"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003004520",
        "cdCat04": "010",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdTab": "001",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004520"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  entities: ['prefecture'],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  years: {
    "years": [
      2007,
      2012,
      2017,
      2022
    ]
  },
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 1,
  },
  isActive: true,
};
