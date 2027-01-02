import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const uplandRicePlantedArea: MetricConfig = {
  "key": "upland-rice-planted-area",
  "title": "陸稲の作付面積",
  "description": "畑で作る稲 (陸稲) の作付面積。",
  "note": "主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001999302",
    "cdCat02": "1001",
    "areaTables": "crop-harvest-upland-rice",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001999302"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2023年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2007, 2008, 2009, 2010, 2011, 2012],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「食糧統計年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002114509", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002114509"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2020], "source": {"kind": "estat", "statsDataId": "0001920502", "cdCat02": "003", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001920502"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003318528", "cdCat01": "0190", "areaAxis": {"axis": "cat02", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003318528"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"}
  ],
  "years": {
    "years": [1958, 1959, 1960, 1961, 1962, 1963, 1964, 1965, 1966, 1967, 1968, 1969, 1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2017, 2020, 2023]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
