import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const communityBuildingVolunteerParticipationRate10plus: MetricConfig = {
  key: 'community-building-volunteer-participation-rate-10plus',
  title: 'まちづくり活動の年間行動者率',
  subtitle: '10歳以上・ボランティア活動',
  description:
    '過去1年間にまちづくりのためのボランティア活動を行った10歳以上の人の割合。',
  note: "社会生活基本調査の調査票A。居住地別、10歳以上、男女計、人口集中地区・以外を合わせた全域、活動形態の総数。過去1年間に「まちづくりのための活動」を行った人の、同じ属性の推定人口に対する割合。道路・公園の清掃、地域団体のリーダーとしての活動、村おこし・地域おこしなど、報酬を目的とせず主に他人や社会のために行う活動を含む。催しへの単なる参加や政治活動は含めない。他種類の活動との重複があり、各種類の割合を足して全体とはしない。標本調査であり、自治会加入率や孤独感の指標ではない。",
  unit: '％',
  category: 'educationsports',
  source: {
    kind: 'estat',
    statsDataId: '0003455937',
    cdTab: '202110A09B08',
    cdCat01: '0',
    cdCat02: '99000',
    cdCat03: '0',
    cdCat04: '06',
    displayName: '社会生活基本調査',
    url: 'https://www.e-stat.go.jp/dbview?sid=0003455937',
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188616",
        "cdTab": "2016A9",
        "cdCat05": "H0906",
        "cdCat01": "0",
        "cdCat03": "0",
        "cdCat04": "0",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188616"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000092169",
        "cdCat01": "000",
        "cdCat02": "019",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000092169"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000093528",
        "cdCat01": "001",
        "cdCat03": "002",
        "cdCat02": "007",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000093528"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065362",
        "cdCat02": "001",
        "cdCat03": "001",
        "cdCat01": "021",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065362"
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
      2001,
      2006,
      2011,
      2016,
      2021
    ]
  },
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 1,
  },
  isActive: true,
};
