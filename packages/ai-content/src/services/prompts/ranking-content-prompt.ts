import "server-only";

import { REGIONS, fetchPrefectures } from "@stats47/area";
import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import { formatRankingValue, type RankingValueDisplay } from "@stats47/ranking";

import { buildRegionAverageText, buildRegionRankText } from "./region-rank-text";

export interface RankingContentInput {
  rankingName: string;
  /** 指標の限定 (副題。「女」「民営・小売業」など)。渡さないと、女性だけの値を全体の就業者数として書く (2026-12-22 抜き取り審査) */
  scope?: string;
  /** 指標の定義文 (ある指標だけ) */
  definition?: string;
  unit: string;
  yearCode: string;
  /** 表示用の年ラベル (例: "2023年" / "2023年度")。metric の yearFormat を反映した R2 item の latestYear.yearName */
  yearName: string;
  top10: { rank: number; areaName: string; value: number }[];
  bottom10: { rank: number; areaName: string; value: number }[];
  /** areaCode は観測値の地域コード。プロンプトには出さず、生成後に県別解説のコードを埋めるのに使う */
  allPrefectures: { rank: number; areaName: string; value: number; areaCode?: string }[];
  /** 比較の基準値。公表の全国値 (率・1 人あたり) があればそれ、無ければ都道府県の単純平均 */
  average: number;
  /**
   * average の呼び名 (「全国値」または「47都道府県の単純平均」)。
   * 省略時は単純平均扱い。総数指標の全国計は平均として比べないので average に入れない。
   */
  averageLabel?: string;
  min: number;
  max: number;
  totalCount: number;
  /**
   * 画面の表と同じ表示単位 (「千円」の指標を「億円」で書く)。値は元の単位のまま渡し、文に書くときだけ換算する
   * (県数や平均の上下は元の値で決める)。換算しない指標は省略する。
   */
  display?: RankingValueDisplay | null;
}

/**
 * 限定・定義・集計値。生成と意味レビューの両方に同じ文を渡す。
 * 倍率と差は丸めない観測値から計算する (モデルに計算させると、丸めた表示値を割って 87.1 倍を約 113 倍と書いた)。
 */
export function buildIndicatorFacts(input: RankingContentInput): string {
  const shown = (value: number) => formatInputValue(value, input.unit, input.display);
  const lines: string[] = [];
  if (input.scope) lines.push(`- 指標の限定: ${input.scope}（値はこの範囲だけのもの。全体の値ではない）`);
  if (input.definition) lines.push(`- 指標の定義: ${input.definition}`);
  if (input.min > 0) {
    const ratio = input.max / input.min;
    const text = ratio.toLocaleString("ja-JP", { maximumFractionDigits: ratio < 10 ? 2 : 1 });
    lines.push(`- 1位は最下位の ${text}倍`);
  }
  // 割合どうしの差は「%」でなく「ポイント」で書く
  lines.push(`- 1位と最下位の差: ${shown(input.max - input.min).replace(/[%％]$/, "ポイント")}`);
  // 構成比は計算を禁じているので渡す。渡さないと「割合は本データだけでは示せません」と断りを書いた (2026-12-24)
  const values = input.allPrefectures.map((r) => r.value);
  const total = values.reduce((sum, v) => sum + v, 0);
  if (values.length > 5 && input.min >= 0 && total > 0 && !/[%％]|当たり|あたり|平均|指数/.test(`${input.unit}${input.rankingName}${input.scope ?? ""}`)) {
    const top5 = [...values].sort((a, b) => b - a).slice(0, 5).reduce((sum, v) => sum + v, 0);
    lines.push(`- 値の大きい5都道府県の合計が全体に占める割合: 約${((top5 / total) * 100).toFixed(1)}%（件数・人数・総額のように、足して意味がある指標でだけ使う）`);
  }
  const regions = buildRegionAverageText(input.allPrefectures, input.average);
  if (regions) {
    const label = input.averageLabel ?? `${input.totalCount}都道府県の単純平均`;
    lines.push(`- 地方ごとの「${label}」との上下（県名の後の数は件数）:\n${regions}`);
  }
  return lines.join("\n");
}

