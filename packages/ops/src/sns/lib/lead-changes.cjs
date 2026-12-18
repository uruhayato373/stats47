'use strict';
/**
 * 順位が入れ替わるリールの題材を探すための集計 (純粋関数)。都道府県の年次の値から、首位の交代の回数、
 * 1 位と 2 位が最も近づいた年、上位 3 県の中で最も大きく動いた順位を数える。
 * 機械で分かるのはここまでで、意外性・説明のしやすさ・統計の定義の変更の有無は人が審査する
 * (docs/10_SNS戦略/01_SNSコンテンツ設計.md §3 の審査)。
 */
const { isPrefectureAreaCode: isPref, PREFECTURE_COUNT } = require('../../../../area/mirror/prefectures.cjs');

/** @param {{areaCode:string, areaName:string, yearCode:string, value:number}[]} rows */
function leadChangeStats(rows) {
  const byYear = new Map();
  for (const r of rows) {
    if (!isPref(r.areaCode) || !Number.isFinite(r.value)) continue;
    const year = String(r.yearCode).slice(0, 4);
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year).push(r);
  }
  // 47 都道府県が揃った年だけを使う (欠けた年の首位は比べられない)
  const years = [...byYear].filter(([, v]) => v.length === PREFECTURE_COUNT).sort(([a], [b]) => a.localeCompare(b));
  if (years.length < 5) return null;
  const ranked = years.map(([year, v]) => ({ year, top: [...v].sort((a, b) => b.value - a.value) }));
  let changes = 0;
  let closest = null;
  const flags = new Set();
  ranked.forEach(({ year, top }, i) => {
    const [first, second] = top;
    if (first.value === second.value) flags.add('首位が同値の年がある');
    if (i && ranked[i - 1].top[0].areaCode !== first.areaCode) changes++;
    const ratio = first.value ? (first.value - second.value) / first.value : 1;
    if (first.value > 0 && (!closest || ratio < closest.ratio))
      closest = { year, ratio, gap: first.value - second.value, first: first.areaName, second: second.areaName };
  });
  // 最新年の上位 3 県が、期間中にどこまで順位を下げていたか
  const rankOf = (top, code) => top.findIndex((r) => r.areaCode === code) + 1;
  const swing = ranked.at(-1).top.slice(0, 3).map((r) => ({
    name: r.areaName,
    worst: Math.max(...ranked.map(({ top }) => rankOf(top, r.areaCode))),
    now: rankOf(ranked.at(-1).top, r.areaCode),
  })).sort((a, b) => b.worst - b.now - (a.worst - a.now))[0];
  const all = [...byYear.keys()].sort();
  if (Number(all.at(-1)) - Number(all[0]) + 1 !== all.length) flags.add('年が飛んでいる');
  if (years.length !== byYear.size) flags.add('47 都道府県が揃わない年がある');
  return {
    years: years.length, from: years[0][0], to: years.at(-1)[0], changes, closest, swing,
    leader: ranked.at(-1).top[0].areaName, flags: [...flags],
  };
}

/** 並べるための点数。交代が 1〜3 回で、接戦の年があり、上位の県が大きく動いた題材を上にする (多すぎる交代は 10 秒で追えない) */
function leadChangeScore(s) {
  if (!s || !s.changes) return 0;
  const changes = s.changes <= 3 ? 3 : s.changes <= 6 ? 1.5 : 0.5;
  const close = s.closest.ratio <= 0.01 ? 3 : s.closest.ratio <= 0.05 ? 2 : s.closest.ratio <= 0.15 ? 1 : 0;
  const swing = Math.min(3, (s.swing.worst - s.swing.now) / 2);
  return Math.round((changes + close + swing) * 10) / 10;
}

module.exports = { leadChangeStats, leadChangeScore };
