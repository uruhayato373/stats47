import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const nonregularEmployeesCount: MetricConfig = {
  key: 'nonregular-employees-count',
  title: '非正規の職員・従業員数',
  subtitle: '15歳以上・役員を除く',
  description: '非正規の職員・従業員の推計人数を居住都道府県別に比較する。',
  note: "調査年の10月1日現在の就業構造基本調査。居住地別の15歳以上、男女計、非正規の職員・従業員が対象。会社などの役員を含まない。継続・追加・転職・休止の希望は別区分で、継続希望は現在の仕事を続けながら他の仕事も希望する追加就業希望者を含まない。希望意識であって、その後の転職実績や雇用継続の保証ではない。標本調査の推計値で、総数と希望4区分の差は不詳と丸めを含む残差として保持する。",
  unit: '人',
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
    cdCat03: '0',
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
        "cdCat02": "0",
        "cdCat03": "00",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222830"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005005",
        "cdCat02": "010",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdTab": "001",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005005"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090223",
        "cdCat02": "024",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdTab": "021",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090223"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141843",
        "cdCat01": "000",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "007",
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141843"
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
      2002,
      2007,
      2012,
      2017,
      2022
    ]
  },
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  isActive: true,
};
