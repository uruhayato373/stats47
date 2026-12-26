import { lookupArea } from "@stats47/area";
import { isPrefectureAreaCode } from "@stats47/area/area-code";

export const THEME_PREFECTURE_COOKIE_NAME = "preferred-prefecture";
export const THEME_PREFECTURE_SET_VALUE = "all";
export const DEFAULT_THEME_PREFECTURE = {
  areaCode: "28000",
  areaName: "兵庫県",
} as const;

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export interface ThemePrefectureSelection {
  areaCode: string;
  areaName: string;
}

export function resolveThemePrefectureCode(
  value: string | undefined
): ThemePrefectureSelection | null {
  if (!value || !isPrefectureAreaCode(value)) return null;
  const area = lookupArea(value);
  if (!area) return null;
  return { areaCode: value, areaName: area.areaName };
}

export function resolveInitialThemePrefecture({
  urlPreference,
  cookiePreference,
}: {
  urlPreference?: string | string[];
  cookiePreference?: string;
}): ThemePrefectureSelection | null {
  const urlValue = Array.isArray(urlPreference) ? urlPreference[0] : urlPreference;

  if (urlValue === THEME_PREFECTURE_SET_VALUE) return null;
  const urlSelection = resolveThemePrefectureCode(urlValue);
  if (urlSelection) return urlSelection;

  if (cookiePreference === THEME_PREFECTURE_SET_VALUE) return null;
  const cookieSelection = resolveThemePrefectureCode(cookiePreference);
  if (cookieSelection) return cookieSelection;

  return DEFAULT_THEME_PREFECTURE;
}

/** ブラウザが覚えている県 (`document.cookie`)。覚えていない・全国を選んだときは null */
export function readThemePrefecturePreference(cookie: string): ThemePrefectureSelection | null {
  const entry = cookie.split("; ").find((pair) => pair.startsWith(`${THEME_PREFECTURE_COOKIE_NAME}=`));
  return resolveThemePrefectureCode(entry?.slice(THEME_PREFECTURE_COOKIE_NAME.length + 1));
}

export function writeThemePrefecturePreference(areaCode: string | null): void {
  const value = areaCode ?? THEME_PREFECTURE_SET_VALUE;
  document.cookie = `${THEME_PREFECTURE_COOKIE_NAME}=${encodeURIComponent(value)};path=/;max-age=${COOKIE_MAX_AGE_SECONDS};SameSite=Lax`;
  // 選び直した県 (または全国) を、前に見ていた県より優先する
  writeViewedPrefecture(null);
}

const VIEWED_PREFECTURE_KEY = "viewed-prefecture";

/** このタブで最後に見た県。保存を拒むブラウザでは null */
export function readViewedPrefecture(): ThemePrefectureSelection | null {
  try {
    return resolveThemePrefectureCode(window.sessionStorage.getItem(VIEWED_PREFECTURE_KEY) ?? undefined);
  } catch {
    return null;
  }
}

export function writeViewedPrefecture(areaCode: string | null): void {
  try {
    if (areaCode) window.sessionStorage.setItem(VIEWED_PREFECTURE_KEY, areaCode);
    else window.sessionStorage.removeItem(VIEWED_PREFECTURE_KEY);
  } catch {
    // 保存を拒むブラウザでは覚えない
  }
}
