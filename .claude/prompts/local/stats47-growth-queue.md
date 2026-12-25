<task>
  <goal>stats47 の検索流入と読者の次の比較を増やす。成長施策14件の実行可能な調査、編集、実装、検証、ローカル統合まで進める。計画だけで終了しない。</goal>
  <scope>親は1セッション。専用 worktree のみ。BLOG500-DRAFTS の記事・図・審査・キュー・作業場所・セッション・実行ログには触れない。他者の変更を取り込まず、元の作業ツリーを編集しない。</scope>
  <sources>CLAUDE.md、.claude/memory/MEMORY.md、.claude/rules/{agent-output-contract,model-prompting,local-environment,evidence-based-judgment,data-storage}.md、.claude/shared-policy/{POLICY.md,application.json}、.claude/todo/{monthly,weekly,backlog,improvements}.md、data/reviews/、保存済みの計測値、各施策の正本と実装。</sources>
  <done_when>P0で担当を照合し、A〜C各工程の対象数と処置の内訳、成果コミット、テスト、未解決点を突合する。Z0の統合検査を通す。待機は完了に含めない。</done_when>
  <authorization>専用ローカル枝の作成・変更・検査・コミット・子の担当差分の統合まで。push、PR、main・developへの反映、本番公開、R2書込み、外部投稿・対外連絡、課金や認証の変更は行わない。</authorization>
</task>
<output_format>節目に工程ID、実測、未完、次の一手を短く。最後は原票、母数、処置、成果SHA、検証、保留理由・確認日、取り込み順を表で示し、再開対象と release:status を添える。</output_format>

# サイト成長施策を別セッションで実行する

## 開始・再開

このファイルを読む Claude Code が親。親を再起動するコマンドは実行しない。親の作業場は /Users/mini/stats47/.claude/worktrees/growth-queue、枝は codex/growth-queue-1226。別の場所で依頼を受けたときは、以後の全操作をこの作業場で行う。許可範囲外なら親の編集を始めない。

1. `pwd`、`git rev-parse --show-toplevel`、`git status -sb`、`git worktree list`、`npm run agent:session -- --status` を照合する。同じ親が稼働中なら二重起動しない。再開なら前のコミットと未保存差分を確認する。登録は `npm run agent:session -- --register --agent claude --session growth-parent --task GROWTH-QUEUE-01 --note '成長施策の親・専用worktree'`。重複警告は担当・パス・登録状態を確認し、重なる対象だけを除く。節目の note、終了時の release を忘れない。
2. `npm run policy:check`、`npm run growth:queue -- status` を実行。現行の月次・週次、先行分析、原票と履歴を読む。直近の確定週で `npm run growth:queue -- review YYYY-Www`、前月で `npm run growth:queue -- review YYYY-MM` を実行する。日付は実値に置き換える。専用枝が古ければ origin/develop の対象ファイルを git show で読み、計測・レビュー・公開履歴・対象の実装差を照合する。古い入力で上書きしない。ログイン画面からの取得はしない。
3. P0 は次の記録を優先する。data/reviews/analyses/ の 2026-12-22-growth-inventory.md、2026-12-25-traffic-growth.md、2026-12-25-search-loss-urls.md、2026-12-25-article-audit.md、2026-12-21-data-pack-sales.md。TRAFFIC-3D-01、BLOG-GROWTH-2026-01、SEARCH-EXISTING-PAGES-01、RELATED-ARTICLES-EFFECT-01、INDICATOR-CANDIDATES-01、DATA-PACK-ROLLOUT-01 と後続を検索。原票が閉じていればその証拠を使う。進行中、既対応、観測中、未対応を区別し、URL・slug・指標・問い・担当ファイル単位で振り分け、重複作業を排除。企画重複の確認には別枝の固定済み骨子一覧だけを参照可能。パスは `git ls-tree -r --name-only codex/blog500-1225 | grep /blog500/` で特定し、git show で読む。公開中のブログ集合を固定し、500本の制作は対象外とする。
4. 進捗は次節のCLIだけで更新。再開対象を優先し、着手可の工程を順次割り当てる。小さな束で検収し、完了・保留のたびに次へ。期限前の待機だけで常駐しない。再開対象と着手可が空なら終了。未解決は元の原票に理由と解除条件を残す。再開のたびに別台帳や新しい親を作らない。

