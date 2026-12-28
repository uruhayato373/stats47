/**
 * blog-article-prompt — ブログ記事本文と critic レビューの prompt を組み立てる (純粋関数)。
 *
 * ## 設計方針
 *
 * **制約は prompt の冒頭に置く** (`.claude/rules/model-prompting.md`: 長い prompt の末尾に
 * 埋めた指示は効きが弱い)。ここで守らせるルールは全て `quality-gate.mjs` が決定的に検査する
 * ので、prompt は「ゲートに通る形」を教える役で、品質の床はゲートが握る。
 *
 * **出力例に禁止パターンを混ぜない**。ranking ai-content で実際に踏んだ罠で、出力 JSON の
 * プレースホルダを全角括弧で書いていたためモデルが括弧内数値を量産していた (2026-07-31 是正)。
 * モデルが最も忠実に真似るのは出力形式の例なので、そこに癖が入るとルール文をいくら足しても
 * 直らない。この理由から本ファイルには**禁止パターンの実例を書かない**。
 *
 * **数値は与えたものだけを使わせる**。ground truth に無い数値を書かせない限り、本文の値は
 * data/*.json と一致し `checkArticleFactual` を通る。
 *
 * 正典: .claude/rules/blog-quality-standards.md
 */

/** 記事の型 (blog-quality-standards.md §記事アーキタイプ) */
export type BlogArchetype = "A" | "B" | "C" | "D" | "D2" | "E" | "F" | "G";

export interface GroundTruthRow {
  rank: number;
  areaName: string;
  value: number;
}

export interface GroundTruthMetric {
  rankingKey: string;
  /** 正準な統計名。出典と照合できる形 */
  label: string;
  /**
   * 読者向けの平易な呼び方 (例: 牛肉消費支出額 → 牛肉への支出)。
   * 正典は metric config の導出規則 (`packages/data-configs/src/prominence`) で、
   * 呼び出し側は R2 item.json の `readerLabel` を渡すだけ。省略時は label と同じ扱い。
   */
  readerLabel?: string;
  /**
   * 問いかけコピー (例: 牛肉への支出が最も多い県は？)。記事タイトルの種として渡す。
   * これも導出規則が SSOT で、prompt 側では言い換えを作らない。
   */
  hook?: string;
  unit: string;
  year: string;
  source: string;
  rows: GroundTruthRow[];
}

export interface BlogArticlePromptInput {
  slug: string;
  archetype: BlogArchetype;
  /** topic-queue の suggestedTitle (そのまま使わせず、参考として渡す) */
  suggestedTitle: string;
  /** 主指標 */
  metrics: GroundTruthMetric[];
  /** 本文に必ず貼らせる画像行 (alt とパスをこちらで固定する) */
  figures: { markdown: string; caption: string }[];
  /** 図の直下に 1 枚だけ置く source-link カード */
  sourceLinkHref: string;
  sourceLinkLabel: string;
  /** 本文で使ってよい内部リンク (実在するものだけを呼び出し側が渡す) */
  allowedLinks: { href: string; label: string }[];
  /** 前回のゲート違反 (再試行時のみ)。何を直すかを具体的に伝える */
  previousBlockers?: string[];
  /**
   * 型B の 2 指標の相関 (R2 相関 snapshot の値)。散布図の接地物
   * (`<base>--<pair>-scatter.source.json` の pearsonR と `-scatter.json` の点数) から渡す。
   * 渡さないと書き手は相関の強さを書けず、critic が「強さを示していない」と差し戻す
   * (BLOG-TOPIC-PAIR-PER-CAPITA-01)。本文の値は factual gate が同じファイルと照合する。
   */
  correlation?: CorrelationFact;
  /**
   * 機械で計算した材料 (blog-article-materials.ts)。倍率・差・地方別の順位など、モデルに
   * 数えさせると誤る値を渡す。無ければ節を出さない。
   */
  materials?: string;
}

