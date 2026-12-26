import { to2DigitPrefCode, to5DigitPrefCode } from "../../../../packages/area/src/utils/area-code";
import { custom, type CustomResult } from "./custom";
import { at, load, median, round } from "./lib";
import { n, signed } from "./md";

// 東京 23 区は区ごとの値しかないので、区のコードを 13101〜13123 で足す
const BIG = ["01100", "04100", "11100", "12100", "14100", "14130", "14150", "15100", "22100", "22130", "23100", "26100", "27100", "27140", "28100", "33100", "34100", "40100", "40130", "43100", ...Array.from({ length: 23 }, (_, i) => String(13101 + i))];

interface R extends CustomResult {
  year: number; national: number; hokkaido: number; sapporo: number; rest: number; sapporoShare: number; rank: number; restRank: number; nationalRest: number;
  rows: Array<{ label: string; value: number }>;
  otherCities: Array<{ name: string; value: number }>;
  restGap: number; gap: number; bigAverage: number; effects: { rest: number; share: number; sapporo: number }; nationalShare: number;
}

export default custom<R>({
  key: "hokkaido-owner-occupancy", issue: "issue:H06-2", slug: "hokkaido-owner-occupancy-sapporo",
  question: "北海道の持ち家率はなぜ低いのか",
  typeReason: "問いの台帳 H06-2 に答える。札幌市とそれ以外、大都市の比率に分けて持ち家率の低さがどこから来るかを出す",
  questionTerms: ["北海道", "持ち家率"],
  metrics: [{ alias: "own", key: "owner-occupied-dwellings", years: [2018, 2023] }, { alias: "occ", key: "occupied-dwellings", years: [2018, 2023] }],
  links: [["/themes/living-housing", "暮らし・住まいのテーマ"], ["/ranking/owner-occupied-housing-ratio", "持ち家比率の県別ランキング"]],
  sourceLinks: [["/ranking/owner-occupied-housing-ratio", "持ち家比率を県別に見る"], ["/municipalities/ranking/owner-occupied-housing-ratio", "持ち家比率を市区町村で見る"]],
  async run() {
    const own = await load("owner-occupied-dwellings"), occ = await load("occupied-dwellings");
    const cOwn = await load("owner-occupied-dwellings", "city"), cOcc = await load("occupied-dwellings", "city");
    const calc = (year: number) => {
      const prefs = [...own.values()].map((o) => {
        const code = o.code;
        const bigs = BIG.filter((b) => to2DigitPrefCode(b) === to2DigitPrefCode(code) && at(cOcc, b, year) !== null);
        const bo = bigs.reduce((s, b) => s + at(cOwn, b, year)!, 0), bc = bigs.reduce((s, b) => s + at(cOcc, b, year)!, 0);
        const po = at(own, code, year)!, pc = at(occ, code, year)!;
        return { code, name: o.name, ratio: (po / pc) * 100, rest: ((po - bo) / (pc - bc)) * 100, po, pc, bo, bc };
      });
      const total = (f: (p: (typeof prefs)[number]) => number) => prefs.reduce((s, p) => s + f(p), 0);
      return { prefs, national: (total((p) => p.po) / total((p) => p.pc)) * 100, nationalRest: (total((p) => p.po - p.bo) / total((p) => p.pc - p.bc)) * 100, bigAverage: (total((p) => p.bo) / total((p) => p.bc)) * 100, nationalShare: total((p) => p.bc) / total((p) => p.pc) };
    };
    const now = calc(2023), before = calc(2018);
    const h = now.prefs.find((p) => p.code === "01000")!, hb = before.prefs.find((p) => p.code === "01000")!;
    if (!h.bc) throw new Error("札幌市の住宅数がない");
    // 全国との差 = 道内の札幌以外の差 + 大都市の住宅の比率の差 + 札幌市と大都市平均の差 (合計が一致する分け方)
    const sh = h.bc / h.pc, sn = now.nationalShare, sapporo = (h.bo / h.bc) * 100;
    const effects = { rest: (1 - sh) * (h.rest - now.nationalRest), share: (sh - sn) * (now.bigAverage - now.nationalRest), sapporo: sh * (sapporo - now.bigAverage) };
    if (Math.abs(effects.rest + effects.share + effects.sapporo - (h.ratio - now.national)) > 0.01) throw new Error("差の分解が合わない");
    const rankOf = (value: number, values: number[]) => values.filter((v) => v < value).length + 1;
    const otherCities = [["01204", "旭川市"], ["01202", "函館市"], ["01207", "帯広市"], ["01206", "釧路市"], ["01213", "苫小牧市"], ["01208", "北見市"], ["01203", "小樽市"], ["01217", "江別市"]].map(([code, name]) => {
      const o = at(cOwn, code, 2023), c = at(cOcc, code, 2023);
      if (o === null || !c) throw new Error(`住宅数がない ${name}`);
      return { name, value: round((o / c) * 100, 1) };
    });
    return {
      otherCities,
      n: now.prefs.length, year: 2023,
      gap: round(h.ratio - now.national, 2), bigAverage: round(now.bigAverage, 1), nationalShare: round(sn * 100, 1),
      effects: { rest: round(effects.rest, 2), share: round(effects.share, 2), sapporo: round(effects.sapporo, 2) },
      national: round(now.national, 1), hokkaido: round(h.ratio, 1), sapporo: round((h.bo / h.bc) * 100, 1), rest: round(h.rest, 1),
      sapporoShare: round((h.bc / h.pc) * 100, 1),
      rank: rankOf(h.ratio, now.prefs.map((p) => p.ratio)), restRank: rankOf(h.rest, now.prefs.map((p) => p.rest)),
      nationalRest: round(now.nationalRest, 1),
      restGap: round(Math.abs(h.rest - now.nationalRest), 1), lowFloor: 5000,
      lowTowns: [...cOwn.values()].filter((c) => to5DigitPrefCode(c.code) === "01000" && c.code !== "01100" && c.code !== "01000" && (at(cOcc, c.code, 2023) ?? 0) >= 5000).map((c) => ({ name: c.name, ratio: round((at(cOwn, c.code, 2023)! / at(cOcc, c.code, 2023)!) * 100, 1) })).sort((a, b) => a.ratio - b.ratio).slice(0, 5),
      rows: [
        { label: "全国", value: round(now.national, 1) }, { label: "北海道", value: round(h.ratio, 1) },
        { label: "札幌市", value: round((h.bo / h.bc) * 100, 1) }, { label: "他の道内", value: round(h.rest, 1) },
        { label: "全国の他", value: round(now.nationalRest, 1) },
        { label: "全国大都市", value: round(now.bigAverage, 1) },
      ],
      shares: { "札幌市の住宅": round((h.bc / h.pc) * 100, 1), "札幌市以外の住宅": round(100 - (h.bc / h.pc) * 100, 1) },
      baseline: { national: round(now.national, 1), nationalRest: round(now.nationalRest, 1), medianPref: round(median(now.prefs.map((p) => p.ratio)), 1) },
      robustness: [
        { case: "2023年の北海道と全国の差", value: round(h.ratio - now.national, 1) },
        { case: "2018年の北海道と全国の差", value: round(hb.ratio - before.national, 1) },
        { case: "2023年の札幌市以外と政令市を除く全国の差", value: round(h.rest - now.nationalRest, 1) },
      ],
      counter: now.prefs.filter((p) => p.bc / p.pc >= 0.35 && p.ratio > h.ratio).map((p) => ({ name: p.name, bigShare: round((p.bc / p.pc) * 100, 0), ratio: round(p.ratio, 1) })),
    };
  },
  finding: (r) => `北海道の持ち家率は${n(r.hokkaido, 1)}%で全国の${n(r.national, 1)}%より低い。差の${signed(r.gap, 2)}ポイントのうち${signed(r.effects.rest, 2)}は札幌市以外の道内が全国の大都市以外より低いこと、${signed(r.effects.share, 2)}は大都市の住宅の比率が高いことで、札幌市の持ち家率 (${n(r.sapporo, 1)}%) は大都市の平均 (${n(r.bigAverage, 1)}%) 並みである (${signed(r.effects.sapporo, 2)})。`,
  caveats: ["住宅・土地統計調査は標本調査で、市の値には誤差がある。", "札幌市以外にも持ち家率の低い市がある。理由は住宅の形や転勤の多さなど、この値の外にある。"],
  claims: (r) => [[`北海道の持ち家率は${n(r.hokkaido, 1)}%。`, "hokkaido"], [`札幌市は${n(r.sapporo, 1)}%。`, "sapporo"], [`札幌市以外の北海道は${n(r.rest, 1)}%。`, "rest"], [`全国との差のうち札幌市以外の道内の分は${signed(r.effects.rest, 2)}ポイント。`, "effects.rest"]],
  figure: { name: "hokkaido-owner-occupancy-area-bars", template: "grouped-bar", title: "北海道と全国の持ち家率", reads: "札幌市は大都市の平均並みで、札幌市以外の道内が全国の大都市以外より低い", scope: "prefecture", supports: ["rest"], alt: "全国、北海道、札幌市、札幌市以外、大都市を除く全国、大都市平均の持ち家率", meta: "持ち家比率（%）・2023年・全国の他は政令市と特別区を除く分", source: "住宅・土地統計調査", rows: "rows", category: "label", series: [{ label: "持ち家比率", field: "value" }], unit: "%", transform: "持ち家の数を居住世帯のある住宅の数で割る。札幌市以外は道の値から札幌市を引き、政令市と特別区を除く全国は県の値から該当の市区を引く", displaySources: [{ label: "住宅・土地統計調査", surveyId: "housing-land-survey" }] },
  views: (r) => ({
    question: `全国との差は${signed(r.gap, 2)}ポイントで、道内の札幌市以外の分が${signed(r.effects.rest, 2)}。`,
    data: "住宅・土地統計調査の持ち家数と居住世帯のある住宅数 (2018年と2023年)。",
    population: `47都道府県と政令市。北海道は低いほうから${n(r.rank)}番目。`,
    decomposition: `北海道の住宅は札幌市が${n(r.sapporoShare, 1)}%、それ以外が残り。`,
    robustness: `全国との差は2023年${signed(r.robustness[0].value, 1)}、2018年${signed(r.robustness[1].value, 1)}ポイント。大都市を除くと${signed(r.robustness[2].value, 1)}ポイント。`,
    measurement: "持ち家率は居住世帯のある住宅に占める持ち家の割合。",
    baseline: `全国${n(r.baseline.national, 1)}%、県の中央値${n(r.baseline.medianPref, 1)}%。`,
    counterexample: `政令市の住宅が多くても北海道より持ち家率が高い県が${n(r.counter.length)}ある。`,
    limits: "札幌市の持ち家率がなぜ低いかは、この値だけでは分からない。",
    figures: "札幌市と大都市平均、札幌市以外と大都市を除く全国の差を読む。",
  }),
  title: "北海道の持ち家率はどこで低いのか｜札幌市とそれ以外に分ける", seoTitle: "北海道の持ち家率が低い理由は？札幌市とそれ以外、大都市の比率に分解",
  description: (r) => `北海道の持ち家率は${n(r.hokkaido, 1)}%で全国より低くなっています。札幌市は大都市の平均並みで、差の多くは札幌市以外の道内が全国より低いことと、大都市に住宅が多いことから生まれます。`,
  lead: (r) => `**北海道の持ち家率が低いのは、札幌市のせいだけではありません。** ${r.year}年の北海道は${n(r.hokkaido, 1)}%で、全国の${n(r.national, 1)}%より低く、低いほうから${n(r.rank)}番目です。全国との差の${signed(r.gap, 2)}ポイントを分けると、札幌市以外の道内が全国の大都市以外より低い分が${signed(r.effects.rest, 2)}、大都市の住宅の割合が高い分が${signed(r.effects.share, 2)}、札幌市の持ち家率そのものは${signed(r.effects.sapporo, 2)}でした。

北海道は土地が広いので持ち家が多そうに思えます。しかし住宅の${n(r.sapporoShare, 1)}%は札幌市にあり、札幌市の持ち家比率は${n(r.sapporo, 1)}%です。札幌市の持ち家比率は${n(r.sapporo, 1)}%で、政令市と特別区の平均${n(r.bigAverage, 1)}%と同じ水準です。札幌市を除いた残りは${n(r.rest, 1)}%です。`,
  figureHeading: "札幌市とそれ以外に分ける",
  reading: (r) => `札幌市以外の北海道の持ち家比率は${n(r.rest, 1)}%です。同じように政令市と特別区を除いた全国の値は${n(r.nationalRest, 1)}%なので、大都市を外してそろえても北海道のほうが${n(r.restGap, 1)}ポイント低くなります。

大都市の住宅が全国では${n(r.nationalShare, 1)}%なのに対し、北海道では${n(r.sapporoShare, 1)}%が札幌市にあります。大都市の持ち家率は全体より低いので、大都市の割合が高い道は低くなります。ただしこの分は差の一部で、残りは道内の札幌市以外の低さです。

札幌市以外が低い理由は、この比較では分かりません。転勤の多い仕事や公営住宅の多さなどが考えられますが、確かめていません。比べる相手をそろえることが大切です。`,
  method: (r) => `住宅・土地統計調査の持ち家の数を、居住世帯のある住宅の数で割りました。札幌市以外の値は、北海道の持ち家と住宅の数から札幌市の分を引いて計算しています。全国の比較の値は、各県から政令指定都市と東京の特別区の分を引いて合計しました。

持ち家率は、その地域の住宅の数で重み付けた値です。大きな市の住宅が県の住宅の多くを占めると、県全体の値はその市に近づきます。北海道では札幌市の住宅が${n(r.sapporoShare, 1)}%を占めるため、札幌市の値の影響が大きくなります。

このように、県の値の低さや高さは、県の中の人の集まり方で大きく変わります。県どうしを比べるときは、大きな市があるかどうかを確かめると、読み違いを減らせます。`,
  robust: (r) => `2018年の調査でも、北海道と全国の差は${signed(r.robustness[1].value, 1)}ポイントで、2023年の${signed(r.robustness[0].value, 1)}ポイントと同じ向きでした。大都市を除いてそろえた2023年の差は${signed(r.robustness[2].value, 1)}ポイントで、大都市を除いても北海道のほうが低いという結果です。`,
  counter: (r) => r.counter.length ? `大都市に住宅が集まる県が、必ず持ち家率が低くなるわけではありません。政令市と特別区の住宅が県の35%以上を占めても、北海道より持ち家率の高い県があります。

${r.counter.slice(0, 4).map((c: any) => `- ${c.name}は大都市の住宅が${n(c.bigShare)}%で、持ち家率は${n(c.ratio, 1)}%です`).join("\n")}

大都市の中でも持ち家の割合が高いところでは、県の値は下がりにくくなります。` : `政令市と特別区の住宅が県の35%以上を占める県の中で、北海道より持ち家率の高い県はありませんでした。大都市の住宅の割合が高い県は、総じて持ち家率が低くなっています。`,
  limits: ["持ち家と借家の選び方には、住宅の価格、転勤の多さ、世帯の年齢、公営住宅の量など多くの事情があります。住宅の数の分解では分けられません。", "住宅・土地統計調査は標本調査で、市の値には誤差があります。", "札幌市の中でも区によって持ち家率は違います。"],
  data: `総務省の住宅・土地統計調査の値です。持ち家率の県の値は公表の比率と丸めの違いが出ることがあります。`,
  closing: "県と市の持ち家の割合は次のランキングで確かめられます。住み替えを考えるときは、家賃と住宅の価格の両方を同じ地域で比べてください。北海道の中でも市町村ごとの差は大きいので、気になる町の値を直接見ると、道の平均よりずっと実態に近づけます。転勤で住む町を選ぶときは、借りられる住宅の数や広さもあわせて確かめると安心です。家賃の水準も市ごとに違います。",
});
