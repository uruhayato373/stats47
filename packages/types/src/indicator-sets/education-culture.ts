// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/education-culture.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const EDUCATION_CULTURE_SET: IndicatorSet = {
  "key": "education-culture",
  "title": "教育・文化",
  "description": "学校・高等教育への進路・文化施設を分け、地域の学ぶ基盤を比較する。",
  "category": "education",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "library-count-per-million",
      "shortLabel": "図書館数（人口100万人当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "elementary-school-count-per-100km2-habitable",
      "shortLabel": "小学校数（可住地100km²当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "junior-high-school-count-per-100km2-habitable",
      "shortLabel": "中学校数（可住地100km²当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "high-school-count-per-100km2-habitable",
      "shortLabel": "高等学校数（可住地100km²当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "public-hall-count-per-million",
      "shortLabel": "公民館数（人口100万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "final-education-university-graduate-school-ratio",
      "shortLabel": "大学・大学院卒割合（卒業者総数中）",
      "role": "context"
    },
    {
      "rankingKey": "in-pref-university-entrance-ratio-by-highschool-origin",
      "shortLabel": "県内大学入学割合（同県出身入学者中）",
      "role": "primary"
    },
    {
      "rankingKey": "university-count",
      "shortLabel": "大学数",
      "role": "context"
    },
    {
      "rankingKey": "elementary-school-count",
      "shortLabel": "小学校数",
      "role": "context"
    },
    {
      "rankingKey": "junior-high-school-count",
      "shortLabel": "中学校数",
      "role": "context"
    },
    {
      "rankingKey": "high-school-count",
      "shortLabel": "高等学校数",
      "role": "context"
    },
    {
      "rankingKey": "junior-college-count",
      "shortLabel": "短期大学数",
      "role": "context"
    },
    {
      "rankingKey": "elementary-school-students-per-teacher",
      "shortLabel": "教員1人当たり小学校児童数",
      "role": "secondary"
    },
    {
      "rankingKey": "hobby-participation-rate-theater",
      "shortLabel": "演芸・演劇・舞踊鑑賞の行動者率（10歳以上）",
      "role": "context"
    },
    {
      "rankingKey": "public-school-closures-cumulative",
      "shortLabel": "公立学校廃校発生数（2004〜2023年度累計）",
      "role": "context"
    },
    {
      "rankingKey": "high-school-advancement-rate",
      "shortLabel": "高等学校卒業者の進学率",
      "role": "secondary"
    },
    {
      "rankingKey": "university-count-per-100k",
      "shortLabel": "大学数（人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "elementary-school-education-cost-per-student",
      "shortLabel": "小学校教育費",
      "role": "context"
    },
    {
      "rankingKey": "study-participation-rate-business",
      "shortLabel": "商業実務・ビジネス関係の学習行動者率",
      "role": "context"
    },
    {
      "rankingKey": "library-books",
      "shortLabel": "図書館蔵書数",
      "role": "secondary"
    },
    {
      "rankingKey": "library-lending-books",
      "shortLabel": "図書館貸出冊数",
      "role": "secondary"
    },
    {
      "rankingKey": "registered-museum-visitors",
      "shortLabel": "登録博物館の入館者数",
      "role": "secondary"
    },
    {
      "rankingKey": "designated-museum-visitors",
      "shortLabel": "指定施設の入館者数",
      "role": "secondary"
    },
    {
      "rankingKey": "museum-like-facility-visitors",
      "shortLabel": "博物館類似施設の入館者数",
      "role": "secondary"
    },
    {
      "rankingKey": "total-museum-count",
      "shortLabel": "博物館総数",
      "role": "secondary"
    },
    {
      "rankingKey": "art-museum-count",
      "shortLabel": "美術博物館数",
      "role": "context"
    },
    {
      "rankingKey": "prefecture-designated-cultural-property-count",
      "shortLabel": "県指定等文化財件数",
      "role": "secondary"
    },
    {
      "rankingKey": "prefectural-cultural-property-protection-expenditure",
      "shortLabel": "県政府の文化財保護経費",
      "role": "context"
    },
    {
      "rankingKey": "buried-cultural-property-specialist-count",
      "shortLabel": "埋蔵文化財専門職員数",
      "role": "secondary"
    },
    {
      "rankingKey": "study-participation-rate-english",
      "shortLabel": "英語学習の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "cram-school-establishment-count",
      "shortLabel": "学習塾事業所数",
      "role": "context"
    },
    {
      "rankingKey": "academic-achievement-test-average-rate",
      "shortLabel": "全国学力テスト平均正答率",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-elementary-tutoring-rate",
      "shortLabel": "学習塾・家庭教師で教わっている小学生の割合",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-elementary-breakfast-rate",
      "shortLabel": "朝食を毎日食べている小学生の割合",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-elementary-reading-like-rate",
      "shortLabel": "読書が好きな小学生の割合",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-elementary-study-1h-plus-rate",
      "shortLabel": "平日に1時間以上勉強する小学生の割合",
      "role": "context"
    },
    {
      "rankingKey": "elementary-school-long-absence-ratio-nonattendance-over-30days-per-1000",
      "shortLabel": "小学校の不登校長期欠席児童比率",
      "role": "context"
    },
    {
      "rankingKey": "junior-high-school-long-absence-ratio-nonattendance-over-30days-per-1000",
      "shortLabel": "中学校の不登校長期欠席生徒比率",
      "role": "context"
    },
    {
      "rankingKey": "education-cost-all-households",
      "shortLabel": "教育費（全世帯・月平均）",
      "role": "context"
    },
    {
      "rankingKey": "library-staff",
      "shortLabel": "図書館職員数",
      "role": "context"
    },
    {
      "rankingKey": "aquarium-count",
      "shortLabel": "登録・相当水族館数（登録博物館と博物館相当施設の合計（博物館類似施設を除く））",
      "role": "context"
    },
    {
      "rankingKey": "zoo-count",
      "shortLabel": "登録・相当動物園数（登録博物館と博物館相当施設の合計（博物館類似施設を除く））",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-elementary-mathematics-correct-rate",
      "shortLabel": "小学生の算数の正答率",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-junior-high-mathematics-correct-rate",
      "shortLabel": "中学生の数学の正答率",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-elementary-self-esteem-rate",
      "shortLabel": "自分によいところがあると思う小学生",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-junior-high-self-esteem-rate",
      "shortLabel": "自分によいところがあると思う中学生",
      "role": "context"
    },
    {
      "rankingKey": "university-capacity-index",
      "shortLabel": "大学収容力指数",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-elementary-japanese-correct-rate",
      "shortLabel": "小学生の国語の正答率",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-junior-high-japanese-correct-rate",
      "shortLabel": "中学生の国語の正答率",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-elementary-school-enjoyment-rate",
      "shortLabel": "学校が楽しい小学生の割合",
      "role": "context"
    },
    {
      "rankingKey": "national-assessment-junior-high-school-enjoyment-rate",
      "shortLabel": "学校が楽しい中学生の割合",
      "role": "context"
    },
    {
      "rankingKey": "high-school-students-per-teacher",
      "shortLabel": "高校の教員当たり生徒数",
      "role": "context"
    },
    {
      "rankingKey": "junior-high-school-education-cost-per-student",
      "shortLabel": "中学校教育費(生徒1人)",
      "role": "context"
    },
    {
      "rankingKey": "high-school-education-cost-fulltime-per-student",
      "shortLabel": "高校教育費(生徒1人)",
      "role": "context"
    },
    {
      "rankingKey": "supplementary-education-group-consumption-expenditure",
      "shortLabel": "塾など補習教育の支出額",
      "role": "context"
    },
    {
      "rankingKey": "important-cultural-property-count",
      "shortLabel": "国指定の重要文化財件数",
      "role": "context"
    },
    {
      "rankingKey": "national-treasure-count",
      "shortLabel": "国宝の件数",
      "role": "context"
    },
    {
      "rankingKey": "historic-site-scenic-natural-monument-count",
      "shortLabel": "国指定の史跡・名勝件数",
      "role": "context"
    }
  ],
  "keywords": [
    "学校数",
    "図書館",
    "公民館",
    "教育",
    "文化施設",
    "都道府県",
    "ランキング"
  ]
};