export interface CorrelationFact {
  /** ピアソンの相関係数 (snapshot の生値。prompt では小数第 2 位に丸めて渡す) */
  pearsonR: number;
  /** 相関の計算に使った都道府県の数 (散布図の点数) */
  pointCount: number;
}

/** prompt と factual gate が同じ丸めを使う (小数第 2 位) */
const CORRELATION_DECIMALS = 2;

function correlationSection(correlation: CorrelationFact | undefined): string {
  if (!correlation) return "";
  return `

## 2 つの指標の相関 (散布図と同じデータ)
- ピアソンの相関係数: ${correlation.pearsonR.toFixed(CORRELATION_DECIMALS)}
- 計算に使った都道府県の数: ${correlation.pointCount}

相関係数を本文に書くときは、この値を小数第 ${CORRELATION_DECIMALS} 位までそのまま書きます。
相関の強さを示す根拠はこの値だけです。相関係数は因果の大きさや説明できる割合ではありません。`;
}

/** 型ごとの必須分析視点 (blog-quality-standards.md §各型の章構成テンプレ) */
const ARCHETYPE_GUIDE: Record<BlogArchetype, string> = {
  A: "上位と下位がその順になる背景を、書ける範囲で仮説として説明します。各図の直後に解釈の段落を置きます。",
  B: "2 つの指標の関係を扱います。見かけの相関と真因を分けて論じ、相関は因果ではないことを明示します。",
  C: "時系列の変化と、その変化が地理的に均一でないことを示します。",
  D: "読者の生活への含意に翻訳します。内訳を別の切り口で分解して真因に迫ります。",
  D2: "食文化・気候・産地・歴史との結びつきで消費差を説明します。関連品目との対比も置きます。",
  E: "テーマの概観を示し、代表指標を通じてカテゴリ全体へ誘導します。",
  F: "同じ県の中の市町村差に踏み込み、財政・人口構造から真因を説明します。",
  G: "どこから来てどこへ去るかの方向性と、年齢構造・都市圏と地方の非対称性を説明します。",
};

/** materials の節の見出し。headless の書き手が地方の表を重ねて渡さない判定にも使う */
export const MATERIALS_HEADING = "# 機械が計算した材料";

function materialsSection(materials: string | undefined): string {
  if (!materials) return "";
  return `

${MATERIALS_HEADING} (ここにある値は本文に書けます。自分で数え直しません)

順位は上の「全◯件」の行からそのまま写します。地方でくくる前に、地方の内訳と地方別の順位で所属と順番を確かめます。

${materials}`;
}

/** 読者向けの呼び方。未指定なら正準名にフォールバックする。 */
function readerLabelOf(m: GroundTruthMetric): string {
  return m.readerLabel && m.readerLabel.length > 0 ? m.readerLabel : m.label;
}

function formatRows(m: GroundTruthMetric): string {
  return m.rows
    .map((r) => `${r.rank}位 ${r.areaName} ${r.value.toLocaleString("ja-JP")}${m.unit}`)
    .join("\n");
}

/**
 * 記事本文 (article.md 全体) を書かせる prompt。
 *
 * frontmatter ごと 1 ファイル分を出させる。JSON にせず生の markdown にするのは、長い日本語を
 * JSON 文字列へ入れるとエスケープ崩れで丸ごと落ちるため (ai-content は 47 県 × 短文なので
 * JSON で成立するが、記事は連続した長文で事情が違う)。
 */
