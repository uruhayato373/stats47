import { custom, type CustomResult } from "./custom";
import { at, load, median, round } from "./lib";
import { n, signed } from "./md";

const MODES: Array<[string, string]> = [["car", "commute-by-car"], ["train", "commute-by-train"], ["bus", "commute-by-bus"], ["bike", "commute-by-bicycle"], ["moto", "commute-by-motorcycle"], ["foot", "commute-on-foot"]];
interface R extends CustomResult {
  fromYear: number; toYear: number; up: number; medianFrom: number; medianTo: number; medianDiff: number; modes: number;
  rows: Array<{ label: string; from: number; to: number }>;
  threshold: number;
  modeChanges: Array<{ label: string; median: number; down: number }>;
}

export default custom<R>({
  key: "car-commute-change", issue: "issue:H13-1", slug: "car-commute-share-change-prefectures",
  question: "車で通勤する人の割合は、この10年で減ったのか",
  typeReason: "2010年と2020年の通勤・通学手段の構成を県ごとに比べる",
  questionTerms: ["車", "減った"],
  metrics: MODES.map(([alias, key]) => ({ alias, key, years: [2010, 2020] })),
  links: [["/themes/regional-transport", "地域の交通のテーマ"], ["/blog/commute-car-train-share-prefecture-gap", "自家用車通勤の割合の記事"]],
  sourceLinks: [["/ranking/commute-by-car", "車で通勤・通学する人を県別に見る"], ["/ranking/commute-by-train", "鉄道で通勤・通学する人を県別に見る"]],
  async run() {
    const data = await Promise.all(MODES.map(([, key]) => load(key)));
    const codes = [...data[0].keys()];
    const share = (code: string, y: number, modes = MODES.map((_, i) => i)) => (at(data[0], code, y)! / modes.reduce((s, i) => s + at(data[i], code, y)!, 0)) * 100;
    const items = codes.map((code) => ({ code, name: data[0].get(code)!.name, a: share(code, 2010), b: share(code, 2020), narrowA: share(code, 2010, [0, 1, 2]), narrowB: share(code, 2020, [0, 1, 2]) }));
    const national = (y: number) => (codes.reduce((s, c) => s + at(data[0], c, y)!, 0) / codes.reduce((s, c) => s + data.reduce((t, m) => t + at(m, c, y)!, 0), 0)) * 100;
    const sorted = [...items].sort((x, y) => x.a - y.a);
    const groups = [["車が少ない県", sorted.slice(0, 16)], ["中くらい", sorted.slice(16, 31)], ["車が多い県", sorted.slice(31)]] as const;
    const otherModes = [["鉄道", 1], ["バス", 2], ["自転車", 3], ["オートバイ", 4], ["徒歩", 5]] as const;
    const shareOf = (code: string, y: number, i: number) => (at(data[i], code, y)! / data.reduce((s, m) => s + at(m, code, y)!, 0)) * 100;
    return {
      modeChanges: otherModes.map(([label, i]) => {
        const d = codes.map((c) => shareOf(c, 2020, i) - shareOf(c, 2010, i));
        return { label, median: round(median(d), 1), down: d.filter((v) => v < 0).length };
      }),
      threshold: 1,
      n: items.length, fromYear: 2010, toYear: 2020, modes: MODES.length,
      up: items.filter((i) => i.b > i.a).length,
      medianFrom: round(median(items.map((i) => i.a)), 1), medianTo: round(median(items.map((i) => i.b)), 1), medianDiff: round(median(items.map((i) => i.b - i.a)), 1),
      rows: groups.map(([label, xs]) => ({ label, from: round(median(xs.map((x) => x.a)), 1), to: round(median(xs.map((x) => x.b)), 1) })),
      largest: [...items].sort((x, y) => y.b - y.a - (x.b - x.a)).slice(0, 5).map((i) => ({ name: i.name, from: round(i.a, 1), to: round(i.b, 1), diff: round(i.b - i.a, 1) })),
      smallest: [...items].sort((x, y) => x.b - x.a - (y.b - y.a)).slice(0, 5).map((i) => ({ name: i.name, from: round(i.a, 1), to: round(i.b, 1), diff: round(i.b - i.a, 1) })),
      baseline: { national2010: round(national(2010), 1), national2020: round(national(2020), 1) },
      robustness: [
        { case: "6つの手段で割る", value: items.filter((i) => i.b > i.a).length },
        { case: "車・鉄道・バスの3手段で割る", value: items.filter((i) => i.narrowB > i.narrowA).length },
        { case: "割合が1ポイントを超えて増えた県", value: items.filter((i) => i.b - i.a > 1).length },
      ],
      counter: items.filter((i) => i.b <= i.a).map((i) => ({ name: i.name, from: round(i.a, 1), to: round(i.b, 1) })),
    };
  },
  finding: (r) => `車で通勤・通学する人の割合は、この10年で減ったのではなく、${n(r.n)}都道府県のうち${n(r.up)}県で増えた。県の中央値は${n(r.medianFrom, 1)}%から${n(r.medianTo, 1)}%になった。`,
  caveats: ["2020年の調査は感染症の流行の時期で、通勤の手段が一時的に変わった可能性がある。", "割合は通勤・通学の人の手段で、買い物などの移動は含まない。"],
  claims: (r) => [[`割合が増えたのは${n(r.up)}県。`, "up"], [`中央値は${n(r.medianTo, 1)}%。`, "medianTo"]],
  figure: { name: "car-commute-share-change-bars", template: "grouped-bar", title: "車の割合の10年の変化", reads: "車の割合が少ない県でも多い県でも、2010年より2020年の中央値が高いか同じ", scope: "prefecture", supports: ["medianTo"], alt: "車の割合の区分ごとの2010年と2020年の中央値", meta: "通勤・通学で車を使う割合の中央値（%）・国勢調査", source: "国勢調査", rows: "rows", category: "label", series: [{ label: "2010年", field: "from" }, { label: "2020年", field: "to" }], unit: "%", transform: "自家用車の人数を6つの交通手段の人数の合計で割り、2010年の割合で47都道府県を3区分して各年の中央値を計算する", displaySources: [{ label: "国勢調査", surveyId: "census" }] },
  views: (r) => ({
    question: `車の割合が増えた県は${n(r.up)}。`,
    data: "国勢調査の通勤・通学の手段別の人数 (2010年・2020年)。",
    population: "47都道府県すべて。",
    robustness: `6手段で${n(r.robustness[0].value)}県、3手段で${n(r.robustness[1].value)}県、1ポイントを超える増加は${n(r.robustness[2].value)}県。`,
    measurement: "手段を複数使う人は、主な手段または併用として数え方の違いがある。",
    baseline: `全国は${n(r.baseline.national2010, 1)}%から${n(r.baseline.national2020, 1)}%。`,
    counterexample: `増えなかった県は${n(r.counter.length)}ある。`,
    limits: "2020年の一時的な影響と長期の傾向は分けていない。",
    figures: "車の割合の区分ごとの2時点の中央値を読む。",
  }),
  title: "車で通勤・通学する人の割合は、2010年から2020年で減ったのか", seoTitle: "車通勤の割合は減った？2010年と2020年の都道府県を比較",
  description: (r) => `2010年と2020年の国勢調査で、通勤・通学に車を使う割合を47都道府県で比べました。${n(r.up)}県で増え、減ったのは一部の大都市を含むわずかな県です。`,
  lead: (r) => `**車で通勤・通学する人の割合は、多くの県で減っていません。** 2010年と2020年の国勢調査を比べると、${n(r.n)}都道府県のうち${n(r.up)}県で車の割合が増えました。県の中央値は${n(r.medianFrom, 1)}%から${n(r.medianTo, 1)}%になっています。

公共交通の利用を増やす取り組みや、高齢者の免許の返納が話題になります。通勤と通学の手段で見ると、地方では車に頼る度合いがむしろ強まっていました。`,
  figureHeading: "車の多い県と少ない県で比べる",
  reading: (r) => `図は、2010年の車の割合で県を3つに分け、それぞれの中央値の変化を示したものです。車の割合が低い県は${n(r.rows[0].from, 1)}%から${n(r.rows[0].to, 1)}%、高い県は${n(r.rows[2].from, 1)}%から${n(r.rows[2].to, 1)}%でした。

中くらいの区分も${n(r.rows[1].from, 1)}%から${n(r.rows[1].to, 1)}%に増えていて、車の多い少ないに関わらず同じ向きの変化でした。鉄道やバスの本数が少ない地域では、通勤に車を使う以外の選択が少ないと考えられますが、本数の変化はここでは確かめていません。

車に頼る通勤が増えることは、交通事故や燃料の値上がりの影響を受ける人が増えることを意味します。高齢になって運転をやめる人の移動手段をどう確保するかも、同じ地域の課題になります。通勤の変化は、地域の公共交通の利用者の数にも影響し、路線の維持のしやすさを左右します。

一方で、全国の合計で見た車の割合は、県の中央値より小さい値です。人の多い大都市で鉄道の利用が多いためで、県の数で見るか人の数で見るかによって、印象が変わります。このページでは県ごとの変化を比べるために、中央値と県の数を使いました。

割合の差は数ポイントでも、通勤の人数にすると多くの人の行き方が変わったことになります。車で通う人が増えれば、朝夕の道路の混み方や、駐車場の必要な数にも影響が出ます。`,
  method: `国勢調査の通勤・通学の手段別の人数から、自家用車の人数を、自家用車、鉄道、バス、自転車、オートバイ、徒歩の人数の合計で割りました。国勢調査は1人が複数の手段を使うと手段ごとに数えるので、分母は人の数ではなく手段の延べ数です。このページの「割合」は、延べ数のうち自家用車が占める割合を指します。自宅で仕事をする人は分母に入りません。

3つに分けるときは、2010年の車の割合の小さい順に並べ、県の数がほぼ同じになるように区切りました。区分の値は中央値で、一部の大きな県に引っ張られないようにしています。通学する人を含むため、高校生や大学生は車で通わない人が多いため、その数の多い県では割合が低く出やすくなります。`,
  robust: (r) => `分母を車、鉄道、バスの3つに絞っても、割合が増えた県は${n(r.robustness[1].value)}県でした。1ポイントを超えて増えた県に限っても${n(r.robustness[2].value)}県あります。手段の延べ数で割った全国の値も、${n(r.baseline.national2010, 1)}%から${n(r.baseline.national2020, 1)}%へ増えています。分母の取り方を変えても、多くの県で増えたという結果は同じです。`,
  counter: (r) => `車の割合が増えなかった県もあります。大都市のある県では鉄道の利用が多く、車の割合が横ばいか減っています。

${r.counter.slice(0, 5).map((c: any) => `- ${c.name}は${n(c.from, 1)}%から${n(c.to, 1)}%になりました`).join("\n")}`,
  limits: ["2020年の10月の調査は感染症の流行の時期にあたり、公共交通を避ける動きが車の割合を押し上げた可能性があります。", "通勤と通学の手段で、高齢者の買い物や通院の移動は含みません。", "複数の手段を使う人の数え方は、調査の年で扱いが違う場合があります。"],
  data: `総務省の国勢調査の値です。`,
  closing: "県ごとの通勤の手段は次のランキングで確かめられます。住む場所を選ぶときは、通勤の時間と費用の両方を同じ条件で比べてください。車を持たない暮らしを考えるときは、最寄りの駅やバスの本数も確かめてください。通勤の割合は県の平均なので、同じ県でも市の中心部と郊外で大きく違います。住みたい町の値は、市区町村ごとの統計や自治体の公表資料で確かめると実態に近づきます。通勤に使える公共交通の時刻表も、実際の出勤の時間に合わせて確認してください。",
});
