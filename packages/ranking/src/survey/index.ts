// 調査分類と出典一覧。data-configs の全指標 registry を読むので、クライアント入口 (`@stats47/ranking`) からは出さない。
export * from "./survey-taxonomy";
export * from "./data-source-entries";
export { municipalityRankingsForSurvey, municipalitySurveysWithoutHub } from './municipality-rankings';
