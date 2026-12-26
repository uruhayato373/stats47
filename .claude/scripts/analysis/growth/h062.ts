import { custom, type CustomResult } from "./custom";
import { at, load, median, round } from "./lib";
import { n, signed } from "./md";

const BIG = ["01100", "04100", "11100", "12100", "13100", "14100", "14130", "14150", "15100", "22100", "22130", "23100", "26100", "27100", "27140", "28100", "33100", "34100", "40100", "40130", "43100"];

interface R extends CustomResult {
  year: number; national: number; hokkaido: number; sapporo: number; rest: number; sapporoShare: number; rank: number; restRank: number; nationalRest: number;
  rows: Array<{ label: string; value: number }>;
  restGap: number;
}

export default custom<R>({
  key: "hokkaido-owner-occupancy", issue: "issue:H06-2", slug: "hokkaido-owner-occupancy-sapporo",
  question: "北海道の持ち家率はなぜ低いのか",
  typeReason: "問いの台帳 H06-2 に答える。札幌市とそれ以外に分けて持ち家率の低さがどこから来るかを出す",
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
        const bigs = BIG.filter((b) => b.slice(0, 2) === code.slice(0, 2) && at(cOcc, b, year) !== null);
        const bo = bigs.reduce((s, b) => s + at(cOwn, b, year)!, 0), bc = bigs.reduce((s, b) => s + at(cOcc, b, year)!, 0);
        const po = at(own, code, year)!, pc = at(occ, code, year)!;
        return { code, name: o.name, ratio: (po / pc) * 100, rest: ((po - bo) / (pc - bc)) * 100, po, pc, bo, bc };
      });
      const total = (f: (p: (typeof prefs)[number]) => number) => prefs.reduce((s, p) => s + f(p), 0);
      return { prefs, national: (total((p) => p.po) / total((p) => p.pc)) * 100, nationalRest: (total((p) => p.po - p.bo) / total((p) => p.pc - p.bc)) * 100 };
    };
    const now = calc(2023), before = calc(2018);
    const h = now.prefs.find((p) => p.code === "01000")!, hb = before.prefs.find((p) => p.code === "01000")!;
    if (!h.bc) throw new Error("札幌市の住宅数がない");
    const rankOf = (value: number, values: number[]) => values.filter((v) => v < value).length + 1;
    return {
      n: now.prefs.length, year: 2023,
      national: round(now.national, 1), hokkaido: round(h.ratio, 1), sapporo: round((h.bo / h.bc) * 100, 1), rest: round(h.rest, 1),
      sapporoShare: round((h.bc / h.pc) * 100, 1),
      rank: rankOf(h.ratio, now.prefs.map((p) => p.ratio)), restRank: rankOf(h.rest, now.prefs.map((p) => p.rest)),
      nationalRest: round(now.nationalRest, 1),
      restGap: round(Math.abs(round(h.rest, 1) - round(now.nationalRest, 1)), 1),
      rows: [
        { label: "全国", value: round(now.national, 1) }, { label: "北海道", value: round(h.ratio, 1) },
        { label: "札幌市", value: round((h.bo / h.bc) * 100, 1) }, { label: "札幌市以外の北海道", value: round(h.rest, 1) },
        { label: "政令市と特別区を除く全国", value: round(now.nationalRest, 1) },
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
  finding: (r) => `北海道の持ち家率は${n(r.hokkaido, 1)}%で全国の${n(r.national, 1)}%より低い。住宅の${n(r.sapporoShare, 1)}%を占める札幌市の持ち家率が${n(r.sapporo, 1)}%と低いことが大きく、札幌市を除くと${n(r.rest, 1)}%になる。`,
  caveats: ["住宅・土地統計調査は標本調査で、市の値には誤差がある。", "札幌市以外にも持ち家率の低い市がある。理由は住宅の形や転勤の多さなど、この値の外にある。"],
  claims: (r) => [[`北海道の持ち家率は${n(r.hokkaido, 1)}%。`, "hokkaido"], [`札幌市は${n(r.sapporo, 1)}%。`, "sapporo"], [`札幌市以外の北海道は${n(r.rest, 1)}%。`, "rest"]],
  figure: { name: "hokkaido-owner-occupancy-area-bars", template: "grouped-bar", title: "北海道の中の持ち家率", reads: "札幌市が北海道の持ち家率を下げていて、札幌市以外は全国の政令市以外に近づく", scope: "prefecture", supports: ["rest"], alt: "全国、北海道、札幌市、札幌市以外の持ち家率", meta: "持ち家比率（%）・2023年", source: "住宅・土地統計調査", rows: "rows", category: "label", series: [{ label: "持ち家比率", field: "value" }], unit: "%", transform: "持ち家の数を居住世帯のある住宅の数で割る。札幌市以外は道の値から札幌市を引き、政令市と特別区を除く全国は県の値から該当の市区を引く", displaySources: [{ label: "住宅・土地統計調査", surveyId: "housing-land-survey" }] },
  views: (r) => ({
    question: `北海道の持ち家率は${n(r.hokkaido, 1)}%、札幌市以外は${n(r.rest, 1)}%。`,
    data: "住宅・土地統計調査の持ち家数と居住世帯のある住宅数 (2018年と2023年)。",
    population: `47都道府県と政令市。北海道は低いほうから${n(r.rank)}番目。`,
    decomposition: `北海道の住宅は札幌市が${n(r.sapporoShare, 1)}%、それ以外が残り。`,
    robustness: `全国との差は2023年${signed(r.robustness[0].value, 1)}、2018年${signed(r.robustness[1].value, 1)}ポイント。大都市を除くと${signed(r.robustness[2].value, 1)}ポイント。`,
    measurement: "持ち家率は居住世帯のある住宅に占める持ち家の割合。",
    baseline: `全国${n(r.baseline.national, 1)}%、県の中央値${n(r.baseline.medianPref, 1)}%。`,
    counterexample: `政令市の住宅が多くても北海道より持ち家率が高い県が${n(r.counter.length)}ある。`,
    limits: "札幌市の持ち家率がなぜ低いかは、この値だけでは分からない。",
    figures: "札幌市とそれ以外の持ち家率の差を読む。",
  }),
  title: "北海道の持ち家率はなぜ低いのか｜札幌市とそれ以外に分ける", seoTitle: "北海道の持ち家率が低い理由は？札幌市の影響を住宅の数で分解",
  description: (r) => `北海道の持ち家率は${n(r.hokkaido, 1)}%で全国より低くなっています。住宅の数で分けると、札幌市の${n(r.sapporo, 1)}%が全体を下げていて、札幌市以外は${n(r.rest, 1)}%です。`,
  lead: (r) => `**北海道の持ち家率が低い大きな理由は、借家の多い札幌市に住宅が集まっていることです。** ${n(r.year)}年の北海道の持ち家比率は${n(r.hokkaido, 1)}%で、全国の${n(r.national, 1)}%を下回り、低いほうから${n(r.rank)}番目です。

北海道は土地が広いので持ち家が多そうに思えます。しかし住宅の${n(r.sapporoShare, 1)}%は札幌市にあり、札幌市の持ち家比率は${n(r.sapporo, 1)}%です。札幌市を除いた残りは${n(r.rest, 1)}%になります。`,
  figureHeading: "札幌市とそれ以外に分ける",
  reading: (r) => `札幌市以外の北海道の持ち家比率は${n(r.rest, 1)}%です。同じように政令市と特別区を除いた全国の値は${n(r.nationalRest, 1)}%なので、大都市を外してそろえると、北海道との差は${n(r.restGap, 1)}ポイントになります。

つまり、北海道全体の低さの多くは、住宅の集まり方で説明できます。ただし札幌市以外でも全国の地方部よりは低めで、転勤の多い仕事や公営住宅の多さなど、ほかの事情も考えられます。これらはこの比較では確かめていません。

比べる相手をそろえることが大切です。札幌市を除いた北海道を、大都市を含んだままの全国と比べると、北海道のほうが持ち家率が高く見えます。大都市の有無がそろっていないと、結論の向きが変わって見えるためです。`,
  method: (r) => `住宅・土地統計調査の持ち家の数を、居住世帯のある住宅の数で割りました。札幌市以外の値は、北海道の持ち家と住宅の数から札幌市の分を引いて計算しています。全国の比較の値は、各県から政令指定都市と東京の特別区の分を引いて合計しました。

持ち家率は、その地域の住宅の数で重み付けた値です。大きな市の住宅が県の住宅の多くを占めると、県全体の値はその市に近づきます。北海道では札幌市の住宅が${n(r.sapporoShare, 1)}%を占めるため、札幌市の値の影響が大きくなります。

このように、県の値の低さや高さは、県の中の人の集まり方で大きく変わります。県どうしを比べるときは、大きな市があるかどうかを確かめると、読み違いを減らせます。`,
  robust: (r) => `2018年の調査でも、北海道と全国の差は${signed(r.robustness[1].value, 1)}ポイントで、2023年の${signed(r.robustness[0].value, 1)}ポイントと同じ向きでした。大都市を除いてそろえた2023年の差は${signed(r.robustness[2].value, 1)}ポイントで、全体の差より小さくなります。年を変えても、札幌市の影響が大きいという読み方は変わりません。`,
  counter: (r) => r.counter.length ? `大都市に住宅が集まる県が、必ず持ち家率が低くなるわけではありません。政令市と特別区の住宅が県の35%以上を占めても、北海道より持ち家率の高い県があります。

${r.counter.slice(0, 4).map((c: any) => `- ${c.name}は大都市の住宅が${n(c.bigShare)}%で、持ち家率は${n(c.ratio, 1)}%です`).join("\n")}

大都市の中でも持ち家の割合が高いところでは、県の値は下がりにくくなります。` : `政令市と特別区の住宅が県の35%以上を占める県の中で、北海道より持ち家率の高い県はありませんでした。大都市の住宅の割合が高い県は、総じて持ち家率が低くなっています。`,
  limits: ["持ち家と借家の選び方には、住宅の価格、転勤の多さ、世帯の年齢、公営住宅の量など多くの事情があります。住宅の数の分解では分けられません。", "住宅・土地統計調査は標本調査で、市の値には誤差があります。", "札幌市の中でも区によって持ち家率は違います。"],
  data: `総務省の住宅・土地統計調査の値です。持ち家率の県の値は公表の比率と丸めの違いが出ることがあります。`,
  closing: "県と市の持ち家の割合は次のランキングで確かめられます。住み替えを考えるときは、家賃と住宅の価格の両方を同じ地域で比べてください。北海道の中でも市町村ごとの差は大きいので、気になる町の値を直接見ると、道の平均よりずっと実態に近づけます。転勤で住む町を選ぶときは、借りられる住宅の数や広さもあわせて確かめると安心です。家賃の水準も市ごとに違います。",
});
