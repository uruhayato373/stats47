/**
 * SSDS の「#」付きの項目 (県版の指標。題名が「#A011000_総人口」のように符号を持つ) を、元の項目まで辿って重複を見つける。
 *
 * 題名の先頭の「#符号_」を残したまま既存の指標の題名と比べると、同じ量でも一致せず、検査が重複を見逃す
 * (2026-12-20 の拡充で 19 件。総人口 #A011000 は A1101、実質収支比率 #D01102 は D2102 の別名だった)。
 * 「#」付きの項目の計算式 (data/estat/ssds-year-format/definitions.json の indicators) が、基礎項目 1 つへ名前を付けただけ
 * (「総人口 A1101」) のときは、その基礎項目と同じ量である。基礎項目が既に指標になっていれば重複として止める。
 * 割り算や足し算を含む計算式 (「A1101/A1101[-1]」など) は、同じ量かどうかを機械では決めないので何も言わない。
 */

/** 題名の先頭の「#符号_」 (#A011000_ / A1101_) を落とす。city-source.ts の stripCatCodePrefix と同じ規則 */
export const stripIndicatorCode = (title) => title.replace(/^#?[A-Za-z0-9]+[_＿]/, "").trim();

/** 基礎項目の符号 (C5701) → 基礎項目の表 (A=0000010101 … L=0000010112)。分野の文字が表を決める。「#」付きの指標は別の分野の基礎項目を指すことがある */
export function tableOfItemCode(code) {
  const field = "ABCDEFGHIJKL".indexOf(code?.[0]);
  return field < 0 ? null : `00000101${String(field + 1).padStart(2, "0")}`;
}

/**
 * 計算式が基礎項目 1 つへ名前を付けただけなら、その基礎項目の符号。それ以外は null。
 * 「名前 符号」の形で、符号がちょうど 1 つ (計算式の末尾) のときだけ。演算の記号や括弧の添字を持つ式は含まない。
 * @param {{ formula: string, baseItems: string[] } | undefined} indicator
 */
export function aliasedBaseItem(indicator) {
  if (!indicator || indicator.baseItems?.length !== 1) return null;
  const [code] = indicator.baseItems;
  const formula = indicator.formula.replace(/\s+/g, " ").trim();
  if (!formula.endsWith(` ${code}`)) return null;
  const head = formula.slice(0, -code.length - 1);
  return /[A-M][0-9]{2,8}/.test(head) ? null : code;
}

/**
 * 候補 (「#」付きの項目) が、元の基礎項目と同じ量で、その基礎項目が既に定義・候補になっているときの相手を返す。
 * @param {{ statsDataId: string, cdCat01: string }} candidate
 * @param {Map<string, { formula: string, baseItems: string[] }>} indicators 指標符号 (#A011000) → 計算式
 * @param {Map<string, string[]>} existingKeys 「統計表ID|符号」→ その項目を出典にしている既存の指標の key
 * @param {Set<string>} pendingIds 「統計表ID|符号」の形の、まだ定義にしていない候補
 * @returns {{ baseId: string, existing: string[], pending: boolean } | null}
 */
export function baseItemTwin(candidate, indicators, existingKeys, pendingIds) {
  if (!candidate.cdCat01.startsWith("#")) return null;
  const base = aliasedBaseItem(indicators.get(candidate.cdCat01));
  const table = base && tableOfItemCode(base);
  if (!table) return null;
  const baseId = `${table}|${base}`;
  const existing = existingKeys.get(baseId) ?? [];
  const pending = pendingIds.has(baseId);
  return existing.length || pending ? { baseId, existing, pending } : null;
}

/** 題名の「（平成23年基準）」のような基準年の区別子 (括弧の中に「基準」を含むもの) */
const BASIS_QUALIFIER = /[（(][^（）()]*基準[^（）()]*[）)]/;

/** 項目名 (符号つき) が基準年の区別子を持つか。基準年が違う系列は、題名が同じでも別の系列 (県民経済計算の平成17・23・27年基準) */
export const hasBasisQualifier = (rawName) => BASIS_QUALIFIER.test(rawName);

/**
 * 候補同士・既存との題名の比較に使う鍵。符号を落とし、括弧と空白を除く。基準年の区別子は残す (キューの題は落としている)。
 * 同じ鍵でも出典の調査が違えば別の系列 (家計調査と全国家計構造調査の同名の項目) なので、呼び手は調査の id を足して比べる。
 */
export const distinctTitleKey = (rawName) => stripIndicatorCode(rawName).normalize("NFKC").replace(/[\s()]/g, "").replace(/年推計$/, "年");

/**
 * 既存の指標が「#」付きの項目 (基礎項目の別名) を出典にしているとき、その基礎項目の組 → 既存の指標の key。
 * 候補が基礎項目の側 (消費者物価地域差指数 C5701 など) なら、別名で既に公開している指標と同じ量になる。
 * @param {Map<string, string[]>} existingKeys 「統計表ID|符号」→ 既存の指標の key
 * @param {Map<string, { formula: string, baseItems: string[] }>} indicators
 * @returns {Map<string, string[]>} 「基礎項目の表ID|符号」→ 別名を出典にしている既存の指標の key
 */
export function indexAliasedExisting(existingKeys, indicators) {
  const out = new Map();
  for (const [id, keys] of existingKeys) {
    const code = id.split("|")[1];
    if (!code?.startsWith("#")) continue;
    const base = aliasedBaseItem(indicators.get(code));
    const table = base && tableOfItemCode(base);
    if (!table) continue;
    const baseId = `${table}|${base}`;
    out.set(baseId, [...(out.get(baseId) ?? []), ...keys]);
  }
  return out;
}
