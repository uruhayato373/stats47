/**
 * subtitle に調査方法の定型文が入っているかの判定。
 *
 * subtitle は同名の指標を区別する短い定義補足で、調査方法 (対象の都市・世帯・期間) は note が持つ
 * (正典: `.claude/rules/metric-config-standards.md`「フィールドの役割」)。
 * 家計調査の 825 件は「調査方法の書き出し + title」などを subtitle に入れていて、一覧の「title（subtitle）」が
 * 「納豆消費支出額（都道府県庁所在市の二人以上世帯の年間納豆消費支出額）」になっていた (2026-11-14 に note へ移した)。
 * lint の subtitle-redundant は「subtitle が title を包含する」形を定義補足として通すので、この形は別に判定する。
 */

/**
 * 家計調査の調査方法 (対象の都市・世帯・期間) を書いた subtitle の書き出し。出典の種類を問わず止める。
 * 家計調査から計算する external の指標 (エンゲル係数・情報通信係数) も 2026-12-17 に note へ移した。
 * 図の「県庁所在市」の表記は、note の「値は都道府県庁所在市…」で判定する (type-chart-input.ts・quick-still.ts)。
 */
const SURVEY_METHOD_SUBTITLE_PREFIX = "都道府県庁所在市の二人以上世帯の";

/** 家計調査の取得レシピ (source.kind: kakei-chousa) の指標だけに掛ける書き出し。「…に占める」など別の調査でも使いうる形 */
const KAKEI_SURVEY_METHOD_SUBTITLE_PREFIX = "家計調査（二人以上世帯）の調査世帯";

/**
 * subtitle が調査方法の書き出しで始まるか。後ろに title や括弧書きが続いても、調査方法を subtitle に書いた形として数える。
 * @param opts.sourceKind 指標の source.kind。kakei-chousa なら広い書き出しも数える
 */
export function isSurveyMethodSubtitle(
  subtitle: string | null | undefined,
  opts: { sourceKind?: string } = {}
): boolean {
  const s = subtitle?.trim();
  if (!s) return false;
  if (s.startsWith(SURVEY_METHOD_SUBTITLE_PREFIX)) return true;
  return opts.sourceKind === "kakei-chousa" && s.startsWith(KAKEI_SURVEY_METHOD_SUBTITLE_PREFIX);
}