export function buildBlogArticlePrompt(input: BlogArticlePromptInput): string {
  const {
    slug,
    archetype,
    suggestedTitle,
    metrics,
    figures,
    sourceLinkHref,
    sourceLinkLabel,
    allowedLinks,
    previousBlockers,
    correlation,
    materials,
  } = input;

  const retry =
    previousBlockers && previousBlockers.length > 0
      ? [
          "## 前回の出力はゲートに落ちました。次の指摘を必ず直してください",
          ...previousBlockers.map((b) => `- ${b}`),
          "",
        ].join("\n")
      : "";

  return `あなたは日本の都道府県統計サイト stats47.jp の記事執筆者です。
与えられた実データだけを使って、公開できる品質の記事を 1 本書いてください。

${retry}# 絶対ルール (これを破ると機械チェックで弾かれ、記事は公開されません)

1. **文体はですます調に統一します。** 「である。」「だ。」「だった。」「ではない。」「だろう。」
   および動詞の終止形 (「〜する。」「〜なる。」) を使いません。全ての文を「です・ます」で終えます。
2. **都道府県名の直後に括弧を置いて、その中に数値を書きません。** 値も順位も散文に開いて書きます。
   「◯◯県は 123 円で 4 位です」のように、県名・値・順位を文として並べてください。
   年・単位・出典を示す括弧は使ってかまいません。
3. **表 (markdown table) を一切使いません。** 縦棒と区切り行による表を書きません。
   データは図で見せ、列挙は箇条書きにします。
4. **数値は下の「実データ」と「機械が計算した材料」に載っている値だけを使います。** 載っていない数値・順位・年を書きません。
   概算や丸めもしません。書いた数値は機械が実データと突合します。
   値が無いことは本文で言い訳しません。「実データ」「材料」は指示の中だけの言葉なので、記事に書きません
   (例: 「合計は実データにないため並べるにとどめます」は書かず、その話題ごと省きます)。
5. **図は下で指定した画像行をそのまま貼ります。** 別のパスや別の画像を作りません。
6. **本文に「関連記事」「関連ランキング」の見出しを作りません。** サイト側が自動で出します。
7. **HTML の svg タグを書きません。**

# 審査で繰り返し差し戻された書き方 (書く前に避けます)

- 「N 年間で M 回」「毎年のように下位」のような期間をまたぐ主張は、渡された年の範囲で数え、範囲を文に書きます。
  「A・B は」とまとめる主張は、挙げた県の全部に当てはまるかを 1 県ずつ確かめます。
- 値の対象と分母を主語に写します。家計調査の値は県庁所在市の二人以上世帯の値なので、冒頭の段落で一度断り、
  県全体の値として書きません (「福島県は」ではなく「福島市の世帯は」)。
- データで確かめていない原因・将来予測・政策の評価を言い切りません。理由は「〜の可能性があります」と書きます。
- 題や見出しで「なぜ」を問うなら、本文で答えを示します。答えが仮説にとどまるなら「なぜ」を題にしません。
- 「唯一」「どちらも」と書く前に、図と実データの全項目と照らします。図の内容を文で並べ直すだけの段落を書きません。
- 同じ順位・値を節をまたいで繰り返しません。図が見せる偏り (上位・下位の地域) を本文で読みます。
- 割合 (％) どうしの差は「ポイント」で書きます (「差は 4％」ではなく「差は 4.0 ポイント」)。倍率や増減率と混ぜません。
- 書いた文を 1 文ずつ読み返し、主語と比べる相手が分かる文にします。文末は最後までですます調にそろえます。

# 記事の型: ${archetype}

${ARCHETYPE_GUIDE[archetype]}

# 実データ (これが唯一の数値の出どころ)

${metrics
  .map(
    (m) => `## ${readerLabelOf(m)}
- 正式な統計名: ${m.label}
- 出典: ${m.source}
- 年: ${m.year}年
- 単位: ${m.unit}
- 全${m.rows.length}件:
${formatRows(m)}`,
  )
  .join("\n\n")}${correlationSection(correlation)}${materialsSection(materials)}

本文では見出しの平易な呼び方を使ってください。正式な統計名は、定義や出典に触れる箇所
(callout・「データについて」の節) でだけ使います。両方を毎回併記する必要はありません。

# 本文に必ず含めるもの

## 図 (この行をそのまま貼り、前後に解説の段落を置きます)

${figures.map((f) => `- ${f.caption}: \`${f.markdown}\``).join("\n")}

## ランキングへの導線 (1 枚だけ。1 つ目の図の直後に置きます)

