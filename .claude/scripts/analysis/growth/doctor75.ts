import { DEFS } from "./defs";
import { at, median, round, spearman, type Pair } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.doctor75,
  key: "doctors-follow-aging", issue: "issue:F02-1", slug: "doctors-increase-population-75-plus",
  question: "75歳以上が急増した町で、医師は同じように増えたのか",
  typeReason: "医療の需要の増え方と医師の増え方を町ごとに比べる",
  questionTerms: ["75歳以上", "医師"],
  words: { area: "市区町村", x: "75歳以上の人口の増減率", y: "医師数の増減率", xUnit: "%", yUnit: "%", high: "75歳以上が急増した町", low: "増え方が小さい町" },
  groupLabels: ["増え方が小さい", "中くらい", "急増した"], digits: 2,
  /** 除く医師数の線を変えた順位相関と、急増した区分の伸びの比べ */
  extra(data, size, pairs: Pair[]) {
    const old = data.get("old")!, doc = data.get("doc")!;
    const cuts = [10, 20, 30, 50, 100];
    const ranks = cuts.map((cut) => {
      const rows = [...size.keys()].flatMap((c) => {
        const a = at(old, c, 2015), b = at(old, c, 2020), d0 = at(doc, c, 2014), d1 = at(doc, c, 2020);
        return a && b && d0 !== null && d0 >= cut && d1 !== null ? [{ x: (b / a - 1) * 100, y: (d1 / d0 - 1) * 100 }] : [];
      });
      return round(spearman(rows.map((r) => r.x), rows.map((r) => r.y)), 2);
    });
    const byX = [...pairs].sort((a, b) => a.x - b.x || a.code.localeCompare(b.code));
    const surge = byX.slice(byX.length - Math.round(byX.length / 3));
    return {
      cutMin: cuts[0], cutMax: cuts[cuts.length - 1], rankLow: Math.min(...ranks), rankHigh: Math.max(...ranks),
      surgeOld: round(median(surge.map((p) => p.x)), 2), surgeDoc: round(median(surge.map((p) => p.y)), 2),
      caughtUp: round((surge.filter((p) => p.y >= p.x).length / surge.length) * 100, 0),
    };
  },
  alt: (r: any) => `関係の強さは測り方で変わります。値の大小の順で見た順位の相関は、2014年の医師数が${n(r.cutMin)}人から${n(r.cutMax)}人に満たない町を除く線を変えても${n(r.rankLow, 2)}〜${n(r.rankHigh, 2)}で、数値の相関（${n(r.correlation, 2)}）より大きくなります。増える向きは重なっていますが、伸びの大きさは追いついていません。75歳以上が急増した区分では、75歳以上の中央値が${signed(r.surgeOld, 2)}%なのに対し、医師は${signed(r.surgeDoc, 2)}%で、医師の伸びが75歳以上の伸び以上だった町は${n(r.caughtUp)}%でした。`,
  claims: (r: any) => [[`順位相関は${n(r.rankLow, 2)}〜${n(r.rankHigh, 2)}。`, "rankLow"], [`急増した区分で医師が追いついた町は${n(r.caughtUp)}%。`, "caughtUp"]],
  links: [["/themes/healthcare", "医療のテーマ"], ["/municipalities/ranking/physicians-in-medical-facilities", "医師数の市区町村ランキング"]],
  sourceLinks: [["/municipalities/ranking/physicians-in-medical-facilities", "医師の数を市区町村で見る"], ["/municipalities/ranking/population-aged-75-plus", "75歳以上の人口を市区町村で見る"]],
  title: "75歳以上が急増した町で、医師も増えたのか", seoTitle: "高齢者が急増した町の医師は増えた？75歳以上と医師数の推移",
  description: () => "2015〜2020年の75歳以上の人口の増え方と、2014〜2020年の医師数の増え方を市区町村で比べました。75歳以上が急増した町でも、医師は同じようには増えていません。",
  finding: (r: any) => `75歳以上が急増した町で、医師は同じようには増えていない。急増した区分の中央値は75歳以上が${signed(r.surgeOld, 2)}%、医師が${signed(r.surgeDoc, 2)}%で、医師の伸びが75歳以上の伸びに追いついた町は${n(r.caughtUp)}%だった。`,
  caveats: ["対象は2014年の医師が10人以上の町で、医師の少ない町村の多くは含まれない。", "医師の数は勤務地で数え、住民の受診先とは一致しない。"],
  lead: (r: any) => `**75歳以上の人口が急増した町で、医師は同じようには増えていません。** 急増した区分の中央値は、75歳以上が${signed(r.surgeOld, 2)}%、医療施設で働く医師が${signed(r.surgeDoc, 2)}%で、医師の伸びが75歳以上の伸びに追いついた町は${n(r.caughtUp)}%でした。対象は${n(r.n)}市区町村です。

75歳以上になると、入院や通院が増えます。高齢者が急に増える町では医療の需要が伸びるため、医師も同じように増えているかを確かめました。`,
  reading: (r) => `75歳以上の増え方が小さい区分の医師の増減率は${signed(r.groups[0].medianY, 2)}%、急増した区分は${signed(r.groups[2].medianY, 2)}%でした。75歳以上の増減率の中央値はそれぞれ${signed(r.groups[0].medianX, 2)}%と${signed(r.groups[2].medianX, 2)}%で、急増した区分でも医師の伸びは高齢者の伸びを下回ります。

埼玉県嵐山町や愛知県知多市のように、75歳以上が2割以上増えても医師が減った町があります。反対に、新潟県南魚沼市のように75歳以上が減っても医師が大きく増えた町もあります。町の医師数は病院の開設や再編でも大きく動くと考えられ、人口の変化だけでは決まりません。`,
  method: `医師は医師・歯科医師・薬剤師統計の医療施設に従事する医師の数で、2014年と2020年を比べました。75歳以上の人口は2015年と2020年の国勢調査の値です。2014年の医師が10人に満たない町は、数人の増減で割合が大きく動くので除いています。`,
  limits: ["医師の数は診療科を区別しません。高齢者の医療に必要な内科などの医師だけを見たものではありません。", "医師数と人口の調査の年は少しずれています。", "町をまたいだ受診や訪問診療の広がりは反映されません。"],
  data: `医師数は厚生労働省の医師・歯科医師・薬剤師統計、人口は総務省の国勢調査の値です。政令指定都市は市の合計で数えています。`,
  closing: "町ごとの医師数と高齢者の人口は次のランキングで確かめられます。かかりつけの医療機関と救急の受け入れ先は、町の公式の案内で確認してください。",
  measurement: "医療の供給は医療施設の医師数で、需要は75歳以上の人口で代わりに測った。",
  figure: { name: "aging-doctor-change-bars", title: "75歳以上の増え方と医師数の増減", reads: "急増した区分ほど医師の増減率の中央値は高いが、高齢者の伸びより小さい", meta: "医師数の増減率の中央値（%）・2014年から2020年", source: "医師・歯科医師・薬剤師統計・国勢調査", transform: "75歳以上の人口の増減率 (2015→2020年) で市区町村を3区分し、区分ごとの医師数の増減率の中央値を計算する", displaySources: [{ label: "医師・歯科医師・薬剤師統計" }, { label: "国勢調査", surveyId: "census" }] },
});
