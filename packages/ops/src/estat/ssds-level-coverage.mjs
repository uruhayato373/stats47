/**
 * 社会・人口統計体系 (SSDS) の「都道府県の表」と「市区町村の表」を項目で結ぶ。
 *
 * なぜ要るか: 2026-10-22 に市区町村の表だけを見て 530 指標を作り、同じ項目が都道府県の表にもあるのに
 * 都道府県ランキングが作られなかった (2026-12-08 に 528 件を確認)。候補の台帳は (表の ID, 項目コード) で
 * 採用済みを数えるので、市区町村の表を出典にした指標は都道府県の項目の側から「誰も使っていない」に見え、
 * 4,000 件の候補に埋もれていた。ここで両方の表を結び、検査・順番待ち・週次の監査が同じ対応を読む。
 *
 * 結び方: 市区町村の表 → 対になる都道府県の表 (ID の規則) → コードの接頭辞を落とした項目名の完全一致。
 * 表ごとにコードが振り直されることがあるので、コードでは結ばない (packages/data-configs/src/ingest/city-source.ts と同じ判断)。
 * 曖昧な一致は採らない: 都道府県の表で同じ名前が 2 つ以上あれば結ばない (取り違えた指標は 47 行そろって値も妥当に見え、検査で捕まらない)。
 */

/** SSDS の項目名の先頭に埋まっているコード (`#A03503_65歳以上人口割合`) を落とす */
export function stripCatCodePrefix(name) {
  return String(name ?? "").replace(/^#?[A-Za-z0-9]+_/, "").replace(/\s/g, "").trim();
}

/**
 * 市区町村の表 (廃置分合処理済み) の ID から、対になる都道府県の表の ID を返す。対が無ければ null。
 * packages/data-configs/src/ssds/entity-source.ts の prefToCityStatsDataId の逆向き
 * (基礎データ 00000101NN ⇄ 00000202NN、社会生活統計指標 00000102NN ⇄ 00000203NN。NN は 01〜11)。
 */
export function cityToPrefStatsDataId(cityId) {
  const match = /^000002(02|03)(\d{2})$/.exec(String(cityId));
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 11) return null;
  return `0000010${match[1] === "02" ? "1" : "2"}${match[2]}`;
}

/**
 * 両方の表の項目から対応表を作る。
 * @param {Record<string, Array<{ code: string, name: string }>>} prefTables 都道府県の表の ID → 項目
 * @param {Record<string, Array<{ code: string, name: string }>>} cityTables 市区町村の表の ID → 項目
 * @returns {Array<{ cityStatsDataId: string, cityCat01: string, prefStatsDataId: string, prefCat01: string, name: string }>}
 */
export function buildLevelLinks(prefTables, cityTables) {
  const links = [];
  for (const cityId of Object.keys(cityTables).sort()) {
    const prefId = cityToPrefStatsDataId(cityId);
    const prefItems = prefId ? prefTables[prefId] : null;
    if (!prefItems) continue;
    const byName = new Map();
    for (const item of prefItems) {
      const name = stripCatCodePrefix(item.name);
      if (!name) continue;
      byName.set(name, [...(byName.get(name) ?? []), item]);
    }
    for (const item of cityTables[cityId]) {
      const name = stripCatCodePrefix(item.name);
      const hits = name ? byName.get(name) : null;
      if (!hits || hits.length !== 1) continue;
      links.push({ cityStatsDataId: cityId, cityCat01: item.code, prefStatsDataId: prefId, prefCat01: hits[0].code, name });
    }
  }
  return links.sort((a, b) => a.cityStatsDataId.localeCompare(b.cityStatsDataId) || a.cityCat01.localeCompare(b.cityCat01));
}

const pairOf = (statsDataId, cdCat01) => `${statsDataId}|${cdCat01}`;

/**
 * 指標の定義 (data/metrics/<key>.ts) の本文から、突き合わせに使う項目だけを読む。
 * 型を import せず文字列で読むのは、依存を入れない CI の job と素の node のスクリプトから呼ぶため
 * (enumerate-ssds-indicators.mjs・build-expansion-queue.mjs と同じ読み方)。読めない定義は null。
 */
