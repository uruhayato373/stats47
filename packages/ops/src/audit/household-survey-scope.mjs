/**
 * 家計調査の県別の値を扱う記事に、対象 (都道府県庁所在市の二人以上の世帯) を 1 文で足す純関数。
 *
 * 81 本の公開記事が対象を書いておらず、県全体や一人暮らしの値に読めた (2026-12-25)。
 * 記事がリンクする家計調査の指標の定義が、すべて「県庁所在市・二人以上」のときだけ足す。
 * 勤労者世帯や全国月次のように対象が違う指標が 1 つでも混ざる記事は、文を決められないので触らない。
 */
export const HOUSEHOLD_SCOPE_SENTENCE =
  "この記事で使う家計調査の県別の値は、都道府県庁所在市に住む二人以上の世帯のものです。県全体や、一人暮らしの世帯の値ではありません。";

/** @returns {"capital" | "other" | null} 家計調査の指標でなければ null */
export function householdScopeOf(metric) {
  const isHousehold = metric?.source?.kind === "kakei-chousa" || /家計調査/.test(`${metric?.source?.displayName ?? ""}${metric?.note ?? ""}`);
  if (!isHousehold) return null;
  return /県庁所在市/.test(metric.note ?? "") && /二人以上/.test(metric.note ?? "") ? "capital" : "other";
}

/** 最初の見出しの直前へ 1 文を足す。足さないときは理由を返す */
export function addHouseholdScope(content, metricOf) {
  if (/(?:二|2|２)人以上/.test(content)) return { content, added: false, reason: "written" };
  // 関連する統計として家計調査の指標へリンクしているだけの記事は、本文に調査名が無い
  if (!content.includes("家計調査")) return { content, added: false, reason: "not-household" };
  const keys = [...new Set([...content.matchAll(/\/ranking\/([a-z0-9-]+)/g)].map((m) => m[1]))];
  const scopes = keys.map((key) => householdScopeOf(metricOf(key))).filter(Boolean);
  if (scopes.length === 0) return { content, added: false, reason: "not-household" };
  if (scopes.includes("other")) return { content, added: false, reason: "mixed" };
  // 「単身世帯が多い県だから支出が少ない」のような説明は、単身世帯を含まない値では成り立たない。文を足すだけでは矛盾が残る
  if (/(?:単身|単独)世帯/.test(content)) return { content, added: false, reason: "contradiction" };
  const heading = /^## /m.exec(content);
  if (!heading) return { content, added: false, reason: "no-heading" };
  return {
    content: `${content.slice(0, heading.index)}${HOUSEHOLD_SCOPE_SENTENCE}\n\n${content.slice(heading.index)}`,
    added: true,
    reason: "added",
  };
}
