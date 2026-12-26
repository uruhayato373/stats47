import { DEFS } from "./defs";
import { at, round } from "./lib";
import { n } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.f08,
  key: "obesity-car-society", issue: "issue:F08", slug: "male-bmi-car-commute-prefectures",
  question: "肥満が多い県はどこで、車社会と関係するか",
  typeReason: "問いの台帳 F08 に答える。男性の年齢調整BMIと通勤の車の割合を県で比べる",
  questionTerms: ["肥満", "車社会"],
  words: { area: "都道府県", x: "通勤・通学の車の割合", y: "男性の年齢調整BMI", xUnit: "%", yUnit: "kg/m²", high: "車社会の県", low: "車に頼らない県" },
  groupLabels: ["車が少ない", "中くらい", "車が多い"], digits: 2,
  extra(data) {
    const bmi = [...data.get("bmi")!.values()].map((o) => ({ name: o.name, v: at(data.get("bmi")!, o.code, 2024)! })).filter((o) => o.v !== null).sort((a, b) => b.v - a.v);
    return { topBmi: bmi.slice(0, 5).map((o) => ({ name: o.name, v: round(o.v, 1) })), bottomBmi: bmi.slice(-3).map((o) => ({ name: o.name, v: round(o.v, 1) })) };
  },
  links: [["/themes/health-checkups", "健診・生活習慣のテーマ"], ["/blog/commute-car-train-share-prefecture-gap", "車通勤の割合の記事"]],
  sourceLinks: [["/ranking/bmi-male-20to69-age-adjusted", "男性のBMIを県別に見る"], ["/ranking/commute-by-car", "車で通勤・通学する人を県別に見る"]],
  title: "肥満が多い県は車社会なのか", seoTitle: "肥満が多い県は車社会？男性のBMIと車通勤を47都道府県で比較",
  description: () => "男性の年齢調整BMIと、通勤・通学で車を使う割合を47都道府県で比べました。車の多い県のBMIはわずかに高いものの、人口の規模をそろえると関係は消えます。",
  finding: (r: any) => `肥満の指標の男性のBMIは${r.topBmi.slice(0, 3).map((t: any) => t.name).join("、")}で高い。車社会の県との関係は弱く (相関係数${n(r.correlation, 2)}、95%の幅${n(r.interval.low, 2)}〜${n(r.interval.high, 2)})、人口の規模の影響を引くと${n(r.partialLogSize, 2)}になる。`,
  caveats: ["国民健康・栄養調査は標本調査で、県ごとの平均の信頼区間は広い。", "BMIは肥満の目安で、体脂肪や内臓脂肪を直接は測らない。", "車の割合は通勤・通学の手段で、日常の運動量そのものではない。"],
  lead: (r: any) => `**男性のBMIが高い県は${r.topBmi.slice(0, 3).map((t: any) => `${t.name}の${n(t.v, 1)}`).join("、")}ですが、車社会との関係ははっきりしません。** 2024年の年齢調整値と、2020年の通勤・通学で車を使う割合を47都道府県で比べると、相関係数は${n(r.correlation, 2)}でした。

車で移動する地域は歩く量が少なく、肥満が増えるという説明があります。年齢の構成の違いを調整したBMIを使い、車の割合との並びを確かめました。`,
  reading: (r: any) => `車の割合が小さい区分の男性BMIの中央値は${n(r.groups[0].medianY, 2)}、大きい区分は${n(r.groups[2].medianY, 2)}でした。差は1に満たない小ささです。

BMIが高い県は車の割合で一様には並びません。高い順の上位には${r.topBmi.slice(0, 5).map((t: any) => t.name).join("、")}が入り、低いほうには${r.bottomBmi.map((t: any) => t.name).join("、")}が入ります。車の割合が同じくらいでもBMIが違う県があり、食事や仕事の内容など別の条件も考える必要があります。`,
  method: `BMIは令和6年の国民健康・栄養調査の20〜69歳男性の平均値で、年齢の構成の違いを調整した値です。肥満者の割合ではなく、平均値です。車の割合は国勢調査の自宅外通勤・通学の手段のうち、自家用車の人数を、自家用車、鉄道、バス、自転車、オートバイ、徒歩の合計で割りました。`,
  limits: ["国民健康・栄養調査は標本調査で、県ごとの値の幅は広く、小さな差は偶然の範囲に入ります。", "BMIと車の割合は調査の年が4年ずれています。", "車の割合は通勤・通学の手段だけで、買い物などの移動は含みません。", "県の平均どうしの比較で、車に乗る人が太っているかどうかは分かりません。"],
  data: `BMIは厚生労働省の国民健康・栄養調査、車の割合は総務省の国勢調査の値です。`,
  closing: "県ごとの値は次のページで確かめられます。",
  measurement: "肥満はBMIの年齢調整値、車社会は通勤・通学の車の割合で測った。",
  figure: { name: "car-commute-male-bmi-bars", title: "車の割合と男性のBMI", reads: "車の割合の区分でBMIの中央値の差は小さい", meta: "男性の年齢調整BMIの中央値・BMIは2024年", source: "国民健康・栄養調査・国勢調査", transform: "通勤・通学の車の割合で47都道府県を3区分し、区分ごとの男性BMI (年齢調整値) の中央値を計算する", displaySources: [{ label: "国民健康・栄養調査" }, { label: "国勢調査", surveyId: "census" }] },
});