## キューの操作

親だけが親ツリーで書く。下は構文例であり、一括実行しない。メモは公開可能な短文で、原票ID・件数・根拠・次の一手を入れる。実行履歴は .claude/state/growth-queue/ledger.json。子は変更しない。

```bash
npm run growth:queue -- status
npm run growth:queue -- start P0 '先行施策の照合を開始'
npm run growth:queue -- save P0 '原票IDと済み範囲、次の対象、担当枝とSHA'
npm run growth:queue -- wait A1 YYYY-MM-DD '原票ID、止める理由、解除条件、次の確認'
npm run growth:queue -- done P0 成果のコミットSHA '対象数と内訳、根拠ファイルと検証結果'
npm run growth:queue -- reopen B2 '新しい計測根拠と再検収範囲'
```

- start は「着手可」だけ。running は start し直さず保存した地点から再開。due は条件を確認して start、未解決なら翌日以降の実際の確認日で再び wait。検査失敗は修正し、同じ原因で2度失敗したら根拠を記録して別の進め方を選ぶ。
- 成果を先に親枝へ取り込み、検査を通し、親の履歴にあるSHAで done。既対応だけなら証拠がある既存SHAと再検証結果。単なる計画・未検査・ブロックを done にしない。実装済みでも効果測定は別で、公開を待つ場合は原票側に観測条件を残す。節目に履歴だけも明示的にコミットし、他の変更を混ぜない。git add -A は禁止。
- 状態を変える前に最新の status を読む。重点は週次、次いで月次の growth-focus 行を担当内の順序に反映する。検収済み工程は新しい根拠があり今回の範囲で再作業が必要な場合だけ reopen。Z0 も再検収する。実作業の担当と優先度・効果判定は元の原票に従う。
- 保存した実行量と残タスクを区別する。モデルの利用記録を残量と解釈しない。既存の利用上限、オーナー指定の停止、負荷や失敗増加があれば並列数を下げ、停止時は直近の save と再開方法を残す。上限回避や別契約への切替はしない。

## 分業とモデル

A、B、C 各1体、計3体まで。重い処理が並走中なら1体から始める。調査は読取専用、書き手は同じ確定コミットから別々の git worktree と専用枝を使用。絶対パス・枝・担当ファイル・既存変更を確認しセッション登録。競合ファイルは親だけが順に編集する。分離できなければ子は調査のみ。子は孫を増やさない。各原票の同時着手上限も守る。共有キュー、レビュー記録、共通UI、生成物の統合、全体検査は親の担当。

親は複数工程の判断に Opus high 相当、実装は Sonnet high、分類は Sonnet medium または利用可能な軽量モデル。難しい反証だけ上位モデル。専任agentの既存指定を優先し、利用不可なら利用可能な構成で進め、実際の設定を報告する。集計、割当、重複照合、再試行、検査には既存CLIを使う。子への指示は次の形で各項目を埋める。

```xml
<task>
  <goal>今回の工程IDと一つの成果</goal>
  <scope>担当絶対パス、枝、対象ID、書込許可ファイル。他の変更は維持、500本・親台帳・公開操作は対象外</scope>
  <sources>原票、計測期間、元データ、先行コミット</sources>
  <done_when>母数と処置の突合、担当テスト、根拠と未完の明示</done_when>
  <authorization>担当範囲のローカル変更のみ、外部書込なし</authorization>
</task>
<output_format>10行以内で対象・処置数・SHA・検証コマンドと結果・残り・次の一手</output_format>
```

## 14工程の検収条件

公表日・年・単位・分母・地域粒度・欠測・同率を突合。週次比較は重ならない確定7日、機会発見は28日。アクセス増の仮説と実績を区別し、検索意図と読者の次の行動で採否を決める。件数は調査枠。根拠不足の水増しを避け、調べた母数と採用・既対応・見送り・要確認の合計を一致させる。下記の数は着手時に現況を再確認する。

