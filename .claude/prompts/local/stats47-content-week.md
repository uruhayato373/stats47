<task>
  <goal>2026年12月30日23:59 JSTまでに、stats47の地域統計の空白を全件判定し、使えるものをすべて実装・検証して、許可済みの本番反映と実測まで進める。最初の4件で止めない。</goal>
  <scope>同月24〜30日の7日間。分析記録の§1〜4にある通常統計、ファイル、小地域・メッシュ、月次、旧系列、市区町村・県内、外部資料、GIS、調査、地域・テーマ・記事、配信・計測・更新処理の全範囲。広告設定、SNS投稿、商品制作は対象外。</scope>
  <sources>ルートのCLAUDE.md、data/reviews/analyses/2026-12-23-content-coverage.md、各原票の最新行、対象版の原典、Gitの台帳、R2の実体、本番URLと保存済みの計測。12/23の数は照合用で固定の正解ではない。</sources>
  <done_when>§8の全件検査で失敗0。全採用分が読者から利用可能で、証拠、差分更新、公開後の計測が結び付く。未処理・保留・未検証が一つでもあれば完全達成と報告しない。</done_when>
  <authorization>ローカルでの調査、可逆な実装、テスト、担当差分の分離まで。本書は本番・リモートへの書き込み許可を付与しない。依頼者の明示指示と対象範囲を照合して§7を実行する。未承認分も予行と公開準備まで進める。</authorization>
</task>
<output_format>日本語。初回は最初の作業を1文で伝えて実行。節目は完了数／母数、根拠、障害、次の操作を最大5行。終報は§8。計画の再提案で止まらない。</output_format>

# Claude Code 実装手順書　地域統計の全件展開

## 1　起動と再開

人がMacのターミナルから始める場合は次の初回コマンドを使える。**本書を読んでいるClaude Code自身は、以下の2コマンドを実行しない。** 既に対話中なら本書のパスと実行依頼を渡すだけでよい。

初回

```bash
cd /Users/mini/stats47 && "$HOME/.local/bin/claude" --name stats47-content-week --model sonnet --effort medium 'このリポジトリの .claude/prompts/local/stats47-content-week.md を実装指示として読み、既存の作業と照合して未完の工程から実行してください。'
```

同じ会話を再開する場合

```bash
cd /Users/mini/stats47 && "$HOME/.local/bin/claude" --resume stats47-content-week
```

再開時は「手順書の§1に従い、前回の証拠と現状の差分から続行してください」と伝える。会話履歴が大きい場合は、新規対話に本書のパス・担当枝・未完ID・直近の検査結果の場所だけ渡す。

起点は `/Users/mini/stats47`。起動した親が統合責任者。手順書と[分析記録](../../../data/reviews/analyses/2026-12-23-content-coverage.md)が未コミットなら元ツリーから読み、別worktreeで消えたと判断しない。初回は分析の§1・2・5を読み、個別調査は担当節だけを使う。日付は締切。先へ進める工程を翌日まで待たない。途中開始時は経過日数で完了扱いせず、期限を延ばさず未完から進む。

```bash
cd /Users/mini/stats47
date
git status -sb
git diff --cached --stat
git worktree list
npm run agent:session -- --status | sed -n '/^\[/,$p' | jq '[.[]|select(.active and (.released|not))|{task,sessionId,cwd,note}]'
npm run release:status
gh pr list --state open --json number,baseRefName,headRefName,title
gh run list --limit 15 --json databaseId,workflowName,headSha,status,conclusion
npm run backlog -- show INDICATOR-CANDIDATES-01 | tail -8
npm run backlog -- show MUNI-RANKING-EXPANSION-01 | tail -6
```

