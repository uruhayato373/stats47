/**
 * 県別解説 (prefectureCommentary.items) の地域コード・順位・値を、観測値から県名で引いて上書きする (純関数)。
 *
 * 以前はプロンプトが 5 桁の地域コードを LLM に推定させていた。Gemini は中国地方のように番号が並ぶ県で
 * 1 つずれたコードを付け (岡山に広島のコード等)、監査の pref-data-mismatch で落ち続けた (2026-12-02〜03 に
 * gasoline-consumption-quantity が 3 回連続)。コード・順位・値は観測値で決まる事実なので LLM に書かせず、
 * ここで埋める。LLM が書くのは県名と解説の文だけ。
 *
 * 県名が観測値に無い項目は触らずに残す (監査が pref-unknown-area / pref-data-mismatch で落とす)。監査は緩めない。
 */

import { prefectureShortName } from "@stats47/area/short-name";

export interface PrefectureFact {
  areaName: string;
  areaCode?: string;
  rank: number;
  value: number;
}

interface CommentaryItem {
  areaName?: unknown;
  areaCode?: unknown;
  rank?: unknown;
  value?: unknown;
  [key: string]: unknown;
}

/** 「岡山県」と「岡山」、前後の空白の違いを吸収する。北海道の「道」は落とさない (短縮は単一実装の prefectureShortName) */
function normalizeName(name: string): string {
  return prefectureShortName(name.trim());
}

export function fillPrefectureFacts<T extends { prefectureCommentary?: unknown }>(
  parsed: T,
  facts: PrefectureFact[],
): { parsed: T; filled: number; unmatched: string[] } {
  const commentary = parsed.prefectureCommentary as { items?: CommentaryItem[] } | undefined;
  if (!commentary || !Array.isArray(commentary.items)) return { parsed, filled: 0, unmatched: [] };

  const byName = new Map<string, PrefectureFact>();
  for (const fact of facts) if (fact.areaCode) byName.set(normalizeName(fact.areaName), fact);

  let filled = 0;
  const unmatched: string[] = [];
  const items = commentary.items.map((item) => {
    const name = typeof item.areaName === "string" ? item.areaName : "";
    const fact = name ? byName.get(normalizeName(name)) : undefined;
    if (!fact) {
      unmatched.push(name || "(県名なし)");
      return item;
    }
    filled += 1;
    return { ...item, areaName: fact.areaName, areaCode: fact.areaCode, rank: fact.rank, value: fact.value };
  });
  return { parsed: { ...parsed, prefectureCommentary: { ...commentary, items } }, filled, unmatched };
}
