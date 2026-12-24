/**
 * claim-audit.mjs — ランキング解説の「限定語」「1 位と最下位の倍率」「平均との上下」を観測値と照合する純関数群。
 *
 * 2026-12-22 に合格済みの 184 件から 18 件を抜き取って審査したところ、14 件に次の誤りがあった。
 *   - 「就業者数が 1 位の都道府県は東京都」と書くが、値は女性だけ (指標の副題を生成に渡していなかった)
 *   - 1 位と最下位の倍率を、丸めた表示値から計算している (正しくは 87.1 倍のところを約 113 倍)
 *   - 平均を上回る道県を「平均を下回ります」と書く
 * どれも number-audit (最大値を超える数) を通るので、ここで主張の形ごとに照合する。
 */

/** 限定にならない副題 (総数・男女計など)。本文に出なくても値の意味が変わらない */
const NEUTRAL_SCOPE_RE = /^(?:総数|計|合計|全体|男女計|実数|市区町村|都道府県)$/;

const half = (s) => String(s ?? "").replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/～/g, "〜");

/** 副題を限定語に分ける。限定にならない語は落とす */
export function scopeTerms(subtitle) {
  return half(subtitle)
    .split(/[・、，,／/＋+（）()\s]+/)
    .map((t) => t.trim())
    .filter((t) => t && !NEUTRAL_SCOPE_RE.test(t));
}

const bigrams = (s) => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));

/** 限定語が本文に出ているか。言い回しの違い (3種類以上の交通手段 / 利用交通手段が3種類以上) は 2 字組の 6 割で同じとみなす */
function mentions(text, term) {
  if (text.includes(term)) return true;
  if (term === "二人以上の世帯") return text.includes("2人以上の世帯");
  const core = term.replace(/(?:財政|業)$/, "");
  if (core.length >= 2 && text.includes(core)) return true;
  if (core.length < 4) return false;
  const pairs = bigrams(core);
  return pairs.filter((p) => text.includes(p)).length / pairs.length >= 0.6;
}

/** 本文に限定語が足りないとき、その語を返す (半分以上の語が出ていれば足りているとみなす) */
export function findMissingScope(text, subtitle) {
  const terms = scopeTerms(subtitle);
  if (!terms.length) return [];
  const body = half(text);
  const missing = terms.filter((t) => !mentions(body, t));
  return missing.length * 2 > terms.length ? missing : [];
}

const REGION_RE = /東北|関東|中部|北陸|東海|近畿|関西|中国|四国|九州|地方|地域|圏/;
const TOP_RE = /(?<!\d)1位|最上位|首位|最も(?:多|高|大き|長)|最大/;
const BOTTOM_RE = /最下位|(?<!\d)47位|最も(?:少な|低|小さ|短)|最小/;

const sentences = (text) => half(text).split(/[。\n]/).filter(Boolean);

/** 1 位と最下位の倍率が観測値と合わない箇所。書いた桁までの丸めは許す */
export function findRatioMismatches(text, { max, min, average, unit }) {
  if (!(max > 0) || !(min > 0)) return [];
  const ratio = max / min;
  // 単位が「倍」の指標 (求人倍率・特化係数) は、県の値・差・平均も「N倍」と書く。その値と一致する数は倍率の主張ではない
  const observed = /^倍/.test(half(unit)) ? [max, min, max - min, average].filter(Number.isFinite) : [];
  return sentences(text).flatMap((s) => {
    if (REGION_RE.test(s) || !TOP_RE.test(s) || !BOTTOM_RE.test(s)) return [];
    return [...s.matchAll(/(\d[\d,]*)(\.\d+)?\s*倍(?!以上|超|を超|を上回|未満|を下回)/g)].flatMap((m) => {
      if (/(?:平均|全国値|2位|46位)[^、]{0,6}$/.test(s.slice(0, m.index))) return []; // 1 位と最下位の比ではない
      const digits = m[1].replace(/,/g, "");
      const value = Number(digits + (m[2] ?? ""));
      const step = m[2] ? 10 ** -(m[2].length - 1) : 10 ** (digits.match(/0*$/)[0].length);
      if (observed.some((v) => Math.abs(value - v) <= step / 2 + 1e-9)) return [];
      return Math.abs(value - ratio) <= step / 2 + 1e-9 * ratio ? [] : [{ raw: m[0], expected: ratio }];
    });
  });
}

/** 「<県>は…平均を上回る / 下回る」が観測値と逆の箇所 */
export function findAverageSideErrors(text, { areas, average, national }) {
  return sentences(text).flatMap((s) =>
    areas.flatMap((a) => {
      const m = s.match(
        new RegExp(`${a.areaName}(?:は|が)([^。]{0,40}?)(単純平均|全国値|平均)を(?:[^、。]{0,8}?)(上回|下回)(?!らな|りませ|らず|っていな|っていませ)`),
      );
      // 間に別の県や否定が挟まる文は、主語が変わるので判定しない
      if (!m || /[都道府県]/.test(m[1].replace(/\d+都道府県の?|都道府県/g, "")) || /一方|以外|ほか|他|全体|多く|最下位|ものの|続|が、/.test(m[1]) || REGION_RE.test(m[1])) return [];
      const base = m[2] === "全国値" ? national : average;
      if (!Number.isFinite(base) || a.value === base) return [];
      return (a.value > base) === (m[3] === "上回") ? [] : [{ raw: m[0], areaName: a.areaName, value: a.value, base }];
    }),
  );
}
