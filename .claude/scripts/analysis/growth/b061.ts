import { DEFS } from "./defs";
import { at, estat, load, spearman, round, type Obs } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

/** 従業地による就業者数 (社会・人口統計体系の市区町村の F2801、2020 年国勢調査) */
const jobs = new Map<string, number>();
let income = new Map<string, Obs>();

export default relationAnalysis({
  ...DEFS.b061,
  key: "young-women-jobs", issue: "issue:B06-1", slug: "young-women-outflow-local-jobs-daytime",
  question: "若い女性が大都市へ出ていくのは地元に仕事が少ないからか",
  typeReason: "問いの台帳 B06-1 に答える。町で働く人の多さと20代女性の転入超過率を比べる",
  questionTerms: ["若い女性", "仕事"],
  metrics: [{ alias: "age", key: "population-aged-15-64", years: [2020] }, { alias: "move", key: "net-migration-aged-20s-female", years: [2020, 2021, 2022] }],
  async prepare() {
    await DEFS.b061.prepare!();
    for (const row of await estat({ statsDataId: "0000020106", cdCat01: "F2801", cdTime: "2020100000" })) {
      const v = Number(row.$);
      if (Number.isFinite(v)) jobs.set(row["@area"], v);
    }
    if (!jobs.size) throw new Error("従業地の就業者数がない");
    income = await load("per-taxpayer-taxable-income", "city");
  },
  x: (v, code) => { const age = v("age", 2020), j = jobs.get(code); return age && j !== undefined ? (j / age) * 100 : null; },
  words: { area: "市区町村", x: "町で働く人の比", y: "20代女性の転入超過率", xUnit: "%", yUnit: "%", high: "働き先の多い町", low: "働き先の少ない町" },
  groupLabels: ["働き先が少ない", "中くらい", "働き先が多い"], digits: 2,
  extra(_data, _size, pairs) {
    const both = pairs.map((p) => ({ x: p.x, y: p.y, v: at(income, p.code, 2020) })).filter((o): o is { x: number; y: number; v: number } => o.v !== null);
    return { minTwenties: 200, rank: round(spearman(pairs.map((p) => p.x), pairs.map((p) => p.y)), 2), incomeRank: round(spearman(both.map((o) => o.x), both.map((o) => o.v)), 2), incomeMoveRank: round(spearman(both.map((o) => o.y), both.map((o) => o.v)), 2), incomeN: both.length };
  },
  alt: (r: any) => `働く場所の数のかわりに所得で比べると、並び方は大きく変わります。納税義務者1人当たりの課税対象所得が高い町ほど、20代女性の転入超過率は高い側にありました (順位の相関係数${n(r.incomeMoveRank, 2)}、${n(r.incomeN)}市区町村)。町で働く人の比と所得の順位の相関係数は${n(r.incomeRank, 2)}です。所得の高い町は大都市の近くに多く、所得が移動を動かしたのか、場所の違いが両方に出たのかは、この比較では分けられません。`,
  claims: () => [["所得と20代女性の転入超過率の順位の相関係数。", "incomeMoveRank"], ["働き先の比と所得の順位の相関係数。", "incomeRank"]],
  links: [["/themes/population-dynamics", "人口の動きのテーマ"]],
  sourceLinks: [["/municipalities/ranking/net-migration-aged-20s-female", "20代女性の転入超過を市区町村で見る"], ["/municipalities/ranking/population-aged-15-64", "15〜64歳の人口を市区町村で見る"]],
  title: "若い女性の流出は、地元に仕事が少ないからなのか", seoTitle: "若い女性が出ていくのは仕事がないから？働く場所の多さで市区町村比較",
  description: () => "町で働く人の数を15〜64歳の人口で割り、20代女性の転入超過率と市区町村で比べました。働き先が多い町ほど流出が小さい、という並びは見られませんでした。",
  finding: (r: any) => `若い女性の流出は、町の仕事の場の少なさでは説明できない。町で働く人の比が大きい町ほど、20代女性の転入超過率は低い側にあり (順位の相関係数${n(r.rank, 2)}、中央値は働き先の少ない町${signed(r.groups[0].medianY, 2)}%、多い町${signed(r.groups[2].medianY, 2)}%)、流出が小さいとは言えない。`,
  caveats: ["町で働く人の数は男女と年齢を分けず、若い女性が就きたい仕事の数ではない。", "移動は2020〜2022年の3年で、感染症の影響を受けた時期を含む。", "通勤で隣の町へ働きに行ける町は、町内の働き先が少なくても人が住み続ける。"],
  lead: (r: any) => `**町に働き先が多いほど若い女性が残る、という並びは市区町村では見られませんでした。** 町で働く人の数を15〜64歳の人口で割った値が大きい区分ほど、20代女性の転入超過率の中央値は${signed(r.groups[0].medianY, 2)}%、${signed(r.groups[1].medianY, 2)}%、${signed(r.groups[2].medianY, 2)}%と下がりました。順位の相関係数は${n(r.rank, 2)}です。

地元に仕事がないから若い女性が出ていく、という説明は広く語られます。町の外に住んで通う人も含めて、町の中で働く人の数を数え、流出との並びを確かめました。`,
  reading: (r: any) => `働き先が少ない町は隣の町へ通勤する住民が多い町でもあります。通える範囲に職場があれば、町に住み続けることができます。反対に、働き先が多い町でも、女性が就きたい仕事が少なければ出ていく人はいます。町で働く人の数は仕事の中身を区別しません。

どの区分でも、20代の女性は転出のほうが多くなっています。流出が小さい町を探すときは、町の働き先の数だけでなく、通勤できる範囲、住まい、仕事の種類を合わせて確かめる必要があります。`,
  method: `町で働く人の数は2020年の国勢調査の従業地による就業者数 (社会・人口統計体系) で、町に住んでいない人も含みます。これを15〜64歳の人口で割りました。転入超過は住民基本台帳人口移動報告の20代女性の2020〜2022年の合計で、2020年の20代女性の人数で割りました。20代女性の人数が少ない町は除いています。`,
  limits: ["都心の区のように働く人の比が極端に大きい町があるため、値をそのまま使う相関係数は、順位の相関係数と大きく違います。", "働く人の数には高齢の就業者も含まれます。割合が100%を超える町があります。", "仕事の量ではなく、仕事の種類や賃金が移動を左右する可能性があります。", "移動先が大都市かどうかは、この転入超過では分かりません。"],
  data: `働く人の数と人口は総務省の国勢調査、移動は総務省の住民基本台帳人口移動報告、所得は総務省の市町村税課税状況の値です。`,
  closing: "町ごとの移動と人口は次のランキングで確かめられます。",
  measurement: "地元の仕事の多さは従業地の就業者数を15〜64歳の人口で割った値で測った。求人数や業種は使っていない。",
  figure: { name: "daytime-ratio-young-women-migration-bars", title: "町の働き先の多さと20代女性の移動", reads: "働き先が多い区分ほど20代女性の転入超過率の中央値は低い", meta: "20代女性の転入超過率の中央値（%）・2020〜2022年", source: "国勢調査・住民基本台帳人口移動報告", transform: "従業地の就業者数を15〜64歳の人口で割った値で市区町村を3区分し、区分ごとの20代女性の3年の転入超過率の中央値を計算する", displaySources: [{ label: "国勢調査", surveyId: "census" }, { label: "住民基本台帳人口移動報告" }] },
});
