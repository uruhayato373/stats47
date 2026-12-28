/**
 * 県名×市区町村ランキング (`/municipalities/ranking/<key>/<県コード>`) を段階で出すときの、段階ごとの状況と判定 (純関数)。
 *
 * なぜ要るか (MUNI-PREF-RANKING-WAVES-01・2026-12-08 オーナー決定): 条件を満たす 561 指標 × 47 県 = 26,367 ページを
 * 一度に出さず、約 100 指標ずつ出して 4 週ごとに伸びを確かめる。段階を進める判断を人の記憶に頼ると止まるので、
 * 台帳 (data/municipalities/catalog/prefecture-ranking.json) と GSC の週次の写しから、毎週の監査が次の一手を出す。
 *
 * 判定の約束:
 *   - 予定の段階 (planned) は、commentaryKeys の全指標に市区町村の解説があれば「出す準備ができた」。本番反映はオーナー承認。
 *   - 出した段階 (released) は、写しの 28 日の窓が丸ごと releasedAt 以降に入った週で判定する。それより前は「待ち」。
 *   - 1 ページあたりの表示 = 段階の県内ページの表示の合計 ÷ ページ数 (指標数 × 47 から、値の少ない県の分を引いた数)。表示 0 のページも分母に入れる。
 *   - 比べる相手 = 全国版の市区町村ランキングで表示のあったページの平均 (表示 0 のページは数えない)。
 *     段階の側に厳しい比べ方にしてあり、これを上回れば次の段階へ進める。下回れば止めて、sitemap から外すかを決める。
 */

import { resolvePeriods } from "../metrics/periods.mjs";
import { PREFECTURE_COUNT, to2DigitPrefCode } from "../../../area/mirror/prefectures.cjs";

/** 出してから判定するまでの日数。GSC の写しは 28 日の集計なので、その窓が丸ごと出した後に入るまで待つ */
export const JUDGE_AFTER_DAYS = 28;
/** 予定の段階の解説がこの日数を過ぎても揃わなければ遅れとして出す */
export const COMMENTARY_OVERDUE_DAYS = 21;
/** 次の段階に入れる指標の数 */
export const WAVE_SIZE = 100;