- 参照 [.claude/rules/model-prompting.md](../../rules/model-prompting.md)、[出力契約](../../rules/agent-output-contract.md)、[検証とセッション](../../rules/local-environment.md)、[ブランチ規約](../../rules/branch-workflow.md)。共通方針・適用方針と事業戦略§4.10を確認し `npm run policy:check`。今回の対象は指定済み。別の案件を選び直さない。
- 初回は同じ原票・実行中のCI・他人の変更と重ならないことを確認。親は共通台帳、登録先、生成物、公開操作を一元管理。担当が重なる場合は当該作業だけ合流待ちとし、競合しない分を進める。既存の修正・本番反映を再投入しない。
- 作業ごとに固有のセッション名を決める。親の例は `npm run agent:session -- --register --agent claude --session content-week-parent --task INDICATOR-CANDIDATES-01 --note '全件統合・作業場所・次の検査'`。45分以内の節目で同じ登録に短い進捗を添える。終了時に `npm run agent:session -- --release --session content-week-parent --note '実際の検証結果・証跡・残りの原票'`。子の作業登録は担当原票と別名で行う。
- 並列編集時は最新の検証済みdevelopを共通起点にし、担当別の既存枝を先に探す。初回だけ例として `git worktree add -b feat/content-week-city /tmp/stats47-content-week-city origin/develop`。既存枝を上書きしない。依存の導入は同時に走らせず、ルートとworkspaceのパッケージ解決を確認する。1つのツリーにつき書き手は1人。隔離できなければ読取だけ並列化する。
- 途中終了時は既存台帳、対象の原票、担当枝、CI結果に判定根拠を残す。再開は `git status -sb`、最新SHA・原票・CI・本番を照合し、最後に成功した工程の直後へ戻る。元ツリーへ無関係な差分を戻さない。自動で7日間動き続ける前提を置かない。

## 2　分担とトークン管理

親は通常 Sonnet / medium。自力で短時間に処理できる作業は子0。初期の独立した仕事だけ最大3人を並行し、合流後は空いた枠を次に回す。以下は同時に全員を起動する一覧ではない。

| 枠 | 最初に渡す担当と原票 | 書き込みの境界と次の担当 |
|---|---|---|
| A | ranking-expander、MUNI-RANKING-EXPANSION-01 | 市町村の判定と専用カタログ・テストを担当。必要な取得の変更は同じ枠でdata-ingesterに交代。県内差はMUNI-PREF-RANKING-EXPAND-01へ |
| B | estat-researcher、ESTAT-REGION-META-01 | 読取専任。通常・ファイル・小地域・月次のIDと取得仕様を抽出。調査結果を確定してから担当を交代し、data-ingesterが取得処理、ranking-expanderが県指標・SSDSを実装。Aとの同一ファイル所有禁止 |
| C | open-data-curator、OPENDATA-ARCHIVE-01 / OPENDATA-DEMAND-WAVE-01 | 外部の出典・権利・レシピ・採否のみ。次はgis-curatorがGISの版・権利、gis-pipeline-runnerが取得変換、geo-analysis-curatorが分析・保存則を順に担当。GEO-UNUSED-DATA-CONTENT-01を参照 |
| 空いた枠 | survey-curator、theme-designer、blog-editor | SURVEY-SPEC-EXPAND-01、BLOG-GROWTH-2026-01。調査、テーマ、記事を別の変更単位にする。記事本文と意味審査は既存スキルの担当を順に使用 |
| 親の直列工程 | ranking-publisher、snapshot-exporter、r2-publisher、devops-runner | §7で承認済みの操作だけ。役割の指定で同一操作を再委譲しない。計測はREGIONAL-AD-YIELD-01 |

