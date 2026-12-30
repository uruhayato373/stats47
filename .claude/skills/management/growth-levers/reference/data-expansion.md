# stats47 データ展開の工程別プロンプト

年末実行のデータ展開用付録。記載件数は過去の照合時点の手掛かり。既存の担当と実行結果を先に確認し、差分だけを処理する。親が必要な節だけを読む。例として、B は `sed -n '/^## B /,/^## C /p' ".claude/skills/management/growth-levers/reference/data-expansion.md"` で抽出できる。各担当には親が対象IDと権限を補った依頼を渡す。

## 共通 結果を残して次へ進む

- 統計コード、表ID、項目コード、地域粒度、年・版、分類条件、単位・分母を対応付け、既存keyと正規URLへ結ぶ。表、指標、掲載先、URLは別集計。掲載先は一つの指標から複数あってよい。重複、旧系列、改称、廃止、転送先、出典元が同じ派生値を先に照合する。
- 原表ごとに掲載済み、追加採用、既存へ統合、根拠付き見送り、保留、未判定を区別。採用分は定義、実値、掲載先、本番確認を別管理。既存の列挙値と生成器に合わせる。上書き用の独自台帳を作らない。大量の未判定は再現できる抽出条件、入力版、処理済みID、次の開始位置で残す。
- 禁止事項は欠損・秘匿のゼロ補完、県と市の混算、根拠のない年度・単位の推定、個別自治体だけのデータの全国比較、生成物の手修正。対象地域が限定されるなら対象を明示し、比較可能な範囲だけ扱う。
- 定義変更をまとめてから G の検査。失敗は修正か、出力と再現コマンドを既存カードへ記録。失敗した範囲の公開は進めない。判断の永続化は既存台帳と原票を使う。分析の保存が必要なら docs-vs-issues.md に従う。
- 節目の記録例は `npm run backlog -- observe --id INDICATOR-CANDIDATES-01 --note "入力版・対象ID範囲・件数・採否理由・検査結果・コミット・残り・次の1手"`。工程ごとに正しいIDに替え、同じ進捗を何度も書かない。担当重複なら統合担当に寄せる。45分以内に session 登録へ --note を追加して更新。作業終了前に `npm run release:status` を報告し、専用の一時ファイルを片付け、`npm run agent:session -- --release --session "$sid" --note "結果と再開先"`。新しい会話でも未処理だけを再開できる状態にする。

## A 起点を固定する

親が実行。git status --short --branch、git worktree list、npm run agent:session -- --status、git fetch origin develop main で現在地を確認。共有の作業場所は読取専用。専用worktreeがなければ origin/develop から別の feature ブランチを作る。再開時は既存の専用worktreeと未コミット差分を優先し、他人の差分を戻さない。新しい上流との差だけを点検する。依存はルートと対象workspace両方を確認し、共有のnode_modulesを書き換えない。
編集前に一意の固定IDを決め、`npm run agent:session -- --register --agent claude --session "$sid" --task INDICATOR-CANDIDATES-01 --note "対象と作業場所"`。以降のシェルでも同じIDを明示する。既に同一タスクが稼働中なら重複処理を避ける。
過去の分析は data/reviews/analyses/2026-12-18-regional-coverage.md の該当節、原票は npm run backlog -- show <ID> で必要部分だけ。annual.md へ移ったものも確認。上流と作業中の差、データ生成日時、本番サイトマップの分割一覧を照合。公開済みの再投入を防ぐ。前回値との差を短く示し、Bの一次資料確認まで同じ会話で進む。

## B 社会・人口統計体系の通常候補と市区町村版

原票は INDICATOR-CANDIDATES-01、RANKING-PREF-LEVEL-GAP-01、MUNI-RANKING-EXPANSION-01。親の初回確認は読み取りのみ。

```bash
node .claude/scripts/estat/build-expansion-queue.mjs --summary
node .claude/scripts/estat/build-expansion-queue.mjs --next 200
```

2本目の出力が多ければ集計だけを返す。引数なしは台帳を再生成する。data/estat/ の expansion-queue.json、expansion-audit.json、table-snapshots.json、ssds-level-exceptions/decisions.json、ssds-city-coverage/decisions.json をIDと版で結合。入力の更新が必要な場合のみ、読取権限のある環境で npm run estat:expansion-audit -- --proposals <専用一時パス> を使う。これは監査台帳を書き換える。読取専用の子には実行させない。古い監査や認証失敗を通過扱いにしない。

