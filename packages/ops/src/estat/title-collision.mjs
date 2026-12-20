/**
 * SSDS の候補が、既にある指標と題名だけで重なったときに、残すか除くかを決める (SSDS-TITLE-COLLISION-01)。
 * キューの構築 (build-expansion-queue.mjs) と指標の生成 (gen-ssds-configs.mjs) が同じ判定を使う。
 *
 * 題名が同じでも、相手が e-Stat の公式の項目名で「…当たり」を名乗る率だけなら、総数は別の指標である
 * (義務教育学校数の総数 E3901 と、6～14歳人口10万人当たり #E0110107)。単位の違いだけでは別の指標と決めない。
 */

/** 総数の指標に付ける区別子。同名の率が区別子を持つので、総数にも要る (validate:config の dup-title) */
export const TOTAL_SUBTITLE = "総数";

/** 題の末尾の括弧を、入れ子 (「（サービス業（他に分類されないもの））」) でも 1 つとして分ける */
export function splitQualifier(title) {
  const text = title.trim();
  if (!/[）)]$/.test(text)) return { base: text, qualifier: null };
  let depth = 0;
  for (let i = text.length - 1; i >= 0; i--) {
    if (/[）)]/.test(text[i])) depth++;
    else if (/[（(]/.test(text[i]) && --depth === 0) {
      const base = text.slice(0, i).trim();
      return base.length >= 2 ? { base, qualifier: text.slice(i + 1, -1).trim() } : { base: text, qualifier: null };
    }
  }
  return { base: text, qualifier: null };
}

/** 括弧の中と空白を除いた題。入れ子の括弧も残さない */
export function normalizeTitle(title) {
  let depth = 0;
  let out = "";
  for (const ch of title) {
    if (/[（(]/.test(ch)) depth++;
    else if (/[）)]/.test(ch)) depth = Math.max(0, depth - 1);
    else if (depth === 0 && !/\s/.test(ch)) out += ch;
  }
  return out;
}

/**
 * @param {string} title 候補の題 (項目コードを除いたもの)
 * @param {{key: string, title: string, isRate: boolean}[]} metrics 既にある指標。isRate は isOfficialRate の結果
 * @param {Set<string>} seenTitles 先に残した候補の題
 * @returns {{keep: true, subtitle: string|null} | {keep: false, reason: string, against: string[]}}
 */
export function judgeTitle(title, metrics, seenTitles = new Set()) {
  const { qualifier } = splitQualifier(title);
  const same = metrics.filter((m) => (qualifier ? m.title === title : normalizeTitle(m.title) === normalizeTitle(title)));
  if (same.some((m) => !m.isRate)) {
    return { keep: false, reason: "率でない同名の指標がある", against: same.filter((m) => !m.isRate).map((m) => m.key) };
  }
  // 区別子のある候補の同名は、基準年などが違う別の系列なので残す (題の「平成○年基準」は呼び手が外している)
  if (!qualifier && seenTitles.has(title)) return { keep: false, reason: "同名の候補が先にある", against: [] };
  return { keep: true, subtitle: qualifier ?? (same.length > 0 ? TOTAL_SUBTITLE : null) };
}

/**
 * validate:config の dup-title (括弧の中を除いた題が同じ指標が 2 件以上あり、区別子 (subtitle) の無いものがある) を、生成の前に見つける。
 * 生成の束の題は「題（区別子）」の形で、分けたあとの基底の題と区別子で既存の指標と照らす。
 * 既存に区別子の無い同名があると、新しい指標に区別子を付けても既存の側が error になる (2026-12-20 に 17 件が生成後に落ちた)。
 * そのときは既存の題名に区別子を足してから生成し直す (key と URL は変えない)。
 *
 * @param {string} base 新しい指標の題 (区別子を除いたもの)
 * @param {string | null | undefined} subtitle 新しい指標の区別子
 * @param {{key: string, title: string, subtitle?: string | null}[]} metrics 既にある指標
 * @returns {{ unqualified: string[], same: string[] }} unqualified = 区別子の無い既存の同名 (足してから生成し直す相手)。same = 同名の既存すべて
 */
export function findDuplicateTitleClash(base, subtitle, metrics) {
  const target = normalizeTitle(base);
  const same = metrics.filter((m) => normalizeTitle(m.title) === target);
  const unqualified = same.filter((m) => !m.subtitle).map((m) => m.key);
  // 新しい指標に区別子が無ければ、同名の既存すべてが衝突の相手になる
  return { unqualified: same.length && !subtitle ? same.map((m) => m.key) : unqualified, same: same.map((m) => m.key) };
}

/**
 * 指標の定義ファイル (data/metrics/<key>.ts) から、重複の判定に要る項目を読む。
 * 生成器が書く JSON 形 ("key": "…") だけでなく、手で書いた定義 (key: '…') も読む。
 * 前者だけを読むと、手で書いた定義が既存として見えず、同じ項目を候補に残し、題名の衝突も生成の前に見つけられない。
 * @param {string} text ファイルの中身
 * @returns {{ key: string, title: string, subtitle: string | null, statsDataId?: string, cdCat01?: string } | null}
 */
export function readMetricFields(text) {
  const field = (name) => new RegExp(`(?:"${name}"|\\b${name})\\s*:\\s*(["'])((?:(?!\\1).)*)\\1`).exec(text)?.[2];
  const key = field("key");
  const title = field("title");
  if (!key || !title) return null;
  return { key, title, subtitle: field("subtitle") ?? null, statsDataId: field("statsDataId"), cdCat01: field("cdCat01") };
}
