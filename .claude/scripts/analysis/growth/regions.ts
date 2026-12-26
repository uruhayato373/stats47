import { to2DigitPrefCode } from "../../../../packages/area/src/utils/area-code";

/** 都道府県コードから地方を引く */
export const REGIONS: Array<[string, number, number]> = [
  ["北海道", 1, 1], ["東北", 2, 7], ["関東", 8, 14], ["中部", 15, 23], ["近畿", 24, 30], ["中国", 31, 35], ["四国", 36, 39], ["九州・沖縄", 40, 47],
];
export const regionOf = (code: string) => REGIONS.find(([, a, b]) => Number(to2DigitPrefCode(code)) >= a && Number(to2DigitPrefCode(code)) <= b)![0];
