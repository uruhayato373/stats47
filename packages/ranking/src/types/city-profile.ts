/**
 * 市区町村ページの「人口のこれまでとこれから」「どんな仕事が集まるか」 (`app/areas/<県>/cities/<市区町村>/profile.json`)。
 *
 * データブック (databook.json) は指標の値と順位を写すだけなので、複数の指標を組み合わせて計算する図の値をここに分ける。
 * 生成は `generate-city-databooks.ts` (データブックと同じ run)。生成時刻は持たない。
 */

/** 産業の大分類 → 従業者数 (民営) の指標キー。農林漁業は A・B を合わせた 1 区分 (e-Stat の市区町村の表の区分)。 */
export const CITY_INDUSTRY_METRICS = [
  { industryCode: 'AB', name: '農林漁業', rankingKey: 'agriculture-forestry-fisheries-private-employees' },
  { industryCode: 'C', name: '鉱業・採石業', rankingKey: 'mining-private-employees' },
  { industryCode: 'D', name: '建設業', rankingKey: 'construction-private-employees' },
  { industryCode: 'E', name: '製造業', rankingKey: 'manufacturing-private-employees' },
  { industryCode: 'F', name: '電気・ガス・水道', rankingKey: 'utilities-private-employees' },
  { industryCode: 'G', name: '情報通信業', rankingKey: 'information-private-employees' },
  { industryCode: 'H', name: '運輸業・郵便業', rankingKey: 'transport-postal-private-employees' },
  { industryCode: 'I', name: '卸売業・小売業', rankingKey: 'wholesale-retail-private-employees' },
  { industryCode: 'J', name: '金融業・保険業', rankingKey: 'finance-insurance-private-employees' },
  { industryCode: 'K', name: '不動産・物品賃貸業', rankingKey: 'real-estate-leasing-private-employees' },
  { industryCode: 'L', name: '学術・専門サービス', rankingKey: 'professional-services-private-employees' },
  { industryCode: 'M', name: '宿泊業・飲食業', rankingKey: 'accommodation-food-services-private-employees' },
  { industryCode: 'N', name: '生活関連・娯楽業', rankingKey: 'personal-services-entertainment-private-employees' },
  { industryCode: 'O', name: '教育・学習支援業', rankingKey: 'education-learning-support-private-employees' },
  { industryCode: 'P', name: '医療・福祉', rankingKey: 'medical-welfare-private-employees' },
  { industryCode: 'Q', name: '複合サービス', rankingKey: 'compound-services-private-employees' },
  { industryCode: 'R', name: 'その他のサービス', rankingKey: 'other-services-private-employees' },
] as const;

export const CITY_INDUSTRY_TOTAL_METRIC_KEY = 'private-employees';

/** 将来推計人口の年 → 指標キー (国立社会保障・人口問題研究所)。 */
export const CITY_POPULATION_PROJECTION_METRICS = [2030, 2035, 2040, 2045, 2050].map((year) => ({
  year,
  rankingKey: `projected-population-${year}-city`,
}));

export interface CityProfileIndustry {
  industryCode: string;
  name: string;
  rankingKey: string;
  employees: number;
  sharePercent: number;
  /** 全国の市区町村の合計に占める割合 (同じ表の同じ年)。 */
  nationalSharePercent: number;
}

export interface CityProfileIndustrySection {
  yearCode: string;
  totalEmployees: number;
  /** 従業者の多い順 */
  industries: CityProfileIndustry[];
}

export interface CityProfilePopulationSection {
  /** 国勢調査の人口 (古い順) */
  actual: Array<{ year: number; value: number }>;
  /** 将来推計人口 (古い順)。すべて最後の実績より後の年 */
  projected: Array<{ year: number; value: number }>;
  /** 推計が公表された年 */
  projectionYearCode: string;
}

export interface CityProfileSnapshot {
  schemaVersion: 1;
  areaCode: string;
  /** 産業の内訳のどれかに値が無い市区町村は null */
  industry: CityProfileIndustrySection | null;
  /** 市町村別の推計が無い市区町村 (福島県浜通りの 13 市町村) は null */
  population: CityProfilePopulationSection | null;
}

/** 産業ごとに、従業者の割合が高い市区町村 (`/municipalities/themes/local-economy` の表)。 */
export interface CityIndustryLeadersSnapshot {
  schemaVersion: 1;
  yearCode: string;
  /** 順位の対象にした市区町村の下限 (民営の従業者の総数)。人数の少ない町は 1 事業所で割合が大きく動く */
  minTotalEmployees: number;
  cityCount: number;
  industries: Array<{
    industryCode: string;
    name: string;
    rankingKey: string;
    nationalSharePercent: number;
    /** 割合の高い順 */
    leaders: Array<{ areaCode: string; areaName: string; prefectureCode: string; sharePercent: number }>;
  }>;
}

export const CITY_INDUSTRY_LEADERS_KEY_PATH = 'app/municipalities/industry-leaders.json';

export function cityProfileKeyPath(prefectureCode: string, cityCode: string): string {
  return `app/areas/${prefectureCode}/cities/${cityCode}/profile.json`;
}
