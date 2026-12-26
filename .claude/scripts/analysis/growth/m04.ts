import { DEFS } from "./defs";
import { at, median, partial, pearson, round, spearman } from "./lib";
import { n } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.m04,
  key: "port-manufacturing", issue: "issue:M04", slug: "port-cargo-manufacturing-shipment-coastal",
  question: "港が大きい県は製造業も強いのか",
  typeReason: "問いの台帳 M04 に答える。海のある39県の港湾貨物と出荷額を比べ、海の無い8県を分けて示す",
  questionTerms: ["港", "製造業"],
  words: { area: "都道府県", x: "1人当たりの港の貨物量", y: "1人当たりの製造品出荷額", xUnit: "トン", yUnit: "万円", high: "港が大きい県", low: "港が小さい県" },
  groupLabels: ["少ない", "中くらい", "多い"], digits: 2,
  extra(data, size) {
    const ship = data.get("ship")!;
    const landlocked = [...size.keys()].filter((code) => at(data.get("port")!, code, 2022) === null);
    const values = landlocked.map((code) => ({ name: ship.get(code)!.name, y: (at(ship, code, 2022)! / at(data.get("pop")!, code, 2022)!) * 100 }));
    const coastal = [...data.get("port")!.keys()].map((code) => (at(ship, code, 2022)! / at(data.get("pop")!, code, 2022)!) * 100);
    const codes = [...data.get("port")!.keys()].filter((code) => at(data.get("port")!, code, 2022)! > 0 && at(ship, code, 2022)! > 0);
    const totalPort = codes.map((code) => at(data.get("port")!, code, 2022)!), totalShip = codes.map((code) => at(ship, code, 2022)!);
    return {
      totalCorrelation: round(pearson(totalPort, totalShip), 2),
      totalRank: round(spearman(totalPort, totalShip), 2),
      totalLogPartial: round(partial(totalPort.map(Math.log), totalShip.map(Math.log), codes.map((code) => Math.log(at(data.get("pop")!, code, 2022)!))), 2),
      landlockedCount: values.length,
      landlockedMedian: round(median(values.map((v) => v.y)), 2),
      coastalMedian: round(median(coastal), 2),
      totalRows: (() => {
        const order = codes.map((code) => ({ port: at(data.get("port")!, code, 2022)!, ship: at(ship, code, 2022)! })).sort((a, b) => a.port - b.port);
        // 出荷額の指標は百万円。兆円にそろえる
        return ["少ない", "中くらい", "多い"].map((label, i) => ({ label, count: 13, ship: round(median(order.slice(i * 13, i * 13 + 13).map((v) => v.ship)) / 1e6, 2) }));
      })(),
      landlockedAboveCoastal: values.filter((v) => v.y > median(coastal)).length,
      landlocked: values.sort((a, b) => b.y - a.y).map((v) => ({ name: v.name, y: round(v.y, 2) })),
    };
  },
  alt: (r: any) => `1人当たりにせず県の総量で比べると、貨物量と出荷額の相関は${n(r.totalCorrelation, 2)}（順位の相関${n(r.totalRank, 2)}）です。大きい県は港の貨物も出荷も多くなるためで、両方を対数にして人口の影響を引くと${n(r.totalLogPartial, 2)}まで下がります。`,
  claims: (r: any) => [[`総量の相関は${n(r.totalCorrelation, 2)}。`, "totalCorrelation"], [`人口を引くと${n(r.totalLogPartial, 2)}。`, "totalLogPartial"], [`総量で多い区分の出荷額の中央値は${n(r.totalRows[2].ship, 2)}兆円。`, "totalRows.2.ship"]],
  moreFigures: [{ name: "port-cargo-total-shipment-bars", template: "grouped-bar", scope: "prefecture", title: "県の総量で見た港と出荷額", reads: "港の貨物量が多い区分ほど、県全体の製造品出荷額の中央値が大きい", supports: ["totalRows.2.ship"], alt: "港の貨物量の総量で39県を3つに分けた、製造品出荷額の中央値", meta: "県全体の製造品出荷額の中央値（兆円）・2022年", source: "港湾統計・経済構造実態調査", rows: "totalRows", category: "label", series: [{ label: "製造品出荷額", field: "ship" }], unit: "兆円", transform: "港湾貨物量の総量で39県を13県ずつ3区分し、区分ごとの製造品出荷額の中央値を計算する", displaySources: [{ label: "港湾統計" }, { label: "経済構造実態調査" }] }],
  links: [["/themes/local-economy", "地域経済のテーマ"], ["/ranking/manufacturing-shipment-amount", "製造品出荷額のランキング"]],
  sourceLinks: [["/ranking/port-cargo-total", "港の貨物量を県別に見る"], ["/ranking/manufacturing-shipment-amount", "製造品出荷額を県別に見る"]],
  title: "港の貨物が多い県は製造品の出荷も多いのか｜人口の影響を分ける", seoTitle: "港の貨物量が多い県は製造業も強いか｜2022年の都道府県を総量と1人当たりで比較",
  description: () => "海のある39県で港の貨物量と製造品出荷額を比べました。県の総量では大きい港の県ほど出荷も多いものの、人口の規模でほぼ説明でき、1人当たりでは関係が弱くなります。",
  finding: (r: any) => `大きい港の県ほど製造業の出荷も多い (39県の総量の相関${n(r.totalCorrelation, 2)}) が、人口の規模でほぼ説明でき、1人当たりでは港の貨物量が多い県ほど製造業が強いとは言えない (相関係数${n(r.correlation, 2)}、95%の幅${n(r.interval.low, 2)}〜${n(r.interval.high, 2)})。`,
  caveats: ["貨物量はトンで数えるため、原料や燃料など重い荷物の多い県が大きくなる。", "港の貨物がある県と無い県では、そもそも港の指標が定義できない。"],
  lead: (r: any) => `**港の大きい県は製造品の出荷も多いものの、その関係は人口の多さでほぼ説明できます。** 海のある39県の総量では、港の貨物量と製造品出荷額の相関係数は${n(r.totalCorrelation, 2)}ですが、対数にして人口の影響を引くと${n(r.totalLogPartial, 2)}です。人口1人当たりで比べると${n(r.correlation, 2)}で、幅をとると${n(r.interval.low, 2)}から${n(r.interval.high, 2)}となりゼロをまたぎます。

さらに、港の無い内陸の8県を並べると、1人当たり出荷額の中央値は${n(r.landlockedMedian, 2)}万円です。海のある県の中央値${n(r.coastalMedian, 2)}万円を上回り、8県のうち${n(r.landlockedAboveCoastal)}県が海のある県の中央値を超えました。`,
  reading: (r: any) => `港の貨物量の小さい区分でも出荷額の中央値は${n(r.groups[0].medianY, 2)}万円あり、大きい区分の${n(r.groups[2].medianY, 2)}万円との差は大きくありません。

内陸の8県を出荷額の大きい順に挙げると次のとおりです。

${r.landlocked.slice(0, 4).map((v: any) => `- ${v.name}は1人当たり${n(v.y, 2)}万円です`).join("\n")}

自動車や電子部品のように、軽くて高い価値の製品は、道路で港や空港へ運べます。重さで数える港の貨物量と、金額で数える出荷額は、そもそも別のものを測っています。`,
  method: `港の貨物量は港湾統計の取扱貨物量の合計をトンで、製造品出荷額は経済構造実態調査などの値を円で使いました。どちらも2022年で、同じ年の総人口で割っています。海の無い県は貨物量がないため相関の計算から外し、出荷額だけを別に並べました。`,
  limits: ["出荷額の大きい工場が港の近くにあるかは、県の合計では分かりません。県内の工場の立地は市区町村のデータが必要です。", "港の貨物には通過するだけの荷物が含まれ、その県の工場の原料や製品とは限りません。", "1年の値の比較で、港を整備したら工場が来たという順序は確かめていません。"],
  data: `貨物量は国土交通省の港湾統計、出荷額は経済構造実態調査などの工業統計の系列の値です。港湾統計の貨物量が登録されているのは39都道府県で、残る8県には海がありません。`,
  closing: "県ごとの出荷額と港の貨物は次のページで確かめられます。",
  measurement: "港の大きさは取扱貨物の重さ、製造業の強さは1人当たり出荷額で測った。",
  figure: { name: "port-cargo-shipment-bars", title: "1人当たりでは順に並ばない", reads: "中くらいの区分が最も低く、貨物量の順には並ばない", meta: "海のある39県の1人当たり出荷額の中央値（万円）・2022年", source: "港湾統計・経済構造実態調査", transform: "1人当たり港湾貨物量で39県を3区分し、区分ごとの1人当たり製造品出荷額の中央値を計算する", displaySources: [{ label: "港湾統計" }, { label: "経済構造実態調査" }] },
});