- **コードで済ませる処理**　列挙、地域コード照合、差分、重複候補、年、単位、欠測率、HTTP、再試行、集計、採点はNode等で一括処理。表・指標・県・URLごとにAgentを呼ばない。コードの判定結果をモデルに再集計させない。
- **モデル選択**　実際のagent定義と利用可能な設定を優先。snapshot-exporter・r2-publisherは既定のHaikuを使い、対象を固定した処理に限る。Sonnet / mediumは仕様の決まった収集・照合、Sonnet / highは実装・意味審査。open-data-curator・article-writer・blog-criticのhighを維持。effort未指定時の継承を確認し、親を常時highやxhighにしない。分母・権利・空間処理の矛盾が通常手順で解けないときだけ、最小例と失敗証拠をOpus / highで一度検討。未解決なら原典や権利者の確認に戻す。使えないモデル・設定を仮定せず、恒久設定を変えない。
- **入出力**　子へは対象ID、必要なパス、差分、失敗分類ごとの代表最大3件を渡す。1回の依頼本文は原則1,200字以内、応答は8行以内。生の原表、ログ全文、前の会話、他担当の記録を展開しない。未処理IDは全件保存し、チャットには件数と参照だけ。同じ入力版・処理SHA・環境・検査なら既存の証拠を使う。外部の状態が変わった検査は取り直す。
- **実測**　日ごとに `npm run model-usage:collect` と `npm run model-usage:report` の既存記録から、分離可能な範囲でモデル・effort・トークン・再作業回数・合格件数を記録。合格1件当たりトークンと修正率を同種工程で比べ、反復をスクリプトへ移す。記録なしは未測定。計測のために全件を別モデルで再実行しない。

子への依頼は次を埋める。例はAの初回。各子が自分で追加の子を増やさないようにし、専任工程が必要なら親が空き枠へ渡す。

```xml
<task>
  <goal>先行4件の市町村公開条件を実測し、採用分の市カタログ変更と対象テストを実装する。</goal>
  <scope>担当worktreeの市町村カタログと専用テスト。共通registry、他の担当箇所、原票、リモートは変更しない。</scope>
  <sources>本書§4、分析§2、現在の4定義とcities.json、自治体マスタ、原表、既存の除外理由。</sources>
  <done_when>4件の判定、根拠、検査結果、採用分の生成結果、保留の解除条件がキーで辿れる。</done_when>
  <authorization>指定範囲のローカル編集・検査のみ。</authorization>
</task>
<output_format>日本語で最大8行。対象数、採用・統合・保留、変更パス、検査と証拠の場所、次の依存、最後に起票候補。原表は貼らない。</output_format>
```

## 3　7日間の進め方と全件検査の実装

[分析§5](../../../data/reviews/analyses/2026-12-23-content-coverage.md)の日別期限を使用。初日からA・B・Cを並行。24日に入口を固定、25日に市と原表一覧、26日に原表・外部の判定と早期公開、27日にGISと供給処理、28日に全件統合、29日に本番検収、30日に修正・再実測。承認や環境が必要な項目は初日にまとめて依頼し、回答に依存しない実装を続ける。

1. 初日の最初の2時間で全入力の列挙を開始し、取得日時、版、ページ数、総数、重複を除いたID集合、処理可能な件数、所要時間を記録する。取得中は確認済みページと残る範囲を分けて示す。取得失敗を空配列にせず、取得元が示す総数と末尾までの取得を照合。開始時点の各集合を固定し、その後に見つかった当該版の欠落は差分追加する。公表後の新版は更新処理へ。
2. 新しい巨大な手書き台帳は作らない。既存の監査・正規化・テストを読み、欠ける差分だけ既存の担当モジュールと隣接テストに加える。作業用出力は担当別の `/tmp/`。決定は分野別の既存台帳に保存。恒久的な項目が必要ならスキーマ・登録・参照検査を同時変更する。原本・観測値をGitへ入れない。
3. 監査では、出典ID、版、シートまたは層、項目、年、地域粒度、分母、分類条件で入力を識別。採否、理由、出力キー、正規URL、根拠、検査結果、解除条件を結合する。1入力から複数の掲載先、複数入力から1掲載先の両方を扱う。同型の一括判断は対象全IDへ規則が適用されることを検査。先頭数件を他の条件へ外挿しない。
4. 母集団ごとに「入力集合−判定集合」「判定集合−入力集合」「重複・矛盾」「採用した掲載先−本番検査合格先」「旧掲載先の説明のない消失」を出す。重複と欠落が同数、空の索引、一部欠損、未解決の転送、403、成功表示だけで値のないページを失敗にするテストを足す。
5. 残件÷実測処理速度に、最長の依存待ちと直列CI時間を加え、12/28統合・12/30検収に間に合うか半日ごとに計算。遅れたら同型の一括処理、取得結果の再利用、空いた枠への再配分を優先する。処理時間や承認が期限を左右するなら、その時点で不足数と必要な判断を伝える。保留や対象外へ付け替えて達成率を上げない。

