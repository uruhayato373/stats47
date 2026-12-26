import { DEFS } from "./defs";
import { at, median, round } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.i15,
  key: "road-maintenance-population", issue: "issue:I15", slug: "population-decline-road-bridge-spending",
  question: "人口が減る町は道路や橋の維持費を払い続けられるのか",
  typeReason: "問いの台帳 I15 に答える。人口の増減と1人当たりの道路橋りょう費を比べ、2050年の人口で割り直す",
  questionTerms: ["人口が減る町", "道路や橋"],
  words: { area: "市区町村", x: "2010〜2020年の人口の増減率", y: "1人当たりの道路橋りょう費", xUnit: "%", yUnit: "千円", high: "人口が保たれた町", low: "人口が大きく減った町" },
  groupLabels: ["大きく減った", "中くらい", "保たれた"], digits: 2,
  extra(data, size) {
    const road = data.get("road")!, future = data.get("future")!;
    const rows: Array<{ now: number; later: number; shrink: number }> = [];
    for (const code of size.keys()) {
      const spend = [2018, 2019, 2020, 2021, 2022].map((y) => at(road, code, y));
      const p = at(size, code, 2020), f = at(future, code, 2023);
      if (spend.some((v) => v === null) || !p || !f) continue;
      const mean = (spend as number[]).reduce((a, b) => a + b, 0) / 5;
      rows.push({ now: mean / p, later: mean / f, shrink: (f / p - 1) * 100 });
    }
    return {
      futureCount: rows.length,
      medianNow: round(median(rows.map((r) => r.now)), 2),
      medianLater: round(median(rows.map((r) => r.later)), 2),
      medianShrink: round(median(rows.map((r) => r.shrink)), 1),
      shrinkHalf: rows.filter((r) => r.shrink <= -50).length,
      perCapita: [{ label: "今の人口", value: round(median(rows.map((r) => r.now)), 2) }, { label: "2050年の推計人口", value: round(median(rows.map((r) => r.later)), 2) }],
    };
  },
  links: [["/themes/roads", "道路のテーマ"], ["/themes/population-dynamics", "人口の動きのテーマ"]],
  sourceLinks: [["/municipalities/ranking/road-bridge-expense-municipal", "道路橋りょう費を市区町村で見る"], ["/municipalities/ranking/total-population", "人口を市区町村で見る"]],
  title: "人口が減る町は、道路や橋を維持し続けられるのか", seoTitle: "人口が減る町は道路や橋の維持費を払える？市区町村の負担を比較",
  description: () => "市区町村の1人当たりの道路橋りょう費は、人口が大きく減った町ほど重くなっています。今の支出額のまま2050年の人口になると、負担はさらに増える計算です。",
  finding: (r: any) => `人口が減る町ほど道路や橋の1人当たりの支出は重い (区分の中央値は${n(r.groups[0].medianY, 2)}千円と${n(r.groups[2].medianY, 2)}千円、相関係数${n(r.correlation, 2)})。今の支出額のまま2050年の推計人口になると、町の中央値は${n(r.medianNow, 2)}千円から${n(r.medianLater, 2)}千円に増える。`,
  caveats: ["道路橋りょう費は新設と改良も含み、維持補修だけの支出ではない。", "2050年の値は支出額を今のまま固定した仮の計算で、予測ではない。"],
  lead: (r: any) => `**人口が減る町ほど、道路や橋に使う1人当たりの金額は重くなっています。** 2018〜2022年度の平均で見ると、人口が大きく減った区分の町の中央値は${n(r.groups[0].medianY, 2)}千円、人口が保たれた区分は${n(r.groups[2].medianY, 2)}千円でした。

将来推計人口で割り直すと、負担はさらに重くなります。今と同じ支出額のまま2050年の推計人口になれば、町の1人当たりの中央値は${n(r.medianNow, 2)}千円から${n(r.medianLater, 2)}千円になります。2050年までの人口の増減の中央値は${signed(r.medianShrink, 1)}%で、半分以下になると推計される町も${n(r.shrinkHalf)}あります。`,
  reading: (r) => `道路の総延長は人口が減っても短くなりません。住む人が減れば、同じ道路と橋を少ない人で支えることになります。人口の増減と1人当たりの支出の相関係数は${n(r.correlation, 2)}で、値の大小の並びで見た順位の相関は${n(r.rankCorrelation, 2)}です。

鹿児島県の十島村や三島村のように、人口が少ない離島の村は1人当たりの支出がとりわけ大きくなります。反対に、千葉県銚子市のように人口が大きく減っても支出が少ない市もあり、支出の少なさは道路の量の少なさや、補修を先送りしている場合も考えられます。支出が少ないことを、負担が軽いと読むことはできません。`,
  method: `道路橋りょう費は市町村の目的別歳出で、道路と橋の新設、改良、維持にかかる費用です。2018〜2022年度の平均を2020年の国勢調査の人口で割りました。2050年の人口は国立社会保障・人口問題研究所の2023年推計の値です。`,
  limits: ["支出には国の補助を受けた事業も含まれ、すべてが町の負担ではありません。", "橋の古さや道路の延長はこの比較に入っていません。老朽化の状況は別の指標が必要です。", "市町村道以外の国道や県道の費用は含みません。"],
  data: `歳出は総務省の地方財政状況調査、人口は国勢調査と日本の地域別将来推計人口の値です。政令指定都市は市の合計で数えています。将来推計の無い町は2050年の計算から除いています。`,
  closing: "町ごとの支出と人口は次のランキングで確かめられます。",
  measurement: "維持の負担は道路橋りょう費の人口当たりで測った。延長当たりや橋の老朽度は使っていない。",
  figure: { name: "population-change-road-spending-bars", title: "人口の増減と道路橋りょう費", reads: "人口が大きく減った区分ほど1人当たりの支出の中央値が大きい", meta: "1人当たり道路橋りょう費の中央値（千円）・2018〜2022年度", source: "地方財政状況調査・国勢調査", transform: "2010〜2020年の人口の増減率で市区町村を3区分し、区分ごとの1人当たり道路橋りょう費 (2018〜2022年度の平均) の中央値を計算する", displaySources: [{ label: "地方財政状況調査" }, { label: "国勢調査", surveyId: "census" }] },
});