const DAY_MS = 86_400_000;
const PREF_PAGE = /^https:\/\/stats47\.jp\/municipalities\/ranking\/([^/?#]+)\/(\d{5})\/?$/;
const NATIONAL_PAGE = /^https:\/\/stats47\.jp\/municipalities\/ranking\/([^/?#]+)\/?$/;

const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const daysBetween = (fromIso, toIso) => Math.floor((toDate(toIso).getTime() - toDate(fromIso).getTime()) / DAY_MS);

/** ISO 週 (`2026-W48`) の日曜 (週の最終日) を `YYYY-MM-DD` で返す。GSC の写しはこの日までの 28 日の集計 */
export function isoWeekEnd(week) {
  const match = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!match) throw new Error(`ISO 週の形でない: ${week}`);
  const jan4 = Date.UTC(Number(match[1]), 0, 4);
  const jan4Weekday = (new Date(jan4).getUTCDay() + 6) % 7;
  const monday = jan4 - jan4Weekday * DAY_MS + (Number(match[2]) - 1) * 7 * DAY_MS;
  return new Date(monday + 6 * DAY_MS).toISOString().slice(0, 10);
}

/**
 * GSC の pages.csv の行を、県内ページの指標ごとの表示と、全国版の表示に分ける。
 * @param {Array<{ page: string, impressions: string|number }>} rows
 */
export function aggregateImpressions(rows) {
  const prefByKey = new Map();
  const nationalByKey = new Map();
  for (const row of rows) {
    const impressions = Number(row.impressions) || 0;
    const pref = PREF_PAGE.exec(row.page);
    if (pref) {
      prefByKey.set(pref[1], (prefByKey.get(pref[1]) ?? 0) + impressions);
      continue;
    }
    const national = NATIONAL_PAGE.exec(row.page);
    if (national) nationalByKey.set(national[1], (nationalByKey.get(national[1]) ?? 0) + impressions);
  }
  const shown = [...nationalByKey.values()].filter((value) => value > 0);
  const nationalPerPage = shown.length ? shown.reduce((a, b) => a + b, 0) / shown.length : null;
  return { prefByKey, nationalPerPage };
}

/**
 * @param {{ waves: Array<{ id: string, status: "planned"|"released", decidedAt: string, releasedAt?: string, commentaryKeys?: string[], keys: string[] }>, queue: string[], missingPrefectures?: Array<{ prefectures: string[], keys: string[] }> }} ledger
 * @param {{ today: string, week: string|null, rows: Array<{ page: string, impressions: string|number }>, commentaryDone: Set<string> }} input
 */
export function summarizeWaves(ledger, { today, week, rows, commentaryDone }) {
  const { prefByKey, nationalPerPage } = aggregateImpressions(rows);
  // 写しの 28 日の窓は、取得の遅れの分だけ週の日曜より早く終わる。日曜で比べると公開前の日が混ざった窓で判定してしまう
  const weekEnd = week ? resolvePeriods({ source: "gsc", week }).rolling28d.periodEnd : null;
  const missingCount = new Map((ledger.missingPrefectures ?? []).flatMap((group) => group.keys.map((key) => [key, group.prefectures.length])));
  const waves = ledger.waves.map((wave) => {
    const pages = wave.keys.reduce((sum, key) => sum + PREFECTURE_COUNT - (missingCount.get(key) ?? 0), 0);
    const impressions = wave.keys.reduce((sum, key) => sum + (prefByKey.get(key) ?? 0), 0);
    const base = { id: wave.id, status: wave.status, metrics: wave.keys.length, pages };
    if (wave.status === "planned") {
      const targets = wave.commentaryKeys ?? [];
      const missing = targets.filter((key) => !commentaryDone.has(key));
      const age = daysBetween(wave.decidedAt, today);
      if (missing.length === 0) {
        return { ...base, state: "ready", commentary: { done: targets.length, total: targets.length, missing }, next: "解説が揃った。releasedAt を入れて status を released にし、本番反映の承認を取る" };
      }
      const overdue = age > COMMENTARY_OVERDUE_DAYS;
      return {
        ...base,
        state: overdue ? "commentary-overdue" : "writing-commentary",
        commentary: { done: targets.length - missing.length, total: targets.length, missing },
        next: `市区町村の解説を書く (残り ${missing.length} 指標: ${missing.join(", ")})${overdue ? ` — 決定から ${age} 日で遅れ` : ""}`,
      };
    }
    const perPage = pages ? impressions / pages : 0;
    const measured = { ...base, releasedAt: wave.releasedAt, impressions, perPage, nationalPerPage };
    if (!wave.releasedAt) return { ...measured, state: "released-no-date", next: "本番に出た日 (releasedAt) が無いので 4 週の判定はしない" };
    // 28 日の窓 (weekEnd を含む 28 日) が丸ごと出した日以降に入った最初の週末
    const judgeOn = new Date(toDate(wave.releasedAt).getTime() + (JUDGE_AFTER_DAYS - 1) * DAY_MS).toISOString().slice(0, 10);
    if (!weekEnd || weekEnd < judgeOn) {
      return { ...measured, state: "waiting", judgeOn, next: `判定は ${judgeOn} 以降の週の写しで行う` };
    }
    if (nationalPerPage === null) return { ...measured, state: "no-baseline", judgeOn, next: "全国版の表示が写しに無く、比べられない" };
    return perPage >= nationalPerPage
      ? { ...measured, state: "expand", judgeOn, next: "全国版の平均以上。次の段階を順番待ちの先頭から作ってよい" }
      : { ...measured, state: "stop", judgeOn, next: "全国版の平均を下回った。次の段階へ進まず、この段階を sitemap から外すかをオーナーが決める" };
  });

  const planned = waves.some((wave) => wave.status === "planned");
  const lastReleased = [...waves].reverse().find((wave) => wave.status === "released");
  const proposeNext = !planned && lastReleased?.state === "expand" && ledger.queue.length > 0;
  return {
    week,
    weekEnd,
    nationalPerPage,
    waves,
    queue: ledger.queue.length,
    nextWave: proposeNext ? ledger.queue.slice(0, WAVE_SIZE) : [],
  };
}

/**
 * 公開の束ごとの、週別 (確定 7 日) の検索の実績。束どうしは足さず、公開日と比べられるかを週ごとに付ける。
 *   - rows が無い週は「未取得」(値は null)。0 で埋めない
 *   - 公開前の週は「公開前」、公開日をまたぐ週は「公開日を含む」とし、7 日ぶんの実績として扱わない
 *   - 行があるページだけが shown に入る。行の無いページが 0 表示だったかは記録から分からない
 * @param {{ waves: Array<{ id: string, status: string, releasedAt?: string, keys: string[] }>, missingPrefectures?: Array<{ prefectures: string[], keys: string[] }> }} ledger
 * @param {Array<{ week: string, periodStart: string, periodEnd: string, rows: Array<{ page: string, clicks: string|number, impressions: string|number }>|null }>} weeks
 */
export function waveWeeklySearch(ledger, weeks) {
  const missingCount = new Map((ledger.missingPrefectures ?? []).flatMap((group) => group.keys.map((key) => [key, group.prefectures.length])));
  return ledger.waves
    .filter((wave) => wave.status === "released" && wave.releasedAt)
    .map((wave) => {
      const keys = new Set(wave.keys);
      const pages = wave.keys.reduce((sum, key) => sum + PREFECTURE_COUNT - (missingCount.get(key) ?? 0), 0);
      return {
        id: wave.id,
        releasedAt: wave.releasedAt,
        metrics: wave.keys.length,
        pages,
        weeks: weeks.map(({ week, periodStart, periodEnd, rows }) => {
          const base = { week, periodStart, periodEnd, daysAfterRelease: daysBetween(wave.releasedAt, periodEnd) + 1 };
          const empty = { shown: null, clicked: null, clicks: null, impressions: null };
          if (periodEnd < wave.releasedAt) return { ...base, ...empty, state: "before-release", daysAfterRelease: 0 };
          if (rows === null) return { ...base, ...empty, state: "not-recorded" };
          const hit = rows.filter((row) => keys.has(PREF_PAGE.exec(row.page)?.[1]));
          const sum = (field) => hit.reduce((total, row) => total + (Number(row[field]) || 0), 0);
          return { ...base, state: periodStart < wave.releasedAt ? "partial" : "full", shown: hit.length, clicked: hit.filter((row) => Number(row.clicks) > 0).length, clicks: sum("clicks"), impressions: sum("impressions") };
        }),
      };
    });
}

/**
 * 配信値から、県別ページを作らない県 (値のある自治体が下限未満) を指標ごとに求め、同じ県の組をまとめる。
 * @param {Map<string, Array<{ prefectureCode: string }>>} valuesByKey 指標 → 最新年の行
 * @param {{ prefCodes: string[], min: number }} options prefCodes は 5 桁の県コード
 */
export function groupMissingPrefectures(valuesByKey, { prefCodes, min }) {
  const groups = new Map();
  for (const [key, rows] of [...valuesByKey].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const counts = new Map();
    for (const row of rows) counts.set(row.prefectureCode, (counts.get(row.prefectureCode) ?? 0) + 1);
    const missing = prefCodes.filter((code) => (counts.get(code) ?? 0) < min).map((code) => to2DigitPrefCode(code));
    if (missing.length === 0) continue;
    const id = missing.join(",");
    if (!groups.has(id)) groups.set(id, { prefectures: missing, keys: [] });
    groups.get(id).keys.push(key);
  }
  return [...groups.values()].sort((a, b) => a.prefectures.length - b.prefectures.length || (a.keys[0] < b.keys[0] ? -1 : 1));
}

/** 毎週の監査に出す文面 */
export function formatWaves(summary) {
  const lines = [`県名×市区町村ランキングの段階 (GSC ${summary.week ?? "写しなし"} / 全国版の 1 ページあたり表示 ${summary.nationalPerPage?.toFixed(1) ?? "-"})`];
  for (const wave of summary.waves) {
    const head = `- ${wave.id} [${wave.state}] ${wave.metrics} 指標 / ${wave.pages} ページ`;
    const numbers = wave.status !== "planned" && summary.weekEnd && wave.releasedAt > summary.weekEnd ? ` / 表示 未計測 (記録は ${summary.weekEnd} まで)` : wave.status === "released" ? ` / 表示 ${wave.impressions} (1 ページあたり ${wave.perPage.toFixed(1)})` : ` / 解説 ${wave.commentary.done}/${wave.commentary.total}`;
    lines.push(`${head}${numbers} — ${wave.next}`);
  }
  lines.push(`- 順番待ち ${summary.queue} 指標`);
  if (summary.nextWave.length) lines.push(`- 次の段階の案 (先頭 ${summary.nextWave.length} 指標): ${summary.nextWave.slice(0, 5).join(", ")} …`);
  if (summary.waves.some((wave) => wave.state === "commentary-overdue" || wave.state === "stop")) lines.push("⚠ 段階の作業が止まっているか、判定が止めるを示している");
  return lines.join("\n");
}