## 4　Aの実装　市町村全国版から県内比較まで

### 最初にこの読取コマンドで再抽出

リポジトリルートで実行する。これはGit上の掲載フラグとの比較。本番サイトマップを別途全区画取得し、全国版は `/municipalities/ranking/<key>` のみ、県内版は末尾に5桁県コードが付くものと区別する。差があれば本番との差を先に報告する。

```bash
node --import tsx --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import * as cfg from './packages/data-configs/src/registry.ts'
import * as av from './packages/data-configs/scripts/build-estat-availability.ts'
import * as muni from './packages/data-configs/src/geo-scope/municipality-catalog.ts'
const read = path => JSON.parse(readFileSync('data/'+path+'.json','utf8'))
const { listAllMetrics } = cfg.default ?? cfg
const { collectTargets } = av.default ?? av
const { getMunicipalityMetricAvailability } = muni.default ?? muni
const live = new Set(read('content/pages/municipality-ranking').pages.filter(x=>x.published).map(x=>x.key))
const red = new Map(read('site/url-history/municipality-ranking-redirects').redirects.map(x=>[x.from,x.to]))
const target = new Map(collectTargets().filter(x=>x.level==='city').map(x=>[x.config.key,x.table]))
const active = listAllMetrics().filter(x=>x.isActive && x.entities.includes('city'))
const rows = active.filter(({key:k})=>!live.has(k)&&!live.has(red.get(k))).map(({key:k})=>({
  key:k, table:target.get(k)??null, status:getMunicipalityMetricAvailability(k).status
}))
const focus = new Set(['manufacturing-gross-value-added','manufacturing-value-added-ratio','wholesale-establishments','retail-employees'])
console.log(JSON.stringify({active:active.length,listed:live.size,gap:rows.length,
  target:rows.filter(x=>x.table).length,focus:rows.filter(x=>focus.has(x.key))}))
JS
```

12/23の実行結果は有効1,084、掲載727、統合10、差347、取込対象152。先行4件は全てunknown。再抽出したrowsを次の処理で使う場合は同一プロセスで渡すか、作業用JSONにだけ保存する。

