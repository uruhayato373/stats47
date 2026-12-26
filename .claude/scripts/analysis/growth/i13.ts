import { estat, median, round } from "./lib";
import { n } from "./md";
import { relationAnalysis } from "./relation";

/** 地方財政状況調査の市町村分の扶助費の内訳 (0003172951)。生活保護費 (cat03=150) の決算額・国庫支出金・一般財源 */
const aid = new Map<string, { total: number; national: number; general: number }>();

export default relationAnalysis({
  level: "city",
  key: "public-assistance-city-finance", issue: "issue:I13", slug: "public-assistance-share-city-finance",
  question: "生活保護が多い市町村の財政はどうなっているか",
  typeReason: "問いの台帳 I13 に答える。生活保護の扶助費の歳出に占める割合と財政力、国の負担と市の一般財源を比べる",
  questionTerms: ["生活保護", "財政"],
  metrics: [{ alias: "spend", key: "total-expenditure-municipal", years: [2018] }, { alias: "fiscal", key: "fiscal-strength-index", years: [2018] }],
  async prepare() {
    const field = { "100": "total", "120": "national", "150": "general" } as const;
    for (const row of await estat({ statsDataId: "0003172951", cdCat03: "150", cdCat01: "100,120,150", cdTime: "2018100000" })) {
      const v = Number(row.$);
      if (!Number.isFinite(v)) continue;
      const o = aid.get(row["@area"]) ?? { total: 0, national: 0, general: 0 };
      o[field[row["@cat01"] as keyof typeof field]] = v;
      aid.set(row["@area"], o);
    }
    if (!aid.size) throw new Error("扶助費の内訳がない");
  },
  x: (v, code) => { const a = aid.get(code), s = v("spend", 2018); return a && a.total > 0 && s ? (a.total / s) * 100 : null; },
  y: (v) => v("fiscal", 2018),
  words: { area: "市", x: "歳出に占める生活保護の扶助費の割合", y: "財政力指数", xUnit: "%", yUnit: "", high: "扶助費の割合が高い市", low: "割合が低い市" },
  exclude: { label: "政令指定都市を除く", test: (p) => ["01100", "04100", "11100", "12100", "14100", "14130", "14150", "15100", "22100", "22130", "23100", "26100", "27100", "27140", "28100", "33100", "34100", "40100", "40130", "43100"].includes(p.code) },
  groupLabels: ["割合が低い", "中くらい", "割合が高い"], digits: 2,
  extra(data, _size, pairs) {
    const items = pairs.map((p) => ({ a: aid.get(p.code)!, spend: data.get("spend")!.get(p.code)!.byYear["2018"], x: p.x }));
    const order = [...items].sort((a, b) => a.x - b.x);
    const third = Math.floor(order.length / 3);
    const generalShare = (list: typeof items) => round(median(list.map((i) => (i.a.general / i.spend) * 100)), 2);
    return {
      nationalShare: round(median(items.map((i) => (i.a.national / i.a.total) * 100)), 1),
      generalShareOfAid: round(median(items.map((i) => (i.a.general / i.a.total) * 100)), 1),
      generalLow: generalShare(order.slice(0, third)), generalHigh: generalShare(order.slice(-third)),
      statutory: 75, rest: 25, lawArticle: 75,
    };
  },
  alt: (r: any) => `扶助費の全額ではなく、市の一般財源で払った分だけを歳出総額で割ると、割合が低い市は中央値${n(r.generalLow, 2)}%、高い市は${n(r.generalHigh, 2)}%でした。生活保護の扶助費のうち国庫支出金の割合は中央値で${n(r.nationalShare, 1)}%、一般財源の割合は${n(r.generalShareOfAid, 1)}%です。`,
  claims: () => [["扶助費のうち国庫支出金の割合の中央値。", "nationalShare"], ["一般財源の割合の中央値。", "generalShareOfAid"]],
  links: [["/themes/public-assistance", "生活保護のテーマ"], ["/themes/local-finance", "地方財政のテーマ"]],
  sourceLinks: [["/municipalities/ranking/public-assistance-purpose-expense-municipal", "生活保護費を市区町村で見る"], ["/municipalities/ranking/fiscal-strength-index", "財政力指数を市区町村で見る"]],
  title: "生活保護費の割合が高い市の財政は弱いのか", seoTitle: "生活保護が多い市の財政は？国の負担と一般財源、財政力指数を比較",
  description: () => "生活保護の扶助費を持つ市で、歳出に占める割合と財政力指数を比べました。費用の4分の3は国の負担で、人口の規模をそろえると割合と財政力の関係はほぼ見えません。",
  finding: (r) => `生活保護の扶助費の割合が高い市の財政が弱いとは言えない。割合が高い区分の財政力指数の中央値は${n(r.groups[2].medianY, 2)}で低い区分の${n(r.groups[0].medianY, 2)}を上回るが、人口の規模の影響を引くと相関は${n(r.partialLogSize, 2)}になる。扶助費の4分の3は国の負担である。`,
  caveats: ["町村の多くは生活保護費を都道府県が負担するため、対象は扶助費の生活保護費がある市に限る。", "市の一般財源で払う分の多くは地方交付税の算定にも入るため、歳出の割合は市の持ち出しの割合ではない。"],
  lead: (r: any) => `**生活保護費の割合が高い市の財政が、とくに弱いわけではありません。** 生活保護の扶助費がある${n(r.n)}の市を比べると、歳出に占める割合が高い市ほど財政力指数はむしろ高く、相関係数は${n(r.correlation, 2)}でした。人口の規模の影響を引くと${n(r.partialLogSize, 2)}で、関係はほぼ見えなくなります。

生活保護の保護費は、[生活保護法75条](https://www.mhlw.go.jp/web/t_doc?dataId=82048000&dataType=0&pageNo=1)で国が4分の3を負担します。残りは市の負担ですが、普通交付税の基準財政需要額には、この国庫負担の対象にならない部分が算入されます ([参議院の調査資料](https://www.sangiin.go.jp/japanese/annai/chousa/keizai_prism/backnumber/h22pdf/20107801.pdf))。`,
  reading: (r: any) => `割合が低い区分の財政力指数の中央値は${n(r.groups[0].medianY, 2)}、高い区分は${n(r.groups[2].medianY, 2)}でした。指数は1に近いほど、自分の税収で必要な支出をまかなえることを示します。

割合が高い市に財政力指数が高めの市が多いのは、大きな都市に保護を受ける人が多く、税収も多いためと考えられます。ただし確かめたのは、人口の規模をそろえると関係が消えることまでです。産業が縮んだ地域には、保護費の割合が高く財政力も弱い市があり、全体の傾向だけを見ると見えません。`,
  method: `生活保護費は地方財政状況調査の扶助費の内訳のうち、民生費の生活保護費の決算額です。歳出決算総額で割って割合にしました。財政力指数は、標準的な行政に必要な経費に対する標準的な税収の割合です。扶助費の内訳が公表されている最新の年度は2018年度なので、すべて2018年度の値です。`,
  limits: ["東京の特別区は財政力指数の値がないため含みません。", "国の負担と交付税の算定があるため、歳出に占める割合は市の負担の重さではありません。", "町村は多くが保護費を都道府県に任せるため、町村の状況はこの比較に含まれません。", "扶助費の内訳は2018年度までで、その後の変化は分かりません。", "財政力指数は税収の力を表し、貯金や借金の状況は別の指標が必要です。"],
  data: `歳出、扶助費の内訳、財政力指数は総務省の地方財政状況調査の値です。`,
  closing: "市ごとの値は次のランキングで確かめられます。",
  measurement: "財政の強さは財政力指数で、生活保護の重さは扶助費の歳出に占める割合で測った。経常収支比率や基金の残高は使っていない。",
  figure: { name: "assistance-share-fiscal-strength-bars", title: "生活保護の扶助費の割合と財政力指数", reads: "割合の高い区分のほうが指数の中央値が高いが、都市の規模が重なっている", meta: "財政力指数の中央値・2018年度", source: "地方財政状況調査", transform: "歳出に占める生活保護の扶助費の割合で市を3区分し、区分ごとの財政力指数の中央値を計算する", displaySources: [{ label: "地方財政状況調査" }] },
});
