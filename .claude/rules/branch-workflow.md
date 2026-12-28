---
paths:
  - ".github/**"
  - ".husky/**"
  - ".claude/skills/{dev/deploy,db/publish-ranking,db/sync-snapshots,db/push-r2,blog/publish-bulk-articles}/**"
  - ".claude/agents/{r2-publisher,devops-runner,ranking-publisher,data-ingester}.md"
---
# ブランチ運用ルール

## フロー

```
feature/* ──(直 merge)──▶ develop ──(PR + CI)──▶ main（デプロイ）
```

PR は **develop → main の 1 段階のみ**。feature/* → develop は直 merge で可 (個人開発、self-review 前提)。

## 待ち時間を増やさない運用 (2026-11-06 実測)

push から本番まで約 40 分 (PR 検査 11.7 分・デプロイ 22.4 分・反映後の確認 6.3 分。中央値)。リポジトリは PUBLIC で Actions の分数は課金されないので、短縮の価値は実行分数ではなく**人が待つ時間**で測る。

- **develop→main の PR は、オーナーが出すと決めてから開く。** 開いている間の push は実行中の検査を cancel する (2026-11-05〜06 に 34 run 中 21 run、平均 7.7 分。確認できた 22 件はすべてセッションの push で、bot ではない)。開いたあとは merge まで develop へ push しない。作業はブランチに溜める。
- **本番に効く変更と運用の変更を分ける。** 急ぐ本番の変更を、管理画面やルールの大きな変更と同じ PR に載せない。
- **push の前に `.husky/pre-push` が関係するテストを走らせる。** 全件は CI が持つ。

### デプロイの要否

main への push は `deploy-workers.yml` の `scope` job が差分から判定する (`packages/ops/src/ci/plan-deploy-scope.mjs`)。本番に関係しないと確かめたパスだけの push は Deploy job を skip する。一覧に無いパスと、差分を読めないときは必ずデプロイする。手動実行は常にデプロイする。

- skip でも workflow は success で終わるので、`workflow_run` で続く Post-Deploy Smoke などは動く。
- 一覧へ足す前に、Worker の build の import と Deploy job の生成工程が読まないことを確かめる。Worker は実行時に git のファイルを読めない。
- 指標の入力を変えていない PR は Build Check の指標生成 (実測 4.2 分) を省く。判定は同じファイルの `needsMetricMetadata`。
- 効果の実測 (2026-12-22・CI-LEAD-TIME-01): 本番に関係しない push の Deploy job の skip は run 48940726219 (12-12)、本番に効く push は 11-13〜21 の 4 回すべて Deploy 成功。PR の Build Check は指標生成なしで中央値 6.35 分 (3 件)・ありで 11.3 分。PR 検査の cancel は 69/135=51% (前は 21/34=62%) で、うち 38 件は Static Gates の失敗による自動停止。

### 手順を足す前に削る

規律を足すときは、同じ差分で不要になった手順を消す。2026-11-06 に消したもの:

- `/deploy` の手元の型検査・ESLint・全テスト (CI と重複)、DB とローカル R2 ミラーの確認 (廃止済み)、feature ブランチ化の必須化。
- `deploy-workers.yml` の improvement-log の自動追記 2 工程。書く先の移動に追従せず、2026-09 以降の自動コミットは 0 件だった。

### 変えないと判断したもの

- **Deploy の snapshot 工程**: 毎回実行は DEPLOY-METRIC-RELEASE-TIMEOUT-01 の再発防止。送信は中身の差分だけで、指標の変更が無ければ 0〜10 件で終わる。4,000 件台の回は実際に中身が変わっている。
- **develop gate と PR の検査の重複**: 並列に走るので待ち時間は増えず、PUBLIC なので分数の費用も無い。
- **Post-Deploy Smoke**: Playwright のブラウザ確認で、Deploy 内の curl の確認とは別物。本番への反映は Deploy to Production の時点で終わっていて、後続は誰も待たない。

## 実行環境による差分 (web / クラウド)

`gh` CLI と GitHub Actions の起動可否が環境で異なる。混同すると「dispatch できるはず」と誤認する (2026-06-02 発生)。

- **ローカル**: `gh` あり・任意ブランチ push 可・`gh workflow run` で dispatch 可。
- **Claude Code on the web / クラウド**: `gh` 無し・push 先制限あり・**連携トークンに `actions:write` が無く workflow dispatch 不可 (403)**。PR 操作は GitHub MCP ツールで行う。**R2 公開 (記事・広告) は workflow_dispatch ではなく push トリガーに委ねる** (`blog-auto-publish.yml` / `publish-affiliate-ads.yml` は develop への該当ファイル push で自動発火)。
  **dispatch でしか起動できない workflow は `workflow-dispatch-proxy.yml` で代理実行する** — `data/workflow-dispatch-requests.json` を develop に push すると CI が `gh workflow run` する (CI 内の `GITHUB_TOKEN` は `actions:write` を持てる)。allowlist 制で、request は成否によらず自動消費される。★`requestedAt` を毎回更新すること (paths フィルタは diff で判定するので同内容の再 push は発火しない)。
- 詳細・判定表・データ公開経路は `.claude/skills/dev/deploy/SKILL.md` の「実行環境の判定」「データ公開」を参照。

> **データ公開は develop 経由**: `blog-auto-publish.yml` / `publish-affiliate-ads.yml` / `publish-blog.yml` は **develop を checkout** する。feature を main へ直接 squash しただけだと記事/広告が develop に乗らず公開されない。記事を含むデプロイは必ず develop を経由させる (feature → develop で公開発火 → develop → main の PR でコードデプロイ)。

### `[skip ci]` の commit-back がヘッドになると PR に check が 1 つも付かない

CI が develop へ書き戻す commit は `[skip ci]` を持つ。**それが develop の HEAD になった状態で
develop→main の PR を開く / 既に開いていると、その commit を head に持つ PR に check が
1 つも付かず、status は pending のまま永久に止まる** (workflow が走らないので「まだ実行中」と
区別が付かない)。

実際に踏んだ経路は 2 つあり、どちらも「data 系の作業をしてから PR を出す」流れで起きる:

| commit-back の出所 | いつ HEAD になるか |
|---|---|
| `workflow-dispatch-proxy.yml` の request 消費 | proxy で sync-snapshots 等を代理起動した直後 (PR #733) |
| `blog-auto-publish.yml` の contents/blog outbox 掃除 | 記事を公開した直後 (PR #734)。記事を公開してすぐリリースの PR を開くと必ずこの形になる (PR #1337・2026-12-10。6 件は pass で必須の Code Quality Check だけが付かず BLOCKED。後続の実コミットの push で解消) |
| 週次のキーワード観測の記録 (`chore(seo): record seven-day keyword observations`) | PR を開いた後に自動で積まれ、開いている PR の先頭を奪う (PR #1147・2026-10-18。auto-merge が BLOCKED のまま止まった)。`seo-keyword-cycle-daily.yml` 自体を変えて develop へ push しても、その push で動いて先頭を奪う (PR #1215・2026-11-04)。この workflow を変えるときは、後続の実コミットを続けて push する。デプロイの完了でも動くので、続けて次のリリースの枝を切ると先頭がこの記録になる (PR #1485・2026-12-23)。枝を切る前に先頭のメッセージを見る |
| AI 解説の公開後の掃除 (`chore(ai-content): remove published staging from outbox`) | 公開の workflow が develop へ書き戻し、開いている PR の先頭を奪う (最初の実例は、2026-12-28 に撤去した日次生成の書き戻し。PR #1282・2026-11-17。checks は全件 pass なのに先頭の SHA に必須の Code Quality Check が無く BLOCKED。手の dispatch は success でも解けず、後続の実コミットの push で解消。2026-11-19 の PR #1288 では、同じ生成の後に続く outbox の掃除 (`chore(ai-content): remove published staging from outbox`) が先頭を奪い、同じく BLOCKED になった) |
| Cloudflare の日次利用量の記録 (`chore(metrics): cloudflare daily usage`) | 日次の定期実行が develop へ書き戻し、開いている PR の先頭を奪う (PR #1332・2026-12-08。CI の 6 件は通ったが必須の Code Quality Check が付かず BLOCKED。後続の実コミットの push で解消) |
| 認証付き計測の記録 (`chore(metrics): authenticated measurement status`) | 土曜の週次の取得と `auth:recover` が記録を develop へ書き戻し、開いている PR の先頭を奪う (CI の `authenticated-measurement.yml` は撤去済み) (PR #1161・2026-10-20。checks は全件 pass なのに必須の Code Quality Check が走らず BLOCKED。この workflow は同日に撤去した) |

**自動の手当て (2026-10-20〜12-03。下の CI-PR-TARGET-BLOCKED-01 で外した)**: `pr-skip-ci-head-guard.yml` が `pull_request_target` (これは `[skip ci]` で止まらない) で PR の更新を受け、先頭コミットが `[skip ci]` 系なら `pr-quality-check.yml` を `workflow_dispatch` で develop に起動する (PR 番号と base SHA を inputs で渡す。GITHUB_TOKEN でも workflow_dispatch は run を作れる)。必須チェック「Code Quality Check」が先頭の SHA に付くので、手で push し直す必要は無い。`pull_request_target` は main の定義で動くので、**この見張り役は main にマージされてから効く**。契約テストは `pr-skip-ci-head-guard.test.cjs`。仕様の出典: [Skipping workflow runs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs)・[GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token) (2026-10-20 確認)。

**`[skip ci]` の無い bot コミットが先頭のとき (2026-10-25〜)**: CI が `GITHUB_TOKEN` で push した記録コミットが先頭になると、`pull_request` の品質チェックは「承認待ち (`action_required`)」で作られて実行されず、`pull_request_target` の run は作られない ([Triggering a workflow](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)、2026-10-25 確認。同日 PR #1176 で先頭 `569a88c44` の GSC 日次記録が止めた)。同じ見張り役が `workflow_run` で品質チェックの承認待ち完了を受け、それが open な develop→main PR の先頭なら `pr-quality-check.yml` を `workflow_dispatch` で起動し直す。これも main の定義で動くので main マージ後に効く。効く前に止まったら、承認待ちの run を `gh api -X POST repos/uruhayato373/stats47/actions/runs/<id>/approve` で承認する。

**先頭が skip 指定の記録コミットのときの起動し直し (2026-12-17〜・カード CI-SKIPCI-HEAD-BLOCKS-PR-01・オーナー判断 2026-11-30「同じ head で必須検査を再起動」)**: `pull_request_target` を外したあとは、先頭が skip 指定だと `pull_request` の run が作られず、承認待ちの `workflow_run` も出ないので、必須チェックが付かない。そこで `pr-skip-ci-head-guard.yml` の job `redispatch-skip-ci-head` が、skip 指定の記録コミットを `git push` する workflow (`[skip ci]` と `git push` を持つ workflow。一覧は同ファイルの `workflow_run.workflows` で、契約テストが実物と一致を固定する) の完了を `workflow_run` で受ける。open な develop→main PR の先頭のメッセージが skip 指定で、かつ先頭の SHA に `pr-quality-check.yml` の run が 1 本も無いときだけ、承認待ちと同じ `workflow_dispatch` で品質チェックを起動する。権限は `actions: write`・`contents: read`・`pull-requests: read` のまま。**未確認 (実 CI)**: ① GITHUB_TOKEN の push を書いた workflow の完了が `workflow_run` を起こすこと ② `workflow_dispatch` の run の check が PR の先頭に付いて BLOCKED が外れること ③ `runs?head_sha=` の絞り込み。main に入るまで効かず (workflow_run は main の定義で動く)、次に記録コミットが PR の先頭を奪った時に実測する。新しい記録 workflow を足したら一覧にも足す (足し忘れは契約テストが落とす)。

**見張り役が効かないときの対処**: PR 作成後に `get_check_runs` が 0 件なら、まず develop の HEAD が `[skip ci]` かを疑う
(`git log --oneline -1 origin/develop`)。**後続の実コミットを push すれば CI が発火する**。
空コミットで済ませず、その時点で残っている本来の作業 (規約の追記・是正など) を載せるとよい。

**手で dispatch しても PR は通らないことがある (2026-10-26 PR #1183 で実測)**: 本番デプロイの完了を受けた
キーワード観測の記録 (`[skip ci]`・`GITHUB_TOKEN` で push) が開いている PR の先頭を奪った。`GITHUB_TOKEN` の push は
`pull_request_target` も作らないので見張り役は動かない。見張り役と同じ引数で `pr-quality-check.yml` を手で dispatch すると、
先頭の SHA に Code Quality Check が success で付いたが、PR の `statusCheckRollup` には入らず `mergeStateStatus` は BLOCKED のままだった。
このときは dispatch で待たず、上の手順どおり後続の実コミットを push する。

**マージコミットの本文に skip 指定が入ると本番デプロイが起動しない (2026-11-14〜12-03 の自動の手当て。今は squash の設定で防ぐ。下の節)**: squash マージの既定の本文は取り込んだコミットの件名を並べるので、develop に CI の記録コミット (`[skip ci]` 付き) が 1 つでもあると、main に入る squash コミットの本文に skip 指定が入る。GitHub は push のコミットメッセージのどこにあっても skip 指定を拾い、skip 指定が効くのは `push` と `pull_request` だけである ([Skipping workflow runs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs)、2026-11-14 確認)。2026-11-13 に PR #1257 の squash `bd6f1bb35` で main への push の run が 1 本も作られず、`deploy-workers.yml` を手で起動して出した。`.husky/commit-msg` はローカルのコミットだけを見るので、GitHub が作る本文は止められない。記録コミットの skip 指定は develop での無駄な run を止める正当な用途なので外さず、`pr-skip-ci-head-guard.yml` の job `deploy-after-skip-ci-merge` が PR の `closed` (merged) を `pull_request_target` で受け、マージコミット (`merge_commit_sha`) の本文に skip 指定があるときだけ `deploy-workers.yml` を `workflow_dispatch` で main に起動する。skip 指定が無いマージでは push のデプロイが走るので何もせず、二重にはならない。`workflow_dispatch` のデプロイは「デプロイの要否」の範囲の判定を通らず必ずデプロイし、main への push で動くほかの workflow (`security-scan.yml` など) は起動し直さない。契約テストは `pr-skip-ci-head-guard.test.cjs` (見張り役の step を、gh の呼び出しを記録するだけのコマンドに差し替えて実際に動かす)。これも main の定義で動く。2026-11-20 の PR #1289 のマージ (本文に skip 指定 36 個) で、手を触れずにデプロイが起動したことを観測した (run 44671168001)。**ただし、この形で起動したデプロイのあとは Post-Deploy Smoke が自動で走らない** (GITHUB_TOKEN のイベントは `workflow_run` を起こさない。カード RELEASE-SQUASH-SKIP-TOKEN-01)。2026-11-20 に `deploy-workers.yml` の job `post-deploy-smoke` が、見張りの起動したデプロイのあとだけ Post-Deploy Smoke を `workflow_dispatch` で起動する形にした。2026-11-21 の PR #1290 のマージで、見張りの起動したデプロイ (run 44868373784) のあとにこの job が Post-Deploy Smoke (run 44869553869) を起動したことを観測した。マージ後は `gh run list --workflow deploy-workers.yml --branch main --limit 3` でデプロイの run ができたことを確かめ、無ければ `gh workflow run deploy-workers.yml --ref main` で起動する。

**2026-12-03 に見張り役の `pull_request_target` の job を外した (カード CI-PR-TARGET-BLOCKED-01)**: GitHub が公開リポジトリで `pull_request_target` を既定で止める方針を 2026-12-02 から強制し ([Securely using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target#default-policy-for-pull_request_target)、2026-12-03 確認)、PR #1323 の見張りの run は 3 回とも startup_failure になった。代わりに、リポジトリの squash の設定を「件名 = PR の題名・本文 = PR の説明」(`squash_merge_commit_title=PR_TITLE`・`squash_merge_commit_message=PR_BODY`) に変え、取り込んだコミットの件名がマージコミットに入らないようにした (2026-12-03 オーナー指示)。そのうえで、動かなくなった 2 job (先頭が skip 指定のときの品質チェックの起動し直し・マージコミットの skip 指定でのデプロイの起動) と、見張りが起動したデプロイのあとだけ Post-Deploy Smoke を起動していた `deploy-workers.yml` の job `post-deploy-smoke` を外した (オーナー指示)。残る見張り役は `workflow_run` の承認待ちの起動し直しだけ。**develop→main の PR の題名と説明に skip 指定を書かない。** 書くとマージコミットが push の run を止め、デプロイが起動しない。先頭が skip 指定で PR に必須チェックが付かないときは、上の「見張り役が効かないときの対処」のとおり後続の実コミットを push する。マージ後に `gh run list --workflow deploy-workers.yml --branch main --limit 3` でデプロイの run ができたかを確かめる手順は残す。

#### 3,000 ファイルを超える取り込みでは `paths` の workflow が動かないことがある

GitHub の `paths` は差分の先頭 3,000 ファイルだけを見る。2026-12-26 の PR #1508 (5,637 ファイル) では `data/metrics` の変更で動くはずの `ingest-new-metrics.yml` が起動しなかった。これを超える差分を develop・main へ入れたら、`paths` を持つ workflow の run ができたかを確かめ、無いものは手で起動する。PR の検査の範囲とデプロイの要否は `git diff` で決めるので影響を受けない。

#### commit 件名にトークンを書かない

GitHub は **commit メッセージ内のどこにあっても** skip トークン (`[skip ci]` / `[ci skip]` /
`[no ci]` / `***NO_CI***`) を拾う。件名の一部として引用したつもりでも run は作られない。

上の罠を文書化する commit の件名にトークンを引用した結果、**その commit 自身が CI を止め**、
PR の check が 0 件のままになった。**判定は ref の HEAD commit に対して行われるので、
PR を close→reopen しても同じ HEAD が読まれて発火しない** — 「reopen すれば直る」は効かない。

トークンに言及するときは件名を避け、本文でもバッククォートではなく `skip-ci` のような
別表記にする (バッククォートは GitHub のスキャナに対して無力)。

**★2026-08-20 に同じ事故が 2 回目。機械で止めるようにした。**
この節を**読んだ直後の** commit で件名にトークンを引用し、push した 6 commit に対して
run が 0 件になった。2 回とも「トークンを話題にする commit」で起きており、
**文章で注意を促すだけでは防げない**ことが実測で分かった。

`.husky/commit-msg` → `.claude/scripts/lib/check-commit-message.cjs` が
`[skip ci]` / `[ci skip]` / `[no ci]` / `[skip actions]` / `***NO_CI***` と
その表記ゆれ (アンダースコア・ハイフン・大小文字) を拒否する。

意図的に skip したいときは `--no-verify` ではなく本文に理由を宣言する:

```
ALLOW-SKIP-CI: 生成物のみで検査対象の変更が無いため
```

grep で追える監査可能な逃げ道で、うっかりでは書けない (理由が空だと通らない)。

**cron の commit-back は壊れない。** フックは `$CI` が立っていれば素通りする。
2026-08-20 時点では husky が依存に無く CI で `core.hooksPath` も設定されないため
そもそも発火しないが (実測)、将来 husky を導入したときに
`[skip ci]` を**正当に**使う cron を壊さないよう明示的に抜けている。

## 共有の作業ツリーでのコミット

Claude と Codex が 1 つの作業ツリーを使うと、索引 (`git add` の載せ先) も 1 つになる。パスを書かない `git commit` は、別の作業者が載せたファイルまで自分のコミットに入れる
(2026-12-16 の 6711746ab。別の作業者の 9 ファイルが混ざり、16 秒後に作り直した)。

- コミットは `git commit -m "…" -- <パス>` と書く。`pre-bash-safety.js` は、同じコマンドで名指ししていないファイルが索引に載っているときのコミットを止め、その一覧を返す。
- 稼働中の表示 (`agent:session -- --status`) は 45 分より前の活動を出さない。表示が空でも、索引に残った変更は別の作業者のものかもしれない。
- 止まるのは Claude のコマンドだけ。フックを持たない Codex の端末と人の操作には効かないので、長い作業は worktree を分ける。

## ルール

- **feature/***: 機能ブランチ。develop から分岐し、ローカルで `git merge --no-ff feature/<name>` で develop に取り込む。マージ後は削除。PR は不要 (作っても良いが、feature ブランチへの push では CI は走らない)。**develop に push した時点で `develop-quality-gate.yml` の高速 3 ゲートが走る** (下記)
- **develop**: 統合ブランチ。feature/* からの直 merge を受ける。`git push origin develop` で remote に反映。**develop 直接 commit は推奨されないが禁止ではない** (短い chore は許容)
- **main**: 本番デプロイブランチ。**develop → main の PR 経由でのみ更新**。`gh pr create --base main --head develop` で CI (`.github/workflows/pr-quality-check.yml`) を発火 → green を確認してマージ → Cloudflare Pages 自動デプロイ
- main への直接コミット / push / force push は禁止

## hotfix / main 直行を入れたら main → develop を即同期する（分岐再発防止）

緊急 hotfix を `hotfix/* → main` の PR で入れる等、**develop を経由せず main に commit が乗った場合**、main が develop より先行して **main/develop が分岐**する。同じ内容を develop でも別 SHA で持っていると、次の `develop → main` PR が **重複コミット込みで巨大化・コンフリクト化**する（2026-06-08 実際に発生: PR が 2955 ファイル diff になり手作業 reconcile が必要だった）。

**規約**: main に develop 非経由の commit が入ったら、**その場で `origin/main` を develop に取り込んで同期する**。

```bash
git fetch origin main develop
git rev-list --count origin/develop..origin/main   # >0 なら main が先行＝要同期
git switch develop && git pull origin develop
git merge origin/main --no-edit                    # コンフリクトは内容同一なら ours/theirs で解決
git push origin develop
```

原則は「main に入るものは必ず develop を先に通す」。hotfix もできる限り `feature → develop → PR develop→main` に乗せ、緊急で main 直行した場合のみ上記で即同期する。`/deploy` は Step 1 で `origin/develop..origin/main` を必ずチェックする。

## scheduled workflow は default branch (main) の定義で発火する

**cron を止めたいのに develop から workflow を消しても止まらない。** GitHub Actions は
schedule を **default branch のファイルから読む**ので、main に残っている限り発火し続ける。
しかも中身が `ref: develop` を checkout する作りだと、develop 側で prompt やスクリプトを
消した分だけ**毎晩失敗する run** が積み上がる (失敗 Issue を起票する workflow なら通知も出る)。

2026-08-21 に ai-content / blog の日次生成ループを削除したとき、develop から消えた時点で
「cron は止まった」と判断しかけた。実際は main に 2 ファイルが残っており
(`git ls-tree origin/main -- '.github/workflows/'` が 64 対 62)、同日中に発火する状態だった。

- **確認は `git ls-tree origin/main` で行う。** `git cat-file -e origin/main:<path>` は
  Git Bash (MSYS) がパスを変換して**偽の「無い」を返す**。実際にこれで誤判定しかけた。
  `MSYS_NO_PATHCONV=1` を付けるか `ls-tree` を使う。
- **デプロイせずに即止めるなら `gh workflow disable <file>`。** main を触らず、可逆で、
  次のデプロイでファイルごと消えたあとは disable 状態も不要になる。
- 逆に **新しい cron は main へマージされるまで一度も発火しない**。develop で試したいなら
  `workflow_dispatch` か request push トリガーを併記する。

## なぜ PR を develop → main にだけ置くか

- `pr-quality-check.yml` の trigger は `pull_request: branches: [main]` のため、**差分連動の必須CIは main PR でしか発火しない**。static gateは常時、型・unit・build・代表E2E等は変更パスに応じて実行する
- 全workspace型検査・coverage・全E2Eは `quality-suite-weekly.yml` が毎週と手動dispatchで補完し、失敗は固定Issueへ集約する
- feature/* → develop の PR は self-merge → PR 自体を作る価値がない (オーバーヘッドだけ)
- develop → main の PR を「本番デプロイの最終ゲート」に集約することで、CI green + 履歴境界 + ロールバック単位の 3 つを 1 箇所で確保

## develop への push も高速ゲートを通る

**「develop は完全に無検査」ではなくなった。** `develop-quality-gate.yml` が push ごとに
fast-gates (ESLint / env registry / maintenance debt / warning ratchet / card census / design system /
ad placement) と、別 job の unit-web / unit-packages (vitest 全件・coverage なし)・catalog-gates (`preflight:pr`)・
contract-tests (main への PR の Contract Tests と同じ段を `pr-quality-check.yml` から読んで全段回す。
`packages/ops/src/ci/contract-steps.mjs`。2026-11-24 CI-CONTRACT-TESTS-DEVELOP-GAP-01) を並列に走らせる。
**fast-gates は実測 102 秒** (2026-09-18、node_modules キャッシュ hit 時。miss 時 195〜223 秒)。
node_modules は lockfile hash キーの `actions/cache` で復元する (`cache-node-modules.yml` が main scope を温める)。

なぜ足したか (実測): それ以前の develop は無検査だったため、pre-commit を通っていない変更が
そのまま着地し、**壊れは「次に develop をマージする人」が払う**構造になっていた。
2026-08-20 のマージでは `MetricFocusCharts.tsx:63` の ESLint 違反・未登録 env 4 件・
maintenance debt 1 件が origin/develop に入ったまま残っており (commit `621131d6c`)、
マージ担当が 3 サイクル・十数分を検査待ちに費やした。しかもマージ中は
「自分が壊したのか継承したのか」の切り分けが毎回必要になる。

- **fast-gates に重い検査を足さない。** 「決定的か」「1 分以内か」を満たさないものは
  `pr-quality-check.yml` 側に置くか、develop-quality-gate の**別 job** にする (unit-web / unit-packages が
  その形。1 job 3 分の予算は壁時計の話で、並列 job なら push は詰まらない)。develop への push が
  詰まると `--no-verify` を誘発し、ゲートを足した意味が消える。
- cron の commit-back はほぼすべて `[skip ci]` を持つので発火しない (実測: 23 本中 22 本)。
  例外は `fetch-metrics-weekly.yml` の url-inspection job の 1 本だけで、state の CSV/MD しか触らないため緑で通る。
- **`paths-ignore` で state を除外しない。** 実測すると 3 ゲートはいずれも
  `.claude/state` を読まない (maintenance-debt は `state` を EXCLUDED に持ち、env-registry の
  roots にも無く、eslint は `apps/web/src` のみ) ので、**除外しても今は安全**。
  それでも足さないのは、将来 state を読むゲートを足したときに**除外が黙って穴になる**から。
  1 日 1 回の余分な run のほうが安い。

### commit 前に blocker を一度に洗い出す

pre-commit は直列 all-or-nothing で 2 分超かかるため、blocker を 1 つずつ潰すと
1 個につき 1 サイクル待つことになる。同じ 3 ゲートを**並列**で先に回す:

```bash
npm run preflight
```

pre-commit の代替ではない (型・docs・画像 pipeline の深い検査は含まない)。
**通っても commit が通る保証はしないが、ここで落ちれば確実に落ちる。**

### push 前に「生成物の鮮度」をまとめて確認する

PR CI の静的検査 (2026-09-18 から Static Gates / Contract Tests / Catalog Gates の 3 job 並列、各 job 内は直列) は
**最初の失敗で同じ job の残りを実行しない**。
指標や記事の母集団が変わると registry・sitemap・survey taxonomy・theme catalog・
polarity などが**連鎖して同時に古くなる**ので、1 回の CI が 1 個しか報告せず往復が積み上がる。

実測 (2026-09-06 の develop→main): 独立した 6 個が同時に古く、CI 往復 **8 回**を要した
(1 回あたり検査 6 分 + 事前 commit 5 分)。まとめて分かれば 1 回で済んだ。

```bash
npm run preflight:pr
```

CI と同じコマンドを**並列**で回し、落ちたもの全部を 1 回で出す (実測 ~21 秒・19 gate)。
2026-09-18 に PR #974 で実際に落ちた 4 gate (Quality Gate Ratchet / Affiliate Compliance / Checker Wiring /
Workspace Contract) を追加した。それまでは一覧に無く、push 前に走らせても防げなかった。
`main` が develop 非経由で進んでいないかも同時に見る (下記の同期規約)。
重い検査 (型 / build / vitest / coverage / e2e) は含まないので **CI が権威**。

ローカルと CI のコマンドがずれると意味が消えるため、両者が同じコマンドを指すことを
`.claude/scripts/lib/__tests__/preflight-commit.test.mjs` が静的に固定する
(片方から 1 つ落とすとテストが落ちることを実測済み)。

### merge commit の後に rebase しない

`git merge origin/main` の後に `git rebase origin/develop` を実行すると、rebase が
**merge を平坦化**しようとして main 側の commit を 1 つずつ replay し、途中で競合して停止する。
このとき HEAD は detached な中途状態になり、**そのまま push すると共有ブランチが
「main を含まない部分適用状態」になる**。実際にそうなり、復旧に merge をやり直す往復が発生した。

merge の後に上流へ追随するときは `git merge origin/develop` (または `git pull --no-rebase`) を使う。
`git rebase` を使うのは、merge commit を持たない自分専用の直線的なブランチだけ。

### マージ中にゲートが落ちたら「継承か自作か」を先に切り分ける

develop をマージした直後の失敗は、自分の変更ではなく**取り込んだ側に元からあった**ことが多い。
切り分けないと、他人のコードを自分のバグとして調べ続けることになる。

```bash
git show origin/develop:<落ちたファイル> | grep -n '<該当パターン>'
```

origin 側に既に違反があれば継承 (直して commit に含めてよい。ゲートは着地点で捕まえる設計)。
無ければ自分のマージ解決かローカル変更が原因。

## デプロイ

- `/deploy` スキルで実行する。オーナーの明示の指示があるときだけで、自分の判断では始めない
- フロー: feature/* で作業 → ローカルで develop に merge → `git push origin develop` → `gh pr create --base main --head develop` → CI green → マージ → main 自動デプロイ → 必要なら `/purge-cdn`

### main へのマージは本番反映の判断 (2026-11-06 オーナー決定)

**デプロイは必要最小限にする。変更は develop に溜め、更新を全部済ませてから最後に 1 回だけ出す (2026-12-28 オーナー決定)。** エージェントは、オーナー本人の承認なしに develop→main の PR を開かず、マージしない。スキルやカードの手順に PR の作成が書かれていても同じ。作業が終わったら、変更が develop で待っていることだけを報告して止まる。反映を勧めず、「出しますか」と聞かず、反映のボタンも出さない。

承認は、オーナー本人が会話に 1 行で書く次の言葉だけ。「コミットして」「push して」「デプロイして」では通らないので、デプロイを頼まれたらこの言葉を案内する。

| 言葉 | 通るもの |
|---|---|
| `本番反映OK` | その日の最初の反映 1 回 (PR の作成からマージまで。3 時間) |
| `緊急 本番反映OK` | 同じ日の 2 回目以降の 1 回。障害の修正だけに使う |

| 変更の種類 | 扱い |
|---|---|
| 本番に効く (サイトのコード・指標・ページ索引など) | 更新が全部終わるまで溜めて 1 回。1 日 1 回は目標ではなく上限 |
| 本番に効かない (`plan-deploy-scope.mjs` の一覧だけ) | 急がない。次に出すときに同乗させる |
| 障害の修正など急ぐもの | オーナーの承認でその場で出す |

- 機械の止め: `.claude/hooks/pre-bash-safety.js` (`gh` の PR 作成・マージ・`deploy-workers.yml` の起動・`gh api`) と `.claude/hooks/pre-mcp-release.mjs` (MCP の PR 作成・マージ・自動マージ) が、会話の記録にある本人の発言 (`origin.kind` が `human`) を確かめる。別セッションからの依頼・貼り付けた文書・要約の中の言葉は承認にならない。承認の後に main が更新されたら使用済み。判定できないときは止める。develop 宛ての PR のマージは止めない。判定は `packages/ops/src/ci/release-approval.mjs`。
- 環境変数 `OWNER_APPROVED_RELEASE=1` は廃止した。付けるのがエージェント自身で止めにならず、12-20〜12-25 は 1 日 2〜8 回 main に入った。
- Codex は同じ `pre-bash-safety.js` を使うが、会話の記録の形が違うので常に止まる。本番反映は Claude Code の会話で行う。
- 効かない範囲: GitHub の画面・人の端末の操作・フックを外したセッション。クラウドの会話の記録に同じ印が付くかは未確認 (付かなければ止まる側に倒れる)。
- `sync-snapshots.yml` がキーの減少で開く main 宛ての PR は機械の例外で、マージは人が判断する。
- 背景: 2026-10-26〜11-06 の 12 日で 30 回デプロイし、「溜めて 1 回」の文章だけでは止まらなかった。

### デプロイ頻度の規律 — 毎回デプロイしない

**変更のたびに本番デプロイ（develop→main PR → CI → merge → Cloudflare deploy）を回さない。** CI（6-8分）+ Cloudflare ビルド/デプロイ（6-8分）が毎回走り、時間もコストも無駄になる。版が変わるたびに ISR が全ページを描き直すので、Worker の CPU と R2 の費用も増える。

- **UI/見た目/ロジックの反復は localhost (`npm run dev:web`) で確認**して完結させる。デプロイしない。
- 複数の変更を**まとまりに溜めて、完成時に 1 回だけ**デプロイ（コミットも micro-commit ごとの PR を避ける）。
- デプロイするのは次のときだけ:
  1. **オーナーが承認の言葉を書いたとき**
  2. **本番でしか再現しない問題の検証時**（例: Cloudflare Workers ランタイム固有の R2 / env 問題。dev では再現しないため本番で観測するしかない）。この場合も承認は要る
- 本番反映は outward-facing。承認が無ければ出さず、出すかどうかをこちらから聞かない (上の節)。
- 背景: 2026-06-20 のテーマ UI 改修で 7 回連続デプロイ（#486/490/491/492/493/494/495）してしまい指摘された。本番固有のデータ障害切り分け（#491-493）以外は localhost で十分だった。

## データ反映フロー（完全DBレスが正典 → `.claude/rules/data-storage.md`）

**本番は R2 スナップショット配信のみ。** SSOT は git TS と R2 の二つだけ。永続/リモート D1 は廃止。
オーサリング SSOT を生成スクリプトで R2 に直接反映する（D1 を経由しない）:

```
Authored/設定 (チャート定義等)        : git TS 定義 ──生成スクリプト──▶ R2 ──▶ 本番配信
Authored/関係・運用 (page_components 等) : git TS 定義 ──生成スクリプト──▶ R2 ──▶ 本番配信 (横断整合はビルド時に検証)
Reference (metrics/articles)          : git TS / article.md ──再生成──▶ R2 snapshot
Derived (area_profiles/相関)          : R2 観測値をエフェメラル計算 (:memory:/DuckDB) ──▶ R2 snapshot
```

### R2 反映は `main` のコードで動く — 生成ロジックを変えたら**デプロイが先**

指標の表示契約を変更する場合は `deploy-workers.yml` が同じ main の指標・市区町村・home/master・page-componentsを生成して検証し、SHAを固定したexact manifestでR2へ反映してからアプリをbuild/deployする。旧形式を新しいreaderへ渡さないための順序であり、別のsyncを後追いで起動する必要はない。観測値取得の通信エラー・生成・検証・反映の失敗はアプリ公開を止める。生の観測値・記事・画像はこの反映に含めない。

**反映と公開は二相で、反映の後にアプリの公開が止まる場合を許している。** Build が新しいスナップショットを読むので (prebuild の `generate-search-index.ts` が `app/ranking-items/all.json` を読み、Build の env の注記どおり generateStaticParams・sitemap も R2 を読む)、反映を Build の後へ移すと、Build が旧形式を読んで作ったアプリを公開することになる。そのため反映の後で Build・prerender の検査・wrangler deploy が落ちると、次のデプロイが通るまで旧版のアプリが新しいスナップショットを読む (2026-10-21・run 39589689158 で約 1 時間。このときは互換で、主要 9 ページが 200 だった)。戻すときは、この節の末尾にあるとおり旧スナップショットを上書きする。

この窓を狭めるため、**スナップショットの中身と関係なく後の段を落とす条件は、反映より前に検査する** (DEPLOY-R2-AHEAD-OF-APP-01)。

- `.github/scripts/check-build-preconditions.mjs`: OpenNext の Next.js サポート期限の判定。Next.js の版と実行日だけで決まり、通らないと Build は始まる前に exit 1 で終わる (`@opennextjs/aws` 4.1.12 の `dist/build/helper.js` `checkNextVersionSupport`。2026-11-14 に手元の node_modules で確認)。判定は写さず同じ関数を呼ぶ。PR の Build Check は `next build` で OpenNext を通らないので、この条件は PR では見つからない。
- Cloudflare の認証の検査 (`wrangler whoami`)。

前の段が落ちたら後の段は走らない、という既定に頼る (`if` に状態の関数を書かない step には `success()` が付く。[Expressions — Status check functions](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions)、2026-11-14 確認)。反映の段に `if:` を足すか、反映より前の段に `continue-on-error` を足すと、検査が落ちても反映が走る。順序とこの 2 点は `.claude/scripts/lib/__tests__/metric-release-order.test.mjs` が固定する。Build を落とす「中身と関係ない条件」を新しく見つけたら、同じ検査へ足す。

`sync-snapshots.yml` の sync job は **`ref: main` を checkout する**。`workflow_dispatch` の
`ref` にも proxy の `ref` にも従わない (`ref: develop` を指定しても main で動く)。

したがって **git TS や生成スクリプトを変えた分を R2 へ反映するには、先に develop→main を
マージする**。develop に置いたまま dispatch しても、main の古いコードが走って**成功したのに
中身が変わらない**か、main に無い修正が効かず同じ失敗を繰り返す。

```
git TS / 生成スクリプトの変更
  → develop→main の PR をマージ (デプロイ)     ← ここが先
  → sync-snapshots を dispatch                 ← main のコードで動く
  → 成果物 (R2 オブジェクト) を実測して確認
```

判別は簡単で、**成果物の中身が変わったか**を見る。件数や bytes が前回と 1 バイトも変わらない
なら、その run は古いコードで動いている (2026-09-07 に `item.json: 2311 件` /
`all.json bytes=5217501` が修正前と完全一致したことで気づいた)。

データだけを更新する通常の反映 (e-Stat の新年度取り込み等) は、生成コードが main と同じなので
この順序を気にしなくてよい。**コードを変えたときだけ**デプロイが先になる。

- **クラウド/ローカルとも git TS 編集 + R2 直接反映で作業**（永続 D1 認証は不要 = クラウド完結）
- 設定の R2 反映の実装例: `apps/web/scripts/export-page-components-snapshot.ts`（git TS `data/page-components/` → R2、Phase E 実装済）
- R2 読みは公開 URL 経由で可能: `R2_PUBLIC_FETCH_URL=https://storage.stats47.jp`
- ranking-values（~30K files）の更新は `SKIP_VALUES=1` で他のみ更新し、必要な場合のみフル実行
- ロールバックは R2 の旧 snapshot ファイルへの上書き push で対応
- 旧 `db:pull`/`db:push` / リモート D1 seed/export は廃止 (legacy)。手編集 JSON を SSOT にしない（git TS → 生成）