1. 差の各キーに対して `https://storage.stats47.jp/app/stats/<key>/cities.json` のHEADを低並列で照合。200はGETしてJSONのキー、entityKind、行数、出典、地域・年度、重複、数値、単位を検査。12/23は200が138、取込対象で404が14、取込対象外で404が195。失敗時はレスポンスを区別して再試行し、直らない原因を残す。
2. 公開対象コードは `@stats47/area` の buildMunicipalityEntityPolicy と listPublishableMunicipalities で取得。政令市と行政区を重ねない。先行の製造2件は0004069480の製造業計、2023年の同じ1,669コードで万円→百万円と同表の分子÷分母×100を原値で確認。出荷額の別系列から率を作らない。小売C350302と卸売C350201は2021年各1,741。公表ゼロと秘匿を分離。C220715・C210714との機械接続は禁止。MUNI-SIZE-RANKING-01の1事業所当たりも期間と対象が一致する場合のみ計算。
3. `packages/data-configs/src/geo-scope/municipality-known-keys.ts` → `municipality-catalog.ts` → `apps/web/src/lib/url-policy.ts`・middleware・該当ルートを追う。unknown、unsupported、廃止、統合、値なしを分離。採用決定は `data/municipalities/catalog/` の metric-availability.json、ssds-expansion.json、housing-survey-expansion.json のうち実際に所有する1経路へ。themes.json等の関連テーマ、調査、自然な内部リンク、タイトル・年度を整合させる。自動で全件publishedにしたり、410判定だけを外したりしない。
4. 138の残りも全件処理する。404の14件は移動・国外・人口動態の軸と取得経路を直す。195件は0000010112・0000010212の市版を探し、対象都市限定ならその範囲で比較する。候補197項目の逆引きは重複を除き、標準財政規模は項目と既存の停止理由を照合。追加で見つかった採用分も同じ工程に流す。
5. 県内版の現行実装は全47県で各10自治体以上かつ最新年2010年以降の指標単位。既存561×47を回帰検査。残り166と新規市版は県別に評価する。一部の県だけが適合する場合は `MUNI-PREF-RANKING-EXPAND-01` の通り、検査済みの組だけを生成し、ルート、URL判定、サイトマップ、内部リンクを同じ集合から作る。9/10自治体、2009/2010年、欠測、既存561指標が落ちないテストを入れる。
6. 以下は採用判定と既知キーへの反映後に実行。下の4キーは全採用時の例。1件でも保留なら採用分だけに差し替え、空なら生成を呼ばない。以後は同じ形で対象をまとめる。

```bash
npm run validate:municipalities --workspace packages/data-configs
npm run muni:pref-waves:test
npm run muni:pref-waves -- --json
OUT=$(mktemp -d /tmp/stats47-content-city.XXXXXX)
KEYS=manufacturing-gross-value-added,manufacturing-value-added-ratio,wholesale-establishments,retail-employees
npm run generate:municipality-ranking --workspace packages/ranking -- --keys "$KEYS" --source-base https://storage.stats47.jp --output-root "$OUT" --concurrency 3
```

生成物は `packages/ranking/src/municipalities/build-municipality-snapshots.ts` の契約で検査。解説の要否と対象、itemとvalues、表示年、地域数、ランキング上位、欠測注記を照合する。新規で元データがローカルにしかない場合は既存のローカル配信経路をsource-baseに指定する。

## 5　BとCの実装　供給元を全件処理

### B　e-Stat

- [分析§3](../../../data/reviews/analyses/2026-12-23-content-coverage.md)の母集団を別々に再取得。既存の `.claude/scripts/estat/catalog.mjs` と `packages/estat-api/src/catalog/normalize.mjs` を利用する。通常getStatsListの全ページ、searchKind=2の全ページ、ファイル提供全ページを独立して比較。既存R2索引は保存版であり当日の全件証明には使わない。ファイルのtoukeiはURLのクエリから抽出し、順序とPC・スマホの重複に依存しない。
- 通常の約22.7万表をID・更新日で差分処理。判定済み42,433表は通常の一部と小地域の合計。短い県名、複合軸、産業コードと県コード、自治体と漁業地区、移動元・移動先を試験。通常表の保留158を解消する。ファイルは751コード、うち保存版DBとの差458に加え、共通293の独自年・付表も調べる。ファイル→シート→比較可能な項目の分母を記録。未読シートを除外に数えない。
- 同じ構成のExcel・CSVは見出し、対象地域、単位、注記、版の一致を検証して一括抽出。PDFは対象箇所と原典を照合する。母集団の違うものを結合しない。専用処理が要る表は代表のテストを先に用意。月次48調査と旧回も対象。月末残高や率を12か月分足さない。
- [ランキング拡充](../../skills/management/expand-rankings/SKILL.md)に従う。SSDSは候補891だけを見ず、生成454の統合、取下げ、同名除外、細分、保留をIDで突合。既存キーを優先。内訳は既存画面の切替へ。新規定義は `data/metrics/<key>.ts` に置き、yearFormat、分母、分子、citySource、対象年、極性、surveyId、出典・更新経路を整える。
- R2の検証済みの写しを読む権限がある環境で次を実行。取得不能時は承認済みのCIで同じ検査を行う。出力を空の成功として扱わない。catalog:pullは既存の保存先と他作業を確認し、同じ版は再取得しない。

