// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/cultural-participation.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const CULTURAL_PARTICIPATION_SET: IndicatorSet = {
  "key": "cultural-participation",
  "title": "文化芸術への参加",
  "description": "美術・演劇などの鑑賞行動者率、図書館利用、博物館数を参加・施設の軸に分けて比較します。行動者率と施設数を合算しません。",
  "category": "education",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "hobby-participation-rate-art-appreciation",
      "shortLabel": "美術鑑賞の行動者率",
      "role": "primary"
    },
    {
      "rankingKey": "hobby-participation-rate-theater",
      "shortLabel": "演芸・演劇・舞踊鑑賞の行動者率",
      "role": "secondary"
    },
    {
      "rankingKey": "hobby-participation-rate-classical-music",
      "shortLabel": "クラシック音楽鑑賞の行動者率",
      "role": "secondary"
    },
    {
      "rankingKey": "hobby-participation-rate-painting",
      "shortLabel": "絵画・彫刻の制作の行動者率",
      "role": "secondary"
    },
    {
      "rankingKey": "library-lending-books",
      "shortLabel": "図書館館外貸出冊数",
      "role": "secondary"
    },
    {
      "rankingKey": "total-museum-count",
      "shortLabel": "博物館総数",
      "role": "context"
    },
    {
      "rankingKey": "relaxation-avg-time-male",
      "shortLabel": "男性の休養・くつろぎ時間（週全体総平均・分/日）",
      "role": "secondary"
    },
    {
      "rankingKey": "relaxation-avg-time-female",
      "shortLabel": "女性の休養・くつろぎ時間（週全体総平均・分/日）",
      "role": "secondary"
    },
    {
      "rankingKey": "hobby-leisure-avg-time-employed-male",
      "shortLabel": "有業男性の趣味・娯楽時間（週全体総平均・分/日）",
      "role": "secondary"
    },
    {
      "rankingKey": "hobby-leisure-avg-time-employed-female",
      "shortLabel": "有業女性の趣味・娯楽時間（週全体総平均・分/日）",
      "role": "secondary"
    },
    {
      "rankingKey": "hobby-participation-rate-go",
      "shortLabel": "囲碁の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-shogi",
      "shortLabel": "将棋の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-flower-arrangement",
      "shortLabel": "華道の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-instrument",
      "shortLabel": "楽器の演奏の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-photography",
      "shortLabel": "写真の撮影・プリントの行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-reading",
      "shortLabel": "趣味としての読書の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-calligraphy",
      "shortLabel": "書道の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-tea-ceremony",
      "shortLabel": "茶道の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-knitting",
      "shortLabel": "編み物・手芸の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "museum-count-per-million",
      "shortLabel": "博物館数(人口100万人あたり)",
      "role": "secondary"
    },
    {
      "rankingKey": "library-books",
      "shortLabel": "図書館蔵書数",
      "role": "secondary"
    },
    {
      "rankingKey": "library-registered-users",
      "shortLabel": "図書館登録者数",
      "role": "secondary"
    },
    {
      "rankingKey": "registered-museum-visitors",
      "shortLabel": "登録博物館の入館者数",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-cinema",
      "shortLabel": "映画館鑑賞の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-popular-music",
      "shortLabel": "ポピュラー音楽鑑賞率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-japanese-music",
      "shortLabel": "邦楽の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-chorus",
      "shortLabel": "コーラス・声楽の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-japanese-dance",
      "shortLabel": "邦舞・おどりの行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-western-dance",
      "shortLabel": "洋舞・社交ダンス行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-pottery",
      "shortLabel": "陶芸・工芸の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "hobby-participation-rate-writing",
      "shortLabel": "詩歌・小説創作の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "theater-music-hall",
      "shortLabel": "劇場・音楽堂等数",
      "role": "context"
    }
  ],
  "keywords": [
    "文化",
    "芸術",
    "図書館",
    "博物館"
  ]
};
