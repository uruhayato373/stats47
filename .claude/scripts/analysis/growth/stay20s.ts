import { DEFS } from "./defs";
import { at, load, partial, pearson, round, type Obs, type Pair } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

let past: Map<string, Obs>;
const basePrepare = DEFS.stay20s.prepare!;

export default relationAnalysis({
  ...DEFS.stay20s,
  async prepare() { await basePrepare(); past = await load("total-population", "city"); },
  /** 移動より前 (2005→2010年) の人口の増減の影響を引いた相関 */
  extra(_data, _size, pairs: Pair[]) {
    const rows = pairs.flatMap((p) => {
      const a = at(past, p.code, 2005), b = at(past, p.code, 2010);
      return a && b ? [{ ...p, prev: (b / a - 1) * 100 }] : [];
    });
    const x = rows.map((r) => r.x), y = rows.map((r) => r.y), prev = rows.map((r) => r.prev), size = rows.map((r) => Math.log(r.size));
    // 2 つの影響を引くときは、先に人口の対数を引いた残り同士の偏相関を取る
    const residual = (v: number[], z: number[]) => {
      const mz = z.reduce((s, a) => s + a, 0) / z.length, mv = v.reduce((s, a) => s + a, 0) / v.length;
      const k = z.reduce((s, a, i) => s + (a - mz) * (v[i] - mv), 0) / z.reduce((s, a) => s + (a - mz) ** 2, 0);
      return v.map((a, i) => a - mv - k * (z[i] - mz));
    };
    return { minPop: 5000,
      prevN: rows.length, prevFrom: 2005, prevTo: 2010,
      prevControlled: round(partial(x, y, prev), 2),
      bothControlled: round(partial(residual(x, size), residual(y, size), residual(prev, size)), 2),
      prevAlone: round(pearson(prev, y), 2),
    };
  },
  alt: (r: any) => `移動より前の${n(r.prevFrom)}年から${n(r.prevTo)}年の人口の増減の影響を引くと、相関は${n(r.correlation, 2)}から${n(r.prevControlled, 2)}になります（人口の規模も引くと${n(r.bothControlled, 2)}）。一方、以前の人口の増減と後の増減の相関はそれだけで${n(r.prevAlone, 2)}あります。20代の動きが示していた差の多くは、もともとの人口の傾向と重なっていて、20代の移動が上乗せで示す分は小さいと考えられます。`,
  claims: (r: any) => [[`以前の増減を引いた相関は${n(r.prevControlled, 2)}。`, "prevControlled"], [`以前の増減だけの相関は${n(r.prevAlone, 2)}。`, "prevAlone"]],
  key: "young-stayers-population", issue: "issue:B11", slug: "young-adults-retention-population-change",
  question: "20代が地元に残る町は将来も人口が減りにくいのか",
  typeReason: "問いの台帳 B11 に答える。2014年の20代の移動とその後の2020〜2025年の人口の増減を町で比べる",
  questionTerms: ["20代", "人口が減りにくい"],
  words: { area: "市区町村", x: "2014年の20代の転入超過率", y: "2020〜2025年の人口の増減率", xUnit: "‰", yUnit: "%", high: "20代が残る・集まる町", low: "20代が出ていく町" },
  groupLabels: ["大きく出ていく", "中くらい", "残る・集まる"], digits: 2,
  links: [["/themes/population-dynamics", "人口の動きのテーマ"], ["/municipalities/ranking/census-population-change-rate-5y", "人口の増減率の市区町村ランキング"]],
  sourceLinks: [["/municipalities/ranking/total-population", "人口を市区町村で見る"], ["/municipalities/ranking/net-migration-aged-20s-female", "20代女性の転入超過を市区町村で見る"]],
  title: "20代が残る町は、その後も人口が減りにくいのか", seoTitle: "若者が残る町は人口が減りにくい？市区町村の移動と人口で確認",
  description: () => "2014年の20代の転入超過と、その後の2020〜2025年の人口の増減を市区町村で比べました。20代が残った町ほど減り方は小さいものの、以前からの人口の傾向を除くと上乗せは小さくなります。",
  finding: (r: any) => `20代が地元に残る町は後の時期も人口が減りにくいが、以前からの傾向を除くと20代の動きの上乗せは小さい (相関係数${n(r.correlation, 2)}、2005〜2010年の人口の増減を引くと${n(r.prevControlled, 2)})。`,
  caveats: ["2014年の移動と後の人口の増減は、町の立地や住宅などの同じ条件から生まれている可能性がある。", "20代の転入超過は1年の値で、年による揺れがある。"],
  lead: (r: any) => `**20代が地元に残る町は、その後も人口が減りにくい傾向があります。ただし、以前から人口が減っていた町ほど20代が出ていくため、その傾向を除くと20代の移動が加える分は小さくなります。** 2014年の20代の転入超過を2015年の人口で割り、2020年から2025年の人口の増減率と比べると相関係数は${n(r.correlation, 2)}で、2005〜2010年の人口の増減の影響を引くと${n(r.prevControlled, 2)}でした。

後の時期の人口と比べるのは、20代の移動がそのまま同じ時期の人口の増減に含まれてしまうのを避けるためです。移動の年から6年以上後の変化を使っています。`,
  reading: (r) => `20代が大きく出ていく区分の後の人口の増減率は${signed(r.groups[0].medianY, 2)}%、中くらいの区分は${signed(r.groups[1].medianY, 2)}%、残る・集まる区分は${signed(r.groups[2].medianY, 2)}%でした。区分の順に、人口の減り方が小さくなっています。

ただし、残る町でも多くは人口が減っています。そして20代が大きく出ていっても人口が増えた町もあります。北海道の南幌町や東川町、千葉県の印西市のように、住宅の開発や移住の受け入れで後から人が入ったとみられる町です。20代の移動は町の将来を考える手がかりの1つですが、それだけで決まるわけではありません。`,
  method: `20代の移動は2014年の住民基本台帳人口移動報告の市区町村の日本人の転入超過で、20〜29歳を足しました。2015年の国勢調査の人口で割り、人口の増減は2020年と2025年の国勢調査の人口を比べました。政令指定都市は市の合計で数え、人口の少ない町村は除いています。`,
  limits: ["移動の年は1年だけです。複数の年で平均すると、町の順番は変わる可能性があります。", "20代が残る理由 (仕事、大学、住まい) は分けていません。", "将来の人口は推計ではなく、実績の2025年までを使っています。"],
  data: `移動は総務省の住民基本台帳人口移動報告、人口は国勢調査の値です。`,
  closing: "町ごとの人口と若者の移動は次のランキングで確かめられます。住む町を選ぶときは、人口の増減に加えて、仕事や学校、交通の条件も合わせて確かめてください。",
  measurement: "若者の定着は20代の転入超過の人口比で、将来の人口は後の5年間の国勢調査の増減で測った。",
  figure: { name: "young-retention-population-change-bars", title: "20代の移動と後の人口の増減", reads: "20代が残る区分ほど後の人口の減り方が小さい", meta: "2020〜2025年の人口の増減率の中央値（%）・市区町村", source: "住民基本台帳人口移動報告・国勢調査", transform: "2014年の20代の転入超過を2015年の人口で割って市区町村を3区分し、区分ごとの2020年から2025年の人口の増減率の中央値を計算する", displaySources: [{ label: "住民基本台帳人口移動報告" }, { label: "国勢調査", surveyId: "census" }] },
});