```bash
npm run estat:catalog:pull
npm run estat:catalog:search -- 国勢調査 --collect-area 3
OUT=$(mktemp -d /tmp/stats47-content-estat.XXXXXX)
npm run estat:ssds-cities -- --out "$OUT/cities.csv"
npm run estat:ssds-observations -- --out "$OUT/ssds.json"
npm run estat:coverage -- --observations "$OUT/ssds.json" --out "$OUT/coverage"
npm run estat:catalog:test
npm run estat:ssds-level:check
npm run estat:ssds-year-format:check
npm run estat:ssds-exceptions:check
npm run estat:monthly:check
```

### C　外部統計、GIS

1. `data/open-data/` の提供元65、データ153、取得手順、保存記録、展開候補70、県別入口47と候補17をIDで結合。既存参照なし114は専用処理・別名まで調べる。計画12行は9指標の既存配置を実画面で検収。交通事故の旧系列を無断で置き換えない。出典ごとに取得・保存・商用利用・加工・公開・再配布を別々に記録する。
2. 医療情報ネット、都市モニタリングシート、一般廃棄物、道路点検、住宅、教育、気象、防災、農業・観光等を[調査先一覧](../../../data/reviews/analyses/2026-12-23-content-coverage.md)どおりに巡回。未登録の提供元も収録。初回10〜20件の後も全件完了まで進む。原本は許諾範囲で版を固定し、SHAと読み戻し、入力列、再現可能な変換、例外テストを揃える。大容量、鍵、取得不可の条件はOPENDATA-ARCHIVE-01を適用。秘密情報は出力しない。
3. 小地域7,535表は新しい区画453＋423と旧回6,659。境界版、分割、欠損、重複を照合。GISは `data/geo/ksj/` で候補・登録・公式URLを照合し、m1kr6の別名を除く54件と公式差8件、既存72件も対象にする。条件付き・非商用22件は許可範囲の確認や代替原典を先に検討。Web、解析、ダウンロードを別判定。
4. [Geo分析手順](../../skills/gis/build-geo-analysis/SKILL.md)と[標準](../../rules/geo-analysis-standards.md)で地区人口変化を先行。500m将来人口の2020→2050年を1km親区画と照合。国勢調査の実績と推計を混同しない。続いて分析§3の新しい問い・試作3件・既存記事5本の導線を扱う。入力版・補助層・決定的演算・県別途中値・除外・保存則・最終集計を同じURLから辿れるようにする。個別地点の安全や規制を推定しない。

```bash
npm run validate:open-data-catalog --workspace packages/data-configs
npm run open-data:test
npm run geo:rollout
npm run geo:audit-source-pages
npm run geo:build-district-change
npm run geo:audit-district-change
```

地区人口変化の監査は他の分析の合格根拠にならない。新しい演算ごとに小さな既知の入力で境界、重なり、欠損、合計を検証し、本番の全対象地域で保存則を再計算する。

## 6　掲載・導線・統合

