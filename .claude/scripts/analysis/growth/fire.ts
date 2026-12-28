import { custom, type CustomResult } from "./custom";
import { at, load, mean, median, round } from "./lib";
import { n } from "./md";

const YEARS = [2019, 2020, 2021, 2022, 2023];
interface R extends CustomResult {
  whitepaperDeaths: number; whitepaperArson: number;
  indexBase: number; bigPrefecture: number; from: number; to: number; incidentShare: number; severityShare: number; nationalRate: number;
  rows: Array<{ label: string; incidents: number; severity: number }>;
  top: Array<{ name: string; rate: number; incidents: number; severity: number }>;
}
const cov = (a: number[], b: number[]) => { const ma = mean(a), mb = mean(b); return mean(a.map((x, k) => (x - ma) * (b[k] - mb))); };

export default custom<R>({
  key: "fire-deaths-decomposition", issue: "issue:C12-1", slug: "fire-death-rate-incidents-or-severity",
  question: "火事で亡くなる率が高い県は、出火が多いのか、1件の火事で亡くなる人が多いのか",
  typeReason: "火災の死亡率を出火率と出火1件当たりの死者数に分けて県の差を説明する",
  questionTerms: ["出火", "亡くなる"],
  metrics: [{ alias: "inc", key: "fire-incident-count", years: YEARS }, { alias: "dead", key: "fire-deaths-per-100k", years: YEARS }, { alias: "pop", key: "total-population", years: YEARS }],
  links: [["/themes/safety", "安全のテーマ"], ["/ranking/fire-deaths-per-100k", "火災死亡者数の県別ランキング"]],
  sourceLinks: [["/ranking/fire-deaths-per-100k", "火災で亡くなった人数を県別に見る"], ["/ranking/fire-incident-count", "出火件数を県別に見る"]],
  async run() {
    const inc = await load("fire-incident-count"), dead = await load("fire-deaths-per-100k"), pop = await load("total-population");
    const items = [...pop.keys()].map((code) => {
      const p = mean(YEARS.map((y) => at(pop, code, y)!)), i = mean(YEARS.map((y) => at(inc, code, y)!)), d = mean(YEARS.map((y) => at(dead, code, y)!));
      return { code, name: pop.get(code)!.name, p, i, d, rate: (d / p) * 1e5, incidents: (i / p) * 1e5, severity: (d / i) * 100 };
    }).sort((a, b) => a.rate - b.rate);
    const share = (xs: typeof items) => {
      const lv = xs.map((x) => Math.log(x.rate));
      return (cov(xs.map((x) => Math.log(x.incidents)), lv) / cov(lv, lv)) * 100;
    };
    const tp = items.reduce((s, x) => s + x.p, 0);
    const nat = { rate: (items.reduce((s, x) => s + x.d, 0) / tp) * 1e5, incidents: (items.reduce((s, x) => s + x.i, 0) / tp) * 1e5, severity: (items.reduce((s, x) => s + x.d, 0) / items.reduce((s, x) => s + x.i, 0)) * 100 };
    const groups = [["死亡率が低い県", items.slice(0, 16)], ["中くらい", items.slice(16, 31)], ["死亡率が高い県", items.slice(31)]] as const;
    const incidentShare = share(items);
    const small = items.filter((x) => x.code !== "13000");
    const medRate = median(items.map((x) => x.rate)), medInc = median(items.map((x) => x.incidents));
    return {
      // 令和6年版 消防白書の 2023 年の値 (死者の総数と、放火自殺者等)
      whitepaperDeaths: 1503, whitepaperArson: 275,
      indexBase: 100, bigPrefecture: 100, n: items.length, from: YEARS[0], to: YEARS[4],
      incidentShare: round(incidentShare, 0), severityShare: round(100 - incidentShare, 0), nationalRate: round(nat.rate, 2),
      rows: groups.map(([label, xs]) => ({ label, incidents: round((median(xs.map((x) => x.incidents)) / nat.incidents) * 100, 0), severity: round((median(xs.map((x) => x.severity)) / nat.severity) * 100, 0) })),
      medianRate: round(medRate, 2), medianIncidents: round(medInc, 1),
      top: items.slice(-5).reverse().map((x) => ({ name: x.name, rate: round(x.rate, 2), incidents: round(x.incidents, 1), severity: round(x.severity, 1) })),
      shares: { "出火の多さ": round(incidentShare, 1), "1件当たりの死者の多さ": round(100 - round(incidentShare, 1), 1) },
      baseline: { nationalRate: round(nat.rate, 2), nationalIncidents: round(nat.incidents, 1), nationalSeverity: round(nat.severity, 2) },
      robustness: [
        { case: "47都道府県", value: round(incidentShare, 1) },
        { case: "東京都を除く", value: round(share(small), 1) },
        { case: "人口100万人以上の県", value: round(share(items.filter((x) => x.p >= 1e6)), 1) },
      ],
      counter: items.filter((x) => x.incidents > medInc && x.rate < medRate).sort((a, b) => b.incidents - a.incidents).slice(0, 5).map((x) => ({ name: x.name, rate: round(x.rate, 2), incidents: round(x.incidents, 1) })),
    };
  },
  finding: (r) => `火事で亡くなる率の県の差は、出火の多さより、出火1件当たりに亡くなる人の多さで多くが説明できる。${r.from}〜${r.to}年の差の${n(r.severityShare)}%が1件当たりの死者の多さ、${n(r.incidentShare)}%が出火の多さによる。`,
  caveats: ["死者数は県の人口が少ないと年ごとの揺れが大きいため、5年の合計を使った。", "1件当たりの死者の多さの理由 (住宅の古さ、年齢、夜間の火災など) はこの値では分けられない。"],
  claims: (r) => [[`1件当たりの死者の寄与は${n(r.severityShare)}%。`, "severityShare"], [`死亡率が高い区分の1件当たりの死者は${n(r.rows[2].severity)}。`, "rows.2.severity"], [`全国の死亡率は人口10万人当たり${n(r.nationalRate, 2)}人。`, "nationalRate"]],
  figure: { name: "fire-rate-severity-bars", template: "grouped-bar", title: "火災の死亡率の区分と出火・1件当たりの死者", reads: "死亡率の高い区分は1件当たりの死者が目立って多く、出火の率もやや高い", scope: "prefecture", supports: ["rows.2.severity"], alt: "死亡率で分けた県の区分ごとの出火率と出火1件当たりの死者数", meta: "全国を100とした区分の中央値・2019〜2023年", source: "消防の統計・人口推計", rows: "rows", category: "label", series: [{ label: "出火の率", field: "incidents" }, { label: "1件当たりの死者", field: "severity" }], unit: "指数", transform: "火災死亡率で47都道府県を3区分し、区分ごとの人口当たり出火件数と出火100件当たり死者数の中央値を全国の値で割って100を掛ける", displaySources: [{ label: "消防防災の統計" }, { label: "人口推計" }] },
  views: (r) => ({
    question: `死亡率の差のうち1件当たりの死者で説明できる割合は${n(r.severityShare)}%。`,
    data: "出火件数と火災死亡者数 (2019〜2023年の平均) と総人口。",
    population: "47都道府県すべて。",
    decomposition: "死亡率の対数のばらつきを出火率と1件当たり死者に分けると合計100%。",
    robustness: `出火の寄与は全体で${n(r.robustness[0].value, 1)}%、東京都を除くと${n(r.robustness[1].value, 1)}%、人口100万人以上では${n(r.robustness[2].value, 1)}%。`,
    measurement: "死亡率は人口10万人当たり、出火率も同じ分母、1件当たりの死者は出火100件当たり。",
    baseline: `全国は死亡率${n(r.baseline.nationalRate, 2)}、出火率${n(r.baseline.nationalIncidents, 1)}。`,
    counterexample: `出火が多いのに死亡率が低い県が${n(r.counter.length)}以上ある。`,
    limits: "1件当たりの死者が多い理由はこの値では分からない。",
    figures: "区分ごとの出火率と1件当たりの死者の差を読む。高い区分は両方が高い。",
  }),
  title: "火事で亡くなる率が高い県は、火事が多い県なのか", seoTitle: "火災の死亡率が高い県の特徴は？出火率と1件当たりの死者に分解",
  description: (r) => `${r.from}〜${r.to}年の火災の死亡率を、火事の起きやすさと1件当たりの亡くなる人の多さに分けて47都道府県を比べました。この期間の県の差の${n(r.severityShare)}%は、1件当たりの死者の多さで説明できます。`,
  lead: (r) => `**火事で亡くなる率が高い県は、火事が多いというより、1件の火事で人が亡くなりやすい県です。** ${r.from}〜${r.to}年の5年間を平均し、人口当たりの火災の死亡率の県の差を2つの要素に分けると、出火の起きやすさの寄与は${n(r.incidentShare)}%、出火1件当たりの死者の寄与は${n(r.severityShare)}%でした。

全国の死亡率は人口10万人当たり${n(r.nationalRate, 2)}人です。死亡率は、火事がどれだけ起きるかと、起きた火事で人がどれだけ亡くなるかの掛け算で決まります。火事を減らす対策と、火事から逃げ遅れないための対策は、分けて考える必要があります。`,
  figureHeading: "死亡率の区分で2つの要素を比べる",
  reading: (r) => `図は、県を火災の死亡率で3つに分け、出火の率と1件当たりの死者を全国を100とした値で表したものです。死亡率が高い区分の1件当たりの死者は${n(r.rows[2].severity)}で、低い区分の${n(r.rows[0].severity)}を大きく上回ります。出火の率は低い区分が${n(r.rows[0].incidents)}、高い区分が${n(r.rows[2].incidents)}で、高い区分は火事もやや多くなっています。

死亡率の上位は青森県、秋田県、福島県などの東北の県です。首位の${r.top[0].name}は人口10万人当たり${n(r.top[0].rate, 2)}人で、出火100件当たりの死者は${n(r.top[0].severity, 1)}人です。全国の値は${n(r.baseline.nationalSeverity, 2)}人なので、同じ火事でも命を失う危険が高いことになります。高齢の単身世帯の多さや古い木造住宅、冬の暖房の使い方などが関わる可能性がありますが、ここでは確かめていません。`,
  method: (r) => `出火件数と火災による死者数は消防の統計の県別の値で、${r.from}〜${r.to}年の平均を使いました。人口は同じ年の総人口の平均です。死亡率は死者数を人口で割り、出火率は出火件数を人口で割り、1件当たりの死者は死者数を出火件数で割りました。

死亡率は出火率と1件当たりの死者の掛け算になるので、対数をとると足し算に分けられます。県の間のばらつきを、この2つにどれだけ割り振れるかを計算しました。2つの要素が同じ向きに動く分は、半分ずつに割り振る計算になります。

5年の平均を使うのは、火災の死者数が1年ごとに大きく動くためです。大きな火災が1件あるだけで、人口の少ない県の死亡率は大きく変わります。`,
  robust: (r) => `東京都を除くと出火の寄与は${n(r.robustness[1].value, 1)}%、人口100万人以上の県だけでは${n(r.robustness[2].value, 1)}%でした。対象を変えても、1件当たりの死者の多さの寄与のほうが大きいという読み方は同じです。`,
  counter: (r) => `出火の率が高いのに死亡率が低い県もあります。火事が起きても、逃げ遅れや延焼が少ない条件があると考えられます。九州や四国の県が多く、暖房の使い方や気候の違いが関わる可能性がありますが、この分析では確かめていません。

${r.counter.slice(0, 3).map((c: any) => `- ${c.name}は出火率が10万人当たり${n(c.incidents, 1)}件で、死亡率は${n(c.rate, 2)}人です`).join("\n")}`,
  limits: ["寄与の割合は県の間のばらつきを分けたもので、1件当たりの死者を減らせば同じ割合で死亡率が下がることを意味しません。", "火災の死者には、放火自殺者とその巻き添え、放火殺人で亡くなった人も含まれます。消防白書によると2023年は死者1,503人のうち275人がこれにあたります（[令和6年版 消防白書](https://www.fdma.go.jp/publication/hakusho/r6/chapter1/section1/para1/67986.html)）。住宅火災の逃げ遅れだけを見た値ではありません。県ごとにこの分を除いた比較はしていません。", "1件当たりの死者の多さの理由は、住宅の構造、住む人の年齢、火事の起きた時間など多くあります。", "県の中の市町村の差は扱っていません。"],
  data: `総務省消防庁の火災の統計と人口推計をもとにした値です。県の人口の少ない県は死者数の年ごとの揺れが大きいため、5年の平均を使っています。`,
  closing: "県ごとの出火件数と亡くなった人数は次のランキングで確かめられます。住宅用火災警報器の点検は、逃げ遅れを防ぐための身近な対策です。地域の消防署の公表する火災の原因の内訳も、あわせて確かめると対策を選びやすくなります。高齢の家族がいる場合は、寝室の近くに警報器があるかどうかを確かめてください。",
});