1. estat-researcher に A1501「－1歳人口」、J4206「医療費の地域差指数」、H6120「給油所数」の一次資料を絞って調べさせる。表・定義URL、対象、時点、単位、分母、3県の値、既存との違いを得る。最初の2件も自動採用しない。出典が決まった項目を ranking-expander へ渡す。
2. 消防12、地方公共団体コード2、新規学卒者6、文化財2の年・年度を同じ調査ごとに解く。既存7指標への波及を列挙し、年表示変更は別差分。既存の正しい系列を破壊しない。年の根拠は ssds-year-format/decisions.json へ既存形式で記録。
3. 市版だけの県版候補95件は、既存へ統合6、保留3、残る86件の47県が揃う最新年を再算出。うち別名重複の疑い2件は先に判定。過去年を掲載できる場合は終了年と説明を付す。新規keyを増やさず既存の cityMetricKey と citySource を守り、市の値が不変か比較する。
4. 逆方向の市版は卸売業事業所数、小売業事業所数、小売業従業者数、標準財政規模の4題材。C350201・C350202等のコード、標準財政規模の同名系列、対象年、自治体数、政令市と区の二重計上を点検。市の実値、出典、県と市の導線まで実装。
5. ranking-expander は /expand-rankings の現行手順を参照。採用根拠の揃った同系統から小さく試し、成立後は同条件の残りへ拡張。県版追加と新規生成を分ける。既存の例外を無断で解除しない。承認待ちを除いて G まで進める。

## C 外部統計と掲載先

OPENDATA-ARCHIVE-01、OPENDATA-DEMAND-WAVE-01。open-data-curator が data/open-data/{catalog,fetch,snapshots,expansion.json,prefecture-statistics} を datasetId で突合する。提供元ごとに商用利用、加工表示、再配布、取得方法、更新性、全国の収録状況、既存指標とGIS利用を記録。利用条件の証拠は公式URL、対象版、確認日とする。
- planned 10行は8指標のテーマ8件・県ページ2件。既存ランキングを再作成せず、target と metricKey で配置設定、公開画面の値、リンクを確認。education-culture、roads、freight-logistics、safety、civic-living、safety-living が起点。未反映分を F へ。
- blocked 22行は診療所・薬局の日曜フラグ、健診の分母、交通事故の現行系列との対応を一次資料で判定。既存系列の差し替えは独立した承認事項。rejected は根拠が変わった分だけ再検討。
- カタログ全体と取得レシピの差、skip理由、原本保存と正規化の実績、県統計ポータル由来候補を照合。気象、年金、介護、保育、医療、法人、不動産、国交省データ等も候補台帳から漏らさない。要申請、鍵不足、利用条件不明は分ける。秘密値を表示しない。原本の再取得前に既存の保存記録を使う。取得・変換を変えたら npm run open-data:test。外部保存は H。

## D 通常表、小地域・メッシュ、ファイル提供を広げる

ESTAT-REGION-META-01、ESTAT-TABLE-SNAPSHOTS-01。estat-researcher が地域軸、data-ingester が取込可能性を担当。通常DB、searchKind=2、ファイル提供を別母集団で集計。月次カタログの manifest・更新・隔離・rejudgeRows と、既存設定の主出典・補助・別表・派生を照合。先に既存スクリプトとキャッシュの有無を調べ、費用の大きい全表の値取得はしない。
- 旧調査の地域名を含む34,879表は再判定の入口。通常一覧全体から追加・更新・未判定を拾う。regionStatus、軸名、コードと名称、年の共通性を検査。産業コードの一致だけで県としない。複合軸、移動前後、港、本所所在地も別判定。0004065579・0004065580、0004069480、0004044331を回帰例にする。
- 小地域は行政境界・調査年・メッシュ区画を統合して既存GISと照合。ファイル限定は統計コードから表・シートへ下りる。県エネルギー、介護保険、学校図書館、行政投資、車両数などで抽出を先に試す。表題だけで採否を確定しない。
- 統計コード単位で同型表を機械処理。抽出に不足がある場合は既存コマンドに最小の差分と回帰テストを加える。npm run estat:catalog:test。失敗数・未処理範囲を残し、成功分は F・G へ。調査ごとの合計が母集団と一致するまで繰り返す。

## E 地図の既存資産と未利用データ

