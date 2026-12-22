// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/community-participation.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const COMMUNITY_PARTICIPATION_SET: IndicatorSet = {
  "key": "community-participation",
  "title": "市民参加と地域活動",
  "description": "ボランティア活動の年間行動者率・まちづくり活動の参加率と、選挙投票率・図書館登録者数を比較します。まちづくり活動は2021年社会生活基本調査の10歳以上が対象で、過去1年間の清掃や地域おこしなどの活動を捉えます。活動種類は重複し、自治会加入率や孤独感とは異なります。",
  "category": "demographics",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "volunteer-activity-annual-participation-rate-10plus",
      "shortLabel": "ボランティア年間行動者率（10歳以上）",
      "role": "primary"
    },
    {
      "rankingKey": "voter-turnout-governor",
      "shortLabel": "都道府県知事選挙投票率",
      "role": "secondary"
    },
    {
      "rankingKey": "library-registered-users",
      "shortLabel": "図書館登録者数",
      "role": "secondary"
    },
    {
      "rankingKey": "community-building-volunteer-participation-rate-10plus",
      "shortLabel": "まちづくり活動の年間行動者率（10歳以上）",
      "role": "secondary"
    },
    {
      "rankingKey": "library-books",
      "shortLabel": "図書館蔵書数",
      "role": "secondary"
    },
    {
      "rankingKey": "library-lending-books",
      "shortLabel": "図書館館外貸出冊数",
      "role": "secondary"
    },
    {
      "rankingKey": "voter-turnout-mayor",
      "shortLabel": "市区町村長選挙投票率",
      "role": "secondary"
    },
    {
      "rankingKey": "voter-turnout-pref-assembly",
      "shortLabel": "都道府県議会議員選挙投票率",
      "role": "secondary"
    },
    {
      "rankingKey": "voter-turnout-house-single",
      "shortLabel": "衆院選(小選挙区)投票率",
      "role": "context"
    },
    {
      "rankingKey": "voter-turnout-council-district",
      "shortLabel": "参院選(選挙区)投票率",
      "role": "context"
    },
    {
      "rankingKey": "voter-turnout-city-assembly",
      "shortLabel": "市区町村議選の投票率",
      "role": "context"
    },
    {
      "rankingKey": "welfare-commissioner-count-per-100k",
      "shortLabel": "民生委員数(人口当たり)",
      "role": "context"
    },
    {
      "rankingKey": "hobby-leisure-annual-participation-rate",
      "shortLabel": "趣味・娯楽の行動者率",
      "role": "context"
    }
  ],
  "keywords": [
    "市民参加",
    "ボランティア",
    "投票率",
    "地域活動"
  ]
};