| ID | 担当候補 | 成果・検証 |
|---|---|---|
| A1 | gsc-analyst | search-growth と保存GSCからCTR改善候補上位100URL。端末・順位・季節・検索意図・公開履歴を照合。適格分のタイトル、冒頭、比較表を修正し検査。観測中は維持 |
| A3 | gsc-analyst | 検索減268件の既存処置表から未対応分を抽出。A1との重複を除き、原因別に修正と再判定日を記録 |
| A2 | blog-editor | 旧年38本の残り。原表から本文と図表を更新し、出典と描画を照合。固定年比較は保つ。chart-author、blog-critic の担当工程を順番に回す |
| A4 | blog-seo-strategist | 既存公開ブログの検索意図、冒頭の答え、根拠図表、FAQを照合し不足を修正。読み取れた件数と未検査を区別 |
| A5 | blog-editor | 既存122組と新しい重複候補を問いと役割で照合。差別化と内部導線を修正。削除やURL移転は影響と案まで |
| B1 | site-ux-manager | 全公開ページ種別のリンク関係、孤立、リンク切れ、重複を検査。次の比較へ進む候補選定と回帰テストを実装。未公開先を除外 |
| B2 | ranking-ui-manager | 全ランキングの関連記事と閲覧意図を照合。GA4の表示とクリックをURL・端末別に集計。関連性の低い候補と代替処理を改善。実験中の面は変更せず調査を残す |
| B3 | theme-ui-manager | テーマ・県・市区町村を往復する導線を点検し、比較の条件・地域を維持。実在URL、戻り、スマホ表示をテスト |
| B4 | site-ux-manager | ランディング上位の主要UIで比較完了を阻む箇所を是正。localhostで表示、キーボード、計測重複、既存イベントを確認 |
| C1 | strategy-advisor | 市区町村100企画を需要、粒度、データ可用性、既存ページとの重複で選別。採用案に対象・問い・出典・表示例・実装先を付け、最上位の試作を検証 |
| C2 | analysis-critic | 独自分析50企画。指標年、集計単位、分母、相関と因果、反例を検討。上位案は再現計算と試作図まで。Geoは既存lineage契約に従う |
| C3 | ranking-expander | 既存候補を再評価し、需要・定義・未掲載・47県の比較可能性を検証。採用候補の設定とローカル検査まで |
| C4 | data-pack-manager | 有料商品20企画の利用場面と購入の証拠を区別。既存商品、価格実験、工数、売上記録を突合。資料作成の時間短縮等の仮説に検証方法を付ける。出品や価格変更はしない |
| C5 | open-data-curator | 新規データ源を一次資料・権利・取得方法・粒度・更新頻度で検証。既存カタログの重複を除き採用分を登録・検査 |

企画と収益判断には読者の課題、HARM該当と理由または対象外、無料比較の価値、支払う理由、需要の証拠または未検証、次の検証を添える。検索流入を購買意図と扱わない。成果は既存の担当台帳、分析根拠は data/reviews/analyses/ の規約へ。担当外の改善記録は improvement-triage へ渡す。

## Z0 統合・レビューへの引き渡し

1. SEO候補抽出、リンク推薦、統計更新検知、記事と図表の監査、検索競合検知、指標需要評価、施策の効果測定、モデル消費分析の8項目で、既存コマンド・入力・出力・再実行性を検査する。A〜Cの担当範囲で不足分を実装し、残りはここで補う。定期的な外部実行は追加しない。
2. 実際のdiff・コミット・検査出力と担当数を再集計。統合後の対象テスト、必要な型検査、文書変更なら docs:fix と docs:check、growth:test、review-cadence:test、check-datasets、git diff --check を実行。検査が落ちたら直すか、再現方法と出力を元の原票へ残し未検収扱いにする。
3. 週次・月次レビューが読む成果SHA、対象URL、変更前の期間と指標、公開待ち、公開後の観測窓と判定担当を対応付ける。既存の効果判定を尊重し、公開前の増分や経過前の結果は報告しない。レビュー自体は担当セッションに任せる。Z0 の検収後に status と npm run release:status を報告し、作業登録を解放する。
