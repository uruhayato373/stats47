import { REGIONS, fetchPrefectures } from "@stats47/area";

/**
 * 考察 (insights) と FAQ にある順位・県の値・平均を上回る県数・差・平均・上位県の割合・地方ごとの県数を観測値と照合する。
 *
 * 地域別の節は region-claim-audit が見る。倍率と平均との上下は claim-audit が見る。ここはそれ以外の、
 * 形の決まった主張だけを判定し、読み取れない文は判定しない (誤検知を出す検査は使われなくなる)。
 */
export interface NationalClaimInput {
  allPrefectures: readonly { areaName: string; rank: number; value: number }[];
  average: number;
  unit: string;
  display?: { unit: string; factor: number } | null;
}

export interface NationalClaimError {
  kind: "rank" | "value" | "count" | "gap" | "average" | "share" | "region-count" | "rate-sum" | "unit-missing";
  /** 本文の該当箇所 */
  raw: string;
  /** 観測値ではどうか */
  fact: string;
}

const SCALE: Record<string, number> = { 千: 1e3, 万: 1e4, 百万: 1e6, 千万: 1e7, 億: 1e8, 十億: 1e9, 兆: 1e12 };
const PREFIX = "千万|百万|十億|千|万|億|兆";
/** 「1億7,238万」のように位を重ねた数も 1 つの数として読む */
const NUM = `((?:\\d[\\d,]*(?:\\.\\d+)?\\s*(?:${PREFIX})?)+)(?![\\d,.])`;
const half = (s: string) => s.replace(/[０-９．，％]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
const unitScale = (unit: string) => SCALE[unit.match(new RegExp(`^(${PREFIX})`))?.[1] ?? ""] ?? 1;

/** 本文の数が観測値の表記でありうるか。書いた桁の丸め・切り捨てを許す */
function matches(written: string, actual: number, input: NationalClaimInput, approx: boolean, tail = ""): boolean {
  let value = 0;
  let step = 1;
  for (const m of written.matchAll(new RegExp(`(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${PREFIX})?`, "g"))) {
    const scale = SCALE[m[2] ?? ""] ?? 1;
    value += Number(m[1].replace(/,/g, "")) * scale;
    step = 10 ** -(m[1].split(".")[1]?.length ?? 0) * scale;
  }
  // 「5,287MW」のように表示の単位で書いた数は、基本の単位 (kW) ではなく表示の値と比べる。
  // 「470万円」の万は数の側で読むので、ここへ来るのは位の字で始まらない表示の単位だけ
  const shownUnit = input.display && input.display.unit !== input.unit ? half(input.display.unit) : "";
  if (input.display && shownUnit && tail.startsWith(shownUnit)) {
    const c = Math.abs(actual) * input.display.factor;
    return Math.abs(value - c) <= Math.max(step * 1.001, c * (approx ? 0.05 : 1e-6));
  }
  const candidates = [Math.abs(actual) * unitScale(input.unit)];
  // 「100人」「人口千人対」のように、単位が分母や束を含むものは元の数のまま書くことがある
  if (/^\d|対|当たり|あたり|\/|／/.test(input.unit)) candidates.push(Math.abs(actual), Math.abs(actual) * (parseInt(input.unit, 10) || 1));
  return candidates.some((c) => Math.abs(value - c) <= Math.max(step * 1.001, c * (approx ? 0.05 : 1e-6)));
}

export function findNationalClaimErrors(text: string | null | undefined, input: NationalClaimInput): NationalClaimError[] {
  const rows = input.allPrefectures;
  if (!text || rows.length === 0) return [];
  const byName = new Map(rows.map((r) => [r.areaName, r]));
  const total = rows.length;
  const values = rows.map((r) => r.value);
  const [max, min] = [Math.max(...values), Math.min(...values)];
  const lastRank = Math.max(...rows.map((r) => r.rank));
  const above = rows.filter((r) => r.value > input.average).length;
  const below = rows.filter((r) => r.value < input.average).length;
  const errors: NationalClaimError[] = [];
  const isRate = /[%％]/.test(input.unit);
  const add = (kind: NationalClaimError["kind"], raw: string, fact: string) => errors.push({ kind, raw, fact });
  const NAME = `(${fetchPrefectures().map((p) => p.prefName).join("|")})`;
  const shown = (v: number) => `${(v * (input.display?.factor ?? 1)).toLocaleString("ja-JP", { maximumFractionDigits: 3 })}${input.display?.unit ?? input.unit}`;
  const codeToName = new Map(fetchPrefectures().map((p) => [p.prefCode, p.prefName]));
  const regionRows = (name: string) =>
    (REGIONS.find((r) => r.regionName === name)?.prefectures ?? []).flatMap((c) => byName.get(codeToName.get(c) ?? "") ?? []);
  const REGION = `(${REGIONS.map((r) => r.regionName).join("|")})`;

  for (const sentence of half(text).split(/[。\n]/).filter(Boolean)) {
    const localRank = /地方内|地方別|の中では|のうちでは|地域内|前年|年は|から\d+位/.test(sentence);
    if (!localRank) {
      // 「2位は大阪府」「1位の東京都」
      for (const m of sentence.matchAll(new RegExp(`(?<![\\d〜~からと・、位]|上位|下位)(\\d{1,2})位(?:は|の|が|だったのは|となったのは)${NAME}(?!と|、|・|や|から)`, "g"))) checkRank(m[2], Number(m[1]), m[0]);
      // 「東京都は12位」「東京都が全国1位」
      for (const m of sentence.matchAll(new RegExp(`(?<![、・とや])${NAME}(?:は|が)(?:全国|全国で|全国の)?(\\d{1,2})位(?!台|以|前後|から|まで|と|の|を|に|より|・|〜|、\\d)`, "g"))) checkRank(m[1], Number(m[2]), m[0]);
      // 「最下位は鳥取県」
      for (const m of sentence.matchAll(new RegExp(`最下位(?:は|の|が)${NAME}(?!と|、|・|や)`, "g"))) checkRank(m[1], lastRank, m[0]);
    }
    // 「1位は東京都で、28.6万住宅」「最も少ないのは鳥取県で、111校」
    for (const m of sentence.matchAll(new RegExp(`${NAME}(?:で、?|の|は、?|が)(約)?${NUM}([^\\d、。,]{1,8})`, "g"))) {
      const row = byName.get(m[1]);
      const before = sentence.slice(0, m.index);
      if (!row || /[、・と]$/.test(before) || /差|平均|合計|増|減|\d年.*\d年/.test(before.slice(-14))) continue;
      if (/以上|超|未満|以下|前後|台|近く|弱|強|差|上回|下回|あたり|当たり|の|上で|ほど|より/.test(m[4])) continue;
      // 単位が指標の単位と違う数 (別の量) は見ない
      const units = [input.unit, input.display?.unit ?? ""].map((u) => half(u).replace(new RegExp(`^(?:${PREFIX})`), "")).filter(Boolean);
      if (!units.some((u) => m[4].startsWith(u))) continue;
      // 単位が「年」の指標で「静岡県で、2022年は73.75年」の年は値ではない
      if (/^年/.test(m[4]) && /^(?:19|20)\d{2}$/.test(m[3])) continue;
      // 単位が「倍」の指標で「1位の福井県が最下位の神奈川県の2.2倍」は県どうしの比。比として正しければ値ではない
      if (/^倍/.test(m[4]) && m[0].startsWith(`${m[1]}の`) && rows.some((r) => r !== row && before.includes(r.areaName) && matches(m[3], r.value / row.value, input, Boolean(m[2])))) continue;
      if (!matches(m[3], row.value, input, Boolean(m[2]), m[4])) add("value", m[0], `${m[1]}は${shown(row.value)}`);
    }
    // 「平均を上回るのは14都道府県、下回るのは33県」
    if (!new RegExp(REGION).test(sentence) && !/以上|うち|上位|下位|倍|割|ポイント|\d円|範囲/.test(sentence)) {
      const COUNT = /(上回|下回)る(?:の|都道府県|県)[^、。\d]{0,6}(?:47都道府県(?:中|のうち)、?)?(\d+)(?:の)?(?:都|道|府|県)(?!道府県(?:の単純|中|のうち))[都道府県]*(?!前後|ほど|程度|近く)/g;
      const from = sentence.search(/平均を(?:[^、。\d]{0,6})?(?:上回|下回)る(?:の|都道府県|県)/);
      if (from >= 0) for (const m of sentence.slice(from).matchAll(COUNT)) checkSide(m[1], Number(m[2]), m[0]);
    }
    // 「1位の東京都は最下位の…で、差は5,832人」
    if (/最下位|最大|最も/.test(sentence) && /1位|最大|最も/.test(sentence) && !new RegExp(`${REGION}|2位|平均|地方`).test(sentence)) {
      for (const m of sentence.matchAll(new RegExp(`差は(約)?${NUM}(ポイント|[^\\d、。,]{1,6}|(?=、))`, "g"))) {
        if (/^(?:倍|割|位)|^.{1,4}(?:超|以上|未満|近)/.test(m[3])) continue;
        if (/^(?:で|と|に|$)/.test(m[3]) && input.unit && !/^[（(]|指数|ポイント|=/.test(input.unit)) add("unit-missing", m[0], `1位と最下位の差は${shown(max - min)} (単位を書く)`);
        else if (!matches(m[2], max - min, input, Boolean(m[1]), m[3])) add("gap", m[0], `1位と最下位の差は${shown(max - min)}`);
      }
    }
    // 「47都道府県の単純平均は約1,289人」
    for (const m of sentence.matchAll(new RegExp(`(?:都道府県の単純平均|全国値)は(約)?${NUM}([^\\d、。,]{1,6})`, "g"))) {
      if (/あたり|当たり|より|超|以上|未満|近く|前後|^(?:倍|割|位|年|番)/.test(m[3])) continue;
      if (new RegExp(REGION).test(sentence.slice(0, m.index))) continue;
      if (!matches(m[2], input.average, input, Boolean(m[1]), m[3])) add("average", m[0], `平均は${shown(input.average)} (単位も確かめる)`);
    }
    // 「上位5都道府県の合計は全体の約36.8%」
    const rateSum = /上位\d+[都道府県]+[^。%]{0,20}合計は約?\d+(?:\.\d+)?%/.exec(sentence);
    if (isRate && rateSum) add("rate-sum", rateSum[0], "割合は県どうしで足しても意味がない (合計と全体に占める割合を書かない)");
    const share = /上位(\d+)[都道府県]+[^。%]{0,40}?(?:全体|総数|総額|総計|を合計したうち|値の合計)の約?(\d+(?:\.\d+)?)%(?!以上|超|未満|以下|前後|近く|弱|強)/.exec(sentence);
    if (share && !/だけで/.test(share[0]) && !isRate && min >= 0 && !/下位|平均/.test(sentence)) {
      const n = Number(share[1]);
      const top = [...values].sort((a, b) => b - a).slice(0, n).reduce((sum, v) => sum + v, 0);
      const actual = (top / values.reduce((sum, v) => sum + v, 0)) * 100;
      if (n >= 2 && Math.abs(actual - Number(share[2])) > 1) add("share", share[0], `上位${n}の合計は全体の${actual.toFixed(1)}%`);
    }
    // 「関東は7都県のうち5都県が平均を上回り」「四国は4県すべてが下回る」
    if (/平均/.test(sentence) && !/上位|下位/.test(sentence)) {
      for (const m of sentence.matchAll(new RegExp(`(?<!と|や|、|・)${REGION}(?:は|では|で|の|が)(?:(\\d+)(?:都道府県|都府県|道府県|道県|都県|府県|県)(?:のうち|中)、?)?(\\d+)(?:都道府県|都府県|道府県|道県|都県|府県|県)(?!の単純)(すべて)?(?:だけ|のみ)?(?:が|は)?[^、。\\d]{0,24}?(上回|下回)(?!らな|りませ|らず)`, "g"))) {
        const members = regionRows(m[1]);
        const n = members.filter((r) => (m[5] === "上回" ? r.value > input.average : r.value < input.average)).length;
        if (n !== Number(m[3])) add("region-count", m[0], `${m[1]}で平均を${m[5]}るのは${n} (全${members.length})`);
      }
    }
    // 「上位10都道府県のうち5都県を関東が占め」「上位10都道府県には中部地方から3県」
    const topN = /(上位|下位)(\d+)(?:都道府県|位以内|位|府県|県)/.exec(sentence);
    if (topN && !/平均|合計|ない|ません|含まれず|いずれも|のうち\d+[都道府県]+が.*と/.test(sentence) && !(/上位/.test(sentence) && /下位/.test(sentence))) {
      const n = Number(topN[2]);
      const group = rows.filter((r) => (topN[1] === "上位" ? r.rank <= n : [...rows].filter((o) => o.rank > r.rank).length < n));
      const rest = sentence.slice(topN.index + topN[0].length);
      const pairs = [
        ...[...rest.matchAll(new RegExp(`${REGION}(?:地方)?(?:が|から|は|に)、?(\\d+)(?:都|道|府|県)+(?!すべて|のうち|中)`, "g"))].map((m) => [m[1], Number(m[2]), m[0]] as const),
        ...[...rest.matchAll(new RegExp(`(\\d+)(?:都|道|府|県)+(?:を|が|は)、?${REGION}(?!と|や|、|・)`, "g"))].map((m) => [m[2], Number(m[1]), m[0]] as const),
      ];
      if (group.length === n && pairs.length === 1) {
        const [region, count, raw] = pairs[0];
        const names = new Set(regionRows(region).map((r) => r.areaName));
        const actual = group.filter((r) => names.has(r.areaName)).length;
        if (actual !== count) add("region-count", `${topN[0]}…${raw}`, `${topN[0]}に入る${region}は${actual}`);
      }
    }
  }
  return errors;

  function checkRank(name: string, rank: number, raw: string) {
    const row = byName.get(name);
    if (!row) return;
    // 同じ値の県は、番手が違っても誤りとしない
    const ties = rows.filter((r) => r.value === row.value).length;
    if (rank >= row.rank && rank < row.rank + ties) return;
    if (rank === total && row.rank === lastRank) return;
    add("rank", raw, `${name}は${row.rank}位`);
  }
  function checkSide(side: string, count: number, raw: string) {
    const actual = side === "上回" ? above : below;
    if (count !== actual) add("count", raw, `平均を${side}るのは${actual}`);
  }
}
