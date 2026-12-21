# Stats47 データ商品を販売し、受け渡しと採算まで確かめる手順書

[非公開試作の指示書](data-pack-sales.md)の続き。PHASE 11〜21 を一つの案件として進める。進捗は既存カードと管理画面に集約する。この文書は商品別の公開承認を兼ねない。

## Claude Code に一度で渡す指示

```xml
<task>
  <goal>Stats47 の .claude/prompts/local/data-pack-launch.md に従い、PHASE 11〜21 を連続実行する。検証済みの作業を引き継ぎ、全商品の実データ化・納品・販売・観測を実装し、承認済みの反映と購入者側の確認まで進める。</goal>
  <scope>既存14商品と開発候補8件を基準に増減を照合。実行できる作業を各段階で完遂し、問題を直して再検査する。販売停止や実機待ちは該当範囲だけ保留。提案、最初の1件、CI待ちだけで全作業を終えない。</scope>
  <sources>CLAUDE.md、以下の正本・実行カード・対象規約・実物を確認する。段階ごとに必要な箇所だけ読む。</sources>
  <done_when>全件の証拠と実物を照合し、実行できる未処理がゼロ。承認・実機・将来の観測を含む残件は部分完了として再開可能。販売と採算の完了は実測で判定する。</done_when>
  <authorization>ローカル調査・実装・非公開生成・検査・記録・対象差分のコミットを進める。外部反映は下記の承認手順を守り、明示された操作だけ実行する。</authorization>
</task>
<output_format>日本語で対象別の状態、証拠、未完了と次の実行条件を簡潔に示す。承認は準備済みの項目をまとめる。</output_format>
```

## 進め方と判断の境界

- 最初に PHASE 11 で現状を保存し、21 の検収項目を既存管理画面に用意する。12〜16 の商品準備と、独立する17〜18の導線・計測を進める。19の反映対象をまとめ、承認のあるものから実施する。20の観測と21の再検収を実施する。未承認・未到来の間も他の商品と共通実装を続ける。
- 開始時と再開時に現ブランチ、差分、他担当、最新の origin/develop・main、PRと対象SHAを確認。専用ブランチを使い、他人の差分は上書き・退避・取り込みしない。作業中の変更がある場合は、独立した作業ツリーでこの手順書の版も引き継ぐ。再開時は検証済みの版に対する差分から着手する。
- 方針は事業戦略 §4.4・§4.7・§5、[販売設計と判定案](../../../data/reviews/analyses/2026-12-21-data-pack-sales.md)、`data/products/product-strategy.json`、`data/products/price-history.json`、`data/business/experiments.json`、`.claude/rules/data-pack-standards.md`、計測・ブランチ規約を照合する。現行販売版、非公開改訂版、公開承認版、公開確認済みの版を区別する。
- 登録と終了は CLAUDE.md に従う。親は `DATA-PACK-ROLLOUT-01` に工程と再開条件を集約し、分類は `DATA-PACK-CLASSIFY-01`、制作は `DATA-PACK-DEVELOPMENT-01`、販売試験は `DATA-PACK-SALES-PLAN-01` を使う。独立した不足分だけ起票する。各区切りで対象ID・入力版・成果物・検査・残件・次のコマンドを残し、対象ファイルを明示してコミットする。
- 公開Gitに有料ファイル、非公開原稿、認証情報、購入者情報、個別取引を含めない。非公開物は規約上の非公開領域で保全する。既存の添付・過去の証拠を先に上書きしない。
- **分業**　`.claude/rules/model-prompting.md` と `.claude/rules/agent-output-contract.md` を適用。親は統合・採否・権限を担当。集計はコード、整理は Sonnet / medium、実装は Sonnet / high、原因が絞れた難所だけ Opus / high、最難関のみ xhigh を検討。実際の環境と担当定義を優先する。子は通常0、独立作業がある時だけ1。同一ツリーの書き手は1人。商品数だけ起動しない。12〜15は同じ data-pack-manager、16は note-manager、17は ranking-ui-manager、18・20は ga4-analyst または growth-orchestrator を候補にする。子には目的、範囲、入力、完了条件、権限を渡し、根拠の場所と残件を5行以内で受け取る。全文再読、同条件の重複検査、再委譲を避ける。必須検査は省かない。

