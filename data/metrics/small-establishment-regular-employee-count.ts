import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smallEstablishmentRegularEmployeeCount: MetricConfig = {
  "key": "small-establishment-regular-employee-count",
  "title": "従業員1〜4人の事業所で働く人の数",
  "unit": "人",
  "category": "laborwage",
  "description": "常用労働者が1〜4人の事業所に雇われて働く常用労働者の数の推計。",
  "note": "常用労働者が1〜4人の事業所を対象とした標本調査の結果。2020年は同じ内容の小規模事業所勤労統計調査の値。経営者や、雇われていない家族従業者は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「毎月勤労統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450071",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "従業員1〜4人の事業所で働く人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450071",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000032085580",
        "table": "9_都道府県、産業、性別常用労働者数、一人平均月間出勤日数、一人平均通常日の１日の実労働時間数、一人平均月間きまって支給する現金給与額及び一人平均過去１年間特別に支払われた現金給与額（事業所規模１～４人）",
        "valueColumn": "TL 調査産業計/第9表都道府県、産業、性別常用労働者数、一人平均月間出勤日数、/及び一人平均過去1年間特別に/(事業所規模1~4人/常用労働者数/Numberofregularemployees/計Total/人/(persons)",
        "dataYear": "2002〜2020年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450071.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric small-establishment-regular-employee-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric small-establishment-regular-employee-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/small-establishment-regular-employee-count.json"
      }
    },
    "displayName": "厚生労働省「毎月勤労統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450071"
  },
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "毎月勤労統計の特別調査は2019年、同じ内容の小規模事業所勤労統計調査は2020年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "monthly-labour-survey",
  "isActive": false
};
