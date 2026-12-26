import { DEFS } from "./defs";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.beds75,
  key: "care-beds-keep-up", issue: "issue:G06-2", slug: "nursing-home-capacity-population-75-growth",
  question: "特養の定員は、75歳以上の増加に追いついたのか",
  typeReason: "75歳以上の増え方と特別養護老人ホームの定員の増え方を県ごとに比べる",
  questionTerms: ["定員", "75歳以上"],
  words: { area: "都道府県", x: "75歳以上の人口の増減率", y: "特養の定員の増減率", xUnit: "%", yUnit: "%", high: "75歳以上が急増した県", low: "増え方が小さい県" },
  groupLabels: ["増え方が小さい", "中くらい", "急増した"], digits: 2,
  links: [["/themes/long-term-care", "介護のテーマ"], ["/ranking/special-nursing-home-capacity", "特養の定員の県別ランキング"]],
  sourceLinks: [["/ranking/special-nursing-home-capacity", "特養の定員を県別に見る"], ["/ranking/population-aged-75-plus", "75歳以上の人口を県別に見る"]],
  title: "特養の定員は75歳以上の増加に追いついたのか", seoTitle: "特養の定員は足りる？75歳以上の増加と定員の増え方を県別比較",
  description: () => "2018年から2023年の75歳以上の人口の増え方と、特別養護老人ホームの定員の増え方を47都道府県で比べました。多くの県で定員の伸びは高齢者の伸びを下回っています。",
  /** 介護保険法第8条の定員の区切り */
  extra: (_data, _size, pairs) => ({ capacityFloor: 30, smallCapacityMax: 29, behind: pairs.filter((p) => p.y < p.x).length }),
  finding: (r) => `定員の伸びは75歳以上の増加に追いついていない。定員の増減率の中央値は${signed(r.medianY, 2)}%で、75歳以上の${signed(r.medianX, 2)}%を下回る。75歳以上が急増した県ほど定員も増えた (相関係数${n(r.correlation, 2)}) が、人口の規模の影響を引くと${n(r.partialLogSize, 2)}になる。`,
  caveats: ["定員は定員30人以上の特別養護老人ホームだけで、29人以下の地域密着型や他の介護の受け皿は含まない。", "定員の必要量は要介護の割合や在宅の支援で変わる。"],
  lead: (r) => `**特養の定員は、75歳以上の人口ほどには増えていません。** 2018年から2023年の5年間の増減率を47都道府県で比べると、75歳以上の人口の中央値は${signed(r.medianX, 2)}%、特別養護老人ホームの定員の中央値は${signed(r.medianY, 2)}%でした。

定員が高齢者の増加と同じ割合で増えなければ、高齢者の人数当たりの定員は減ります。施設に入りたくても待つ人が増える可能性があるため、県ごとに伸びを比べました。`,
  reading: (r) => `75歳以上の増え方が小さい区分の定員の増減率は${signed(r.groups[0].medianY, 2)}%、急増した区分は${signed(r.groups[2].medianY, 2)}%でした。急増した県ほど定員を増やす傾向はありますが、伸びは高齢者の伸びより小さくなっています。

石川県や静岡県のように、75歳以上が1割以上増えても定員がほとんど増えなかった県があります。反対に福島県は、75歳以上の増加が小さい一方で定員が1割以上増えました。震災の後の施設の再建が含まれる可能性があります。県の介護の計画は、特養以外の施設や在宅の支援と合わせて作られるため、特養の定員だけで不足を判断することはできません。`,
  method: `75歳以上の人口は各年の人口推計、定員は介護サービス施設・事業所調査の介護老人福祉施設の定員で、定員30人以上の特別養護老人ホームが対象です。定員29人以下の地域密着型介護老人福祉施設は含みません（[介護保険法第8条](https://www.mhlw.go.jp/web/t_doc?dataId=82998034&dataType=0&pageNo=1)）。2018年と2023年を比べ、増減率を計算しました。`,
  limits: ["定員は空きや入所待ちの人数を表しません。", "定員29人以下の地域密着型の特養、有料老人ホーム、認知症のグループホームなど、他の受け皿の増減は含みません。", "5年の期間の比較で、それ以前に定員を先に増やした県は伸びが小さく出ます。"],
  data: `人口は総務省の人口推計、定員は厚生労働省の介護サービス施設・事業所調査の値です（社会・人口統計体系の[項目の定義](https://www.e-stat.go.jp/koumoku/koumoku_teigi/J)）。`,
  closing: "県ごとの定員と高齢者の人口は次のランキングで確かめられます。入所を考えるときは、市町村の窓口で申し込みの順番と費用を確認してください。",
  measurement: "介護の受け皿は特養の定員で、需要は75歳以上の人口で代わりに測った。",
  figure: { name: "aging-nursing-capacity-change-bars", title: "75歳以上の増え方と特養の定員", reads: "どの区分も定員の伸びは75歳以上の伸びより小さいが、急増した県ほど大きい", meta: "特養の定員の増減率の中央値（%）・2018年から2023年", source: "介護サービス施設・事業所調査・人口推計", transform: "75歳以上の人口の増減率で47都道府県を3区分し、区分ごとの特養の定員の増減率の中央値を計算する", displaySources: [{ label: "介護サービス施設・事業所調査" }, { label: "人口推計" }] },
});
