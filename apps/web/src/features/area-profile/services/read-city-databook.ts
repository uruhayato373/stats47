import "server-only";

import { cache } from "react";

import { readCityAccess as readCityAccessFromR2, readCityDatabook as readCityDatabookFromR2, readCityFlow as readCityFlowFromR2, readCityProducers as readCityProducersFromR2, readCityProfile as readCityProfileFromR2 } from "@stats47/ranking/server";

/**
 * 市区町村データブック (`databook.json`) の読み込み (型・R2 パス・schema は @stats47/ranking に一本化)。
 * generateMetadata とページ本体の重複 fetch を避けるため request scope で dedupe する。
 */
export const readCityDatabook = cache(readCityDatabookFromR2);

/** 人口の見通しと産業の構成 (`profile.json`)。まだ生成していない市区町村は null */
export const readCityProfile = cache(readCityProfileFromR2);

/** 通勤と引っ越しの相手先 (`app/city-flow/<市区町村>.json`)。まだ取り込んでいない市区町村は null */
export const readCityFlow = cache(readCityFlowFromR2);

/** 農業と漁業の経営体 (`app/city-producers/<市区町村>.json`)。まだ取り込んでいない市区町村は null */
export const readCityProducers = cache(readCityProducersFromR2);

/** 施設までの距離と土地の条件 (`app/city-access/<市区町村>.json`)。まだ生成していない市区町村は null */
export const readCityAccess = cache(readCityAccessFromR2);