- 市町村の出荷額・販売額→付加価値・卸売・小売→同じ県の比較→調査の順で相互に案内。子育て、食費、交通、医療、防災、行政、産業にも同じ原則を適用する。仕事の資料、家計、家族生活、健康のどの判断を助けるか明記。無料で比較・出典・限界を読めるようにする。購入需要は推定しない。
- 県の参照差2,819はHTML実リンクを再確認。調査175の掲載差5と代替文70、テーマと地域別の対象、市別84×23の既存選定、回答不足118問を全て追う。記事とGeoで既に回答があれば対応を補い、新規の問いには入力と検証可能な結論を結ぶ。慎重な8問は根拠と読者への影響を審査。既存の4型、記事の作成・意味審査・図表検査を守る。同じ統計を地域名だけ変えて量産しない。
- 親だけが統合する。契約・取得処理→手書き定義・台帳→派生物→Webとページ参照の順。生成物の競合は統合後の入力から再生成する。対象実装は既存テストに加え、元の不具合で失敗して修正後に通る回帰試験を付ける。テストを落としたまま進めず、直せなければ再現コマンドと出力を原票に残す。
- 次は統合時の確認。metrics:regen-derivedはcontent:syncを含む。変更入力が同じなら二重に実行しない。専用テストは各担当が行い、全体型検査は取り込み後に親が行う。文書変更時はdocs:fixの自動変更も読み、他人の変更を取り込まない。

```bash
npm run metrics:regen-derived
npm run validate:config --workspace packages/data-configs
npm run validate:years --workspace packages/data-configs
npm run validate:survey-master --workspace packages/data-configs
npm run validate:municipalities --workspace packages/data-configs
npm run check-datasets
npm run content-types:check
npm run issues:coverage
npm run type-check
npm run docs:fix
npm run docs:check
git diff --check
git status -sb
```

`npm run dev:web` で既存と新規の代表画面をスマホ・PCで確認。地域選択、年切替、欠測、検索、戻る、正規URL、出典、地図の途中集計を操作する。必要な対象テストは `packages/data-configs/src/geo-scope/__tests__/`、`apps/web/src/app/__tests__/sitemap-index-parity.test.ts`、`apps/web/src/__tests__/middleware.test.ts` と該当機能のテストを起点に選ぶ。

## 7　公開の依存順と失敗時の復旧

初日に `npm run release:status` と対象workflowの実ファイルを読む。12/23時点のPR #1482は状態を再取得。公開PR中のdevelopへのpush禁止。承認は依頼者の明示した対象・操作だけに適用し、承認済みの操作を再確認しない。不足分は対象キー、反映範囲、事前検査、復旧方法を添えて早期にまとめて求める。承認がなければローカル完了と公開未完を分ける。mainへのPR・マージ、R2書込、外部配信をこの手順書だけで実行しない。

1. **先行する定義を確認する。** main参照の取得処理は先にmainに載せる必要がある。12/26〜27の定例枠で、値がなくても公開されない形で必要な定義・取得コードを先行反映し、データと派生物の検査後に公開対象化する。二段階必要な項目を12/29の初回リリースに残さない。通常の本番反映は1日1回にまとめる。
2. **既存のCIを使い分ける。** 直前に対象SHA、checkout先、入力、関連run、`r2-write`実行中・待機中を確認。実行履歴、対象キー、権限が同じ処理を二重起動しない。成果物は許可されたCIだけから反映する。

