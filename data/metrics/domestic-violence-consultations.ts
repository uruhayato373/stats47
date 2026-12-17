import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const domesticViolenceConsultations: MetricConfig = {
  "key": "domestic-violence-consultations",
  "title": "配偶者暴力相談支援センターの相談件数",
  "subtitle": "年度間",
  "description": "配偶者暴力相談支援センター (都道府県・市町村が設置し、婦人相談所・男女共同参画センター・福祉事務所などが担う) で受けた配偶者からの暴力 (DV) に関する相談の年度間の件数。センターの所在する都道府県ごとに、県設置と市町村設置の全センターを合計した値。",
  "note": "相談件数は窓口の数と周知に左右され、被害の多さを示さない。センターの所在地による集計で、相談した人の住所地ではない。年度は4月から翌年3月まで (2024年度は2024年4月〜2025年3月)。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "内閣府男女共同参画局「配偶者暴力相談支援センターにおける相談件数等」",
        "url": "https://www.gender.go.jp/policy/no_violence/e-vaw/data/01.html",
      },
      "description": "「（３）都道府県別相談件数」の総数 (相談の種類別の総数) 列。47都道府県の和は各年度の全国値 (2022年度 122,211件・2023年度 126,743件・2024年度 127,796件) と一致する。",
      "provenance": {
        "pdfUrl": "https://www.gender.go.jp/policy/no_violence/e-vaw/data/pdf/2024soudan.pdf",
        "url": "https://www.gender.go.jp/policy/no_violence/e-vaw/data/pdf/2024soudan.pdf",
        "table": "（３）都道府県別相談件数",
        "pdfPage": 2,
        "valueColumn": "総数 (相談の種類別・性別のどちらも同じ値)",
        "dataYear": "2022〜2024年度 (令和4〜6年度)。各年度の PDF は 2022soudan.pdf・2023soudan.pdf・2024soudan.pdf",
        "accessedAt": "2026-12-17",
        "extraction": "pdftotext -layout で各年度の PDF をテキスト化し、packages/ops/src/open-data/lib/parse-dv-consultations.mjs が表の47県と全国の行を取り出す。",
        "verification": "47県の施設数・相談件数の和が全国の行 (309か所/122,211件・313か所/126,743件・317か所/127,796件) と一致し、行ごとに総数 = 来所 + 電話 + その他 = 女 + 男 + その他。県の行が県設置と市町村設置のセンターを合計していることは、全国の施設数 317 に福祉事務所 116・児童相談所 11・保健所 14 を含み、都道府県設置 171 と市町村設置 145 (2024年4月現在 316か所。内閣府「DV・性犯罪・性暴力等の暴力への対策に関する取組について」https://www.gender.go.jp/policy/chihou_renkei/joho/pdf/kaigi/r06/04.pdf) の合計と同じ規模であること、47県の行の施設数の和が全国と一致して県の行に入らないセンターが無いこと、北海道21か所・埼玉25か所が県設置の平均 (171÷47≒3.6) を大きく超えることから確かめた。表自体には設置主体の別の列が無い。",
        "restore": "node packages/ops/src/open-data/ingest-dv-consultations.mjs --pdf-dir <3つの PDF を置いた場所> --write-local  (PDF は provenance.url の年を 2022・2023 に変えて curl で取得。SHA-256 は ingest-dv-consultations.mjs の SOURCES に固定)",
      },
    },
    "displayName": "内閣府男女共同参画局「配偶者暴力相談支援センターにおける相談件数等」",
    "url": "https://www.gender.go.jp/policy/no_violence/e-vaw/data/01.html",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2022,
    "to": 2024,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "都道府県から内閣府へ報告された配偶者暴力相談支援センターの業務実績の集計で、統計調査を原典としないため",
  "isActive": true,
};
