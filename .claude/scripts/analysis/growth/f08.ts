import { DEFS } from "./defs";
import { at, pearson, round } from "./lib";
import { n } from "./md";
import { relationAnalysis } from "./relation";

type Named = { name: string; v: number };

export default relationAnalysis({
  ...DEFS.f08,
  key: "obesity-car-society", issue: "issue:F08", slug: "male-bmi-car-commute-prefectures",
  question: "肥満が多い県はどこで、車社会と関係するか",
  typeReason: "問いの台帳 F08 に答える。特定健診のBMI25以上の割合と通勤の車の割合を県で比べる",
  questionTerms: ["肥満", "車社会"],
  words: { area: "都道府県", x: "通勤・通学の車の割合", y: "BMI25以上の人の割合", xUnit: "%", yUnit: "%", high: "車社会の県", low: "車に頼らない県" },
  groupLabels: ["車が少ない", "中くらい", "車が多い"], digits: 1,
  extra(data, _size, pairs) {
    const rank = [...pairs].sort((a, b) => b.y - a.y);
    const rankOf = (name: string) => rank.findIndex((p) => p.name === name) + 1;
    const male = data.get("bmi")!;
    const both = pairs.map((p) => ({ x: p.x, v: at(male, p.code, 2024) })).filter((o): o is { x: number; v: number } => o.v !== null);
    const maleTop = [...male.values()].map((o) => ({ name: o.name, v: at(male, o.code, 2024)! })).filter((o) => o.v !== null).sort((a, b) => b.v - a.v);
    return {
      topObese: rank.slice(0, 5).map((p): Named => ({ name: p.name, v: round(p.y, 1) })),
      bottomObese: rank.slice(-3).map((p): Named => ({ name: p.name, v: round(p.y, 1) })),
      ranks: { iwate: rankOf("岩手県"), tokushima: rankOf("徳島県"), kochi: rankOf("高知県") },
      picks: Object.fromEntries(Object.entries({ iwate: "岩手県", tokushima: "徳島県", kochi: "高知県" }).map(([k, name]) => [k, round(pairs.find((p) => p.name === name)!.y, 1)])),
      male: { correlation: round(pearson(both.map((o) => o.x), both.map((o) => o.v)), 2), top: maleTop.slice(0, 3).map((o) => ({ name: o.name, v: round(o.v, 1) })) },
    };
  },
  alt: (r: any) => `国民健康・栄養調査の20〜69歳の男性の平均BMI (2024年、年齢の構成を調整) で測ると、高い県は${r.male.top.map((t: any) => t.name).join("、")}で、平均値はいずれも${n(r.male.top[0].v, 1)}です。健診の割合で高い県の順とは違います。車の割合との相関係数は${n(r.male.correlation, 2)}でした。男性の平均値は標本調査の値で、県ごとの幅が広いため、この記事では健診の割合を主な指標にしています。`,
  claims: () => [["岩手県のBMI25以上の割合。", "picks.iwate"], ["男性の平均BMIと車の割合の相関係数。", "male.correlation"]],
  links: [["/themes/health-checkups", "健診・生活習慣のテーマ"], ["/blog/commute-car-train-share-prefecture-gap", "車通勤の割合の記事"]],
  sourceLinks: [["/ranking/health-checkup-bmi-25-plus-rate", "BMI25以上の人の割合を県別に見る"], ["/ranking/commute-by-car", "車で通勤・通学する人を県別に見る"]],
  title: "肥満が多い県はどこで、車社会と関係するのか", seoTitle: "肥満が多い県は車社会？健診のBMI25以上の割合と車通勤を47都道府県で比較",
  description: (r: any) => `特定健診でBMIが25以上だった人の割合は${r.topObese.slice(0, 3).map((t: any) => t.name).join("、")}で高くなっています。車通勤の割合との関係は弱く、車社会だから肥満が多いとは言えません。`,
  finding: (r: any) => `肥満の指標 (特定健診のBMI25以上の割合) は${r.topObese.slice(0, 3).map((t: any) => t.name).join("、")}で高い。車社会の県との関係は弱い (相関係数${n(r.correlation, 2)}、95%の幅${n(r.interval.low, 2)}〜${n(r.interval.high, 2)}、人口の規模の影響を引くと${n(r.partialLogSize, 2)})。`,
  caveats: ["特定健診を受けた40〜74歳の値で、全県民の割合ではない。年齢調整していない。", "BMIは肥満の目安で、体脂肪や内臓脂肪を直接は測らない。", "車の割合は通勤・通学の手段で、日常の運動量そのものではない。"],
  lead: (r: any) => `**肥満の目安であるBMI25以上の人の割合は、${r.topObese.slice(0, 3).map((t: any) => `${t.name}の${n(t.v, 1)}%`).join("、")}で高く、車社会との関係は弱いものでした。** 2023年度の特定健診 (40〜74歳) の割合と、2020年の通勤・通学で車を使う割合を47都道府県で比べると、相関係数は${n(r.correlation, 2)}です。

車で移動する地域は歩く量が少なく、肥満が増えるという説明があります。健診の結果と車の割合の並びを確かめました。`,
  reading: (r: any) => `車の割合が小さい区分のBMI25以上の割合の中央値は${n(r.groups[0].medianY, 1)}%、大きい区分は${n(r.groups[2].medianY, 1)}%でした。

割合が高い県は${r.topObese.slice(0, 5).map((t: any) => t.name).join("、")}、低い県は${r.bottomObese.map((t: any) => t.name).join("、")}です。沖縄県の割合はほかの県から大きく離れていて、車の割合だけでは説明できません。男性の平均BMIで上位の岩手県、徳島県、高知県も、健診の割合では${n(r.picks.iwate, 1)}%、${n(r.picks.tokushima, 1)}%、${n(r.picks.kochi, 1)}%とそろいません。`,
  method: `BMI25以上の割合は、厚生労働省の第11回NDBオープンデータの2023年度の特定健診で、受診者の住所地ごとに集計した男女の合計です。年齢調整はしていません。車の割合は国勢調査の自宅外通勤・通学の手段のうち、自家用車の人数を、自家用車、鉄道、バス、自転車、オートバイ、徒歩の合計で割りました。`,
  limits: ["健診を受けた40〜74歳の人の値で、受けていない人や若い人は含みません。", "年齢調整をしていないので、受診者の年齢の構成の違いが残ります。", "健診と車の割合は調査の年が違います。車の割合は通勤・通学の手段だけです。", "県の平均どうしの比較で、車に乗る人が太っているかどうかは分かりません。"],
  data: `BMIの割合は厚生労働省のNDBオープンデータ、男性の平均BMIは国民健康・栄養調査、車の割合は総務省の国勢調査の値です。`,
  closing: "県ごとの値は次のページで確かめられます。",
  measurement: "肥満は特定健診のBMI25以上の割合、車社会は通勤・通学の車の割合で測った。",
  figure: { name: "car-commute-male-bmi-bars", title: "車の割合とBMI25以上の人の割合", reads: "車の割合の区分でBMI25以上の割合の中央値の差は小さい", meta: "BMI25以上の割合の中央値（%）・2023年度の特定健診（40〜74歳）", source: "NDBオープンデータ・国勢調査", transform: "通勤・通学の車の割合で47都道府県を3区分し、区分ごとのBMI25以上の割合の中央値を計算する", displaySources: [{ label: "NDBオープンデータ" }, { label: "国勢調査", surveyId: "census" }] },
});