| 対象 | 実行経路と注意 |
|---|---|
| 新規の県指標 | [ランキング公開](../../skills/db/publish-ranking/SKILL.md)の担当へ。developの定義変更で動く `ingest-new-metrics.yml` は対象条件のある新規県指標用。1〜50件ずつの取込、`sync-ranking-keys.yml`、生成された索引と対象SHAまで確認。取り込み途中の残りを最終欠損と誤認する場合は、対象別検査と最後の全件検査を分ける。全件検査を削除しない |
| 市町村の値が既にある | §4の公開判定と生成・検査が先。mainを読む `sync-snapshots.yml` の `only=municipality-ranking` は全掲載キーが対象。dry_run=trueは実行順を示すだけで生成検査ではない。反映範囲を確認。新キーを値のない状態で露出させない |
| 市町村の新規取込・更新 | `data-refresh.yml` の `snapshot_scope=municipality` は既知の公開キー1〜50件を要求する。未知キーを無理に渡さない。ソースの追加と先行生成が必要なら公開対象から独立した安全な準備経路を既存CIに実装・検証。公開前に本番が参照する値・item・索引が同じ版になる順序を決める |
| 外部資料 | `open-data-source-archive.yml` の対象版、`external-metric-ingest.yml` のmain上の対象処理と列挙キーを確認。dry_run=trueで対象と差分を検査。事故系列の上書き、無関係なデータの再取得は含めない |
| GIS | `geo-source-publish.yml` のidsとonlyを対象に限定。既定allのまま実行しない。`geo-analysis-publish.yml` は地区人口変化専用。apply=falseの結果と対象SHA、原典照合と保存則を確認してから許可済みの反映へ進む。読み戻し後にreadyへ昇格しcontent:syncと経路検査 |
| 地域・テーマ・記事 | 該当する派生データだけを更新する。県テンプレ変更時はarea-profileと公開HTMLも確認。[記事公開手順](../../skills/blog/publish-article/SKILL.md)に従い、原稿と図の対象版を照合する |

3. **本番を検査する。** CI後は `gh run view <run-id> --json headSha,status,conclusion,jobs` で成功・スキップを区別。公開済み市版は該当CIの全件検証がなければ `npm run verify:municipality-ranking --workspace packages/ranking`。全採用先を低並列GETし、200・正規URL・掲載方針・サイトマップ・出典・年・単位・代表値・件数を配信版と照合する。統合元は意図した転送先と最終200、既存の正規ページは意図しない410・500がないことを確認。
4. **戻し方。** 変更前のGit SHA、対象の出典版、配信キーと再生成方法を事前に確保する。値と年の不一致、欠測のゼロ化、権利未確認、保存則違反、既存ページの障害は該当単位の公開を停止。CI結果、R2、ISR、CDNを順に切り分ける。許可範囲内で直前の整合した定義・値・派生物を復元して再照合する。復元できない変更を先に流さない。一括削除や無差別なキャッシュ消去で対処しない。

## 8　12月30日の完了判定と報告

最終日は初日と同じ集合に対して§3の検査を再実行。次の全条件の論理積で判定する。各分野の分母を混ぜない。

- 取得元が示す全件とIDが一致し、取込未了・未読・未判定・証拠のない除外・未解除の保留が各0。公開対象外は理由と根拠があり、重複は実在する掲載先に対応する。
- 採用分の実装漏れ、数値・単位・地域・年・権利・保存則の不一致、公開・読戻し・導線の未検証、未解決の重大な回帰が各0。代表画面の目視だけで全件合格にしない。
- 同じ版で二度目に重複が増えず、新着・改訂・消失を識別できる。更新手順、再計算条件、公開日と初回確認日、比較対象群を記録した。
- 期限内の検収は利用可能性と計測準備まで。公開後7・14・28日の発見、登録、検索クリック、国内閲覧、回遊、費用を既存の週次記録で判定。未到来の結果は未観測と明記。GSC/GA4の管理画面に取得しに行かない。
- 原票は `npm run backlog -- search <語>` と `npm run backlog -- observe --id <ID> --note '<証拠・未解決・再開条件>'` で更新。作業用の一時出力を片付け、未統合の枝を消さない。最後に `npm run release:status` とセッション解放。

**終報の形式**　完全達成／未達と実測日時を冒頭に置く。次に「分野｜母数｜新規｜既存追加｜充足｜対象外｜保留｜未判定｜本番未検証｜証拠」。母数は入力単位。本番未検証は別列で内数とする。取得できず分母が決まらなければ不明と記載し未達とする。残る場合は該当ID、理由、解除に必要な操作、担当、再開位置を示す。最後に公開SHA・CI、モデル別利用量、公開後の測定日を短く記す。