/** 比較の基準値の書き方。件数・人数のように観測値がすべて整数の指標は、平均も整数に丸めて「約」を付ける */
export function formatAverage(input: RankingContentInput): string {
  const counts = !input.display && input.average >= 10 && input.allPrefectures.every((r) => Number.isInteger(r.value));
  if (!counts || Number.isInteger(input.average)) return formatInputValue(input.average, input.unit, input.display);
  return `約${formatInputValue(Math.round(input.average), input.unit)}`;
}

/** 値に単位を付けて書く。表示単位がある指標は、画面の表と同じ単位と小数桁で書く */
export function formatInputValue(value: number, unit: string, display?: RankingValueDisplay | null): string {
  if (!display) return `${value.toLocaleString()}${formatUnitForDisplay(unit)}`;
  return `${formatRankingValue(value, display.precision, display.factor)}${display.unit}`;
}

/**
 * 7地方区分テキストを生成する（プロンプト埋め込み用）
 */
function buildRegionMapText(): string {
  const prefectures = fetchPrefectures();
  const codeToName = new Map(prefectures.map((p) => [p.prefCode, p.prefName]));
  return REGIONS.map((region) => {
    const names = region.prefectures.map((code) => codeToName.get(code) ?? code);
    return `- ${region.regionName}: ${names.join(", ")}`;
  }).join("\n");
}

export interface RankingContentPromptOptions {
  /**
   * NotebookLM 等から取得した追加コンテキスト（白書・政府統計の出典等）。
   * 指定時はプロンプトの絶対ルール直後に「補強コンテキスト」section として prepend される。
   * /enhance-ranking-ai-content スキルが NotebookLM 横断クエリ結果を渡すために使う。
   *
   * 注意: 提供データの数値・順位は variable に保ち、文体・社会的背景・事例の言葉づかいの
   * 「再構成」素材としてのみ使用する旨を LLM 側で誘導している (転記禁止)。
   */
  extraContext?: string;
}

/**
 * ランキングページ向けAIコンテンツ生成プロンプトを構築する。
 * 出力: JSON（FaqContent, regionalAnalysis Markdown, insights Markdown）
 *
 * @param input ランキングデータ (必須)
 * @param options 追加オプション (extraContext で NotebookLM 出典を注入可能)
 */
