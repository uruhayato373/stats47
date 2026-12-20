import 'server-only';

import { cache } from 'react';

import { readCityFinanceTrend as readCityFinanceTrendFromR2 } from '@stats47/ranking/server';

/** 県の市区町村の財政の推移 (`local-finance-trend.json`)。まだ無い県は null */
export const readCityFinanceTrend = cache(readCityFinanceTrendFromR2);