export function parseMetricSource(text) {
  const str = (field) => text.match(new RegExp(`["']?${field}["']?:\\s*["']([^"']+)["']`))?.[1] ?? null;
  const key = str("key");
  if (!key) return null;
  const entities = [...(text.match(/["']?entities["']?:\s*\[([^\]]*)\]/)?.[1] ?? "").matchAll(/["']([a-z-]+)["']/g)].map((m) => m[1]);
  return {
    key,
    statsDataId: str("statsDataId"),
    cdCat01: str("cdCat01"),
    entities,
    isActive: !/["']?isActive["']?:\s*false/.test(text),
  };
}

/**
 * 都道府県版を作れるのに市区町村だけになっている指標を返す。
 * 対象: 公開の対象 (isActive) で、entities が市区町村だけで、出典の項目が対応表にあるもの。
 * duplicateOf は、都道府県の同じ項目を別の指標がすでに使っているときのその指標の key (統合の候補)。
 */
export function findLevelGaps(metrics, links) {
  const linkByCity = new Map(links.map((l) => [pairOf(l.cityStatsDataId, l.cityCat01), l]));
  const prefUsers = new Map();
  for (const m of metrics) {
    if (m.entities.includes("prefecture") && m.statsDataId && m.cdCat01) prefUsers.set(pairOf(m.statsDataId, m.cdCat01), m.key);
  }
  const gaps = [];
  for (const m of metrics) {
    if (!m.isActive || !m.entities.includes("city") || m.entities.includes("prefecture")) continue;
    if (!m.statsDataId || !m.cdCat01) continue;
    const link = linkByCity.get(pairOf(m.statsDataId, m.cdCat01));
    if (!link) continue;
    gaps.push({
      key: m.key,
      name: link.name,
      prefStatsDataId: link.prefStatsDataId,
      prefCat01: link.prefCat01,
      duplicateOf: prefUsers.get(pairOf(link.prefStatsDataId, link.prefCat01)) ?? null,
    });
  }
  return gaps.sort((a, b) => a.key.localeCompare(b.key));
}

/**
 * 基準 (既知の取りこぼしの key の一覧・縮小専用) と突き合わせる。
 * added = 基準に無い取りこぼし (新しく作られた市区町村だけの指標)。resolved = 基準に残っているが、もう取りこぼしでない key。
 * どちらかがあれば検査は落ちる (added は都道府県の表を出典にして直す、resolved は基準から消す)。
 */
export function compareWithBaseline(gaps, baselineKeys) {
  const gapKeys = new Set(gaps.map((g) => g.key));
  const baseline = new Set(baselineKeys);
  return {
    added: gaps.filter((g) => !baseline.has(g.key)),
    resolved: [...baseline].filter((key) => !gapKeys.has(key)).sort(),
  };
}

/** 都道府県の項目 (表の ID|項目コード) → その項目を市区町村だけで持つ指標の key。順番待ちが先頭へ出すのに使う */
export function prefPairToCityMetric(gaps) {
  return new Map(gaps.filter((g) => !g.duplicateOf).map((g) => [pairOf(g.prefStatsDataId, g.prefCat01), g.key]));
}

/**
 * 県版の追加候補について、県の表の最新年が指標の終わりの年に届かないときの指摘を返す (届いていれば null)。
 * 終わりの年を補助の出典 (supplementalSources) が受け持つ指標は、県の表が古いのではなく、
 * 補助の表に県の値があるかを確かめる必要がある (2025 年国勢調査の 86 件を「県の完全年が古い」と誤って止めていた)。
 */
export function prefectureYearIssue(latestFull, metric) {
  if (Number(latestFull) >= metric.years.to) return null;
  const supplemented = (metric.supplementalSources ?? []).some((s) => s.years.includes(metric.years.to));
  return supplemented ? "補完年の県の値を確認" : "県の完全年が古い";
}