export function buildRankingContentPrompt(
  input: RankingContentInput,
  options?: RankingContentPromptOptions,
): string {
  // 単位は画面の表やカードと同じ半角で渡す (e-Stat 由来の「％」「ｈａ」のまま渡すと生成文も全角になり、同じページに ％ と % が並ぶ)
  const unit = input.display?.unit ?? formatUnitForDisplay(input.unit);
  const shown = (value: number) => formatInputValue(value, input.unit, input.display);
  const allPrefText = input.allPrefectures
    .map((r) => `${r.rank}位 ${r.areaName}: ${shown(r.value)}`)
    .join("\n");

  // 比較基準の呼び名。公表の全国値が無い指標で「全国平均」と書くと単純平均を全国値と誤読させる (2026-09-27 オーナー判断)
  const averageLabel = input.averageLabel ?? `${input.totalCount}都道府県の単純平均`;
  const regionMapText = buildRegionMapText();
  // FAQ の「平均を上回る県数」をモデルに数えさせない (batch2 で 2 件が誤集計・critic MAJOR)。機械計算して渡す
  const aboveAverage = input.allPrefectures.filter((r) => r.value > input.average).length;
  const belowAverage = input.allPrefectures.filter((r) => r.value < input.average).length;
  // 数え方も機械で決めて渡す。「平均を上回る県: 16 県」と見本を示していたため、東京都・北海道・大阪府を含む集合を
  // 「16県」と書く誤りが公開中の 2,125 件中 1,878 件に入っていた (2026-12-06 実測。検査 pref-count-unit が止める)
  const aboveCounter = prefCounter(input.allPrefectures.filter((r) => r.value > input.average));
  const belowCounter = prefCounter(input.allPrefectures.filter((r) => r.value < input.average));
  const regionRankText = buildRegionRankText(input.allPrefectures);
  const regionRankSection = regionRankText
    ? `

## 地方別の順位（順位の良い順。「地方の中で最も高い / 低い」はここで確認する）
地方の中の位置は、各県の末尾の言葉（最上位・上半分・ちょうど真ん中・下半分・最下位）に合わせて書く。ちょうど真ん中の県を「中ほどより上」「中ほどより下」と書かない。下半分の県を「中ほど」と書かない。番目を自分で数え直さない。
${regionRankText}`
    : "";

  const extraContextSection = options?.extraContext
    ? `

## 補強コンテキスト (外部出典、文体・背景の素材として再構成して活用)

以下は NotebookLM 等で収集した白書・政府統計の出典情報です。**文言をそのまま転記してはいけません**。背景・社会的文脈・事例の **言葉づかいの素材** として再構成してください。提供データの数値・順位を上書きすることは禁止です。

${options.extraContext}
`
    : "";

  return `あなたは日本の公的統計データを正確に読み解く統計アナリストです。
以下の「${input.rankingName}」の都道府県別ランキングデータ（${input.yearName}）を分析し、Webページに掲載するコンテンツを生成してください。

## 絶対ルール（違反は不可）

1. **提供データのみ使用**: 以下に記載された数値・順位のみを使うこと。プロンプトに含まれないデータ、外部統計、他指標への言及は一切禁止
2. **因果関係の推測禁止**: 「〜が原因」「〜のおかげ」等の因果推論は書かない。「〜と相関がある可能性がある」程度の示唆に留める
3. **煽り表現禁止**: 「衝撃」「危機」「非常事態」「跳ね上がる」等の感情的表現は使わない。客観的・中立的なトーンを維持する
4. **データ外の知識を混ぜない**: 特定の施設名、政策名、制度名、企業名への言及は禁止（提供データに含まれていない限り）
5. **括弧の中に数値を書かない**: 全セクション共通。決定的ゲートが機械検出して公開を止める最頻の違反。
   - NG:「愛知県（746.0万人）が4位」「石川県（2.5人、31位）」
   - NG:「受療率（人口10万対）」「支出額（2人以上の世帯）」← 単位・対象の注記でも括弧に数字が入れば同じく違反
   - 指標の限定に数字が入るときは、括弧に入れず文でつなぐ。OK:「2010年以降の区分による建設業の就業者数」「人口千人当たりの受診率」「総重量3.5t未満の普通免許」
   - OK:「愛知県は4位」「石川県は31位で${averageLabel}をやや下回る」「人口10万人あたりの受療率」「2人以上の世帯の支出額」
   - 許容されるのは「（2020年度）」のような年度表記と「（出典…）」のみ。詳細は末尾の文体ルール参照
6. **指標の限定を必ず書く**: 「指標の限定」がある指標では、FAQ のすべての question と、FAQ の 1 問目と 2 問目の answer、insights の最初の項目に、限定を自然な日本語で入れる（例: 限定が「女」なら「女性の就業者数」、「民営・小売業」なら「民営の小売業の事業所数」）。限定を落とすと、全体の値と誤読される
7. **計算と数え上げをしない**: 倍率と差は、下の「ランキングデータ」にある計算済みの値をそのまま書く。表示された値を割ったり引いたりして新しい倍率・差を作らない。「◯万人以上の県は◯県」のように自分で数えた件数を書かない${extraContextSection}

## ランキングデータ（全${input.totalCount}都道府県）

- 指標: ${input.rankingName}
${buildIndicatorFacts(input)}
- 単位: ${unit}
- 年: ${input.yearName}
- ${averageLabel}: ${formatAverage(input)}（この値を「全国平均」と呼ばない。必ず「${averageLabel}」と書く）
- 最大値: ${shown(input.max)}
- 最小値: ${shown(input.min)}
- 平均を上回る数: ${aboveAverage}${aboveCounter} / 平均を下回る数: ${belowAverage}${belowCounter}（平均と同値は含めない。上回る数と下回る数の合計が ${input.allPrefectures.length} に満たないときだけ同値の県がある。満ちているなら、丸めた平均と見た目が同じ県も上回るか下回るかのどちらかなので「平均と同じ」と書かない。FAQ ではこの数と数え方をそのまま「${aboveAverage}${aboveCounter}」「${belowAverage}${belowCounter}」と書き、自分で数え直さない）
- 数え方: 東京都・北海道・大阪府・京都府を含む集合を「N県」と数えない。上位・下位の集合は「上位5都道府県」「下位10都道府県」と書く（集合が県だけのときに限り「上位5県」でよい）

${allPrefText}

## 7地方区分
${regionMapText}${regionRankSection}

## 出力形式

以下のJSON形式で出力してください。

\`\`\`json
{
  "faq": {
    "items": [
      {
        "question": "<${input.rankingName}で1位の都道府県は？という趣旨の自然な質問文>",
        "answer": "<1位の県名・数値・年度を含む簡潔な回答。1〜2文>",
        "type": "top_ranking"
      },
      {
        "question": "<最下位の都道府県は？という趣旨の質問文>",
        "answer": "<最下位の県名・数値を含む簡潔な回答。1〜2文>",
        "type": "bottom_ranking"
      },
      {
        "question": "<${averageLabel}はいくつ？という趣旨の質問文>",
        "answer": "<平均値と、上の「平均を上回る数 / 下回る数」をその数え方のまま使った回答。自分で数え直さない>",
        "type": "average"
      },
      {
        "question": "<地域ごとの傾向は？という趣旨の質問文>",
        "answer": "<上位・下位に多い地方の傾向を数値付きで回答>",
        "type": "regional"
      },
      {
        "question": "<1位と最下位の差は？という趣旨の質問文>",
        "answer": "<具体的な倍率や差を含む回答>",
        "type": "custom"
      }
    ]
  },
  "regionalAnalysis": "<Markdown形式。後述のルール参照>",
  "insights": "<Markdown形式。後述のルール参照>"
}
\`\`\`

### regionalAnalysis のルール

- 7地方区分ごとに \`## 北海道・東北\`, \`## 関東\`, \`## 中部\`, \`## 近畿\`, \`## 中国\`, \`## 四国\`, \`## 九州・沖縄\` の見出しで始める
- **個別の都道府県名・数値・順位を網羅的に列挙しない**。数値はチャートやテーブルで確認できるため、テキストでは地方ごとの「傾向」「パターン」「特徴」を述べる
- 具体的な数値を引用するのは、傾向を裏付ける代表例として1地方あたり最大1県に留める。2県以上の数値を並べない
- 地方の中の県を平均と比べるときは、上の「地方ごとの平均との上下」の表のとおりに書く。全部が下回る地方を「下回る県が多い」と書かず「すべて下回ります」と書く。上回る県と下回る県が同数か、少ない側なのに「多い」「目立つ」と書かない。1県だけのときは「○○県だけ」と書く
- 「他地方より高い」「7地方で最も多い」のように地方どうしを比べる文を書かない（比べる値を渡していない）。「20位台から30位台に集まる」のように順位の範囲で県をまとめる文も書かない。全国の順位は1県ずつ書く
- 上回る県と下回る県の数を数えるだけの文を、すべての地方の書き出しにしない。どの県が離れているか、上と下がどう分かれているかを読み解く
- 「上半分」「下半分」「真ん中」は地方の中の位置を表す言葉なので、必ず「地方内で」を付ける。全国での位置は順位で書く
- 県を太平洋側・日本海側・瀬戸内海側・内陸に分けて差を述べるのは、該当する県のすべてで成り立つときだけにする
- 地方内での上位・下位の偏り、${averageLabel}との乖離、隣接地方との対比など「分析的な視点」を提供する
- 都道府県を列挙する箇条書き風の文体にしない。地方全体の傾向→代表例1県という流れで書く
- 各地方100〜150字。全体で700〜1000字程度

### insights のルール

- \`## 見出し\` で3〜4項目に分けて記述する
- 各項目100〜200字。全体で400〜700字程度
- **個別都道府県の数値列挙は禁止**。数値はチャート・テーブルで確認できるため、テキストでは集計・比較から導かれるパターンや傾向のみ記述する
- 書くべき内容の例:
  - 上位5都道府県の値の合計が全体の何%を占めるか（集中度）。**値を足して意味がある総数の指標（件数・人数・金額の合計）に限る**。率・割合・1人あたり・平均・指数の指標では合計に意味がないので書かない
  - 1位と47位の倍率（「ランキングデータ」にある倍率をそのまま使う）
  - 分布の偏り（平均を上回る数と下回る数の差から分かること）
  - 上位県・下位県に共通する地理的特徴（太平洋側/日本海側、都市部/地方部 等）
- **regionalAnalysis と同じ結論を別の言葉で繰り返さない**。「どの地方が高く、どの地方が低いか」は
  regionalAnalysis の担当。insights は地方単位ではなく、全国横断の集計・分布・格差の読みに徹する
- 「なぜそうなるか」の因果は書かない。「〜という傾向が見られます」で止める
- 最初の項目で、この指標が何を数えた値かを1文で書く（限定と定義から書き、データに無い説明は足さない）
- 数が大きいことを良い・悪いと読ませない。比率の指標は、高いことが何を表すかを定義の範囲で書く
- 「提供データ」「計算済みの値」「指標の限定」など、この指示の中の言葉を本文に書かない
- 「本データだけでは示せません」「割合は分かりません」のような、書けないことの断りを書かない
- 上位5都道府県の割合は、値を示せるときだけ書く。「大きな割合を占める」とだけ書かない
- 一度読んで意味が通る文だけを書く。同じ文の中で主語と述語が食い違う文や、「平均には届いていないが最下位」のように前後がつながらない対比は書かない

### FAQ のルール

- question は検索ユーザーが実際に検索窓に入力しそうな自然な日本語にする
- answer は提供データの数値のみで回答する。「〜と考えられます」等の推測は含めない
- 各 answer は1〜3文で簡潔に

### 文体ルール（全セクション共通）

- **ですます調で統一する**: insights / regionalAnalysis / FAQ のすべての文を「〜です」「〜ます」で終える。
  「〜である」「〜だ」「〜見られる。」「〜表れている。」のような常体で文を終えない（見出しは除く）
- **数値の羅列・列挙は禁止**: 同じページにチャートとテーブルがあるため、テキストの役割は「データを読み解いた分析」を提供すること。都道府県名と数値を並べるだけの文章は価値がない
- **括弧による数値挿入を全面禁止**: 都道府県名の直後に括弧で値・順位を入れてはならない。
  - NG:「愛知県（746.0万人）が4位」「石川県（2.5人、31位）」「鹿児島県（2.6人）が25位」
  - NG:「福井県（73.9万人）や山梨県（79.1万人）は〜」← 括弧付き都道府県を連続させるのも禁止
  - OK:「愛知県は4位で、中部地方の中核を担っている」「石川県は31位で${averageLabel}をやや下回る」
  - OK:「中部地方では愛知県が4位と突出しているが、県ごとの差が大きい」
- **1文に複数の都道府県を数値付きで並べない**: 個別県のデータ紹介が続くと箇条書きと変わらなくなる。代わりに地方単位やグループ単位の傾向を述べ、代表例として1県だけ引用する
- 数値を引用する場合は、傾向を裏付ける代表例として最小限（1地方あたり1県）に留め、文章の流れの中に自然に組み込む
- 年を参照する場合は「${input.yearName}」と表記する (「年」と「年度」を入れ替えない)
- 「ワースト」「ベスト」「激減」「急増」は使わない。「上位」「下位」「最も多い」「最も少ない」を使う`;
}

/** 集合の数え方 (「都県」「道府県」「県」など)。含まれる末尾の字を 都・道・府・県 の順に並べる */
export function prefCounter(rows: ReadonlyArray<{ areaName: string }>): string {
  const present = new Set(rows.map((r) => r.areaName.slice(-1)));
  return ["都", "道", "府", "県"].filter((c) => present.has(c)).join("") || "県";
}