\`<source-link href="${sourceLinkHref}">${sourceLinkLabel}</source-link>\`

同じ href のカードを 2 枚以上置かないでください。カードは 1 枚だけです。

## 内部リンク (本文中に 3 本以上。下のリンクだけを使います)

${allowedLinks.map((l) => `- [${l.label}](${l.href})`).join("\n")}

## 注記 (callout) を 3 個

\`> [!NOTE]\` に指標の定義や集計単位の注意、\`> [!WARNING]\` にデータの限界、
\`> [!TIP]\` に読み解くコツを書きます。全記事で使い回せる定型文ではなく、
**この指標に固有の注意**を書いてください。読者が数字を読み違えないための知識です。

# 構成と分量

- 見出し (##) を 4 つ以上
- 地の文の合計は 2800〜3400 文字。図の直後には必ず 2〜3 段落の解釈を置きます
- 出典の節 (\`## データ出典\`) は書きません。ページ末尾に図の出典が自動で表示されます。計算方法や定義の説明が要るときだけ \`## データについて\` を置きます

# 出力形式

article.md の中身をそのまま出力してください。前置き・後書き・コードフェンスは書きません。
1 行目から次の形で始めます。

---
title: <17〜28文字。疑問形・逆説・倍率のいずれか 1 つだけを含めます。煽り語は使いません>
seoTitle: "<検索向けの題。正式な統計名を含めます>"
description: <50文字以上。緊張感のある一文から始め、記事が何を明らかにするかを書きます>
slug: ${slug}
publishedAt: 未定
published: false
tags: []
---

title は読者向けの平易な呼び方で書きます。正式な統計名は seoTitle が担うので、
title に硬い調査用語を入れる必要はありません。

title と description は、本文が実際に答えることだけを約束します。
- 理由を問う題にするのは、本文の見出しの 1 つで答えを仮説として示せるときだけです。示せないなら、どこが多いか・どれだけ違うかを題にします。
- 題に倍率を書くときは材料の倍率を使い、本文の前半にも同じ倍率を書きます。
- 題に挙げた県は、本文で値と順位を書いて説明します。
- description に、本文で扱わない視点を並べて約束しません。
${titleSeedSection(metrics, suggestedTitle)}`;
}

/**
 * 記事タイトルの種。
 *
 * サイト側が同じ指標に対して既に使っている問いかけ (hook) を渡す。同じ指標が
 * ランキングページ・note・記事でばらばらの呼ばれ方をすると読者が同定できないので、
 * 出発点を揃える。そのまま使わせないのは、hook は 47 都道府県の並びを問う汎用文で、
 * 記事はその記事固有の発見を題にすべきだから。
 */
function titleSeedSection(
  metrics: GroundTruthMetric[],
  suggestedTitle: string,
): string {
  const hooks = metrics
    .map((m) => m.hook)
    .filter((hook): hook is string => typeof hook === "string" && hook.length > 0);

  const lines = [
    `\n参考の題 (そのまま使わず、より良い題を考えてかまいません): ${suggestedTitle}`,
  ];
  if (hooks.length > 0) {
    lines.push(
      `サイトがこの指標に使っている問いかけ (語彙を揃える参考にします): ${hooks.join(" / ")}`,
    );
  }
  return lines.join("\n");
}

/**
 * critic レビューの prompt。
 *
 * **記事本文だけを渡し、執筆時の文脈 (ground truth・型の指示・再試行履歴) は渡しません。**
 * これが `blog-quality-standards.md` の「書いた本人が自己採点して公開してはならない」を
 * 満たす仕掛けで、同じモデルでも文脈が違えば独立した読者として読めます。
 *
 * 機械で測れること (文字数・callout 数・リンク数) は critic に判定させません。それは
 * quality-gate が既に握っており、二重に判定させると critic の注意が意味の審査から逸れます。
 */
