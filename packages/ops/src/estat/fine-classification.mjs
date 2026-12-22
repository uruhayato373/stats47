/**
 * 拡充の候補のうち「細分」(男女・年齢・構成比・調査票の別など) を、置き場所ごとに分ける純粋関数。
 *
 * なぜ要るか (2026-12-22): 細分 1,367 件は次の束に出さない決まりだけがあり、なぜ出さないのか・どこへ置くのかが
 * 1 件ずつ追えなかった。検査 (audit-indicator-expansion.mjs) が候補ごとにここの結果を台帳へ書く。
 *
 * 区分:
 *   duplicate    同じ量の指標が既にある・候補の中に同じ量がある → 作らない
 *   hold         年の区切りか出典が決まらない → 決まるまで作らない
 *   ended        47 都道府県がそろう最新の年が古い → 単独のランキングにしない (推移や過去の内訳にだけ使える)
 *   variant      同じ項目の「基本票」の指標が公開済みの「詳細票」 → 作らない
 *   breakdown    男女・年齢などの内訳 → 単独のランキングにせず、元の指標の内訳として載せる
 *   independent  上のどれでもない → 単独の指標の候補
 */

/** 47 都道府県がそろう最新の年がこれより前なら、いまの姿を表さない系列として扱う */
export const CURRENT_SINCE_YEAR = 2020;

const DUPLICATE_ISSUES = ["別名の指標が既存定義にある", "候補内で同名", "元の項目の候補と同量", "元の項目が既存定義と同量", "既存定義と同名", "既存定義と同じ項目"];
const UNRESOLVED_ISSUES = ["年・年度不明", "調査未解決", "最終年47県未充足", "重複行"];
const BREAKDOWN = /男|女|\d歳|構成比|再掲|自然度|行動者率|子供が|母親の年齢|（\d+人）|\d+区分|ha/;

/**
 * @param {{ title: string, year: string | null | undefined, issues: string[] }} item
 * @param {ReadonlySet<string>} definedTitles 既に指標の定義がある項目の題名 (「（基本票）」を含む原文)
 * @returns {{ kind: string, reason: string }}
 */
export function classifyFine({ title, year, issues }, definedTitles) {
  const unresolved = issues.filter((issue) => UNRESOLVED_ISSUES.includes(issue));
  if (unresolved.length) return { kind: "hold", reason: unresolved.join("・") };
  const duplicated = issues.filter((issue) => DUPLICATE_ISSUES.includes(issue));
  if (duplicated.length) return { kind: "duplicate", reason: duplicated.join("・") };
  if (issues.length) return { kind: "hold", reason: issues.join("・") };
  if (!(Number(year) >= CURRENT_SINCE_YEAR)) return { kind: "ended", reason: `最新が${year ?? "不明"}年` };
  const basic = title.replace("詳細票", "基本票");
  if (basic !== title && definedTitles.has(basic)) return { kind: "variant", reason: `${basic} が公開済み` };
  if (BREAKDOWN.test(title)) return { kind: "breakdown", reason: "男女・年齢などの内訳" };
  return { kind: "independent", reason: "単独の指標の候補" };
}
