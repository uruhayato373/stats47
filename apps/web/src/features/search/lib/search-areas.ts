import "server-only";

import { buildMunicipalityEntityPolicy, fetchPrefectures, listPublishableMunicipalities } from "@stats47/area";
import { prefectureShortName } from "@stats47/area/short-name";

import type { AreaLookup, SearchArea } from "./search-intent";

/** 同じ名前の自治体を並べる上限 (「池田町」は 4 県にある) */
const MAX_AREAS = 5;

let index: Map<string, SearchArea[]> | null = null;

function buildIndex(): Map<string, SearchArea[]> {
  const byName = new Map<string, SearchArea[]>();
  const add = (name: string, area: SearchArea) => {
    const list = byName.get(name);
    if (list) list.push(area);
    else byName.set(name, [area]);
  };
  const prefectures = new Map(fetchPrefectures().map(({ prefCode, prefName }) => [prefCode, prefName]));
  for (const [code, name] of prefectures) {
    const area: SearchArea = { code, name, level: "prefecture", prefectureCode: code, prefectureName: name };
    for (const key of new Set([name, prefectureShortName(name)])) add(key, area);
  }
  // 市区町村は「市」「町」まで打ったときだけ地名とみなす (「豊田」「日野」は姓や別の語と区別できない)
  for (const { code, name, prefectureCode } of listPublishableMunicipalities(buildMunicipalityEntityPolicy())) {
    const leaf = name.trim().split(/\s+/).at(-1) ?? name;
    add(leaf, {
      code,
      name: leaf,
      level: "municipality",
      prefectureCode,
      prefectureName: prefectures.get(prefectureCode) ?? "",
    });
  }
  return byName;
}

/** 「豊田」「府中」のように「市」「町」を省いた 1 語から市区町村を引く。ほかに結果が無いときだけ使う */
export function lookupMunicipalitiesByStem(word: string): SearchArea[] {
  index ??= buildIndex();
  const found = ["市", "区", "町", "村"].flatMap((suffix) => index?.get(word + suffix) ?? []);
  return found.filter((area) => area.level === "municipality").slice(0, MAX_AREAS);
}

/** 地名 1 語 (「熊本」「熊本県」「豊田市」) から地域を引く。地域マスタはサーバーでだけ読む */
export const lookupSearchAreas: AreaLookup = (word) => {
  index ??= buildIndex();
  return (index.get(word) ?? []).slice(0, MAX_AREAS);
};