GEO-UNUSED-DATA-CONTENT-01、GEO-KML-RIGHTS-01、GEO-YEAREND-2026-01。gis-curator が data/geo の候補・取得版・利用条件・掲載先を照合。公開済み50種は再配信しない。A31a の北海道以外は管理者と対象版ごとの条件を確認。閲覧とKML配布の許可を区別する。旧版削除はこの依頼の範囲外。
geo-analysis-curator は未利用の医療圏、人口、土地利用等と既存の分析を突合。計算入力、補助レイヤー、空間演算、県別途中結果、保存則、最終集計と正規URLを追えること。既存計画外の地図や新機能は案と根拠まで。許可済みの範囲だけ gis-pipeline-runner が扱う。

## F 細分項目とサイトへの配置

SSDS-DEMAND-BATCH-01、SURVEY-SPEC-EXPAND-01。ranking-expander が細分候補を元指標、年、性別、年齢、業種、分類軸でまとめる。既存系列に足せる年、内訳で見せる項目、比較対象や分母が異なる独立指標、重複、保留を分類。計測待ちで検査済みSSDSを一律停止しない。単純な組合せで重複URLを量産しない。
調査の定義と出典は survey-curator、テーマは theme-designer、県データブックは area-databook-designer、地域の導線は site-ux-manager の担当境界に従う。関係する担当だけ順に使う。実際の表示箇所、年、単位、リンクを代表例と共通テンプレートの検査で確認。県内版561指標は再公開せず、MUNI-PREF-RANKING-WAVES-01 と MUNI-PREF-RANKING-EXPAND-01 で未掲載の組、登録状況、CPUの記録を分ける。ログインのいる指標は保存済み data/ を読む。

## G ローカル検証と統合準備

指標定義変更時の例。実行時の scripts と規約に合わせ、対象外は省く。生成は一人が変更をまとめて実行する。

```bash
npm run metrics:regen-derived
npm run validate:config --workspace=@stats47/data-configs
npm run validate:years --workspace=@stats47/data-configs
npm run estat:ssds-level:check
npm run estat:ssds-exceptions:check
npm run estat:ssds-year-format:check
npm run estat:ssds-level:test
npm run type-check --workspace=@stats47/data-configs
git diff --check
```

対応する取込経路なら実在の対象キーだけ `npx tsx packages/data-configs/scripts/page-data-batch.ts --metric "$key" --dry-run`。これは取得を伴う。外部ファイルとGISには個別の検査を選ぶ。対象全件の最新年、欠損・全県ゼロ、重複、単位、分母、桁、3県の原値、出典、既存データの不変条件を表単位で検証。変更規模に応じて関連テスト・型検査・文書検査を選ぶ。取り込み後の全体型検査と公開前検査は規約どおり。生成物の手編集、git add -A、他人の差分の取り込みを避ける。対象ファイルだけローカルコミット。
公開候補は変更SHA・対象key・既存データへの影響・想定する自動処理・差し戻し手順・他案件の混在を示す。許可を待つ間は独立作業を進める。

## H 許可された段階だけ実行する

1. 許可前は読み取りだけ。ranking-publisher の最新定義と .github/workflows/ingest-new-metrics.yml を照合。develop と main 全差分に含まれる自動取込対象を提示。開いたリリースPRがあれば develop へ push しない。
2. 統合承認後に devops-runner がブランチ規約に従い統合。新規県指標のうち対象となるものは develop push 後の ingest-new-metrics、data-refresh、sync-ranking-keys の順に、該当SHA・対象key・run ID・成否を追う。既に値のある指標、市版、外部統計、GISは別経路。既存値の再取得や追加のR2書込みは承認範囲を確認。重複起動しない。
3. ranking-publisher が R2の観測値、item、配信用values、KNOWN、sitemap、転送・GONE、OGPを照合。現行の生成対象外のINDEXABLEを手で追加しない。失敗分と未実測を残す。mainとの差分全体と最新SHAを提示し、本番承認がある場合のみPR・CI・マージ・デプロイ。原則1日1回。
4. 公開後、対象の全URLを低並列のHTTP検査で確認。Googlebot UA、リダイレクト前の状態、canonical、サイトマップ、年・値・出典を照合。テーマ・地域は該当の表示と導線を確認。失敗時は対象だけを切り分け、追加書込みを勝手に行わない。公開と検索登録は別集計。
5. RANKING-AI-CONTENT-NEW-KEYS-01 は公開後の別作業。missing と stale-year を再集計。許可前は試行候補と見積もりだけ。予算内で ranking-content-author、ranking-content-critic、audit-ai-content.mjs を順に使う。公開は別承認。検索・回遊の計測は保存済みの確定期間を使い、未観測をゼロにしない。
