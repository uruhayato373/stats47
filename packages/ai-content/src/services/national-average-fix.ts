/**
 * 生成直後の「全国平均」を、プロンプトが指定した呼び名 (averageLabel) へ機械で置き換える。
 *
 * プロンプトは公表の全国値が無い指標で「N都道府県の単純平均」と書くよう指示しているが、
 * Gemini flash-lite は時々「全国平均」と書き、公開前の監査 (`national-average-wording`) で落ちる
 * (2026-12-02 の日次 run は 3 件すべてがこれで最初に落ちた)。言い換えても文が崩れない箇所だけを
 * 置き換え、崩れる箇所は残して監査に落とさせる (監査は緩めない)。判定は公開済みの解説を
 * 置き換えたときと同じ `national-average-wording.mjs`。
 *
 * 公表の全国値がある指標 (averageLabel が単純平均でない) は、監査が「全国平均」を公表値の意味と
 * 扱って止めないので、何もしない。
 */
import { applyReplacement } from "@stats47/ops/ai-content/lib/national-average-wording.mjs";

export function fixNationalAverageWording<T extends object>(
  parsed: T,
  averageLabel: string,
): { parsed: T; replaced: number; remaining: number } {
  if (!averageLabel.includes("単純平均")) return { parsed, replaced: 0, remaining: 0 };
  const result = applyReplacement(parsed, averageLabel, { hasPublishedNational: false });
  return { parsed: result.row, replaced: result.replaced, remaining: result.remaining };
}
