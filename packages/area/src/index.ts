/**
 * @stats47/area
 *
 * 都道府県・市区町村の型定義、ユーティリティ、静的データを提供。
 */

// 型定義
export type {
  Area,
  AreaType,
  City,
  ExcludedMunicipalityEntity,
  MunicipalityEntity,
  MunicipalityEntityPolicy,
  MunicipalityExcludedKind,
  MunicipalityKind,
  Prefecture,
  PublishableMunicipalityEntity,
  Region,
  UnknownMunicipalityEntity,
} from './types';

// 定数
export {
  NATIONAL_AREA,
  NATIONAL_AREA_CODE,
  NATIONAL_OR_PREFECTURE_AREA_CODE_RE,
  PREFECTURE_AREA_CODE_RE,
  PREFECTURE_AREA_CODES,
  PREFECTURE_CODE_2DIGIT_RE,
  PREFECTURE_COUNT,
  PREFECTURE_SHORT_TO_REGION_MAP,
  PREFECTURE_TO_REGION_MAP,
  INLAND_PREFECTURE_CODES,
  PREFECTURE_CAPITAL_CITY_NAMES,
  PREFECTURE_CAPITAL_CITIES,
  REGIONS,
} from './constants';

// ユーティリティ
export {
  extractPrefectureCode,
  lookupArea,
  prefectureNameOf,
  prefectureShortName,
  to2DigitPrefCode,
  to5DigitPrefCode,
  isOkinawaAreaCode,
  isNationalAreaCode,
  isPrefectureAreaCode,
  isCityAreaCode,
  prefectureAreaCodeOf,
  cityCodeFromTopoProperties,
  prefCodeFromTopoProperties,
  PREFECTURE_LIST_2DIGIT,
} from './utils';

// リポジトリ（防御的コピーを返す）
export { fetchCities } from './repositories/fetch-cities';
export { fetchPrefectures } from './repositories/fetch-prefectures';

// 市区町村比較の公開エンティティ方針
export {
  STANDARD_MUNICIPALITY_ENTITY_POLICY_KEY,
  buildMunicipalityEntityPolicy,
  listPublishableMunicipalities,
  listSpecialWardCodes,
  resolveWardModeAreas,
} from './municipalities';
export type { WardMode, WardModeAreas } from './municipalities';