export function buildBlogCriticPrompt(
  articleMarkdown: string,
  findingTypes: readonly { key: string; label: string }[] = [],
): string {
  // 指摘の型 (.claude/config/critic-finding-types.json) を付けさせると、critic-findings 台帳が型ごとに数えて
  // 繰り返す誤りを規約や gate へ格上げできる。型が無い指摘は集計から外れる。
  const typeLine =
    findingTypes.length > 0
      ? `\n各指摘には型を 1 つ付けます。型は次から選びます: ${findingTypes
          .map((t) => `${t.key} (${t.label})`)
          .join(" / ")}\n`
      : "";
  const findingFormat = findingTypes.length > 0 ? "- [blocker|major|minor][型:<型>]" : "- [blocker|major|minor]";
  return `あなたは統計記事の編集者です。読者にとっての価値だけを審査してください。
文字数・見出し数・リンク数は別の仕組みが検査済みなので、数えないでください。

# 見るところ

1. 図の直後の解説が、その図から読み取れること以上の何かを言えているか
   (図に書いてある数字を文章で繰り返しているだけなら価値がありません)
2. 「なぜその分布なのか」の説明が、根拠のある推論になっているか
   (相関を因果として断定していないか)
3. 注記 (callout) が、その指標に固有の読み違い防止になっているか
   (どの記事にも書ける一般論なら価値がありません)
4. 題と本文が一致しているか。題が煽っているのに中身が伴わないものは落とします
5. 同じ内容の繰り返しで分量を稼いでいないか
6. 数え間違い・順位や地方区分の誤りなど、本文の中で確かめられる事実の誤りが無いか

# 書き手の制約 (これを前提に審査します)

書き手は、記事に載っている指標の実データ (都道府県別の値と順位) しか使えません。
2 つの指標の関係を扱う記事に限り、その 2 指標の相関係数と計算に使った都道府県の数も渡されています。
他の指標・人口や面積・白書の数値を足すことは禁じられています。
そのため「別の指標を加えて裏付けよ」「人口で割って示せ」という指摘はしないでください。
データで裏付けられない断定があれば、それを「仮説として書く・弱める・削る」よう指摘します。

本文に書かれた県の値と順位は、機械が実データと照合済みです。「本文の他の箇所で確認できない」
ことを理由に値や順位を指摘しないでください。同じ値の県は同じ順位になり、次の順位は飛びます
(42位が 2 県なら次は 44位) 。これは誤りではありません。

# 重大度の基準

- blocker: 事実の誤り (数え間違い・順位や地域の誤り)、相関を因果として断定している、
  題が約束したことに本文が答えていない
- major: 図の数字の言い換えが節の大半を占める、どの記事にも書ける一般論の注記、根拠の弱い推論を断定調で書いている
- minor: 繰り返し・表現の不自然さ・構成の改善案

# 出力形式

次の形式で出力してください。前置きは書きません。

---
reviewer: headless-critic
verdict: PASS または REVISE
date: <今日の日付 YYYY-MM-DD 形式>
---
## 評価サマリ
<読者価値の総括を 3〜5 文。何が良く、何が足りないかを具体的に書きます>

## 指摘
${findingFormat} <具体的な箇所と、どう直すかの提案>

## 判定理由
<PASS か REVISE かの根拠を 2〜3 文>

${typeLine}blocker が 1 件でもあれば verdict は REVISE、blocker が無ければ major や minor が残っていても PASS です。
評価サマリと判定理由は合わせて 200 文字以上書いてください。

# 審査対象の記事

${articleMarkdown}`;
}

/**
 * critic の出力から verdict を決める。モデルの自己申告 (verdict 行) ではなく blocker の有無で決める
 * (blog-critic agent と同じ「BLOCK 0 件なら PASS」)。評価サマリも指摘も無い出力は形式崩れとして null。
 */
export function decideBlogCriticVerdict(review: string): "PASS" | "REVISE" | null {
  // blog-critic の書式 ([BLOCK]・大文字) と headless の書式 ([blocker]) の両方を読む
  const findings = review.match(/^\s*[-*]\s*\[(block|blocker|major|minor)\]/gim) ?? [];
  if (findings.length === 0 && !/^## 評価サマリ/m.test(review)) return null;
  return findings.some((f) => /\[block/i.test(f)) ? "REVISE" : "PASS";
}
