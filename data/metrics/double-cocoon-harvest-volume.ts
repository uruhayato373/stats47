import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const doubleCocoonHarvestVolume: MetricConfig = {
  "key": "double-cocoon-harvest-volume",
  "title": "玉繭の生産量",
  "unit": "t",
  "category": "agriculture",
  "description": "2匹以上のカイコが一緒に作った玉繭の収穫量。節のある糸がとれ、真綿や紬に使われる。",
  "note": "2002年以降は養蚕の多い15県だけを調べている。沖縄県の値はない。1961〜1969年は玉繭を分けた値がない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「繭生産統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500224",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "玉繭の生産量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500224",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000005145475",
        "table": "繭生産統計_1-2_繭生産累年統計_北海道(明治19年～平成16年)",
        "valueColumn": "収繭量/糸繭/玉繭/t",
        "dataYear": "1886〜2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500224 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric double-cocoon-harvest-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric double-cocoon-harvest-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/double-cocoon-harvest-volume.json"
      }
    },
    "displayName": "農林水産省「繭生産統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500224"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "繭生産統計の累年の表は2004年が最後の年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1886, 1887, 1889, 1890, 1891, 1892, 1893, 1894, 1895, 1896, 1898, 1899, 1900, 1901, 1902, 1903, 1904, 1905, 1906, 1907, 1908, 1909, 1910, 1911, 1912, 1913, 1914, 1915, 1916, 1917, 1918, 1919, 1920, 1921, 1922, 1923, 1924, 1925, 1926, 1927, 1928, 1929, 1930, 1931, 1932, 1933, 1934, 1935, 1936, 1937, 1938, 1940, 1941, 1942, 1943, 1944, 1945, 1946, 1947, 1948, 1949, 1950, 1951, 1952, 1953, 1954, 1955, 1956, 1957, 1958, 1959, 1960, 1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "silk-cocoon-production-statistics",
  "isActive": false
};