## PHASE 11　実物・検収記録・CIを照合する

リポジトリ直下で実行する。各コマンドの終了コードと失敗箇所を個別に残す。

```sh
git status --short --branch
git log -3 --oneline
npm run -s agent:session -- --status
npm run -s release:status
npm run -s policy:check
npm run -s products:rollout -- --check
node packages/area/scripts/check-area-year-entrypoint.mjs
npm run -s content-types:check
```

1. [末尾の読取専用照合](#実物を上書きしない照合)を**再生成前に**実行する。2026-12-21 の調査では生成記録21行と実体は一致し、Gitの証跡とはExcel実体17点が不一致だった。同梱案の再参照は件数とファイル数を分ける。原稿はLPとnoteを順に連結して検査する。実行時の結果を優先する。
2. 差異があれば両版の所在、生成元のコミット、入力値、版、実行環境を保存。取得できる旧版と新版のZIP内部を展開比較し、日時・圧縮差と、元表・値・式・グラフ・入力規則・印刷・注記の差を分ける。旧実体がなければ同一内容と断定せず、原典から新しい版の正しさを独立に検算する。差異の理由と採用版を残すまで証跡を更新しない。2026-12-21の手順確認で、77165a735から隔離再生成したExcel17点と当時の手元の実物のZIP内差分は全件 `docProps/core.xml` のみだった。これはGitの旧証跡が指す実物との比較ではない。
3. PR #1470 は当時の参照。現行PRの最新SHAで失敗とキャンセルを再取得する。地域コード修正後に `note:membership-estat-01-sokuhouchi` の分類不備が観測された。他担当の修正有無を確認し、別件は担当へ記録を引き継ぐ。商品側の失敗は再現・修正・再検査する。CIの省略・キャンセルは合格に数えない。

## PHASE 12　販売用データから架空値を除く

| 商品 | 確認する列 | 関係する候補 |
|---|---|---|
| P-01 | 65歳以上人口割合。分母・時点・地域定義を照合 | DC-05 再判定 |
| P-02 | 所定内給与額（男性）。対象労働者・調査年・単位 | 同じ指標を使う案のみ |
| P-03 | 客室稼働率。施設範囲・対象期間 | DC-02 |
| P-14 | 牛肉消費量。対象都市・世帯・数量単位 | 同じ指標を使う案のみ |
| MUNI-MANUFACTURING | 24業種の構成。対象事業所・期間・秘匿 | DC-01 |

- 固定販売版 → 既存指標・保管データ → 一次統計の順で調べ、出典・表番号・許諾・年・単位・地域コードと変換手順を確認。正規のデータセットと読み込み処理を更新する。市区町村と都道府県の経路を分ける。秘匿値の推定、異年の合算、欠測のゼロ埋めをしない。
- 混在を生んだ補完処理をテスト専用に分ける。実データを得られない場合は当該列と依存する図・文案を外した案を別版で作り、価値と範囲変更を提示する。架空入力を実データ扱いに変えない。
- 作業用の空の非公開ルートを別に用意する。生成器の既定は作業ツリーをまたいで共通の `.local` を使う。入力の所在と生成先を確認してから、隔離先を明示して全件生成する。下の例は既存の市区町村入力を参照する版向け。入力版と必要な追加ファイルを先に確かめる。変数は同じシェルで保持する。

```sh
candidate_root=$(mktemp -d "${TMPDIR:-/tmp}/stats47-candidate.XXXXXXXX") || exit 1
base=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
rel=.local/data-packs/MUNI-MANUFACTURING/analysis-20261113/inputs/municipal-manufacturing.json
test -r "$base/$rel" &&
  mkdir -p "$candidate_root/$(dirname "$rel")" &&
  cp "$base/$rel" "$candidate_root/$rel" &&
  npx tsx .claude/scripts/products/build-data-pack-prototypes.ts --local-root "$candidate_root"
```

検査済みの成果は一時領域だけに残さず、版付きの非公開保管先に保全し、採用する一式を本体の非公開領域に正しい相対パスで配置する。元の入力は変更しない。次のコマンドは **Git管理の証跡を書き換える**。採用版の検算・保全後、対象IDが揃った専用作業ツリーでのみ実行する。部分生成の結果で全体を置換しない。

```sh
node .claude/scripts/products/verify-data-pack-rollout.mjs --only prototypes
git diff -- data/products/rollout-evidence.json
npm run -s products:rollout -- --check
```

非公開成果物と証跡の対応はコミット後に付録で再確認する。作業用の一時ファイルは保全・照合後に今回の作成分のみ片付ける。

## PHASE 13　納品前の品質確認

- 13商品分のExcelを再読込し、初期値と別の2組以上で元表・式・グラフの参照・注記を照合する。先頭ゼロ、重複選択、秘匿、欠測、実測ゼロ、異年、別地域、空列を試す。式のエラー、固定画像だけのグラフ、意図しない外部参照、隠し情報、作業用シート、リンク切れを除く。P-11は図版の編集性と利用条件を確認する。
- 各版の `READINESS.md` にファイル名、入力、操作、期待値、実測、確認者、環境、日付を記す。Excel 365のWindows・Macで入力規則、再計算、グラフ追従、印刷プレビュー、貼り付け、保存後の再読込。PowerPointでP-11の県別編集、QGISでDC-08の地域結合と境界時点、凡例と未結合数を確認。2人目は説明だけで図を再現し時間を測る。実施できない項目は検収用ファイルと最短の確認手順をまとめ、実機確認待ちとする。構造検査だけで実機欄を埋めない。

## PHASE 14　購入者に渡す版の確定

- `data/products/note-pack-deliveries.json`、`data/products/standalone-note-products.json`、販売記事と現行添付を照合。既存納品版を固定し、別の改訂IDに生成する。県別パックの改訂CLIは作業ツリー直下の `.local` を読む。必要な固定入力が揃ったツリーで使う。市区町村商品・新商品は該当する個別の納品経路を調べ、県別パックに強制登録しない。
- 次は現行の `revision` による**非公開準備**。改訂IDは未使用のものを選ぶ。生成された内容を展開して検査し、追加のExcel等が入っていなければ改訂生成処理と検査を実装する。旧版の再梱包で済ませない。

```sh
revision="candidate-$(date -u +%Y%m%dT%H%M%SZ)"
npx tsx packages/product-factory/src/channels/note/cli.ts revision --revision "$revision" --all &&
  npx tsx packages/product-factory/src/channels/note/cli.ts revision --revision "$revision" --all --validate
```

- 各ZIPにデータ本体、適用するExcel・図版・地図、使い方、収録一覧、出典、注意事項、利用条件、変更履歴を揃える。空・破損・文字化け・架空値・旧版混入・欠品・不許可素材を検出する。ファイル一覧、版、SHA-256、検査結果、旧版との差分、既購入者への影響、再購入の要否、復旧先を対応付ける。実機承認が残るものは候補版のままにする。

## PHASE 15　8候補を商品別に決着させる

| 候補 | 実行内容 |
|---|---|
| DC-01 製造業の3市比較・DC-02 宿泊需要の比較・DC-08 自治体の統計地図 | 既存品の改訂版に同梱し、実データ、権利、ZIP内の入手経路を検査。DC-08は配布可能な素材と結合手順を区別。二重計上しない |
| DC-03 出店候補県・DC-04 工場立地・DC-06 県勢の現況 | 各案で名称、顧客、判断場面、元商品・版・指標・年、重複範囲、実データのExcel、ZIP、見本、LP、note原稿、導線、PR、価格案、必要販売数を作成・検証。実登録前は候補IDで区別 |
| DC-05 高齢者施設の地域比較 | P-01の `ratio-65-plus` を取得・検算したら同じ実行中に再評価。条件を満たせば実データで試作し、元データ不足のまま固定しない |
| DC-07 持ち込みCSVの比較表 | 既存の相談・検索・利用状況から単品需要の根拠と判定方法を整理。テスト用CSVを販売データに含めない。需要未確認なら保留理由と次回判定条件を残す |

## PHASE 16　原稿と納品版を一致させる

`.local/product-portfolio/drafts/<商品ID>/` の `lp.md`、`note.md`、`promo.md` を再利用する。対象ごとに困りごと、完成見本、無料部分、有料で省ける作業、収録・非収録、ソフト、操作、価格、利用条件、関連品との差を実際のZIPと照合する。改善済みのLPプレビュー、note無料・有料境界と添付、解説本文、X投稿案、図・出典・行き先を確認する。新規候補は公開台帳に混ぜず同じ項目を別途照合する。内容が変われば関連する承認と見本を再確認する。

## PHASE 17　購入経路を実機で通す

- `data/products/ranking-guidance.json` の現状を確認。MUNIの作成例 `#example-industry-composition` を優先し、既存の停止判断があれば対象外とする。未承認の表示は開発プレビューだけで有効化する。
- 全商品の対象・非対象、全国・県別、リンク切れ時の動作を自動検査。PC・390px・キーボードでランキング → 見本 → 詳細 → noteの販売画面まで進み、戻る位置、価格、商品ID、無料CSV、既存広告、速度、同意状態、二重送信の有無を確認する。本番にテストイベントを流さない。
- 原稿と導線の検査は次の順。コマンドは共有の非公開領域やGitの証跡に書き込む。入力の保全と、全件が揃っていることを先に確かめる。導線検査が失敗した場合は古い記録を転用しない。

```sh
node .claude/scripts/products/verify-data-pack-rollout.mjs --only drafts
(cd apps/web && npx tsx scripts/check-ranking-guidance.ts) &&
  node .claude/scripts/products/verify-data-pack-rollout.mjs --only guidance
npm run -s products:landing:check
npm run -s test:run --workspace apps/web -- src/features/products
```

## PHASE 18　販売記録の欠測を解消する

- `.claude/scripts/measurement/note-sales.mjs`、`packages/product-factory/src/sales/`、`data/products/sales-ledger.json` を追う。取得範囲、認証切れ、記事キーと商品IDの対応、返金・集計期間を確認。既存の許可済み経路で取得する。本人操作が必要ならその部分だけ依頼する。
- 不足する場合は非公開CSV等の取込・プレビュー・照合を整備。購入者情報を取り込まず、重複取込、月境界、返金、未知ID、部分取得、未確認期間、実測ゼロのテストを追加する。売上・手取り・制作費・対応費・損益と期間の網羅性を管理画面に反映する。
- 入口表示、内部クリック、詳細閲覧、購入案内表示、外部遷移、実売を分ける。入口と詳細上下のボタン、直接流入を区別。分母ゼロと未計測は別扱い。実額を取得できない場合は取込実装の合格と実績欠測を併記する。

## PHASE 19　判断をまとめ、承認された操作を実際に反映する

1. EXP-007・013、変更枠、停止判断、承認済み判定基準を原票で確認する。2026-12-30のテーマ別・総合集の価格判断、2027-01-05の製造品出荷額の価格判断と横断商品のレビューは確認の起点。日付だけで継続・公開・値付けを確定しない。試験中に価格・添付・入口・広報の複数条件を同時に変えない。今回の一括実行は未承認の一括出品や全商品の同時試験を許可しない。必要なら先行試験の固定版と次の改訂版を分ける。
2. 公開の対象が固まったら下表を**実値で埋めて一括提示**する。1行は1商品・1操作。対象・版・操作が一致する既存の明示承認を再利用し、未承認分だけ行番号で回答できる形にする。非公開の資料は閲覧可能な手元の保管先で示す。無回答・日付経過・他商品の承認を許可と解釈しない。

| 行 | 商品・操作 | 現行→変更後、価格・版・SHA | 原稿・見本・確認先 | 実施日と固定条件 | 復旧手順 | 承認状況 |
|---|---|---|---|---|---|---|
| 1 | 対象IDと操作名 | 該当する実値 | 非公開の参照先 | 日付と根拠 | 戻す版・担当 | 未承認 |

3. 商品登録、価格、本文、添付、導線、実験開始、記事・SNS配信、Gitのpush・PR・マージ・デプロイ、自動化登録を区別する。既存の一括承認が具体的に含む操作はまとめて実行する。権限や許諾が欠けた操作は保留。決済・実購入・第三者への依頼は明示された場合だけ行う。
4. 反映直前に対象アカウント、現行版、承認版とSHA、価格、既存の公開状態を再読込する。差異があればその行だけ停止。復旧用に現行版を保全し、販売先と納品物の整合を先に確保、次にサイト、最後に広報の順で承認された範囲を実行する。公開中のPRを妨げない。操作後に再読込し、タイムアウト時も重複登録・二重投稿を避ける。
5. ログアウト状態で販売ページ、価格、無料境界、リンク、見本を確認。許可された購入者用の経路があれば実際の取得・展開・動作と配布版のSHAを確認する。購入者側の取得を試せない場合は「公開確認済み／受取未検証」と記す。誤添付、情報露出、価格違い、無料機能破損は拡大を止め、事前に承認された復旧方法を実行する。

## PHASE 20　実測から次の商品へ進む

- 公開日時と実験開始日時を記録する。国内・日本時間の承認済みの期間と配置で比較する。公開翌日起算の案では7日・14日に機能と欠測を点検、28日に販売・返金・手取り・更新費まで判定。承認された条件を満たす場合だけ42日まで一度延長する。測定開始前に落ちていたデータを推測しない。
- 既存の定期実行・週次レビューに担当、日時、対象ID・版、集計コマンド、再開条件を結ぶ。外部の予約や通知は承認範囲で登録し、登録IDと次回起動を確認できた時だけ「予約済み」と報告する。未登録の場合は起動する人と日時を既存カードに残す。未来の観測を済んだ扱いにしない。
- 未承認の案を判定基準にしない。実売、計測範囲、採算、費用回収を照合し、継続・一点修正・次の一商品への展開・価格や内容の再検討・停止・判定保留を根拠付きで記録する。次の対象に適用できる承認があれば19へ戻る。

## PHASE 21　販売状況と残件を全件検収する

`/product/ledger#rollout` と既存の検査を拡張する。現行版を販売中のまま次版を試作できるように **商品ID・版・工程** ごとに記録する。候補を販売商品数に混ぜない。

| 確認軸 | 証拠と合格条件 |
|---|---|
| 企画・試作 | 全商品と全候補の増減・重複・除外理由、生成と検算の結果。保留は再開条件を持つ |
| 実データ・納品物 | 販売対象の実物、出典、版、添付・原稿・見本が一致。架空値、欠品、SHA不一致を検出し対象の販売準備検査を失敗にする |
| 実機・承認 | 実機別の確認結果、公開判断、承認された操作と対象版が分かる。未確認を別集計 |
| 販売・受取・導線 | 公開URLと反映日時、実際の受け渡しの確認状況、導線表示、復旧先。旧版の公開を次版の販売開始に数えない |
| 効果・採算 | 観測中、採算確認済み、改善中、停止、保留を分け、対象期間と根拠を示す |

既存の `products:rollout -- --check` は試作の検収。これとは別に、対象ID・版を指定できる販売準備検査を実装し、実ファイルを読み直して判定する。証跡だけでは合格にしない。正常例、架空列の混入、添付の差し替え、未承認、欠測、同じ版の再実行をテストする。欠落を意図的に入れたテストで検出できたことを確かめる。

```sh
npm run -s products:rollout -- --check
npm run -s products:ledger:test
npm run -s test:run --workspace @stats47/product-factory
npm run -s type-check --workspace @stats47/product-factory
npm run -s test --workspace apps/admin -- tests/unit/data-sales.test.ts tests/unit/strategy-gates.test.ts
npm run -s type-check --workspace apps/admin
npm run -s admin-ui:check
npm run -s check-datasets
git diff --check
```

変更先の追加検査と新しい販売準備検査も実行する。商品・候補別に件数、成果物の保管先、検査・未検証、販売中の版と次版、承認待ち、実売と採算の取得範囲、担当と再開条件を示す。コミット、PR、CI、本番の結果を分ける。分業・モデル・effort・使用量は確認できる範囲で1行。完了を宣言する前に実行可能な残件へ戻る。

## 実物を上書きしない照合

リポジトリ直下で実行。GitのHEADと手元の非公開成果を比較し、差異があれば終了コード1を返す。初回の差異は調査対象。差異を報告したまま、原因調査とほかの独立作業を続ける。非実データの一覧はテスト用候補を含むため、販売準備の合否はPHASE 21で別に判定する。通常は共通ルートを使う。`STATS47_CHECK_ROOT` を指定する場合は原稿を含む全件が揃った非公開ルートに限る。

```sh
node --input-type=module <<'NODE'
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim();
const base = path.dirname(git('rev-parse','--path-format=absolute','--git-common-dir'));
const root = path.resolve(process.env.STATS47_CHECK_ROOT || base);
const read = p => fs.readFileSync(path.join(root,p));
const hash = data => createHash('sha256').update(data).digest('hex');
const index = JSON.parse(read('.local/data-packs/_prototypes/index.json'));
const old = JSON.parse(git('show','HEAD:data/products/rollout-evidence.json'));
const byId = rows => new Map(rows.map(x => [x.subjectId,x]));
const now = byId(index.entries), before = byId(old.prototypes);
if (now.size !== index.entries.length || before.size !== old.prototypes.length || !now.size)
  throw Error('対象が空またはID重複');
const changed = new Set(), bad = [], diff = [], samples = [];
for (const id of new Set([...now.keys(),...before.keys()])) {
  const a = now.get(id), b = before.get(id);
  if (!a || !b) { bad.push(id+' 対象増減'); continue; }
  if (a.dataMode !== 'real') samples.push(id);
  try {
    const sha = hash(read(a.output));
    if (!a.passed || a.failures?.length || sha !== a.sha256) bad.push(id+' 生成記録と不一致');
    if (sha !== b.output.sha256 || a.output !== b.output.path || a.dataMode !== b.dataMode) {
      changed.add(a.output); diff.push(id);
    }
  } catch { bad.push(id+' 実体未確認'); }
}
for (const d of old.drafts) {
  try {
    const dir = path.dirname(d.lpNote.path);
    if (hash(Buffer.concat([read(d.lpNote.path),read(path.join(dir,'note.md'))])) !== d.lpNote.sha256 ||
        hash(read(d.promo.path)) !== d.promo.sha256) bad.push(d.productId+' 原稿差異');
  } catch { bad.push(d.productId+' 原稿未確認'); }
}
console.log({commit:git('rev-parse','--short','HEAD'),records:now.size,drafts:old.drafts.length,
  changedFiles:changed.size,changedIds:diff,nonReal:samples,issues:bad});
if (bad.length || diff.length) process.exitCode=1;
NODE
```
