---
title: 年間計画 (時期が来たら着手するカード)
type: annual-plan
status: active
updated: 2026-11-25
---

# 年間計画

時期や出来事が来るまで着手できないカードの置き場。backlog と同じカード構文で、`[期日:]` (再開日・判定日・再確認日) の月の見出しの下に置く。
週次・月次の計画が期日で拾い、実行するか backlog へ戻す。規約は `.claude/rules/todo-standards.md` §1・§5。

## 2026-11

## 2026-12

### [SNS-PILOT-IG-AUTH-01] Instagramの認証と計測を復旧し、承認済みリール２本のみ配信する
タグ: [SNS・マーケ] [種類:不具合] [実行:対話] [検証:npm run sns:trace:check] [起票:2026-12-15] [領域:チャネル] [期日:2026-12-21] [待ち:観測]

- **担当工程** [S] `instagram-strategist` が認証復旧後の計測を確認。オーナーが @stats47jp を再認証し GitHub の INSTAGRAM_ACCESS_TOKEN を直接更新。アプリで既存リンクを残し、管理画面 /channel/image-templates/review#pilot の「銭湯の数」「簡易宿所の数」の計測URLを追加する。
- **観測** 12/04・11 は取得０件。12/15 [再計測](https://github.com/uruhayato373/stats47/actions/runs/49529522555) で session invalidated、[更新](https://github.com/uruhayato373/stats47/actions/runs/49529897123) も code=190。再現は `gh run view 49529522555 --log-failed`。秘密値は記録しない。
- **停止条件** sns-metrics-weekly の再計測と２リンクの実機照合が未確認、対象IDの不一致・重複、予定超過なら配信しない。X の再予約・通常配信・自動繰り越しは禁止。
- **完了条件** 再認証先・媒体ID・取得行を確認し、既存の1198・1200だけを使用。各公開URLと外部ID・指標を元の行に照合する。投稿が０件なら欠測を明記し、初回配信前に権限確認、公開後に指標取得を検証する。
- **観測 (2026-12-17)** 2026-12-17: 反応の計測の記録が目安 (10 日) より古くなると、管理画面 /ops/auth と毎朝の通知に出るようにした。トークンの再発行と GitHub Secrets の更新はオーナーの作業のまま
- **観測 (2026-12-18)** 2026-12-18: 管理画面 /ops/auth の「オーナーが今やるべきこと」に、トークンの発行し直しと GitHub の INSTAGRAM_ACCESS_TOKEN の更新の手順、完了の確かめ方 (次の金曜の計測で記録が入る) を出すようにした
- **観測 (2026-12-18)** 2026-12-18: オーナーがトークンを発行し直し、GitHub の INSTAGRAM_ACCESS_TOKEN を更新した (09:17)。計測を手で動かした run 50191052161 では、code=190 は消え、アカウント名 stats47jp の照合も通った。投稿の一覧が 0 件で「メディア0件で計測不能」として失敗した。2026-10-27 のオーナーの指示で投稿を全て消しているので、投稿が 0 件なのは想定どおり。12-04・12-11 の 0 件も同じ理由。承認済みのリール 2 本を出すまで、金曜の定期実行はこの理由で失敗し続け、管理画面 /ops/auth の Instagram も「記録が止まっている」のまま残る
- **観測 (2026-12-18)** 2026-12-18 訂正: 直前の観測の「2026-10-27 の指示で投稿を全て消している」は根拠が無かった。11-20 と 11-27 の記録には Instagram の行が 245 件ずつあり、投稿は 11-27 まで存在した。公開のプロフィールページ (instagram.com/stats47jp、12-18 取得) は「フォロワー239人、投稿0件」で、投稿が 0 件なのは事実。11-27 から 12-04 の間に 0 件になった経緯は記録に無く未確認 (オーナーに確認する)
- **観測 (2026-12-18)** 認証と権限を実測で確認: develop のコードで計測を動かした run 50193426927 が成功し、@stats47jp の照合・フォロワー 238・投稿 0・投稿の権限 ok・計測の権限 ok が data/sns/metric-snapshots/2026-12-18/account.json に入った (投稿 0 件でも認証を確かめられるようにした)。API の版は v21.0 (2027-01-21 に期限切れ) から v24.0 へ上げた。予約は npm run sns:pilot:reels の関門 (認証・権限・国内集計・2 本のリンクの実機確認) が開くまでできない。残る条件はオーナーの実機確認 2 本だけ。投稿経路は手元に置いた公開用の動画で dry-run し、2 本とも本文と SHA-256 が一致 (時刻違い・未公開・改変・未予約はどれも止まる)
- **観測 (2026-12-18)** 予約までに残る作業: (1) オーナーがアプリでプロフィールを推奨案 B に差し替え、リンク「銭湯の数」「簡易宿所の数」を足して実機で開く (docs/10_SNS戦略/05_SNSプロフィール.md)。(2) 簡易宿所の動画の 2020 年度の見出し「長野が１年で首位に復帰」は、首位を離れていたのが 2018・2019 年度の 2 年なので読み違えられる。直すなら apps/remotion/src/features/sns-review/History.tsx:61 を変えて描き直し、素材の保全と承認をやり直す (オーナーの判断待ち)。(3) 公開用 MP4 を R2 へ置く (書き込みなのでオーナーの指示の後)。(4) 金曜の計測は main のコードで動くので、01-21 より前に main へ出さないと 7 日後の計測が期限切れの v21.0 で動く (期限切れの版への呼び出しがどう扱われるかは未確認)。(5) 順位逆転の型は行の並びが固定で、見出しが一覧の中央 1:1 で切れる (次の制作から直す。今回の 2 本は変えない)。(6) 11-27 から 12-04 の間に投稿 245 件が 0 件になった経緯は未確認
- **観測 (2026-12-18)** 簡易宿所の動画 (#1200) の 2020 年度の見出しを「長野が３位から首位に復帰」に直して描き直した (オーナーの指示)。新しい配信版は SHA-256 af3cfa64…・464,040 バイトで、旧版と違うのは 4.4〜8.2 秒のフレームだけ (見出しの出る区間と、同じ圧縮のまとまり)。同じ企画の見出しを変えていない見本 2 本は描き直しても同じハッシュだった。台帳の素材・審査・承認は、オーナーが新しい動画を承認してから書き換える (それまで台帳は旧版のまま)。描き直しの途中で分かったこと: 見本を全部描き直す review-sns は「map 入力が変わりました」で止まる。原因は 12-16 の市区町村の地図の形の変更 (400910eb1) で、観測値は 11-05 から変わっていない (R2 の last-modified)。予約済みの X の地図 2 枚の数字には影響しないが、地図の見本を描き直すには入力の照合のやり直しが要る
- **観測 (2026-12-18)** オーナーが描き直し版の #1200 を承認 (2026-12-18)。新しい動画を Google Drive へ保全し (旧版は同じフォルダに video-1.superseded-2026-12-18.mp4 として残した)、投稿台帳の素材 (SHA-256 af3cfa64…・464,040 バイト) と承認、表現比較台帳の審査の記録を更新した。sns:pilot:check は #1200 が SHA-256 一致。同じ企画の別案 edit-a (配信しない) は見本が変わったので管理画面で要再審査と出る
- **観測 (2026-12-18)** オーナーの指示で、エージェントが iPhone ミラーリング越しに @stats47jp のプロフィールを推奨案 B に差し替え (名前・紹介文)、リンク「銭湯の数」「簡易宿所の数」を計測用 URL で追加した (既存の stats47.jp は残した)。URL は入力欄の先頭と末尾を画面で照合。2 本を Instagram 内のブラウザで開き、それぞれ一般公衆浴場数・簡易宿所営業施設数のランキングが出ることを確かめた (訪問は 12-18 で、2 本の国内 28 日の期間の外)。npm run sns:pilot:reels -- --link-checked で記録し、予約の条件 6 項目がすべて済になった。気づいた点: Instagram 内のブラウザでは最初の画面の大半が広告で、ランキングの見出しは広告の下に出る
- **観測 (2026-12-18)** オーナーの指示でリンクの並びを「銭湯の数」「簡易宿所の数」「統計で見る都道府県 (stats47.jp)」に入れ替えた (iPhone ミラーリング越し)。紹介文の下に先頭の銭湯の URL と「他 2 件」が出ることを確かめた。2027-01-21 の簡易宿所の公開時に「簡易宿所の数」を先頭へ移す (オーナーの指示どおりエージェントが行う)
- **観測 (2026-12-18)** オーナーの指示で予約まで進めた。公開用の動画 2 本を push-exact-r2-assets.ts で R2 (sns/ranking/<key>/instagram/pilot-<id>-<sha256>.mp4) に置き、公開の URL から取り直した中身が承認版と一致 (SHA-256・サイズ・video/mp4)。npm run sns:pilot:reels -- --book --apply で予約表 instagram-w02 (#1198 2027-01-14 19:03) と instagram-w03 (#1200 2027-01-21 19:03) に書き、投稿台帳の 2 行を scheduled にした。実際の予約表と R2 の動画で投稿の経路を dry-run し、当日の時刻・翌日 01:30 の繰り越し判定・1 分前の待機を確かめた (翌日にずれた実行は scheduledReel が止めるので投稿しない)。投稿の workflow post-instagram-scheduled.yml は disabled_manually のままで、このままでは投稿されない。動かすかはオーナーの判断待ち。R2 の掃除 (cleanup-posted-sns-videos) は下書き・予約中の指標を保護するので、公開前に消えない
- **観測 (2026-12-18)** 2026-12-18 オーナーの指示 (「今」) で post-instagram-scheduled.yml を再開した (disabled_manually → active)。再開前に、今日以降の Instagram の予約が #1198 (01-14 19:03) と #1200 (01-21 19:03) の 2 本だけで、今日の実行は「今日の予定なし」で終わることを dry-run で確かめた。予約の無い日は毎日 3 回 skip で終わる。初回の定期実行 (12-18 19:03) の結果を確かめる
- **観測 (2026-12-20)** 2026-12-20 Muse #1444: SNS の限定実験の判定 (主な指標はリンクのクリックとサイトのセッション、配信の終了から 7 日以内に判定) を判定の基準の案にする
- **変更 (2026-12-20)** 12/20 GitHub run 50576586014 で @stats47jp の投稿・計測権限と投稿0件の account.json を確認。再ログイン不要。12/25(金)の定期取得を確認する。鮮度は latest.json の operations.sns で、summarizeSns が投稿別の観測行のみを数えるため、アカウントだけなら missing のままが正しい。1/15・22に公開照合、1/21にアプリで「簡易宿所の数」を先頭へ。1/22・29の反応と2/6までの国内流入を /channel/image-templates/review#pilot で照合。再投稿しない。
- **変更 (2026-12-20)** 12/20のオーナー決定で1月の2枠を12/20・21 19:03に前倒し。翌朝に確認し、12/21はアプリで簡易宿所の数を先頭へ。12/22〜26は追加1213〜1217の個別承認と食費の実機リンク確認後に予約。手順はSNSコンテンツ設計のInstagram節。反応は12/28〜1/3、国内集計は1/9まで、未取得は1/13まで照合。
- **観測 (2026-12-20)** 12/20の最新決定で従来の２本限定・１月予定を更新。追加の1213〜1217も全件承認、食費をアプリの4番目に登録。URL全文一致・アプリ内遷移・5表の検索と200・R2実体・全7日各1本の予行を確認。12/20〜26の予約7本は実公開と区別し、翌朝から /channel/image-templates/review#pilot で照合する。食費は #ig-food。12/21は簡易宿所の数、12/22は食費を先頭へ。

### [AUTH-CREDENTIAL-REGISTER-01] ログインの自動復旧が無人で通ることを確かめ、残りの登録を直す
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-01] [領域:管理] [期日:2026-12-19] [待ち:観測]

- **担当工程** [S] `devops-runner` 12-19 の取得の後に `npm run auth:status` と `npm run auth:status -- --metrics` を読み、下の 3 項目を 1 つずつ埋める。値 (ID・パスワード・cookie) は記録しない。
- **済み (2026-12-18)**: A8 は新しいログイン方式へ切り替え、キーチェーンもメールアドレスで登録し直した。A8 の取得と note の売上の取得は通った。note の記事別の表は、合計の欄の読み取りを直し、表に出ない記事の件数の上限を外した (オーナー判断)。手順の正本は `docs/01_技術設計/07_Playwright認証プロファイル.md`「復旧の入口」。
- **確かめること**:
  1. **2026-12-19 07:30 の無人の取得**: GSC・A8・note (閲覧数と売上)・KDP・楽天がそろって通り、保管・commit・push まで記録される。GSC は、取得の後も専用プロファイルに認証 cookie (SID・__Secure-1PSID) が残ることを名前と件数で確かめる (元のプロファイルを手で開かない)。落ちたものは `npm run auth:recover -- <取得元>` をオーナーへ渡す。
  2. **自動の入り直し**: A8 (新しい画面)・KDP・note が次に切れたとき、キーチェーンでの 1 回の入り直しが通るか。まだ一度も動いていない。2 段階認証で止まれば突破せず、オーナーの入り直しにする。
  3. **2027-01-16 の 4 週の評価**: `npm run auth:status -- --compare 2026-12-18` の表で、取得の成功率・欠測の日数・本人のログインの回数を前と比べ、週次レビューに貼ってこのカードを判定する。
- **オーナーの作業**: `.claude/config/auth-credentials.json` の A8 の loginId をメールアドレスに直す (管理画面 `/ops/auth` に「台帳の ID が古い」と出る間は未了)。
- **停止条件**: 失敗の印を手で消さない。自動の入り直しの回数を増やさない。CI へログイン情報を置かない。
- **完了条件**: 1 が通り、3 の表が週次レビューにあり、2 が 1 回以上成功したか、4 週のあいだ切れなかったことが記録で分かる。
- **統合対象** GOOGLE-ADMIN-PROFILE-WIPE-01
- **変更 (2026-12-18)** 2026-12-18: 入り直しと登録は済み。残りは 12-19 の無人の取得と 2027-01-16 の 4 週の評価の観測
- **観測 (2026-12-18)** 2026-12-18: 金曜の確認 (09:06) で note の売上の再確認の画面を開き直した直後 (読み込み中) にパスワード欄を探して送らず、ui_changed と記録した。管理画面と Slack の案が「画面の仕様が変わった・本人の対応」と出たのはこの誤り。欄の描画を待ってから送り、1 回目は判定できないとして記録するよう直した (a7d556d36・e1884cba3、回帰テストは修正前で落ち修正後に通る)。直さなければ 12-19 の入り直しで 2 回目になり失敗印で売上の取得が止まっていた。今朝の誤った記録は 12-19 の入り直しの記録で上書きされる。12-19 に note が ok かを auth:status で確かめる

### [UI-FOLLOWUP-02] 画面と図に残る表示の不具合 (第 4 波の実行で見つけた分)
タグ: [UI・UX] [種類:不具合] [実行:対話] [起票:2026-11-14] [領域:サイト] [期日:2026-12-26] [待ち:観測]

- **担当工程** [S] `site-ux-manager` 未解消の先頭1件をスマホ幅で再現し該当部品を特定。
- **済み (2026-11-14・22076b73a)**: Items 1, 2, 3 and 6 are fixed with tests. These are the admin table cell nowrap and the freshness badge's Japan-time date, the Geo check values (populations as whole people, and 対象外 with the reason as a note), the 44px link height on touch devices, and the ranking map's decimal places now matching the table.
- **済み (2026-12-06・本番で確認)**: Item 4 (全国の合計特殊出生率の系列を R2 に足し、`/themes/aging-society` の章に 1.20 のタイル)・Item 5 (単位なしにして県データブックを作り直し、`/areas/13000/population-dynamics` のカードから「人」が消え、図が左右 2 本の軸)・Item 7 (CLS はチャート起因なし。performance の improvement-log `UI-FOLLOWUP-02-CLS`)。どれも 375px と 1280px で確かめた
- **完了条件 (残り)**: 下の追補・追加 (地図の章の注記・`SourcesSheet` の文言・本番での axe の再確認・`/geo/layers` の線の 2 重・スモークテストの不安定・管理画面のハイドレーションの不一致) をそれぞれ直すか、不要と判断して消す
- **追補 (2026-11-22・THEME-DASHBOARD-TEXT-TRIM-01 を閉じたときの残り)**: テーマの埋め込み章の説明は出典の Sheet へ寄せ終えた (24 章)。地図が主役で形の違う `apps/web/src/features/geo-analysis/components/` の土砂災害・公共施設・駅アクセスの章に、注記の段落と箇条書きが図の周りに残る。同じ形 (`ChartFooter placement="header"`) に寄せられるかを確かめる。
- **追補 (2026-11-24・UI-FIX-SURVEY-POLICE-20261121 の処理から)**: 出典の Sheet を開くボタン (`SourcesSheet`) は、読むときの注意があると右上の点だけで示し、見える文言は「出典・指標の定義」のまま。週次の UI 確認が点を「意図の分からない黒い丸」と再び指摘する恐れがある。文言に「・読むときの注意」を足すかは見た目の判断 (今回は by-design で記録した)。
- **追加 (2026-11-24・本番の /ranking/total-population で広告を止めて axe を実測)**: 自前の要素の違反が 2 つある。文字色 `text-amber-600` の「1位」の color-contrast と、推移の svg の nested-interactive。
- **進捗 (2026-11-24・57dea1359)**: ランキングの「1位」の文字色 (color-contrast) と推移の図の役割 (nested-interactive) を直した。残り: 4・5 は R2 への書き込みと合計特殊出生率の単位の変更、7 は PSI の計測が要る。本番での axe の再確認と見た目の確認は反映後。
- **追加 (2026-11-25・線の 2 重の全ページ計測から)**: `/geo/layers` の本文は、検索欄 (データ名・分野の選択) と件数とカードの格子を 1 つの段に直に持ち、入力欄の左の線が外枠の線と、選択の右の線が右レールの線と 1px で並ぶ (dev・1440px で実測)。検索欄と件数をカードと別のセル (余白 16px) に分ける。ブログ詳細のタグの丸いピルの下端が区切り線に 1px で接する箇所も同じ計測で 1 件出た (`/blog/sme-business-sentiment-regional-gap`・y=1954)。
- **追加 (2026-11-26・本番デプロイ 45817142016 の後のスモークテスト run 45820304500)**: `/themes/education-culture` の selection-controls が 1 回落ちて再実行で通った (不安定)。続けて落ちるなら原因を調べる。`/geo` のレールと `/areas` の失敗は、どちらも 11-20 の意図した変更にテストが追従していなかったので、2026-11-27 にテストを直した。
- **追補 (2026-12-03・管理画面)**: `npm run test:e2e -w apps/admin` の全体の実行で、1 回に 1 件ほど React のハイドレーションの不一致が WebServer のログに出る (テストは通る。2 回の実行の両方で出て、変更前から出ていた)。差分は上部バー `SiteHeader` のパンくずで、サーバーは 1 項目、ブラウザは `/domains/plan` へのリンクを先頭にした 2 項目を描いている (`navTrail` がサーバーとブラウザで違う現在地を返している)。`/plan/no-such-page` と変えた 6 画面では再現しなかった。どのテストの画面かを `PWDEBUG` か `DEBUG=pw:browser` でログに URL を出して特定し、`navTrail` に渡す pathname / searchParams の食い違いを直す。完了条件: e2e の全体の実行で Hydration の行が 0。
- **観測 (2026-12-12・W49 週次監査 internal-links)**: 記事本文の壊れリンクは 0 だが、ページ側の生成リンクが 4/6665 件壊れている (`.local/weekly-audits/2026-12-12/internal-links.log`)。参照元の route から生成元 (タグ・県ページ・テーマの台帳) を直す。
- **観測 (2026-12-16)** 2026-12-16: /geo/layers の検索欄・件数とカードを線の格子の別のセルに分けた (GeoSourceDirectory.tsx・geo/layers/page.tsx)。1440px と 375px の開発サーバーで、入力欄の線が外枠・右レールの線と離れたことを画面で確認し、下の登録カタログの一覧も同じ格子になった。12-12 の監査で壊れていた内部リンク 4 件 (local-bond-balance-municipal・single-mother-households-1-child・total-expenditure-municipal・waste-per-capita-per-day) は、その後の公開で 4 件とも本番 200。残り: 地図の章の注記の置き場・SourcesSheet の文言・本番での axe の再確認・ブログのタグのピルと区切り線・管理画面のハイドレーションの不一致
- **観測 (2026-12-16)** 2026-12-16 (e2b99bd36・dcfba7834): 残りをすべて片付けた。① 管理画面のハイドレーションの不一致は、上部バーだけを Suspense で包んでいて組み立てが後回しになり、その間に画面を移ると移動先の現在地で描かれるのが原因だった。全画面を動的にして境界を外し、e2e を 2 回通して不一致 0 行・150 件通過。同じ実行で、領域の台帳が閉じた施策 ADSENSE-DESKTOP-YIELD-01 を指していて e2e 2 件が落ちていたのも直した。② 本番の axe では、前に直した色のコントラストと入れ子の違反は 0 だった。残っていた中程度の違反 (見出しの h1 から h3 への飛び・同じ名前の一覧・サイドメニューが名前の無い領域) を直し、localhost の 10 画面を 1280px と 375px で測って 0 件。③ 土砂災害と駅アクセスの章の注記と出典を見出しの右の Sheet へ寄せた。公共施設の章も同じ形にしたが、使っているテーマが無いので画面では見ていない。④ SourcesSheet の文言は変えない (点は読むときの注意がある印で、11-24 に意図どおりと記録済み)。⑤ ブログのタグと区切り線の接触は再現しない。残りは本番反映後の確認だけ
- **変更 (2026-12-16)** 直しは develop まで済み。本番反映後に axe と 2 つの章の表示を確かめる
- **観測 (2026-12-17)** **GIS ページの残り (2026-12-17・GEO-UIUX-SPEED-01 から)**: ① /geo/datasets/A31a と A53 の区画名が「配布区画 01_10・分割1」「配布区画 82・分割1」のように番号のままで、地域が読めない。国土数値情報の公式の仕様書で番号の意味を確かめ、apps/web/src/features/geo-analysis/lib/geo-source-label.ts に足す ② data/geo/source-pages.json の A03 の確認記録が中部圏 1 ファイル (1,762 地物) のままなので、次の本番リリース後に apps/web/scripts/audit-geo-source-pages.ts で取り直す
- **観測 (2026-12-19)** 2026-12-19 週次監査 internal-links でブログ本文の壊れリンク 2 件 (981 記事・ユニーク 1391 件中)。ログ .local/weekly-audits/2026-12-19/internal-links.log。PSI 最新日は 76 計測中 48 が error、LCP は /themes/labor-wages と /ranking/total-population が 10 秒超 (W50 レビュー)

### [CI-LIVE-R2-TEST-FLAKE-01] 単体テストと PR のビルドが公開 R2 の一時的な不調で落ちる
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-10-29] [領域:サイト] [期日:2026-12-26] [待ち:観測]

- **担当工程** [S] `tdd-guide` 案(b)に沿い固定データ読込の1テストを模擬障害で確認。skipは加えない。
- **判断待ち (2026-11-14)**: 公開 R2 が不調のとき、固定データを読む 2 テスト (`license-exclusion`・`delivery-integrity`) をどう扱うかをオーナーが決める。(a) skip を許す (品質の例外台帳に test-skip 2 件を足す。定期監査は `PACK_SNAPSHOTS_STRICT=1` で従来どおり止める) / (b) skip を許さず、CI の固定データを `actions/cache` で持ち越す / (c) 2 テストを別ジョブへ分けて必須チェックから外す。
- **なぜ手元で決められないか**: (a) は `quality-exceptions` の検査が例外の追加を禁じており、「固定データが取れなければ止まる」という現在の方針 (`0f754efda`) を緩める判断になる。固定データを fixture にする案は、テストが実データの件数 (P-12 は 2,491 指標など) を固定していて、13 パックで数千指標になるので採れない。
- **観測 (2026-11-14)**: `R2_PUBLIC_FETCH_URL=http://127.0.0.1:9` で、Unit Tests の前処理が `packages/product-factory` の全 55 テストファイルを巻き込んで落ちることを再現した。
- **再観測 (2026-11-15・別の原因)**: 公開 R2 の中身が変わっても同じ 2 テストが落ちる。 (参照: run 43685432330・ff44de49e)
- **次**: 判断の後、前処理に取得失敗の許容を足し、2 テストに固定データの有無の判定を入れる (約 1 時間)。Build Check の R2 読み取り件数と所要の測定は未着手。
- **完了条件**: 公開 R2 が不調でも、関係の無い PR の必須チェックが落ちない。
- **2026-11-30 オーナー判断 (判断表)**: (b)。理由: (a) は例外の追加が禁止
- **観測 (2026-12-16)** 2026-12-16: オーナー判断 (b) を実装した。パックの固定データの前処理は、成功したら PACK_SNAPSHOT_FALLBACK_DIR に写しを置き、公開 R2 の取得に失敗したときだけ全パックそろった前回分で続ける (そろっていなければ従来どおり止まる。skip と例外は足していない)。取得は最初の失敗で打ち切る。PR の検査・develop の検査・週次の全検査の 3 つに actions/cache を配線した (main 向けの PR が復元できるのは自分の ref と main のキャッシュだけなので、main で走る週次が要る)。手元で R2_PUBLIC_FETCH_URL=http://127.0.0.1:9 を再現し、packages/product-factory の 61 ファイル 615 件が 14 秒で通過。残り: ① develop の run でキャッシュの保存と復元を確かめる ② 週次が main で 1 回走るまで main 向けの PR には前回分が無い ③ Build Check の R2 読み取り件数と所要の測定は未着手
- **観測 (2026-12-16)** 2026-12-16: ① 済み。develop の run 49665719214 が保存したキャッシュを次の run 49668004692 が復元し、単体テストまで全段成功した。残りは ② main で週次が 1 回走ること ③ Build Check が公開 R2 の不調で落ちるかの確認
- **観測 (2026-12-16)** 2026-12-16 (90219a192): ③ PR の本番ビルドと E2E が通る R2 の中継 (r2-overlay-server.mjs) にやり直しが無かったので、5xx と接続の失敗だけ 0.5 秒・2 秒あけて 2 回やり直すようにした (404 はやり直さない。テスト 8 件通過)。読み取りの失敗を投げる変更の後の本番ビルドも手元で通した (1,943 ページ、終了コード 0)。残りは ② main での週次の実行が 1 回済むこと
- **変更 (2026-12-16)** 残りは main での週次の実行が 1 回済み、main 向けの PR が控えを引けることの確認だけ

### [MUNI-WARD-MODE-READERS-01] 自前の統合版の地図 (`_city_dc`) を読む残り 2 か所を、データの単位を確かめてから WardMode の地図へ移す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-28] [領域:データ] [期日:2026-12-26] [待ち:観測]

- **担当工程** [M] `gis-pipeline-runner` 残る読取元の1か所で政令市と区の重複をfixtureで確認。
- **2026-11-30 の棚卸し**: 次の 1 段: README とテストの案内を `_city` へ直す

- **背景**: `<県>_city_dc.topojson` は 23 区を特別区部 13100 の 1 つにまとめる。
- **未検証**: Remotion の人口コロプレスは値のファイル (`blog/population-choropleth/data/population-ratio-tokyo.json`) が R2 に無いため描画を確かめていない。移動フローの地図は localhost で見ていない (データの結び付きはスクリプトで確認済み)。
- **次**: ① 本番反映後、`/api/mf-topo/13` が 23 区を返し、移動フローの東京の地図で区ごとに色が付くかを確かめる ② 読み手が 0 になったので `_city_dc` の R2 からの削除を承認制で行う (`.claude/rules/r2-storage-design.md`「市区町村の境界」)。
- **完了条件**: `_city_dc` を読むコードが 0 件で、2 か所の地図で地域と形が対応している。
- **確認が要る (11-03 の棚卸し)**: 「`_city_dc` を読むコードは 0 件」とあるが、`git grep -l _city_dc` で `apps/web/src/app/api/mf-topo/[code]/route.ts` と `apps/remotion/src/features/population-choropleth/usePopulationData.ts` が出る。コメントだけか実際に読むかを確かめる
- **削除の前に直す案内 (2026-11-24 の棚卸し)**: `packages/gis/src/geoshape/README.md` (32・44・47・74 行目) とジオシェイプの URL ビルダーのテストが、今も `_city_dc` の統合版を正規の形として案内している。R2 から消す前にこの案内を分割版 (`_city`) へ直す
- **本番の確認 (2026-11-25)**: `https://stats47.jp/api/mf-topo/13` は 200 で、23 区 (13101〜13123) が個別に入り 13100 は無い。`_city_dc` の path を組み立てるコードが `packages/gis/src/mlit/utils/mlit-r2-path.ts` (wardMode が merged のとき)・`geoshape-url-builder.ts`・`geoshape-r2-path.ts`・`build-national-city-topology.mjs` に残るので、「読むコードが 0 件」はまだ成り立たない。移動フローの地図の色と Remotion の描画は未確認。
- **進捗 (2026-11-25・d76f853af)**: 呼び手の無い `fetchAllCitiesTopology` と全国の統合版 (jp_city_dc) の path を消した。残る読み手: `build-national-city-topology.mjs` (`npm run gis:national-city-topology` が R2 の jp_city_dc.topojson を取得し、`apps/web/public/municipalities.topojson` の生成元になっている)。これがある限り R2 の `_city_dc` は消せない。`fetchMunicipalityTopology` の既定値 merged は公開 API なので変えていない。
- **2026-11-30 の 1 段 (8232ee8b0)**: `packages/gis/src/geoshape/README.md` の案内を分割版 `_city` を正規に直し、テストのコメントで統合版の URL を固定するだけと明記した (vitest 19 件通過)。残りは実行時の経路: `geoshape-url-builder.ts`・`geoshape-r2-path.ts`・`mlit-r2-path.ts` の merged 経路と `.claude/scripts/gis/build-national-city-topology.mjs` の `jp_city_dc` の取得。これが済むまで R2 の `_city_dc` は消せない
- **変更 (2026-12-16)** 全国地図の直しは develop まで。本番反映後に 23 区の色と市の名前を確かめる
- **観測 (2026-12-16)** 2026-12-16 (400910eb1): 最後の実行時の読み手だった全国地図の生成スクリプトを、共通の部品 (fetchMunicipalityTopologyForWardMode) から作る形へ移した。実害があった: 本番の全国の市区町村の地図は 23 区が「特別区部」1 つに潰れ、区ごとの値がある指標でも灰色だった (製造品出荷額等・一般行政職員数の 2 指標で、値があるのに地図に無いコードは 23 区の 23 件)。あわせて、まとめた市の名前が「14100」のようにコードで出ていた誤り (本番の /api/mf-topo/14 で確認) と、行政区の内訳の地図でどの区も「横浜市」と出る誤りを直した。localhost で 23 区すべてに色・横浜市/川崎市/相模原市の名前・鶴見区/港北区/青葉区の名前を確認。形データは 1,731 から 1,753 地域 (13100 が 23 区へ)、圧縮後 180KB。残り: 本番反映後の確認、URL を組み立てる関数の merged の枝 (呼び手なし) の削除、R2 の _city_dc の削除 (オーナー承認)

### [SSDS-TITLE-COLLISION-01] 義務教育学校数などで総数と人口当たりが同名のため候補から落ちる条件を直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [検証:node --test packages/ops/src/estat/__tests__/expansion-tracking.test.mjs] [起票:2026-12-15] [領域:データ] [期日:2026-12-20] [待ち:観測]

- **担当工程** [S] `ranking-expander` が E3901 の除外箇所を特定し、総数と率、同一定義の重複の2例で失敗するテストを先に置く。
- **再現** 12-15 の `data/estat/ssds-candidates.json` に 0000010105|E3901 義務教育学校数があり、`data/estat/expansion-queue.json` にない。既存 `compulsory-education-school-count-per-100k-6-14` は 0000010205 の #E0110107、6～14歳人口10万人当たり。名称だけで代替とみなせない。
- **次** `.claude/scripts/estat/build-expansion-queue.mjs` の exactTitles・正規化・同一表項目の判定順を追い、同名で落ちる全件を分類。分母、地域、対象年、定義が違うものだけ区別できる候補として残す。生成器側でも同じ例を検証し、元の率の表示・URLを維持。
- **停止条件** 単位だけで別指標と判定しない。判断不能なら根拠付きで保留。候補JSONの直編集、同一指標の再登録、未計測分の公開はしない。
- **完了条件** 回帰テストと `node .claude/scripts/estat/build-expansion-queue.mjs` の再実行で総数を追跡でき、既存率・公開追跡中の組を維持、同一定義の重複0。2回目のID集合も一致し、`npm run estat:expansion-audit` で増減理由を説明できる。
- **観測 (2026-12-16)** 2026-12-16: 原因はキューの構築が題名の完全一致と括弧を外した一致だけで候補を落とし、相手が人口当たりの率でも重複とみなしていたこと。落ちていたのは 128 件。相手が e-Stat の公式の項目名で「…当たり」を名乗る率だけなら総数として残す判定を共通部品 (packages/ops/src/estat/title-collision.mjs) にし、キューの構築と指標の生成器の両方で使うようにした。入れ子の括弧 (「（サービス業（他に分類されないもの））」) を区別子と読めていない誤りも直した。77 件が候補へ戻り (うち総数 43 件、E3901 を含む)、消えた候補は 0 件、公開追跡中の 30 件の状態・計測は不変、2 回目の再構築で ID の並びが一致。率でない同名がある 51 件は相手の指標名と理由をキューの excluded に残した (交通事故死傷者数のように相手が 65歳以上だけの内訳のものも、機械では決められないので保留)。生成器の試し実行で E3901 が「義務教育学校数 / 総数」になり、県民所得の重複は止まる。残り: 週次の拡充の監査 (estat:expansion-audit) が新しい 77 件を検査した結果の確認
- **変更 (2026-12-16)** 12-19 の週次の拡充の監査が新しい候補 77 件を検査した結果を見て閉じる

### [LOCAL-DEBT-METRIC-NOTE-01] 地方債残高の指標に、満期一括償還の積立分を含まない注意が無く、選べる単位も誤っている
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-12-01] [領域:データ] [期日:2026-12-26] [待ち:観測]

- **担当工程** [M] `data-ingester` 地方債残高の1年度で原典の控除と許容単位の差分を確定。
- **事象 (2026-12-01・地方債の記事の再審査)**: ① `data/metrics/local-debt-current.ts` の normalizationOptions の単位が、金額 (千円) の指標なのに「件/10万人」「件/100km²」② 同ファイルと `local-debt-current-ratio.ts` に、満期一括償還の返済用の積立分を残高から除く扱いの description・note が無く、ランキングページに注意が出ない (県の公表残高より小さくなることがある。根拠 [令和6年版地方財政白書](https://www.soumu.go.jp/menu_seisaku/hakusyo/chihou/r06data/2024data/r06czb01-02.html))。
- **併せて直す (2026-12-01・審査の残り)**: 記事の確認項目 1 つ目に主語が無く、将来負担比率などにも積立分の扱いが当てはまるように読める (「地方債現在高とその歳出比には」を足す。次の改稿で)。指標定義シート (`packages/ops/src/blog/build-metric-definition-sheet.ts`) が将来負担比率・実質公債費比率の対象・分母を「企業 / 割合」と出す。
- **完了条件**: 単位が金額の単位になり、2 指標に積立分の注意が入って、指標の分母・期間の判定が前後で変わらないことを確かめて本番に出ている。
- **観測 (2026-12-16)** 2026-12-16: 同じ型の誤りが地方債以外にもあったので型ごと直した。① 換算の単位が元の単位と違う 73 指標 (千円の指標が「件/10万人」など) を元の単位に合わせた ② 平均年収・平均身長・平均余命・所定内給与額など、人口や面積で割っても意味のない 94 指標から換算の選択肢を外した ③ 地方債現在高とその歳出比に、満期一括償還の積立額を残高から除く扱いの注意を足した (令和6年版地方財政白書の本文で確認。https://www.soumu.go.jp/menu_seisaku/hakusyo/chihou/r06data/2024data/r06czb01-02.html 2026-12-16 閲覧) ④ 定義シートが将来負担比率・実質公債費比率の対象を「企業」と出す誤りを直した (標準財政規模 / 割合と出る)。①②はテストが再発を止める。分母・期間の指定は変えていない。残り: 本番のランキングページで単位と注意が変わったことの確認 (次のリリースと指標の定義の配信の後) と、公開記事の確認項目 1 つ目の主語 (次の改稿)
- **変更 (2026-12-16)** 直しは次のリリースで本番に出る。出た後に /ranking/local-debt-current の単位と注意を確かめる
- **観測 (2026-12-16)** 2026-12-16 (4803ded2e): 換算を外したことで、取り直しの workflow のテスト (data-refresh-scoped-workflow) が落ちていた。換算を持つ前提で annual-clear-days を使っていたため。この検査は workflow が変わった PR と週次でしか走らず、push 時の CI では見えなかった。換算を持つ件数の指標に替え、前提が崩れたら最初に落ちるようにした (152 件通過)

### [SURVEY-PAGES-01] 統計調査のページで、調査と関係のない指標が並び、最新年が誤って見える
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-09-25] [領域:データ] [期日:2026-12-26] [待ち:観測]

- **担当工程** [S] `survey-curator` 調査1件の最新年を紐付いた指標の収録年と照合。
- **一覧と詳細の件数 (12-15)** `rg -n 'countMap|Set|retired|dedup' apps/web/src/app/survey/page.tsx 'apps/web/src/app/survey/[surveyKey]/page.tsx'`。家計調査は公開キーと調査紐付けのローカル集計で単純和878件、終了9件・重複1件を除くと868件。12-26 に同じ配信版で再照合し、一致なら改修不要。不一致なら生成時に公開中の指標をハブ単位で一意に数え、全調査で一覧と詳細の件数一致を検査。

- **2026-12-13 オーナー決定 (推奨案で一括承認)**: 調査ページの注目欄を見せ方 (?norm=) の値で出す案を実装する。agent が足した問い「住民1人当たりの固定資産税が多い都道府県は?」の文面は承認。
- **済み (2026-12-13)**: 残り (a) を実装した。見せ方付きの問いも注目欄に出し、値はランキングのページと同じ読み方 (`fetchRankingValuesAction`)、単位・桁・題は `resolveRankingPresentation` の見せ方のもの、カードのリンクは `?norm=` 付き (`FeaturedRankingCard` の `norm`)。注目欄に出した問い (キーと見せ方) は「ほかのランキング」に重ねない。localhost の `/survey/medical-facility-survey` で一般病院数が「高知県 16.3施設/10万人」と出て `?norm=per_population` へ飛ぶことを確かめた。そのとき問いの文面が値と食い違う 3 件 (刑法犯・窃盗犯・生活保護受給者の「人口千人当たり」。値は 10 万人当たり) を見つけ、文面を「人口10万人当たり」に直した。本番に出るのは次のリリースのとき。残り: (b) の転送先と文面の確認のうち、この 3 件以外 (見せ方付きの問い 24 件の残り) は人の目で確かめていない。

- **済み (2026-11-14・7d417cfbc)**: 調査のページへ並べる指標を、指標計算式の分子の原典の調査だけにした (分母の人口・面積の調査へは紐付けない。)
- **残り 1 (オーナー判断)**: 分子の原典が調査マスタに無い公開中の 17 指標は、全原典での紐付けを残している (一覧は `packages/ranking/src/builders/__tests__/build-ranking-item-from-metric.test.ts` の `ALL_SOURCES_FALLBACK_KEYS`)。このうち 12 指標 (消防年報 5・救急・救助の現況 2・都道府県別の認定こども園の数の推移 1・事業年報 1・公害苦情調査結果報告書 1・通信量からみた我が国の音声通信利用状況 1・旅券統計 1) が `/survey/census` に並んだままである。原典を調査マスタ (`surveys.master`) と対応表 (`surveys.source-names`) へ登録して新しい調査ページを作るか、未分類にして `.claude/config/survey-taxonomy-ratchet.json` の公開中の解決件数 2508 と網羅率 100% を対象キー付きで訂正するかを決める。残り 5 指標 (公立学校のプール・体育館設置率) は原典「公共施設状況調」を既存の `public-facilities-status-survey` へ結ぶ対応表の追記で解ける見込みで、同じ調査であることを e-Stat で確かめてから足す。
- **残り 2 (本番の確認)**: このコミットをデプロイした後、本番の `/survey/census` で件数と一覧を確かめる (デプロイが指標の metadata と `app/survey/<id>/items.json` を生成し直して送る)。
- **残り (追補・2026-11-14)**: 国勢調査以外の毎年でない調査 (住宅・土地統計調査・経済センサス活動調査など) の編集情報に `surveyCycle` が無く、見出しの最新年が掲載データの最新年のままである。`apps/web/src/app/survey/[surveyKey]/page.tsx` の `parseLatestYear` は年が読めないとき固定値 '2024' を返し、その年で観測値を読みにいく。調査ページの関連テーマは全原典で解くので、分母の調査だけで結ばれたテーマが残りうる。`.github/scripts/metric-release-paths.mjs` の survey の種類が `overlay: false` で、手元で生成した `app/survey/<id>/items.json` を `r2-overlay-server.mjs` で重ねられない。`data/metrics/road-length-per-km2.ts` の unit が km のままである。
- **完了条件**: 本番の `/survey/census` の一覧に、分子の原典が国勢調査でない指標 (消防ポンプ自動車等現有数・携帯電話契約数・一般旅券発行件数など) が 1 件も無く、`ALL_SOURCES_FALLBACK_KEYS` が空になっている。見出しの最新年は取り込み済みの国勢調査の最新回 (現在は 2025 年) を表示している。
- **進捗 (2026-11-24・51dd391b1)**: 調査のページで年が読めない指標に固定の 2024 年を当てないようにした (年の列は「—」、代表カードから外す)。残り: ① 公共施設状況調の 5 指標の対応表の追記は、packages/data-configs の生成物の作り直しと `survey-master-consistency.test` の上限 (55→54) の更新を同じ差分で行う ② `apps/web/src/app/category/[categoryKey]/page.tsx` の parseLatestYear にも固定の 2024 の戻り値が残っている ③ 17 指標の扱いは判断待ち。
- **2026-11-30 オーナー判断 (判断表)**: 未分類にして基準を直す。理由: 12 指標が国勢調査のページに並んだまま
- **残り (追補・2026-12-12)**: 調査の編集情報 (`data/surveys/editorial/editorial.json`) の読者の問い 27 件が、転送済みのランキングのキー (`data/site/url-history/ranking-redirects.json` の `from`) を指していて、調査のページの「ほかのランキング」と代表カードから落ちている (`apps/web/src/app/survey/[surveyKey]/page.tsx` が実在キーだけに絞るため)。転送先のほとんどは `norm` 付きの親のページで、問いの文 (「人口10万人当たり〜」) が親の既定の見せ方と食い違う。次: survey-curator が 27 件ごとに、転送先のキーへ差し替えるか (`?norm=` を問いのリンクに持たせる型の追加が要るか) を決める。再現: 編集情報の各 `readerQuestions[].rankingKey` を転送の `from` と突き合わせる。完了条件: 突き合わせが 0 件。
- **27 件の対応 (2026-12-12)**: 24 件を転送先と見せ方 (`?norm=`) に繋ぎ直し、3 件 (転送先が同じ調査のランキングに無い) を外した。municipal-settlement-survey は 3 件を割ったので「住民1人当たりの固定資産税が多い都道府県は？」を足した (文面は agent が書いたので、オーナーか survey-curator の確認が要る)。見せ方付きの問いは注目欄に出さない (注目欄の値は実数で読むため)。**残り**: (a) 注目欄を見せ方の値で出す案 (`readRankingValuesFromR2` に norm を渡す) は未実装。(b) ranking-redirects の転送先が問いの文面と合わない例 (traffic-accident-deaths-per-100k → traffic-accident-deaths-per-100-accidents の series など) を人が確かめる
- **観測 (2026-12-16)** 2026-12-16: 17 指標の扱いを実装した (11-30 オーナー判断「未分類にして基準を直す」)。公共施設状況調の 5 指標は登録済みの公共施設状況調査へ結び、ページの読者の問いを 1→4 件にした (設置率は2006年度が最新という注意付き)。残り 12 指標 (消防年報・救急・救助の現況・旅券統計など) は原典が行政業務の集計なので surveyScope: not-applicable と理由を書き、分母の国勢調査などへ結ばない。ランキング・テーマ・ブログの網羅率は 3 つとも 100% のまま、解決件数の下限だけを対象キー付きで下げた (ランキング 2556→2544・テーマの指標カード 297→294・ブログの図 2353→2342。.claude/config/survey-taxonomy-ratchet.json の surveyScopeCorrection)。主出典が未登録で理由も無い指標はテストが止める。カテゴリのページの固定の 2024 年も外した。残り: リリース後に本番の /survey/census から消防ポンプ自動車等現有数・携帯電話契約数・一般旅券発行件数が消えたことの確認 (2026-12-16 時点の本番には残っている)・毎年でない調査の surveyCycle・問いの文面 24 件の人の確認
- **変更 (2026-12-16)** 直しは次のリリースで本番に出る。出た後に /survey/census の一覧と、家計調査の一覧と詳細の件数を確かめる
- **観測 (2026-12-18)** 調査のページ台帳 (data/content/pages/survey.json) の published が、ページの無い調査でも true になる。書き手 apps/web/scripts/sync-content-catalog.ts:237 は調査マスタの isActive だけを見ていて、ページが作られる条件 (結び付く公開中の県ランキングが 1 件以上。packages/ranking/src/exporters/ranking-items-per-url-snapshot.ts と surveys-snapshot.ts) を見ない。2026-12-18 の実測で本番 404 は 6 件: broadcast-reception-contract-statistics・electric-power-survey-statistics・noise-control-law-status-survey (結び付く県の指標が 0 件)、japanese-language-instruction-survey (唯一の指標が isActive:false)、after-school-club-status-report・dv-consultation-report (指標の値が R2 に無い)。household-survey は kakei-chousa へ 301 だが published のまま。指標の定義の surveyId だけからは本番の調査一覧 (app/survey/all.json 153 件) を再現できなかった (配信中なのに導けない調査が 30 件以上) ので、台帳は配信の判定と同じ入力から作る必要がある。完了条件: 台帳の published な調査がすべて本番 200 で、404・301 の調査が published でない
- **観測 (2026-12-18)** 調査のページ台帳の公開の判定を直した (apps/web/scripts/sync-content-catalog.ts): マスタの isActive に加えて、配信中の調査の一覧 (サイトマップと同じ生成済みの定数 SITEMAP_SURVEY_IDS) にあり、別の調査へ転送されないものだけを published にする。台帳の再生成 (npm run content:sync) は指標の一括生成が終わってから行う

### [PAGE-QUALITY-ERRORS-01] ページ品質の週次監査の error 164 件を種類ごとに減らす
タグ: [UI・UX] [種類:不具合] [実行:対話] [起票:2026-11-08] [領域:サイト] [期日:2026-12-19] [待ち:観測]

- **担当工程** [M] `ui-reviewer` 最新監査を型別に集計し最多の残存エラー1件を再現。
- **2026-11-30 の棚卸し**: 次の 1 段: 件数最大の 503 (94 件) の原因の特定

- **観測 (2026-11-06 の監査・Issue #1014)**: 対象 9,400 URL で error 164・warning 4,303 (HTML/RSC 肥大化・DOM 過剰・リンク重複・広告重複・構造化データ・画像切れ)。前の受け皿カード `PAGE-QUALITY-ERROR-BACKLOG-01` は既に無い。
- **次**: 管理画面 `/site/page-audit` で error を種類別に数え、件数の多い 1 種類から原因を直す。
- **進捗 (2026-11-25・5014b5b91)**: 2026-11-20 の全件で error 248 (http_status 96 うち 503 が 94・broken_images 90・duplicate_link_ratio 54・console_errors 6・page_errors 2)。`/geo/datasets/*` 50 件のリンク重複 (モバイルの開閉と右レールが同じ一覧を二重に描画) を直した。デプロイ後の監査で減ったかを確かめる。残り: 503 の 94 件 (`/areas/*/household-food-spending` と `/ranking/*`。再取得は 200 だが 7〜14 秒かかる)、画像切れ 90 件、`/themes`・`/japan`・`/category/energy`・`/category/ict` のリンク重複率 0.3 超 (原因未調査)。`geo-analysis-standards.md` の「狭い画面は本文上部の開閉式一覧」の記述が今回の変更と食い違うので直す。
- **完了条件**: error が 0 になり、Issue #1014 が自動で閉じる。
- **内訳 (2026-11-30・R2 `state/page-quality/latest.json` の 11-28 の監査)**: error 129 (11-20 の 248 から減少)。broken_images 90 (すべて blog-article)・html_bytes 14・503 は 11 (94 から減少。県の household-food-spending 10 と themes/education-culture)・console_errors 4・duplicate_link_ratio 4・page_errors 2・dom_nodes 2・-1 1・rsc_bytes 1。**画像切れ 90 件の原因**: 図ごとに暗い表示用の `-dark.svg` を併せて出し (`ResponsiveArticleImage.tsx`・`resolveDarkChartSource`)、暗い版の無い図は読み込みに失敗してから明るい版へ戻す設計。R2 に暗い版の無い図で 404 が出る (例: sme-business-sentiment-regional-gap の 3 枚、rice-spending-quantity-gap-2025 の 1 枚。明るい版は 200)。**次 (判断)**: (a) 暗い版の無い図を作り直して R2 へ出す、(b) 暗い版の有無を記事の図の台帳から引き、無い図では暗い用の img を出さない。(b) なら R2 を触らずに 404 を 0 にできる
- **2026-11-30 の是正 (オーナー判断 (a)・run 46345326627)**: 画像切れの 90 記事のうち 85 記事の図を `regenerate-blog-svgs.yml` で描き直して R2 へ出した (候補 1,354・上げた 1,154・Workers のキャッシュを purge)。本番で 85 記事の SVG を全件 GET すると、残る 404 は 13 記事の 24 枚 (depopulation-area-medical-facilities household-spending-before-after-inflation international-cooperation-volunteer-map population-migration-tokyo-concentration precipitation-snow-regional-gap prefecture-salary-gap-career prefecture-salary-remote-gap public-phone-count-gap purchasing-power-adjusted retail-establishments-by-prefecture temperature-extremes-map vacant-house-crisis)。どれも data JSON が旧い形 (`上位5・下位5` の手書きの data。例: prefecture-salary-gap-career/software-engineer-rankings.json) で、型の生成器が暗い版・mobile 版を作らない。**外した 5 記事**: Kindle の図の校訂 (`figure-corrections.json`) と重なる 4 記事 (industrial-water-manufacturing-nexus・fiscal-health-50years-trend・per-capita-income-gap・inbound-by-nationality-regional-preference) は BLOG-FIGURE-REDRAW-REGRESSION-01 で校訂を外すのと同時に描き直す。manufacturing-aichi-dominance は散布図 `fetched-employees-scatter.json` に source.json が無く描き直しが失敗する。**次**: 13 記事の data JSON を統一 schema (`blog-data-schema.md`) へ移して描き直すか、暗い版の無い図では暗い用の img を出さない (案 b) を併用するかを決める
- **統合 (2026-11-30・SITEWIDE-DUPLICATE-LINK-RATIO-01)**: duplicate_link_ratio の error 4 件は 11-30 に直した (66882b5fc・本番反映待ち)。設計どおりの重複 (共通ナビ・狭幅の代替 UI・図ごとの出典) を指標から分けるかは未判断。県のナビ (PrefectureNavigator) の地図と一覧の二重リンクが warning を押し上げる
- **(SITEWIDE-DUPLICATE-LINK-RATIO-01) 2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 指標は変えず error 4 件だけ直す / なし
- **観測 (2026-12-05・W48 週次レビュー)**: `data/page-quality/metrics/ui-review-latest.json` が 2026-11-20 のまま更新されず、読んだ切り出しは 8/208。ページ UI の週次確認は W48 で判定不能。
- **観測 (2026-12-16)** 2026-12-16: 12-12 の監査の error は 857 件。うち 830 件 (html_bytes 682・dom_nodes 146・rsc_bytes 2) は前週比 30% 超の判定で、12-12 のリリースでテーマの構成を作り直し、ランキングの表を 47 行とも HTML に出した (オーナー決定) 段差。前週が新しい値になる次回は出ない見込みで、12-19 の監査で確かめる。画像切れ 13 件はすべて暗い版の図で、代替表示があるものを warning に数える変更 (fc0076e64・12-13) が効く。/geo の実行時・コンソールのエラー 3 件は、同じ計測器で測ると外部の広告の通信の切断 (odr.mookie1.com) だった。監査が本番の広告と GA4 を読み込んでいたので、共通の遮断 (ad-traffic-block) を計測と撮影の両方に入れ、エラーの文面も指摘に残すようにした (入れた後は 3 回とも 0 件)。残り: /areas/<県>/household-food-spending の 503 が 11 件。原因と見ている R2 の同時取得は THEME-R2-FETCH-FANOUT-01 で減らし、本番反映待ち。12-19 の監査で 503 が残れば Workers のログの終了理由を調べる
- **変更 (2026-12-16)** 12-19 の週次監査で error の内訳 (前週比の段差・画像切れ・503) を見て次を決める

### [THEME-R2-FETCH-FANOUT-01] 指標の多いテーマの読み込みで R2 の取得がときどき落ちる
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-11-03] [領域:サイト] [期日:2026-12-26] [待ち:観測]

- **担当工程** [M] `tdd-guide` 家計テーマ1件で全国系列の取得数を調べ、全国カタログ外の取得を特定。
- **県内比較と市別も検査 (12-15)** `node --import tsx --input-type=module -e 'import {municipalityMetricKeysForPrefectureTheme as m} from "./packages/data-configs/src/geo-scope/scope-theme-links.ts";console.log(m("living-housing").length)'` は141。readMunicipalityRanking は各2読取で最大282呼び出し（実通信数は未測定）。12-26 に両ページの初回の読取数・転送量・応答時間を測り、負荷が小さければ事前集計は見送る。全取得失敗を「準備しています」で正常保存しないことを模擬試験する。

- **済み (2026-11-14・ef33165c6)**: `loadThemeData` の R2 への取得を、定義・値・全国の系列を通して同時に 24 本までに絞り、失敗した定義と値を 1 回だけ取り直すようにした。
- **残り**: 本番 (Workers の R2 バインディング) のテーマページのログで、`readRankingItemFromR2: failed` と `readAllYearsRankingValuesFromR2: failed` が出ているかを確かめ、結果を記録する。Cloudflare のログを見るにはログインが要るので、週次の計測の記録か、オーナーが開いたログから読む。2026-11-03 の `fetch failed` は直す前のコードでも 2026-11-14 のローカルでは再現しなかった (単独 5 回、5 ページ同時 2 回とも 189 指標がそろった) ので、ローカルで再び起きたら、そのときの開発ログの失敗件数と、同時に開いていたページの数を記録する。
- **残り (性能の切り分け)**: 同じページの描画 1 回ごとに `app/japan/<metric>/series.json` 不在の警告が 131 件出る。5 ページを同時に開くと 1 ページあたり 42〜47 秒かかり、これは同時数の上限を入れた後も変わらなかった。R2 に無い全国の系列を取りに行かない方法 (全国の系列がある指標の一覧を先に引く、など) を決める。
- **残り (追補・2026-11-14)**: テーマ household-food-spending は描画 1 回ごとに `app/japan/<metric>/series.json` 不在の警告が 131 件出る (189 指標のうち 131 指標が R2 に無い全国の系列を毎回取りに行く)。5 ページを同時に開くと同時数の上限に関係なく 1 ページ 42〜47 秒かかるので、開発サーバーの遅さの主因は取得の同時数ではない。`loadThemeData` の説明コメントに「TopoJSON を並列取得」が残っていて、同じ関数の中のコメントと食い違う。
- **完了条件**: 本番のログで上の 2 種類の失敗の有無を確かめた結果を、このカードか improvement-log に日付つきで記録した。
- **棚卸し (2026-11-24)**: 全国の系列を持つ指標の一覧が git にも R2 にも無いので、取りに行かない仕組みを作るには一覧の置き場 (packages/stats-r2 の生成・CI・R2) を決める必要がある。メモリに覚える方式は `r2-storage-design.md` のキャッシュの禁止に当たる。方式を決める。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: git の data/themes/japan/catalogs.json を一覧の正本にする / なし
- **観測 (2026-12-16)** 2026-12-16: 全国のテーマの台帳に無い指標は、公式の全国の系列を取りに行かないようにした (load-theme-data.ts)。台帳は catalogs.json と kakei-catalogs.json を束ねる JAPAN_CATALOGS を読む (catalogs.json だけだと家計の指標が落ちる)。テーマの全 1,657 指標を公開 R2 と突き合わせ、系列がある 372 指標のうち台帳に無いのは day-time-population-ratio の 1 つだけだった (全国では常に 100 なので f74008e19 で意図して外した指標)。逆に台帳にあって系列が無いのは railway-passengers と railway-station-count。手元の /themes/household-food-spending は 200 で、開発ログに不在の警告は無い。テスト 400 件と web の型検査が通過。未デプロイ。残りは本番のログで読み取りの失敗の有無を確かめること (12-26 の県内比較の測定と合わせる)
- **変更 (2026-12-16)** develop で実装済み・未デプロイ。残りは本番反映後のログで読み取りの失敗の有無を見るだけ
- **観測 (2026-12-20)** 2026-12-20 #1393 (Theme Alert 12-18): household-food-spending の表示検査が 1440px・390px とも HTTP 503 と見出しの待ち時間切れ。12-20 09:50 JST の本番は 200 (0.24 秒) で、検査の時点だけ落ちていた

### [METRIC-DISPLAY-UNIT-WIRING-01] 指標の定義の表示単位 (display) を全画面で効かせる前に、71 指標の換算を監査する
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-02] [領域:サイト] [期日:2026-12-26] [待ち:観測]

- **担当工程** [S] `data-ingester` CSVの1指標で元単位・精度を検証。画面の整形はUNIT-NOTATION-FORMAT-01へ。
- **済み (2026-11-14・2f232a070)**: 表示単位を決める入口を単位の正典に 1 つ置き (`resolveMetricDisplayScale`: 指標の定義が displayUnit を書いていれば定義、無ければ図の規則で、どちらか 1 つだけを掛ける)、ランキングのページ (都道府県・元の計算方法) の上位と下位・推移・地図のホバー・表・県の詳細と、ブログ本文のランキングカード (`/api/ranking-card`) が同じ単位・倍率・小数桁で出るようにした。
- **残り (R2 の作り直しが要る)**: 定義を直した 22 指標の item.json を作り直す (作り直すまで、入港船舶総トン数は小数 1 桁、年金総額は万円 9 桁で出る)。値を整形済みの文字で R2 に焼いている面 (ホームの注目カード、サイドバー、関連ランキング、カテゴリと調査の一覧の「1 位」) は、`generate-ranking-items.ts` の `deriveFeaturedTop` に `applyRankingValueDisplay` を通して値を表示単位で焼き、読む側 (`rankingTop1Label`・`RankingSidebarClient`・`RelatedRankingsGrid`・`FeaturedRankings`) の単位を同じリリースで表示単位へ切り替える。片方だけ先に出すと「637,958 万円」のように値と単位が食い違うので、R2 の作り直しと画面の切り替えを同時に行う。
- **残り (実装)**: テーマのページの地図と表の節 (`RankingVisualizationSection` に `valueDisplay` を渡す) と指標のタイル、title・seoTitle・seoDescription・FAQ・構造化データを表示単位で書く。seoTitle と seoDescription は指標の定義に実数を書いた文字列なので、`seo-meta-facts` の照合と合わせて作り直す。
- **残り (判断)**: ① CSV の値を表示単位へ直すか。推奨は元の単位のまま (ダウンロードは再利用が目的で、丸めると桁が落ちる。単位の列が元の単位を名乗るので値と単位は食い違わない)。② 型の画像 (`chartValueLabels`) が定義の表示単位を読むか。定義が図の規則と違う単位を選んだ 7 指標 (再エネ設備容量 4 指標の MW と 万kW、水道年間給水量の 百万m³ と 億m³、水道の施設能力と工業用水量の 万m³/日 と m³/日) で、ページと画像の単位が違う。推奨は型の画像も `resolveMetricDisplayScale` を読む (入口が 1 つになり、ブログの図の前後の画像で確かめる)。③ 市区町村の表示を換算するか。推奨は換算しない (都道府県向けの表示単位では小さい町村が 0 に丸まる)。④ 指標の定義の unit の文字列「ｍ3」14 件と「m3」6 件を 1 つに直すか。推奨は直さない (表示は `formatUnitForDisplay` で m³ にそろっており、文字列を直すと再取り込みが要る)。
- **完了条件**: 監査済みの表示単位が、ランキングの表・カード (注目・サイドバー・関連・一覧の 1 位)・title・テーマで同じ値と単位で出て、型の画像とも単位と小数桁が一致し、`check:display-units` と `validate:config` が誤った換算を止める。CSV と市区町村は上の判断の結果に従う。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 4 点とも推奨が書かれている
- **観測 (2026-12-16)** 2026-12-16: 実測すると、残りのうち item.json の作り直し (定義に表示単位がある 62 指標で R2 との食い違い 0)、注目・サイドバー・関連・一覧の 1 位、テーマのタイル・表・説明文、title と要約の構造化データは develop で済んでいた。この日に足したのは 3 つ。(1) 解説の生成と審査に表示単位の値を渡す (事業税は 15,450億円)。(2) 既に R2 にある解説は元の単位の大きい値が 440 件に残っていたので、ランキングのページが読む所で表と同じ単位に書き直す (本文・FAQ・FAQPage。440 件に通して 424 件が変わり、残りは表も元の単位の指標か、平均の上下 5,000円 のような表に無い幅)。(3) 型の画像 (chartValueLabels と散布図の軸) が定義の表示単位を読む (FIP の設備容量は 万kW でなく MW)。判断 1・3・4 は推奨どおり変えない。確認は web のランキング 216 件・管理画面 708 件・解説 142 件のテスト、localhost の 3 ページ。残り: main への反映後に、本番の /ranking/business-tax から「千円」の大きい値が消えたことを確かめて閉じる
- **変更 (2026-12-16)** develop で実装と検査が済み。残りは次のリリース後に本番の事業税と再エネ設備容量のページで、表・解説・画像の単位がそろうことを見るだけ

### [SEARCH-IMPRESSIONS-STEP-1112-01] 11-12〜13 に検索の表示回数が半分に落ちた段差が続いているかを確かめ、原因を割り当てる
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-12-02] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **起点 (2026-12-02・growth-levers の試運転)**: 施策の表でブログの PV が前 3 週の平均から -36% (W47)。GSC の日次 (`data/gsc/snapshots/2026-W47/daily.csv`) では、サイト全体の表示回数が 11-11 の 32,328 から 11-13 の 14,317 へ段差で落ち、以後 1.4 万前後。掲載順位は 7 前後のまま、クリック率は 2.5% → 3.4% に上がった。ブログの 7 日のクリックは 1,686 → 826・表示回数 105,853 → 45,596 (`pages-finalized7d.csv` の W46・W47)。減ったのは 318 記事に広がり、上位 5 本で減少の 19%。GA4 のチャネル別 (28 日窓) では検索以外は減っていない。
- **[仮説]** 11-12 以前の表示回数が一時的に高かった (rolling28d の表示回数は W44 52.9 万 → W46 71.2 万 → W47 68.2 万)。11-14 の重複記事 9 組の 301 転送は、段差 (11-12) より後なので主因ではない。
- **検証コマンド**: W49 の snapshot で `data/gsc/snapshots/2026-W49/daily.csv` の日次の表示回数と、`data/gsc/history.csv` の rolling28d を読む。記事別の日次は `GOOGLE_SERVICE_ACCOUNT_KEY_JSON` を入れて `node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-05 --end 2026-11-20 --dims date,page --filter 'page*=/blog/'`。
- **足りない記録**: GA4 の snapshot には記事別の週次の PV が無い (`pages-clean.csv` は 28 日窓だけ)。記事別の週の比較は GSC の 7 日のクリックで代える。
- **期日後の判定**: 日次の表示回数が 2 万を超えて戻っていれば一時的な上振れとして閉じる。1.4 万前後が続けば、上位の検索語ごとの表示回数の変化を出し、減少の 8 割以上を原因 (検索語・ページ・301) に割り当てる。原因が決まるまで、記事の書き直しで対処しない。
- **統合 (2026-12-06)**: backlog の `GSC-IMPRESSION-DROP-1113-01` は完了条件 (候補が絞れない理由を W48 レビューに記録) を満たしたので閉じ、残りをこのカードに寄せた。W49 の snapshot は 12-12 の週次計測で入るので期日を 12-12 へ引き直す。12-29 以降に local-government-debt-burden の語の戻し (12-01 公開) の効果を、12-02〜12-29 の 28 日クリックと「県債 ランキング」「都道府県 借金 ランキング」の表示で W44 (73 クリック) と比べる。同じ形の改稿を他の記事 (foreign-residents・household-spending・childcare・konbu) へ広げるのはその後。停止条件: 原因が分かるまで title や URL の構造を広い範囲で変えない。
- **語の戻しを広げるときの候補 (2026-12-06・GSC page×query 11-01〜11-28、表示の上位 60 記事)**: 検索語から「ランキング・都道府県・県・日本・全国」を除き、2 文字の組が本文 (題を含む) に 6 割未満しかない検索語の表示を記事ごとに足した。
  上位: tuna-consumption-quantity-vs-sex-ratio-total (表示 1,599 の 100%。「マグロ消費量 ランキング」265・順位 6.6)、automotive-industry-transformation-map (812 の 84%。「自動車 生産量 ランキング」140)、alcohol-prefecture-map (1,686 の 58%。「アルコール 消費量 日本 ランキング」343)、public-bath-count-per-100k-prefecture-gap (41%)、roadside-station-count-prefecture-gap (22%。「道の駅 一番多い県」235)、avg-height-high-school-2nd-male (21%。「新潟県 身長 高い理由」308)、municipality-count-prefecture-gap (19%)。
  ずれがほぼ無いのに表示が多くクリックが少ない記事 (middle-school-height-east-west-puzzle 表示 9,057・クリック 4、livable-prefecture-composite-ranking 8,206・56、bonito-catch-prefecture 7,415・32) は語の戻しの対象ではない。
  再現: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-01 --end 2026-11-28 --dims page,query --filter 'page*=/blog/' --limit 25000` と本番の記事の本文の照合 (照合は粗い文字の組で、意味の判定ではない)。
- **切り分けの結果 (2026-12-06・GSC API の日次とページ別・検索語別。窓は P0=10-08〜14 / A=11-05〜11 / B=11-14〜20 / C=11-27〜12-03。GSC の日付は米国太平洋時間)**:
  - 段差は 12-03 まで続いている (1 日の表示 1.2〜1.6 万・クリック 350〜540)。端末 (スマホ -59%・パソコン -52%) と国 (日本だけ) に偏りは無い。
  - 段差の前 (W44〜W45) は 3 週間の上振れだった。週の表示は W41〜W42 の 11.4〜11.7 万から W45 の 20.8 万へ増え、W47〜W48 は 9.0〜11.4 万。A→C で失った表示 (ページ別の合計で約 11.9 万) のうち約 8.1 万 (68%) は上振れの戻りで、中身は地域ページ (`/areas/…/cities/…`。「阿波市 人口」のようにクリックがほぼ 0 の検索語の 7〜10 位) 5.5 万とブログ 2.3 万。検索語別では 7〜10 位の表示が 48,346 → 8,575。
  - 残り約 3.8 万 (32%) は、上振れの前より下がった分。P0 と C の週のクリックは、ブログ 1,382 → 876 (63%)、県のランキング 1,932 → 1,186 (61%)、調査ページ 42 → 26、トップ 46 → 19。市区町村ランキング 223 → 720 と地域ページ 260 → 371 は増えた。減りは広く、ブログの減りは上位 20 記事で 50%。順位は動かず表示だけ減ったページが多い (例: `/ranking/real-disposable-income` 4.8 位 → 5.1 位でクリック 30 → 1)。
  - 11-14 の重複記事の 301 は段差 (GSC の 11-12〜13) より後で、原因ではない。市のページは 200・index 可・canonical は自身 (Googlebot の UA で確認)。
- **同じ時期に起きたこと (どちらも事実。どちらが効いたかは未確定)**:
  - Google: November 2026 core update (開始 11-10・13 日 20 時間) と December 2026 core update (開始 11-24・12-06 時点で継続中)。出典: Google Search Status Dashboard の Ranking の履歴 https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history (2026-12-06 閲覧)。
  - サイト: 11-11〜13 にブログ・県・市区町村・ランキングの広告の段を AdSense へ入れ替えた (0546cee5c・f1560b2e0・b697b1846・37cf41e12 ほか)。週次の PSI (`data/psi/history.csv`) のスマホの CLS は、19 ページすべてで 11-06 の 0.000〜0.030 から 11-13 に 0.13〜0.33、11-28 と 12-04 は 0.15〜0.47 (19/19 が 0.1 超)。パソコンは 0/19。原因の要素は `ADSENSE-AUTOADS-TOP-CLS-01` (backlog)。
- **[仮説 1]** 下がった分はコアアップデートによる再評価。**[仮説 2]** スマホの CLS の悪化がその評価に効いた。**検証**: December core update の完了を上の履歴で確かめ、完了から 7 日以上あとの 1 週と 11-03〜11-09 を `node .claude/scripts/metrics/gsc-query.mjs --start <開始> --end <終了> --dims page --limit 25000` で比べる (Google の勧める比べ方: https://developers.google.com/search/docs/appearance/core-updates 2026-12-06 閲覧)。CLS を直した場合は、直した日から 28 日のブログと県のランキングのクリックを P0 と比べる。**判定**: 完了後の週でブログと県のランキングのクリックが P0 の 8 割 (1,106・1,546) を超えれば閉じる。超えなければ、順位が 3 以上落ちたページを内容の見直しの対象に並べる。コアアップデートの継続中は、順位を理由に記事を書き直さない。
- **再現**: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-08-10 --end 2026-12-03 --dims date --limit 200` (全体)、`--filter 'page*=/blog/'` などで種類別、上の 4 つの窓で `--dims page` と `--dims query`。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): W49 daily.csv は 12-03 までで、12-01〜12-03 の表示は 15,509/15,487/15,311 (2 万に戻っていない・1.4〜1.6 万の段差が継続)。history.csv の rolling28d 表示は W46 711,916→W47 681,779→W48 615,555→W49 516,841。status.search.google.com/incidents.json で December 2026 core update は begin 2026-11-24T15:02Z・end なし (2026-12-15 時点で継続中、21 日目)。November 2026 core update は 11-10〜11-24 で終了。W50 の snapshot はまだ無い (最新は W49)。 / 残り: コアアップデート完了の後 7 日以上の週との比較 (完了前のため不可)。12-06 の切り分けで割り当て済みは 68% (8 割に未達) で、残り 32% の原因は未割り当て。12-29 以降の local-government-debt-burden 語の戻しの効果測定。 / 次に見る日: 2026-12-19 (12-19 (土) の週次で W50 snapshot (daily が 12-10 頃まで伸びる) が入り、同日に incidents.json で December core update の end を再確認できる)
- **観測 (2026-12-20)** 2026-12-20 Muse #1443: W47 の段差 (表示 208,092 から 99,473。W50 のレビューと一致) を、W44〜W50 のセクション別に「表示が消えた・順位が落ちた・CTR が落ちた」に分けて切り分ける手順として足す

### [STRATEGY-GATE-UNIT-ECONOMICS-01] 商品 pilot の限界利益と工数込み採算を、記録から計算して管理画面に出す
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-27] [領域:戦略] [期日:2026-12-28] [待ち:観測]

- **背景 (2026-10-27 の棚卸し)**: 事業戦略 §4.4「価格と採算」は限界利益と工数込み採算の式を定めているが、計算している場所が無い。運営者の時間単価と pilot の工数上限も未決で、式に入れる値が揃っていない。
- **次**: ① オーナーが時間単価と工数上限を決め、§3.4 に書く (対話) ② `data/products/sales-ledger.json` の実売・返金・手数料と工数の記録から、商品ごとの限界利益と工数込み採算を計算して `/strategy/revenue` に出す。工数の記録先が無ければ、先に台帳 (`config/datasets.mjs` に1行) を決める。
- **禁止**: 時間単価が未決の間は工数込み採算を0や推定値で出さない (「単価未決」と表示)。
- **完了条件**: 単価と工数上限が §3.4 にあり、画面の採算が台帳の値から再計算できるテストがある。
- **順番 (2026-10-27 オーナー決定)**: 判断ゲート4枚の最後。実売が計2件・¥413 (販売台帳、〜2026-09-30) で、採算を計算しても判断が変わらないため。単価と工数上限の対話は、商品の実売が増えたときか有料 pilot を始めるときに行う。
- **2026-11-30 オーナー判断 (判断表)**: 待つ。理由: 実売 2 件・¥413。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [NAV-CLICK-COVERAGE-01] サイト内リンクのクリックを既定で全件計測し、名前の無い導線を週次で減らす
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:管理] [期日:2026-12-19] [待ち:観測]

- **済み**: Geo の導線名 (a95fbbdbd) は 11-22 のリリース (#1296) で本番に出た (本番の `/geo` に `geo_analysis_list` 8 本を確認)。11-23 に本番 10 ページへ合成クリックを送って実際の `unlabeled` を数え、多い 6 部品に名前を付けた (develop・未デプロイ。値と実測は `analytics-event-standards.md` の 2026-11-23 の節)。localhost で東京都のページの名前の無いリンクは 80 → 11 本。
- **残り (観測・期日 2026-12-05)**: 11-22 のデプロイから 2 週後の土曜の週次計測で、`nav-click-surfaces.csv` の `unlabeled` × `geo` (2026-W44 は 1,959 件) を読む。拡大・縮小の見立ては仮説で、検証コマンドと判定基準は `analytics-event-standards.md` にある。11-23 の 6 部品は次のリリースから効くので、`unlabeled` × `ranking`・`areas` の比較はそのデプロイ日を境に読む。
- **残り (実装)**: ① 1 ページに 1〜6 本残る `unlabeled` (カードの見出しの「すべて見る」・`/municipalities` のテーマのカード・ブログの体験記と運営者のカード)。測り方は本番で全リンクに合成クリックを送り、送られた `nav_surface` を数える (DOM を数えるだけでは手動計測の部品を `unlabeled` と誤って数える)。② **P3**: `page-quality` の全 URL 静的解析に「名前の無いサイト内リンク数」「計測担当の無い広告リンク数」を足し、テンプレート別に縮小専用の基準線を置いて、違反を `UI-FIX-*` の起票に流す。描画後に出るリンクは代表 URL のブラウザ検査で数える。**衝突注意**: `UI-CHART-TEXT-LOOP-01` (ブランチ `wip/ui-chart-text-loop-01`) と `SITE-DISPLAY-SEMANTICS-AUDIT-01` も同じファイル群 (`.claude/scripts/page-quality/lib/ui-report.ts` の `UI_METRIC_KEYS`・`types.ts`・`page-quality-budgets.json`・`measure-static.ts`) に指標を足すので、並行して実装せず、後から入る側が先行分を取り込んでから足す。
- **停止条件・禁止**: クリックを止める処理 (`preventDefault` / `stopPropagation`) を入れない。見た目・マークアップ構造・クラスを変えない。タブ切替・スクロール等の画面内操作とアフィリエイトの表示回数計測は対象外。
- **完了条件**: ② 本番デプロイ後の週次 page-quality に新指標が出て、違反を 1 件注入すると検知されることを確認済み。③ 週次の計測サイクル出力に被覆率と `unlabeled` 上位が出ていることを確認済み。④ デプロイ後 2 週の計測で `unlabeled` の割合を読み、次に名前を付ける部品を決めている。
- **進捗 (2026-11-24・4db50ce7d)**: ① の残りの部品 (カードの見出しの操作・運営者のカード・市区町村のテーマ) に導線名を付け、台帳 `analytics-event-standards.md` に記録した。残り: ② page-quality の新しい指標 (手で計測するリンクを名前なしと数えない方法を決める)、12-05 の unlabeled の読み取り、本番での再計測。
- **棚卸し (2026-11-25)**: ① の部品は 4db50ce7d で済み。② の「名前の無いサイト内リンク数」の実体は `packages/ops/src/page-quality/lib/{ui-report,measure-static}.ts` と `page-quality-budgets.json` にある (本文の `.claude/scripts/page-quality/lib/` は古い)。手で計測するリンクを名前なしと数えない方法の設計が要る。
- **期日の引き直し (2026-12-06)**: ② の設計 (手で計測するリンクを名前なしと数えない方法) は未着手で、今週の計画に無い。12-19 に unlabeled の件数を読む
- **ブログ→ランキングの減少の切り分け (2026-12-06・W50 Must 2 の ②)**: GA4 の週次 snapshot の重ならない 28 日窓 W41 (09-13〜10-10) と W48 (11-01〜11-28) を比べた (`data/ga4/snapshots/<週>/{internal-transitions,pages-clean,landing-context}.csv`)。
  | 見たもの | W41 | W48 | 読み方 |
  |---|---:|---:|---|
  | ブログの閲覧数 | 10,428 | 10,341 | 横ばい |
  | ブログ→ランキングの遷移 (率) | 893 (8.56%) | 741 (7.17%) | -152 |
  | ブログ→ブログ以外の遷移の合計 (率) | 1,169 (11.2%) | 1,178 (11.4%) | 横ばい。減った分は検索 +76・テーマ +47・地域 +35・調査 +32 へ移った |
  | ブログに着地した訪問 / 1 訪問のページ数 | 7,080 / 1.68 | 6,106 / 1.52 | 2 ページ目以降 4,803→3,195 (-1,609) = 流入の減少 -645 + 記事あたりの率の低下 -963 |
  | ランキングに着地した訪問 / 1 訪問のページ数 | 6,821 / 2.06 | 8,752 / 2.05 | 回遊は落ちていない |
  結論: ブログ→ランキングの減少は、ブログに足した導線 (検索・テーマ・地域・調査) への置き換わりで、ブログからの出口の合計は減っていない。ブログ着地の回遊の低下の最大は local-government-debt-burden (着地 465→51・2 ページ目以降 423→16、10-02 の改稿後の検索の減少。語の戻しの効果は annual の SEARCH-IMPRESSIONS-STEP-1112-01 が 12-29 以降に読む)。記事あたりの率が下がった記事 (rice-harvest 1.85→1.20・academic-achievement 1.54→1.27 など) は、本番の記事内のランキングへのリンク数 (1〜8 本) と回遊の高低が対応せず、「リンクを足せば戻る」は支持されなかった。
  注意: landing-context の行数が W41 355 → W48 569 と違い (上位の打ち切りの差)、着地の訪問数の比較には取り込み範囲の差が混ざる。ホーム着地の 1 訪問のページ数が W48 で 0.95 (1 未満) で、着地の集計に page_view の無い訪問が混ざっている [仮説]。検証: `ga4-query.mjs --dims landingPage --metrics sessions,screenPageViews --filter 'landingPage==/'` を GA4 のキーがある環境で取り、page_view 0 の訪問の数を出す。記事別の遷移 (pageReferrer × pagePath) は、この Mac に GA4 のキーが無く取れていない (`AUTH-CREDENTIAL-REGISTER-01`)。
- **記事別の遷移 (2026-12-06・GA4 の pageReferrer × pagePath、09-13〜10-10 と 11-01〜11-28)**: ブログ→ランキングは 858→721 (8.23%→6.97%)。差 -137 = 遷移率の高い記事の流入減 -193 (local-government-debt-burden 12.5%・PV 630→64、academic-achievement 15.1%・430→172、rice-consumption 22.1%・163→76) + 記事あたりの率の低下 -110 + 新しい記事 +228 + 消えた記事 -46。
  流入が増えた記事は遷移率が低い (automotive-industry 3.8%・PV 442、childcare-friendly 1.6%・316、livable-composite 0.9%・217、suicide-rate 0%・132)。総合ランキングの記事は本文に順位表を持つので、ランキングへの遷移率の低さはリンクの不足と決められない [仮説]。検証: 遷移率の低い 4 本で、記事を読み終えた人 (read-progress 100%) の次のページの内訳を GA4 で出す。
  再現: `node .claude/scripts/metrics/ga4-query.mjs --start 2026-11-01 --end 2026-11-28 --dims pageReferrer --metrics screenPageViews --filter 'pagePath^=/ranking/' --filter 'pageReferrer*=stats47.jp/blog/' --japan --limit 5000`。
### [THEME-SEO-UNIFY-01] テーマの題・説明文・FAQ を地域の単位に関係なく 1 か所で作り、検索の表示回数を測る
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-12] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **オーナー決定 (2026-11-12)**: テーマは 1 つのページの種類で、日本・都道府県・県別・市区町村は横串の分類。専用ページの特例は認めず、題・説明文・FAQ は共通の仕組みで入れる。URL は変えない (GSC W44 でテーマの検索表示の 92% が `/areas/<県>/<テーマ>` で、揃えると全件に 301 が要るため)。
- **済み (2026-11-12)**: `features/theme-dashboard/lib/theme-seo.ts` が 4 種類のページの題・説明文・FAQ を作り、地方財政の専用ページを共通の章へ載せ替え、日本全体のテーマ 42 件と 8 件を全国のテーマへ 301 した (`theme-redirects.json`)。
- **計測の注意**: この変更の後の週から、ページの種類ごとの記録の「テーマ」と「地域」は前の週と比べない (分類が変わり、W44 の閲覧で数え直すとテーマは 1,833 → 5,023)。
- **測り方**: デプロイ日を境に 4 週、GSC のテーマの 1 ページあたりの表示回数とクリック率を前後で比べる (`data/gsc/snapshots/<週>/pages.csv` の `/themes/`・`/japan/`・`/municipalities/themes/`・`/areas/<県>/<テーマ>`)。基準は W44 の 61 ページ・週 2,817 表示 (1 ページあたり 46。ランキングは 120)。[target: テーマの 1 ページあたりの週の表示 46 → 70 (+50%)。根拠: 題に検索語を入れたランキングが 120 で、その半分まで寄せる見込み] 届かなければ、ページ別の検索語 (GSC の page×query) を取って題の語を直す。転送は前後 4 週で転送先の `/themes/<テーマ>` の表示とクリックを比べる (転送元の 864 表示が移るか)。
- **未決 (11-13 観測)**: 全国のページは公式の全国の値がある指標 (962 指標のうち 371) だけを出すので、28 テーマで題に入る主な指標 (`themeLeadLabels`) がページに出ない。エネルギー消費・職業別年収・自治体 DX の 3 テーマは全国のページに章が 1 つも描かれない。全国の題を全国の値がある指標から作るか、章の無い全国のページをどう扱うか (県の選択へ促す・noindex など) をオーナーが決める。4 週の測定中は題を変えない。
- **完了条件**: 地方財政の載せ替えと台帳・管理画面の統一が済み、4 週の比較を記録している。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 4 週そろう W49 まで待つ。章なしの 3 テーマの noindex はオーナー / 本番反映
- **変更 (2026-12-15)** 2026-12-15 の実測 (目標に届いていない): テーマ (/themes/) の 1 ページあたり表示 (pages.csv 28 日窓): W44 60 ページ 2,749 表示=45.8 → W45 43.7 → W46 38.8 → W47 30.7 → W48 24.0 → W49 64 ページ 1,243 表示=19.4。目標 70 に対し 19.4 (28%)。themes+japan+muni-themes の合計 1 ページあたりは 25.0 (W44) → 17.7 (W49)。クリックは themes 72→34。サイト全体の rolling28d 表示は 52.9 万→51.7 万でほぼ同じ (全体は落ちていない)。コアアップデートと 11-12 の段差が重なり、題の効果とは切り分けられない。 / 残り: 目標未達の原因切り分け (ページ別の検索語 page×query で題の語を直す)。4 週の比較の記録 (カードにも improvement-log にも未記録)。章なし 3 テーマ (エネルギー消費・職業別年収・自治体 DX) の扱いをオーナーが決める。転送先 /themes/<テーマ> の表示とクリックの前後比較。 / 次に見る日: 2026-12-19 (W50 の snapshot で反映後 4 週 (11-15〜12-12) がそろうため、同じ pages.csv の集計で再比較する)

### [STRATEGY-GATE-ADSENSE-UNITS-01] AdSense の枠を外す基準を決め、ユニット別の数字と並べて管理画面に出す
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-27] [領域:戦略] [待ち:時期] [期日:2026-12-19]

- **背景 (2026-10-27 の棚卸し)**: 事業戦略 §4.1 は「ユニット別の収益・視認率を週次で比べ、効かない枠を外す・動かす」と決めているが、外す基準 (何週続けて何を下回ったら外すか) が書かれていない。`/strategy/revenue` はユニット別 CSV (`history-units.csv`) を表示するが、判断の基準が無いので数字を見ても決められない。モバイルの手動枠の扱いも「再開後の実測で決め直す」のまま期日が無い。
- **次**: ① オーナーと基準 (例: 視認率・1,000表示あたり収益の下限と連続週数) と見直しの期日を決め、§3.1 か `manual-ad-policy.ts` に書く (対話) ② `/strategy/revenue` のユニット別表に基準を下回ったユニットの印を出す。
- **禁止**: 基準を画面側に直書きしない。基準の置き場を1か所にする。
- **完了条件**: 基準が SSOT に書かれ、画面がそれを読んで下回ったユニットに印を付けるテストがある。
- **順番 (2026-10-27 オーナー決定)**: 判断ゲート4枚の 1 番目 (AdSense 基準 → `STRATEGY-GATE-TABLE-01` → `STRATEGY-GATE-ADMIN-PILOT-01` → `STRATEGY-GATE-UNIT-ECONOMICS-01`)。`ADSENSE-PLACEMENT-01` の4週判定 (Due 2026-11-14) より前に基準を決める。
- **前提 (2026-10-27 `/strategy/revenue` で観測)**: W42 のユニット別表で 10 ユニット中 5 つが `match_status=unmanaged` (blog-inarticle・ranking-incontent-mobile・ranking-footer-multiplex・hub-incontent・content-footer-multiplex)。収益上位 2 つを含むので、コードの枠 (`code_slot`) との対応を先に埋めないとユニット別の基準を配置の判断に使えない。また W42 の前週比は停止中の W34 と比べた値 (+1712%) なので、再開前の週と比べない表示にする。
- **候補 (2026-11-25・右レールを線で区切る変更のときに見つけた)**: home と `/category/*` の右レールは AdSense (300×250) から始まり、ほかのページ (ランキング詳細・ブログ詳細・市区町村) は内容のカードが先で AdSense は 2 番目以降にある。2026-12-05 の判定の前に順序を変えると比較が崩れるので動かしていない。判定のとき、先頭を内容のカードにそろえるかをユニット別の数字 (hub-rail の視認率と収益) と合わせて決める。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: W47 以降の 4 週がそろう 12-14 ごろに、視認率の下限と連続週数を決める / なし
- **変更 (2026-12-15)** 基準を決める材料は W47 以降の 4 週で、12-15 時点の snapshot は W49 まで。W50 は 12-19 の土曜の取得でそろう

### [MONETIZE-BROAD-ROLLOUT-01] 収益の打ち手 12 本を先に広く並走させ、4 週の配置別 CTR・成約・ad-yield で絞る (2026-10-19 オーナー指示「まず広く展開してから絞る」)
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-19] [領域:広告] [期日:2026-12-31] [待ち:時期]
- **2026-12-04 前提の変更**: アフィリエイトの打ち手 (B1〜B5・C3) は停止中で対象外。AdSense の打ち手だけを判定する。

- **方針 (10-19 オーナー指示)**: 母数の無い打ち手を先に落とさず、12 本を「案件 × 位置 × 4 週」の表で並走させ、絞る規則を先に決める。本番反映 (B1・B5・C1・C2) は 1 回のデプロイにまとめる。
- **保留 (10-19 オーナー判断)**: アフィリエイトの追加 (B1〜B5・C3) は PV が伸びるまで保留する。申請済みの A8 21 件と三井住友カード NL は承認待ち。先に `PV-100K-LEVERS-01` #1 (`SEO-CTR-CANDIDATES-01`) を進め、再開は 11 月の `/monthly-plan` で W41 比の 28 日 PV を見て決める。
- **打ち手 (判定指標 / 実行カード)**:
  - A1 AdSense 手動枠を全面 (11 ユニット) へ戻す: ad-yield (円/1,000 GA4 PV) 4 週 / `ADSENSE-PLACEMENT-01`。
  - A2 自動広告の再開 (出典の書き換えの遮断を `third-party-dom-injection` smoke で確認してから): 同上と書き換え再発 0 件 / `ADSENSE-OVERLAY-AB-01`。
  - A3 表示率の改善 (遅延読込の位置・first-view の 1 枠): imp/GA4 PV・視認率 4 週 / 新規。
  - B1 消費量上位 40 品目に楽天・Amazon の商品カード: 28 日でクリック 50 以上・成約 1 以上 / `AMAZON-ASSOCIATE-PILOT-01`。
  - B2 特産のランキングにふるさと納税の返礼品リンク: 配置別 CTR 4 週 / vertical `furusato`。
  - B3 引越し・旅行・移住を住みやすさ・子育てのランキングに限定: 配置別 CTR 4 週 / `AFF-INTENT-FALLBACK-STOP-01`。
  - B4 金融を家計・所得面に限定: 同上 / `AFF-SMBC-NL-01`・`AFF-A8-EXPANSION-2026-10`。
  - B5 サイドバー・ネイティブ枠を本文中・市区町村面へ移す: 位置別 CTR 4 週 / `AFF-SLOT-REDUCTION-01`。
  - C1 ランキング末尾の「作り方」から note 有料へ (済): `nav_surface=ranking_making_of` のクリックと商品ページ到達率 / `RANKING-MAKING-OF-LINK-01`。
  - C2 データ DL 後の商品導線: 商品ページ遷移率 / `PRODUCT-FUNNEL-DEPLOY-01`・`NOTE-KML-FUNNEL-01`。
  - C3 Kindle 既刊 12 冊への導線: KDP 販売数 4 週 (計測の再認証が前提) / `KDP-LEDGER-AUTO-01`・`AMAZON-ASSOCIATE-PILOT-01`。
  - D1 県別データの引用・埋め込みページと問い合わせ口: 問い合わせ件数 8 週 / 新規。
- **絞る規則**: ① 全件を `data/affiliate/ga4-affiliate-history.csv` に位置別・vertical 別で 4 週記録する。② 表示 2,000 以上で CTR 0.2% 未満かつ成約 0 の組は止め、0.2% 以上は `AFF-OFFER-ROTATION-01` の 2 週ローテで続ける。③ AdSense は `ADSENSE-PLACEMENT-01` の基準値の後、ad-yield ¥15/1,000 PV を境に A2 を入れるか A1 だけかを決める。④ 商品導線 (C) は商品ページ到達率で判定し、1% 未満の面は外す。⑤ 表示 2,000 未満は `insufficient-sample` で次の 4 週へ持ち越す。
- **停止条件**: 出典の文言の広告リンクへの書き換えが 1 件でも再現したら A2 を即停止する。広告・導線を全ページに一括で出さない。PR 表記は `affiliate-ads-standards.md` に従う。年収などテーマ名から購入意図を推定しない。
- **完了条件**: 12 本それぞれに開始日・面・位置・4 週の表示/クリック/成約 (または到達率)・続行/停止が記録され、絞った構成が `02_事業戦略.md` §4 と `improvements.md` へ渡っている。12-31 の `PV-PLAN-REVIEW-2026Q4-01` で見直す。
- **2026-11-30 オーナー判断 (判断表)**: 12-31。理由: 期日 12-31・規則決定済み
- **2026-12-14 導線の施策に `[target:]` を置けるか (W51 Must 2 の ②)**: 置けない。根拠は `NAV-CLICK-COVERAGE-01` の 12-06 の切り分け (performance-improvement の improvement-log): ブログからの出口の合計 (11.2%→11.4%) とランキング着地の 1 訪問のページ数 (2.06→2.05) は横ばいで、記事内のランキングへのリンク数 (1〜8 本) と回遊の高低は対応しなかった。計算できる唯一の導線の施策 `RELATED-ARTICLES-EFFECT-01` (右レールへ戻す) も、ランキングの週の page_view 約 4,200 (W49 4,300・W50 4,123) × 戻り幅 (3.27% − 2.17%) = 週 +46、28 日 約 +185 で、`site-pageviews` (28 日 93,000 目標) の 0.2% にとどまり noise floor を下回る。`work-context-sessions` に効く導線は観測が無い。PV を動かす候補は導線ではなく検索側 (ブログ着地の回遊の低下の最大は local-government-debt-burden の検索の減少。`SEARCH-IMPRESSIONS-STEP-1112-01` が 12-29 以降に読む)。導線の施策の起票はしない。
- **観測 (2026-12-17)** Muse #1378: ふるさと納税の案件 moshimo-3830 は 2026-12-14 に終了 (もしもの通知)。カタログを終了に直し、B2 の第一候補を moshimo-3172 にした。3830 の広告は掲載していなかったので読者への影響は無い。アフィリエイトは停止中なので掲載はしていない。年内の申込みの需要を取りに行くなら、停止の例外にするかをオーナーが決める

### [ADSENSE-FORMAT-BY-PAGE-01] 広告の形式 (記事内・インフィード・表示) をページの作りに合わせて見直し、広告の側から UI を直す
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-11-13] [期日:2026-12-19] [待ち:観測]

- **起点 (2026-11-13 オーナー)**: 「UI を改善したらインフィード広告・記事内広告・Multiplex も活用できる。」
- **材料 (2026-W44・`data/adsense/history-units.csv`)**: 1,000 表示あたり、記事内広告 ¥29〜38 (ハブ・一覧 ¥38、ブログ ¥36、ランキングの解説の後 ¥29)、Multiplex ¥13〜19 (埋まる割合 17〜22%・視認率 29〜38%)、右レールの表示広告 ¥6〜14。11-12 に本文の段を幅いっぱいの表示広告 (レスポンシブ) で作り直したユニットと、都道府県のページのインフィード (`stats47-area-infeed`) はまだ実績が無い。
- **次 (実行順)**: ① 11-12〜13 に作り替えた段のユニットの 2 週の実績 (`history-units.csv`) を、同じ位置の記事内広告と比べる。② 一覧の形のページ (関連記事・検索結果・ブログ一覧・タグ) で、カードの見た目をそろえてインフィード広告を入れる案を、ページごとに閲覧数と一緒に出す (検索結果のカードには画像が無い)。③ 長い表が続くページ (都道府県・市区町村のデータブック・調査) は、章立てと章の頭の 1 文で記事内広告の置き場を作る。④ Multiplex は回遊 (関連記事) と取り合うので、使うなら関連記事の後のページの最後に限り、回遊の内訳 (`internal-transitions.csv`) と一緒に判定する。
- **停止条件・禁止**: スマホの広告の高さは本文の 30% まで (広告の枠の台帳の共通のルール)。広告のためだけに中身の薄い文を足さない (章の 1 文は値から導いた中身のある文にする)。1 ページで同じユニットを重ねない。最初の画面に置かない。
- **完了条件**: ページの種類ごとの形式 (記事内・インフィード・表示・置かない) と、そのための UI の変更をオーナーが決め、実装のカードに分けている。
- **追補 (2026-11-21・週次レビュー W46)**: 本文に「11-14 判定の後にデプロイ」と読める記述が残っているが、2026-W46 の AdSense のユニットは 47 (W45 は 12。`data/adsense/history-units.csv`) で、配置の再構成が判定前に本番に出ていた可能性がある。デプロイ日を確かめ、`ADSENSE-PLACEMENT-01` (期日を 2026-12-05 に引き直し済み) の比較窓と矛盾しないかを書く。
- **反映日 (2026-11-24・`gh run list --workflow deploy-workers.yml --branch main` とデプロイの SHA の `apps/web/src/lib/google-adsense/constants.ts`)**: ユニットの定義は 11-11 08:49Z のデプロイまで約 10 で変わらず、11-12 12:54Z (`e3ac001a7`・定義 28)、11-12 22:37Z (`78400b8ad`・37)、11-13 03:48Z の手動起動 (run 43361405284・`bd6f1bb35` #1257・49) の 3 回で増えた。`ADSENSE-PLACEMENT-01` のベースライン窓 (W42〜W45 = 10-11〜11-07) の後なので窓とは矛盾しない。W46 (11-09〜15) は週の途中で配置が変わった週なので、配置の後の比較は W47 (11-16〜) から始める。
- **移した残り (2026-11-24・旧 ADSENSE-FIXED-UNITS-01)**: ページ末の 2 枠 (RANKING_PAGE_FOOTER・CONTENT_FOOTER) は 2026-11-03 の `50258e1d4` で専用ユニットに替えた。固定サイズの変更 (`e7eefcafa`・11-01 本番) が W42〜W45 の途中に入ったので、stats47-hub-rail・themes-content とページ末の枠は W43 以前と比べない。
- **2026-11-30 オーナー判断 (判断表)**: 2 週実績の後。理由: 新ユニットは実績なし
- **期日の引き直し (2026-12-06)**: 新ユニットの 2 週の実績の後 (11-30 オーナー判断)。12-19 の週次の記録で読む
- **観測 (2026-12-20)** 2026-12-20 docs/00_プロジェクト管理/02_事業戦略.md L259 は「次に替える枠と順番」を ADSENSE-FORMAT-EXPERIMENT-01 と書くが、そのカードは 2026-12-17 に完了して閉じている。次に替える枠の受け皿 (このカードか ADSENSE-OVERLAY-AB-01) を決め、戦略の参照を差し替える
- **観測 (2026-12-20)** 2026-12-20 Muse #1433: フォーマット別の棚卸しと 1 つずつ ON/OFF する実験の計画を材料に加える。前提の 22 円/1,000PV は停止前 (W30〜W33) の値で、W50 の Page RPM 109 円・GA4 Japan PV 基準 89.1 円 (data/adsense/LATEST.md) と食い違う。単独テストは ADSENSE-OVERLAY-AB-01 が実施中
- **観測 (2026-12-20)** 2026-12-20 Muse #1449: デスクトップの RPM 49 円とモバイルの 246 円の差 (data/adsense/LATEST.md の W50 と一致) を、デバイス別の分離集計と右レールの視認率の材料にする (施策の行は improvements.md の ADSENSE-DESKTOP-AUTOADS-01。追記は improvement-triage 経由)。MCM・SSP は月 10 万 PV か AdSense 月 1 万円を条件に保留

### [NOTEBOOKLM-SEO-LANE-01] NotebookLM の SEO 文案レーンを初回運用し、Claude レーンと効果を比べる
タグ: [SEO] [種類:改善] [実行:対話] [検証:node --test packages/ops/src/search-growth/__tests__/notebooklm-seo.test.mjs] [起票:2026-11-29] [領域:サイト] [待ち:時期] [期日:2026-12-19]

- **2026-11-30 の棚卸しで annual へ移した**: 12-05 の土曜の取得で作られる proposals.json を読んで始める

- **経緯**: 2026-11-29 に Claude を使わない SEO 文案レーンを足した。土曜の `npm run weekly:collect` の 6 段目で `.claude/scripts/notebooklm/seo-proposals.mjs` がノートブック「stats47 SEO」(Google 公式のタイトル・スニペットの文書 2 本) に上位 10 ページの seoTitle / seoDescription 案を出させ、検査を通った案を `.local/notebooklm-seo/<日付>/proposals.json` に書く。同日に検索候補の順も AdSense のページ種別収益で重み付けした (`packages/ops/src/search-growth/lib/revenue-weight.mjs`)。同日に 10 件で 3 回試し、検査を足した (検索語・確認済みの 1 位の事実を質問に渡す / 測り方の語・対象範囲の語の欠落と追加を捨てる / 情報を足さない同じ型の言い換えを 3 ページ以上で捨てる)。3 回目は合格 5 件 (ベーコン 2・かまぼこ・ぶどう・砂糖に「1位は○○県」を足す案) で、`audit-seo-meta-facts.ts --only` の事実照合も不一致 0。5 件は worktree `bold-faraday-b84d25` に当てたまま未コミット。分かったこと: 検索語は「パン消費量 都道府県」のように都道府県・消費量で探しているのに、ページは県庁所在市・支出額なので、文面だけではずれを埋められないページが多い。
- **次**: ① 最初の土曜 (2026-12-05) の proposals.json の合格案を読み、採る案を作業ブランチで `--apply` して develop 向け PR にする ② PR ごとに `improvements.md` へ `[kpi: search-clicks]` と根拠付きの `[target:]` で載せる (active 上限 10) ③ 8 週後 (2027-01-30) に effect-verdict エンジンで NotebookLM 案と Claude の keyword-cycle 案の達成率を比べ、Claude レーンの effort を下げるかをオーナーが決める。
- **ブログの試行 (2026-11-29、10 件・一時スクリプト)**: 機械の検査は 9 件通ったが、目視で採れるのは `middle-school-height-east-west-puzzle`・`manufacturing-aichi-dominance`・`welfare-expenses-squeeze` の 3 件。本体へ組み込むなら、本文に無い因果・約束の文を止める検査と、記事に当てる経路 (R2・`publish-blog.yml`) が要る。
- **注意**: 作業フォルダの `data/search-growth/candidates.json` が develop より古いと古い順で選ぶ。土曜の前に作業フォルダを develop に合わせる。
- **完了条件**: ③ の比較結果と判断が `data/improvement/gsc-improvement/improvement-log.md` に記録される。
- **NotebookLM の AI 解説 (2026-11-29)**: 手元の経路を足し 3 件試行。機械監査は通るが 3 件中 2 件に地方内の順位・県数の誤り。公開に使うには、地方内の順位と件数を観測値から照合する検査か意味レビューが要る。
- **2026-11-30 訂正**: ランキング 5 本に当てた「1位は○○県」の文面は、手書きの年・値を禁じる metric-config の検査で develop が落ちたので本番に出す前に戻した。文案レーンは本番データの年・値・県名を書いた案を捨てるように直した。この結果レーンが出せるのは事実を足さない言い換えだけになる。12-05 の初回で採れる案が無ければ、レーンを土曜バッチから外すかを決める。
- **期日の引き直し (2026-12-06)**: 12-05 の初回の結果を 12-12 の週次レビューで読み、採れる案が無ければレーンを土曜バッチから外すかを決める
- **変更 (2026-12-15)** 2026-12-15 の実測 (目標に届いていない): 12-05 (generatedAt 12-04T23:28Z, queriesWeek 2026-W47) も 12-12 (12-11T23:28Z, W48) も results 10 件すべて status=error、エラーは『Error: 'notebooklm' not found. Install notebooklm CLI or symlink...』。合格案 (採れる案) は 2 週とも 0 件。 / 残り: notebooklm CLI を見つけられない原因 (PATH か symlink) の解消、または『採れる案が無ければレーンを土曜バッチから外すか決める』の判断 (オーナー)。8 週後 (2027-01-30) の比較は案が 0 件のままでは成立しない / 次に見る日: 2026-12-19 (次の土曜バッチで CLI が直ったかを見る。直らなければ外す判断をオーナーへ)
- **観測 (2026-12-15)** 2026-12-15: 失敗の原因は、この Mac に `~/bin/notebooklm` が無いこと (ls で確認)。入れ直すか、土曜の処理から外すかをオーナーが決める

### [CORRELATION-SELECTION-VERIFY-01] 相関の選び方の規則 (2026-11-26) を本番の作り直し後に確かめる
タグ: [サイト品質] [種類:改善] [実行:対話] [起票:2026-11-26] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **2026-11-30 の棚卸しで annual へ移した**: 金曜の correlation-refresh.yml の作り直しの後に R2 を読む

- **起点**: 「相関が高い指標」から地域の単位違い (家計調査の品目 × 県全体の指標)・同じ題名・ほぼ同じデータを外す規則を選定方針に足した (40fe1c969)。配信は main に入って相関データを作り直すまで変わらない (`correlation-refresh.yml` は金曜、または `sync-snapshots.yml` の correlation task)。
- **次**: 作り直しの後、アクセス上位 20 ページの `app/correlation/by-ranking-key-v2/<key>.json` を読み、①家計調査以外のページに家計調査の品目が 0 件 ②同じ題名の重複 0 件 ③同じ主出典で 0.95 以上が 0 件 ④外れた枠に入った指標が読んで意味の通る組か (上位 3 ページを目で見る) を確かめる。変更前は 400 件中 196 件が規則に当たっていた。
- **停止条件**: 家計調査のページの一覧が家計調査の品目だけになる。読んで単調なら、家計調査のページに限って規則 A を緩めるかをオーナーに相談する (方針の `excludeCrossGrain`)。
- **完了条件**: ①〜④ の結果が gsc の improvement-log か、このカードの削除理由に書かれている。
- **期日の引き直し (2026-12-06)**: 次の correlation-refresh の後に、アクセス上位 20 ページで ①〜④ を確かめる
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 全 20 key の generatedAt は 2026-12-12 (correlation-refresh run 48960346995 success)。20 ページは県庁所在市の値 (家計調査系) 10・それ以外 10 で、①家計調査以外のページに家計調査の品目が混ざる (cross-grain) 件数は 20 ページ全部で 0 件。②同じ title+subtitle の重複は 0 件。③populationAdjustedR の絶対値 0.95 以上は 2 組 (habitable-area-ratio×forest-area-ratio -0.976 の主出典は area-survey/census と agriculture-forestry-census、agricultural-output×gpp-agriculture 0.966 は agricultural-income-statistics と prefectural-accounts) でどちらも主出典が違い、同じ主出典で 0.95 以上は 0 件。 / 残り: ④外れた枠に入った指標が読んで意味の通る組かの目視判定 (avg-height-high-school-2nd-male の正の上位に『農家総所得 2003 年』が出るなど、年が古い組があり意味の判定は機械では不可)。①〜④ の結果を gsc の improvement-log かカードの削除理由に書く記録。 / 次に見る日: 2026-12-19 (④ を人が読む週次レビューの日。記録を書けば done にできる)

### [NOTE-KML-FUNNEL-01] note の KML 記事の末尾を、stats47 の地図用ダウンロードへの案内に替える
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-17] [領域:チャネル] [待ち:観測] [期日:2026-12-19]

- **2026-11-30 の棚卸しで annual へ移した**: GA4 snapshot に campaign 列が無い (11-25)。sessionCampaignName 付きの取得の後に判定する

- **済 (2026-10-18)**: 本文に stats47 の KML ダウンロードの節を足し、有料カード 3 枚と GIS 入門のカードを外して H-02 のカードにした (PUT `free_body` の差し替えのみ、添付・画像は再アップロードなし)。R2 の原稿 (draft.md) も同じ差分で保存した。
- **次**: ① 反映日 (2026-10-18) から 4 週の note → stats47 の送客 (`utm_source=note`) を測る ② 本文で配っている `総人口_2023.kml` の出典表記 (境界の国土数値情報) を確かめる ③ H-01 が公開されたら次に読む記事を H-01 にするか決める。
- **再発の注意**: `update-published-navigation.mjs` を `--all-free` やこの記事の `--slug` で回すと、同じ無料マガジン (koumuin-gis) の有料記事カードを `chooseDatasetArticles` が付け直す。この記事を除外する仕組みは無いので、回す前に対象から外す。記事台帳の `nextBestArticle` もあわせて設定する。
- **停止条件・禁止**: note の編集はオーナー承認の後 (操作は保存済みセッションで agent が行う)。有料記事への導線は外すだけで、記事自体は消さない。
- **完了条件**: 末尾の案内が替わり、4 週の note → stats47 の送客 (`utm_source=note`) を記録した。
- **棚卸し (2026-11-22)**: GA4 の snapshot の note.com からの流入は W42 369・W43 389・W44 369・W45 342・W46 323 セッションと単調に減っている。ただし snapshot に `utm_source` の列が無く、KML 記事の分を切り分けられない。次は GA4 API で `sessionSource`・`sessionCampaignName` 付きの 4 週分を取り、R2 の原稿で KML の出典表記を確かめる。
- **観測 (2026-11-25)**: `data/ga4/snapshots/` の週次の記録は sessionSource までで campaign の列が無く、KML 記事だけの送客は切り分けられない (note.com 全体は W46 で 323 セッション)。`sessionCampaignName` 付きの取得が要る。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): GA4 snapshot の product-inbound.csv に sessionCampaignName 列が入った (W44 以降)。source=note・campaign=note_article の合計は W44 2・W45 0・W46 0・W47 1・W48 2・W49 5 セッションで、manualAdContent は n94cd84139a45 (d-kakei-spending-personality) と n2f50bb479647 (b-kakei-gyoza-counting) だけで、KML 記事 (h-howto-mymaps-kml) 由来の行は無い。note.com からの全体は W46 323・W47 295・W48 307・W49 373 セッション。 / 残り: KML 記事経由の送客が 4 週分で 0 件という結果の記録 (カードへ)、本文の出典表記 (国土数値情報) の確認、H-01 を次記事にするかの判断 / 次に見る日: 2026-12-19 (W50 の snapshot で 4 週分 (W47〜W50) の KML 経由が揃う)

### [MODEL-USAGE-COVERAGE-01] エージェントの利用記録を Windows と CI の無人実行まで広げ、4 週分たまったら統合候補を決める
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-10-20] [領域:管理] [期日:2026-12-19] [待ち:観測]

- **2026-11-30 の棚卸しで annual へ移した**: 4 週分の記録がたまるまで判定しない (カードの停止条件)

- **背景 (2026-10-20 実測)**: エージェントの定義は 61 体ある。
- **次**: ① Windows で `.claude/scripts/model-usage/collect-local-usage.mjs` の記録が空になる原因を直す ② CI の無人 Claude (improvement-cycle など) の起動も同じ形で記録する ③ 4 週分たまったら、起動 0 回の体を統合候補として一覧にし、オーナーが決める。
- **停止条件**: 記録が 4 週分そろうまで、エージェントの定義を消さない。系統は残し、系統の中の重複だけを減らす (2026-10-11 オーナー判断)。
- **完了条件**: 3 環境の 4 週分の記録があり、統合候補の一覧とオーナーの判断が出ている。
- **追記 (2026-10-27)**: 管理画面 `/ops/agents` は週ごとの推移を TrendChart で出せない。`apps/admin/lib/server/agent-models.ts` の `UsageReport` が週別の値を持たないため。記録が 4 週分そろったら週別の配列を足し、`/ops/agents` にチャートを置く (`.claude/rules/admin-ui.md` の規約: 3 点以上の時系列はチャート)。
- **追補 (2026-11-22)**: `config/model-pricing.json` に `claude-fable-5-2` と `claude-haiku-5-5` の単価が無い (このセッションで Fable 5.2 を使った)。料金ページの読み取りでは Haiku 5.5 が 10 万トークンを境に単価が変わる段階料金で、`costOf` は段階に対応していない。Sonnet 5.5 の cache read もページ 0.10・表 0.2 と食い違って見えた (要約経由の読み取りなので、表を開き直して確かめてから直す)。`latestModels` は 11-22 に fable-5-2・haiku-5-5 へ直した。
- **棚卸し (2026-11-22)**: `config/model-pricing.json` に Fable 5.2 と Haiku 5.5 の単価を公式ページ (platform.claude.com の pricing、11-22 取得) から足し、Sonnet 5.5 のキャッシュ読みの単価を 0.1 に直した。Haiku 5.5 は 10 万トークン超の応答で単価が上がるが、`costOf` は合計で換算するので段階に対応できず、超過分を安く見積もる。応答ごとに換算する改修と、①〜③ (Windows・CI の記録、4 週後の統合候補) が残る。
- **棚卸し (2026-11-24)**: 段階料金の単価は `config/model-pricing.json` に置き、CI の記録は書き戻しの配線を足す必要がある。
- **進捗 (2026-11-25・c2a939a25)**: ② CI の無人 Claude の起動 4 件 (backlog-loop・theme-chart-review・page-quality-review・seo-keyword-cycle) は全て記録まで配線済みで、起動の数だけ記録を呼ぶ契約テストを足した。残り: ① Windows の記録が空になる件、③ 4 週後の統合候補。

### [GSC-SITEMAP-LASTMOD-01] サイトマップ掲載条件と実更新日時の整合を検査する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **2026-11-30 の棚卸しで annual へ移した**: 本番反映後の sitemap の確認

- **済み**: `/geo/history/*` 166 件をサイトマップへ載せた (PR #1249、本番 `/sitemap/0.xml` で確認)。
- **残り (GSC 案 17・18)**:
  1. ランキングの `lastmod` の出所を決める。今は 2,596 件すべてが `SITEMAP_BASELINE` (2026-05-25) になる (ビルド時の `readActiveKeysForSitemapFromR2` が `updatedAt: null` を返すため)。候補は R2 `app/stats/<key>/values.json` の Last-Modified。**[仮説]** 差分 push で中身が変わったキーだけ日付が動くなら実更新日に近い。**検証**: `packages/r2-storage/src/scripts/diff-push-r2.ts` の skip 条件を読み、`sync-snapshots.yml` の直近 run のログで values.json の送信件数を確かめる。**期日** 2026-11-25。送信が変更分だけなら採用、全件なら不採用。決まるまで根拠の無い一律の日付を出し続けるか、`lastmod` を出さないかも決める。採用時は `sitemap-ranking-keys.ts` を key → 日付に変え、`url-policy.ts`・`ranking-key-consistency.test.ts`・`legacy-ksj-retirement.test.ts`・sitemap のテスト 2 本・`sync-snapshots.yml` の KEY_FILES の差分判定への影響を確かめる。
  2. `lastmod` の無い 8 本 (県×テーマ・市区町村・市区町村ランキングなど) に出せる根拠があるかを決める。
  3. 11-25 以降に GSC の検証結果の通知と送信済みビューの 3 件数 (404・5xx・リダイレクトエラー) を読む。市区町村ページの 2 件の検証は `GSC-MESSAGE-TRIAGE-01`。
  4. **[仮説]** ブログ 12 件の 404 は、サイトマップに載った直後のクロールで ISR の 404 キャッシュを返した。**検証**: 次にブログを公開した直後、新しい記事 URL を Googlebot UA で取得して 200 か 404 かを記録する。404 なら公開手順にキャッシュの解消を足す。
  5. サイトマップ掲載 URL と HTTP・noindex・canonical の矛盾を、既存の check-sitemap-index・route smoke・page-quality で拾えるかを確かめ、不足だけ既存 gate と週次全 URL 検査へ足す。
  6. 別件 (未確認): 実行時に R2 から 0 件が返るとランキングのサイトマップが空になる経路がありうる (`sitemap.ts` 478-480 行のコメントと実装の食い違い)。再現を確かめてから別カードにする。
- **owner / 入力**: ranking-publisher・site-ux-manager。`apps/web/src/app/sitemap.ts`、sitemap shard、公開 URL 方針。Geo 固有の公開 gate は既存 route smoke (全 7 分析) と定義 SHA 回帰テストを参照する。
- **停止条件**: 全 URL の lastmod を毎日更新しない。更新日が不明なとき捏造しない。priority / changefreq の変更を Google 向け改善策にしない。公開反映は別途指示で行う。
- **完了条件**: 意図しない 404・転送・noindex・別 canonical の掲載を検出でき、lastmod が実更新に一致するか未設定の理由を説明できる。既存検査との二重運用を残さない。
- **棚卸し (2026-11-22)**: 残り 1 は「差分 push は変更分だけを送る」で支持された (sync-snapshots run 45005473194 は NEW 0・CHANGED 0・一致 2,759、11-18 の run 44215694484 は変更のあったキーだけ NEW=1)。次は残り 2〜6 と `sitemap-ranking-keys.ts` をキーごとの日付にする実装。
- **棚卸し (2026-11-24)**: `sitemap-ranking-keys.ts` は生成物なので、キーごとの日付にするのは生成スクリプト `.claude/scripts/gsc/build-sitemap-ranking-keys.cjs` と `sync-snapshots.yml` の側で直す。
- **進捗 (2026-11-25・e42c1c75a)**: ランキングの `lastmod` を R2 `values.json` の Last-Modified から作る生成物 `sitemap-ranking-lastmod.ts` にし、`sync-snapshots.yml` の書き戻しの対象に足した。lastmod を取れない 8 本は出さない。残り: 本番反映後の確認、案 18 以降 (GSC 通知・公開直後の ISR の 404 の実測・既存 gate の不足・R2 が 0 件のときの扱い)。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): sitemap/3.xml (ranking 2,549 件) の lastmod は 20 種類の日付 (2026-11-05 が 1,568・11-15 が 632・09-10 が 158)。2,596 件が一律 2026-05-25 という起票時の状態は解消し、残り 1 の本番反映は確認できた。lastmod 無しは geo/products 273・themes 56・areas 2,538+1,741・category 17・survey 152・japan 1・municipalities 5,452・blog 1 件。blog 978 件は 73 種類の日付、tag 74 件は 25 種類。 / 残り: 残り 2 (lastmod の無い県×テーマ・市区町村・市区町村ランキングに出せる根拠の決定)、3 (11-25 以降の GSC 検証通知と 3 件数)、4 (新規ブログ公開直後の ISR の 404 の実測)、5 (既存 gate の不足の確認)、6 (R2 0 件時のサイトマップ空の再現)。 / 次に見る日: 2026-12-19 (次のブログ公開直後 (4) と土曜の GSC 取得 (3) を同じ週次で読む)

### [WEB-PUBLIC-UNUSED-ASSETS-01] apps/web/public に、参照の無い土木の画像 19 枚 (36.3MB) がデプロイのたびに送られている
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **2026-11-30 の棚卸しで annual へ移した**: 19 枚は 8a44b25ec で削除済み。残りは本番のアクセスログで 135 本の使用を確かめる

- **事実**: `apps/web/public/images` の civil-engineering-*・brand-civil/concrete/pe-* 19 枚は、検査の基準 2 ファイルからしか参照されていない。
- **次**: ①19 枚を消し、基準の行を外す ②135 本は本番のアクセスログか URL の組み立て元で使用を確かめてから分ける。
- **完了条件**: 19 枚が消えて `npm run check-datasets` が通り、135 本の使用・不使用の一覧がこのカードにある。
- **進捗 (2026-11-24・8a44b25ec)**: ① 参照の無い土木の画像 19 枚を消し、例外の一覧 (asset-policy・repo-hygiene) の行も外した。残りは ② 135 本の使用・不使用の一覧で、本番のアクセスログが要る。
- **棚卸し (2026-11-25)**: 「135 本」を特定できる一覧は記録に無かった。`apps/web/public` の追跡 284 本を参照の形で分けると、パスか名前で参照あり 94・拡張子を除いた名前だけ一致 144・ディレクトリの接頭辞だけ一致 42・参照なし 4 (favicon-concepts の svg)。144+42 本は組み立て元を読んで分ける作業が残る。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 19 枚は 0 件 (削除済み、8a44b25ec)。git ls-files apps/web/public は 284 本。check-datasets は『台帳 441 行 / error 0』で通過。使用・不使用の一覧はカードに無く (11-25 の棚卸しで参照あり 94・名前だけ一致 144・接頭辞だけ一致 42・参照なし 4 の分類のみ)。 / 残り: 144+42 本の組み立て元を読んだ使用・不使用の一覧をカードに載せること (本番アクセスログは今日は取れず未確認) / 次に見る日: 2026-12-19 (棚卸しは実装作業で日付に縛られない。週次で着手判断)

### [BLOG-LINK-410-REMAP-01] ブログ本文の 410 になったランキングへのリンク 5 件を置き換える
タグ: [コンテンツ品質] [種類:不具合] [実行:sweep] [検証:node .claude/scripts/blog/fix-broken-internal-links.mjs] [起票:2026-10-10] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **2026-11-30 の棚卸しで annual へ移した**: internal-link-audit.json (11-27) で broken 0。残りは coverage と回遊の判定

- **状態**: 残っていた 3 記事の 410 リンク (`elderly-population-ratio`・`foreign-population-per-100k`・`population-density-habitable`) は、2026-10-28 にオーナー承認で article.md を R2 へ上げて置き換えた (置換表 `.claude/scripts/blog/data/broken-link-remap.json`)。`fix-broken-internal-links.mjs` は毎回 R2 を読むように直した (`.local/blog-linkfix/out` には 7 月の修正版が約 50 本残っているので、丸ごと `--src` に渡さない)。`data/blog/internal-link-audit.json` (2026-10-30) は `broken: 0`。
- **残り**: 410 の置き換えとリンク監査 #752 の close は済み (2026-11-24 に `gh issue view 752` で CLOSED、`internal-link-audit.json` は broken 0)。残るのは統合した BLOG-LINKROT-01 の判定だけ。
- **完了条件**: 週次監査の internal-links で 410 が 0 件 (2026-10-26 から Issue は作らないので #752 は手で閉じる)。
- **統合 (2026-10-26 オーナー判断): `BLOG-LINKROT-01`** 内部リンク是正後の coverage とブログ→ranking 回遊を判定する (SITE-LINKROT-01 統合済み)
  - 再開条件: 是正デプロイ後に `internal-link-audit-weekly.yml` 最新 run で壊れ 0 を確認できた時。手順: soft 404 タイトル込みで壊れ 0 を検証 → STRICT smoke 200 → GSC coverage を前後比較 → 壊れは本文・生成設定・live 描画の三層に分類 (`[kpi: search-clicks, site-circulation-rate]`)。
- **観測 (2026-11-25)**: `data/blog/internal-link-audit.json` は 11-07 生成で broken 0 (847 本・4,510 リンク)。週次の監査の最新 run は 10-24 で、取り直しが要る。BLOG-LINKROT-01 の判定に使う coverage と回遊の値はこの記録に無い。
- **期日の引き直し (2026-12-06)**: サイト内リンクの監査の取り直し待ち。12-12 の weekly:audits の結果で壊れ 0 を確かめる
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): internal-link-audit.json は generatedAt 2026-12-11T22:42Z・974 記事・5,092 リンク・broken 0 (byType 全種 0)。完了条件の『410 が 0 件』は満たす。ただし gh の internal-link-audit-weekly.yml の最新 run は 2026-10-24 (success) で、10-31 以降の定期 run は無い。 / 残り: 統合した BLOG-LINKROT-01 の判定 (是正前後の GSC coverage 比較と、ブログ→ranking 回遊の判定) が未記録。weekly workflow が 10-24 以降走っていない理由 (weekly:audits をローカルで取っている)。 / 次に見る日: 2026-12-19 (12-19 の週次で weekly:audits を取り直し broken 0 と回遊の値を読む)

### [METRIC-HOUSEHOLD-ASSET-SUBTITLE-01] 家計の金融資産と農家総所得の指標に「1世帯当たり」の印が無く、総額と判定される
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-28] [領域:データ] [期日:2026-12-31] [待ち:時期]

- **2026-11-30 の棚卸しで annual へ移した**: 1994 年以前が年度であることを示す一次資料が見つかるまで待つ (11-25 に MAFF 内検索で未発見)。期日に見つからなければ延ばすか閉じる

- **済み (2026-11-14・`a785b750a`、`047c52d21`)**: 金融負債残高・預貯金・有価証券保有額の換算の選択肢を空にし、農業所得割合・農外所得割合の分母が農家総所得 (e-Stat 指標計算式 https://www.e-stat.go.jp/koumoku/sihyo_keisansiki/L、2026-11-14 取得) であることを確かめた。
- **残り (一次資料の確認)**: 農家総所得の「1 戸当たり」を農林水産省の 2003 年当時の資料 (農業経営統計調査報告) で確かめる。1994 年以前が年度であることを農林水産省の資料で確かめる。農業所得割合と農外所得割合の和が 100 未満になる県の値を、農家総所得と農業所得・農外所得の実数から突合する。note の「未確認」は確認が済むまで残す。
- **完了条件**: 上の 3 点を一次資料 (URL と取得日つき) で確かめ、note の「未確認」を事実に置き換えている。
- **進捗 (2026-11-24・2496f61d0)**: 「販売農家1戸当たり」を全国値で確かめた (SSDS の値が 2003 年の MAFF 表 0003297206 と 1995〜2003 の 9 年で一致)。割合の和が 100 未満になる 528 件を計算し直し、差は 0.05pt 以内、残りの 9.4〜47.2% は農家総所得のその他の所得。注記を書き換えた。残り: 1994 年以前が年度であることを確かめる一次資料が e-Stat にも MAFF の現行ページにも見当たらず、note の「未確認」を残した。県別の「1戸当たり」は全国値での確認だけ。
- **観測 (2026-11-25)**: 1994 年以前が年度であることを示す農林水産省の一次資料は、MAFF のサイト内の検索では見つからなかった。農家経済調査報告 (1994 年以前) の調査期間の資料が要る。

### [E2E-FAILURE-EVIDENCE-01] 代表 E2E が落ちても、サーバーの例外と R2 の取得失敗が残らない
タグ: [インフラ・計測] [種類:改善] [実行:sweep] [起票:2026-10-23] [領域:管理] [待ち:観測] [期日:2026-12-15]

- **済み (2026-11-14・`b2de4ce53`)**: 追加した 2 つのテストは修正前に落ち、修正後は r2-overlay-server.test.mjs の 6 件が全て通った。preflight:pr、workflow policy audit、2 つの tsc、pre-commit も通り、b2de4ce53 の 1 コミットになった。
- **残り (観測)**: 実際に E2E が落ちた run で、サーバーの例外とオーバーレイの upstream error が artifact から読めることを 1 回確かめる。次に E2E が落ちた PR の run で確かめれば足りる (確認のためだけに落とす PR は作らない)。
- **完了条件**: 落ちた run の artifact に 2 つのログがあり、原因の行が読める。
- **再確認日 (2026-11-14 設定)**: 期日は契機を確かめる日である (E2E が落ちた run の artifact でログが読めるかを見る)。まだなら期日を延ばす。

### [FISHERY-2024-DB-01] 漁獲量の 12 指標に 2024 年を足す (e-Stat に 2024 年のデータベースの表が出たら)
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-21] [領域:データ] [待ち:時期] [期日:2026-12-15]

- **経緯**: `DATA-QUALITY-LOOP-01` ③ (2026-10-21) で、`fishery-species-catch-mackerel` などの配信の最新は 2023 年だった。農水省の令和6年 (2024) 確報は e-Stat に Excel だけで公表され (表 2-2 `stat_infid=000040415922`)、データベースの 2024 年の表は 0 件 (2026-10-21)。12 魚種の指標 (`fishery-species-catch-*`) は 2023 年を 2-2 表 `0004043248` から `supplementalSources` で補っている。
- **trigger**: e-Stat のデータベース検索 (`https://www.e-stat.go.jp/stat-search/database?page=1&toukei=00500216&layout=dataset&year=20240`) に 2024 年の 2-2 表が出たとき。
- **次**: 2023 年と同じ形で 12 指標の `supplementalSources` に 2024 年を足す (分類コードと地域軸は表のメタ情報で確かめる) → data-refresh の dryRun → オーナー承認 → R2 反映。`FISHERY-SPECIES-REFRESH-01` のブログも取り直しの対象になる。
- **完了条件**: 12 指標の最新年が 2024 年になり、海のある 39 都道府県の値がそろっている。
- **再確認日 (2026-11-14 設定)**: 期日は契機を確かめる日である (e-Stat のデータベースに 2024 年の表が出たかを見る)。まだなら期日を延ばす。

### [MUNI-DATA-PRODUCT-PILOT-01] 市区町村の製造品出荷額を「組替済み時系列 CSV＋GeoJSON」の1商品にし、6週で売れるかを確かめる
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:商品] [待ち:観測] [期日:2026-12-16]

- **経緯**: 2026-10-28 のオーナーとの壁打ちで、市区町村 × GIS を次の展開の軸にし、加工済みデータを売る案が出た (調査は vault `memos/stats47_悩み起点リサーチ.md` §7・§8)。
- **読者の課題 / HARM**: 仕事で市区町村データを使う人が、最新の境域でそろった表と地図をすぐ作れない (A・M)。公的な無料データは境域が古いか1表ずつに分かれ、合併の組替と境界データとの結合が手作業になる。
- **提供価値・支払う理由**: ランキングと地図は無料のまま。有料は「組替済み時系列 CSV＋GeoJSON＋出典・注記」の1テーマ1ファイル (¥980〜2,980)。比べる相手は東洋経済『都市データパック』(¥24,200〜) で、必要な1テーマだけを安く買える。境界データと合併履歴は無料で出回るので、売り物は組替済みの時系列の値に絞る。買い手の主役は計画策定を受けたコンサルの担当者。
- **需要の証拠**: GSC「製造品出荷額 ランキング 市町村」CTR 46%・平均1.3位、該当ページは28日で390クリック。note の売上2件は e-Stat × Claude Code × 自治体の統計業務。**データ単品が売れるかは未検証**。
- **販売条件 (`MUNI-DATA-LICENSE-CHECK-01`)**: 値の CSV と結合キーは出典・加工の記載で売ってよい。境界は N03・Geoshape (販売は測量法第29条の申請が要ると判定) を使わず、e-Stat「令和2年国勢調査 町丁・字等境界データ」を市区町村に結合して同梱する。
- **子カード (実行順)**: 🔴 `MUNI-DATA-LICENSE-CHECK-01` (販売条件) → 売って計測 (2026-11-04 に note ¥980 で販売開始・ランキングに案内。6 週の計測は `data/business/experiments.json` の EXP-007 が running で持つ。判定日 2026-12-16。週次で案内のクリックと note の販売数を読み、判定日に本カードの基準で続ける・変える・止めるを決める)。次の候補 🟢 `MUNI-PEER-DATASET-01` (EXP-012) は本カードの判定後。
- **次 (実行順)**: ① 製造品出荷額の市区町村データを最新境域へ組み替えた時系列と、結合済み GeoJSON を作る (既存の cities 指標と ETL を使う。出典・年次・組替の注記を付ける) ② 価格と販売面 (stats47 の note) を決める ③ 該当ページに「このデータを CSV＋地図データで」の1行 CTA を置き、`nav_click` で計測する ④ オーナー承認と人手ログインで公開し、6週の CTA クリックと販売を販売台帳 (`npm run products:sales --workspace=@stats47/product-factory`) に記録する。
- **データ完成 (2026-11-04)**: `node --import tsx .claude/scripts/products/build-muni-data-product.mjs --metric manufacturing-shipment-amount --skip-geo` で `.local/muni-data-products/manufacturing-shipment-amount/` に CSV (1,719 自治体 × 44 年 = 75,636 行)・区の別表 (8,536 行)・検算表・README・境界 GeoJSON (1,719 地物) がある。全国合計は 2,068 件の照合で未説明の差 0 件、2023 年の差は 0.02%。e-Stat の記号は CI (`muni-data-symbols.yml`) で取り込み済みで、X 1,801・− 2,473、R2 との値の差 0 件、統計表は 0000020203。頂点の 5% 間引きは見た目で決めた暫定値で、県境の隙間の量は測っていない。公開リポジトリなので販売物を CI の artifact に載せない。2 テーマ目は specs に 1 件足す。
- **価格変更との混在 (2026-11-15 記録)**: 2026-11-10 に価格実験 `PRICE-MUNI-INDUSTRY-2026-11` (`data/products/price-history.json`、判定 2027-01-05) が ¥980 を ¥1,980 に上げ、業種別の表・無料部分・題名も同時に変えた。¥980 で売ったのは 11-04〜11-09 の 6 日だけ (閲覧 10・売上 ¥0)。12-16 の判定は ¥1,980 の版の実測として読み、下の基準の「価格を 1 回だけ変えて再判定」は既に使ったものと数える。
- **判定 (6週)**: CTA クリック率2%以上 (28日でおよそ8クリック) かつ販売3件以上なら、2テーマ目 (財政指標) へ進む。1〜2件なら価格かテーマを1回だけ変えて再判定する。0件ならデータ販売は止め、同じデータを無料配布 (被リンク・権威) に回す。
- **台帳**: `data/business/experiments.json` の EXP-007。
- **関係**: `KNOWHOW-PRODUCT-PILOT-01` と並行して出してよい (事業戦略 §7)。行政の業務向けデータ商品は `ADMIN-STAT-PILOT-01`、市区町村ページの拡大は `MUNI-RANKING-EXPANSION-01`。
- **禁止**: 元データの利用規約 (政府統計は出典明記で二次利用可) を確かめずに売らない。参考文献の書籍の図・構成・数値を商品に使わない (`publicOriginalReuse: forbidden`)。
- **完了条件**: 1商品の6週の CTA クリックと販売数 (0件なら0件と考えられる理由) が台帳にあり、続ける・変える・止めるのどれかをオーナーが決めた。

### [MUNI-PEER-DATASET-01] 1 自治体と類似団体の現況データ一式 (計画策定の現況分析向け) を作るかを、EXP-007 の結果を見て決める
タグ: [収益化] [種類:意思決定] [実行:対話] [起票:2026-10-28] [領域:商品] [待ち:観測] [期日:2026-12-19]

- **再開条件**: EXP-007 (`MUNI-DATA-PRODUCT-PILOT-01`) の判定で販売 1 件以上。
- **打ち手台帳**: EXP-012 (proposed)。着手は EXP-007 (`MUNI-DATA-PRODUCT-PILOT-01`) の判定の後。
- **読者の課題 / HARM**: 計画策定を受けたコンサル・自治体の担当者が、対象自治体と類似団体の現況指標を集めてそろえる手間 (A＋M)。計画策定の委託は 1 件 ¥300 万〜3,000 万で、データ整理と地図化は再委託先に出ている (調査 §8)。データ一式の購入は未検証。
- **次**: ① EXP-007 で売れたら、類似団体の定義 (総務省の類似団体区分) と指標のセットを決める ② 1 自治体分の見本を作り、`ADMIN-STAT-PILOT-01` の聞き取り相手に見せて使えるかを聞く ③ 値付けと判定の基準を決めて台帳に書き、running にする。
- **完了条件**: 作る・作らないが決まり、作るなら指標・判定日・停止条件が台帳 EXP-012 にある。
- **再確認日 (2026-11-14 設定)**: 期日は契機を確かめる日である (EXP-007 の判定 (販売 1 件以上) が出たかを見る)。まだなら期日を延ばす。
- **観測 (2026-12-20)** 2026-12-20 Muse #1422 は類似団体比較を無料のカルテとして出す案で、このカードの有料データ一式とは別に扱う。無料で出すかは VIZ-CANDIDATES-01 が決める

### [SNS-REFERRAL-MEASURE-01] X・Instagram・Threads からサイトへの送客を流入元別に毎月測り、SNS 領域の構えを判断する材料にする
タグ: [SNS・マーケ] [種類:改善] [実行:対話] [起票:2026-10-07] [領域:チャネル] [待ち:観測] [期日:2026-12-19]

- **Xの限定配信（12月20〜26日）** 1197・1199と1201〜1212の14件は[公開と送客の確認](../../docs/10_SNS戦略/01_SNSコンテンツ設計.md#14件の公開と送客の確認)に従い朝の定例で記録する。12月28日〜1月3日の反応・国内初週と、1月9日以降の国内28日を管理画面 `/channel/image-templates/review#pilot` で検証する。観測漏れはゼロに含めず、追加配信は別判断。
- **前提 (実測)**: GA4 の Organic Social は 28 日 (09-06〜10-03) で 98 セッション・248 PV (サイト全体の 0.6%)。
- **済 (2026-10-19)**: ① 週次の GA4 取得 (`fetch-ga4-snapshot.mjs` の `MEASUREMENT_REPORTS`) に `referral-sources` を足し、日本の Organic Social と Referral を流入元・メディア・チャネル別に `data/ga4/snapshots/<週>/referral-sources.csv` (rolling28d) へ保存する。自分の商品 (Kindle・note 本文) からの流入は `PRODUCT-REFERRAL-MEASURE-01` が `product-inbound.csv` で別に取る。
- **次**: ② 月次レビューで、媒体ごとの送客セッションと投稿数を並べる ③ 2 か月分がそろったら、SNS 領域を「維持」のままにするか、送客の多い媒体だけ投稿を増やすかを決める。
- **統合 (2026-10-26 オーナー判断): `SNS-SITE-FUNNEL-01`** 投稿からサイトへの流入の経路 (プロフィールのリンク・投稿の誘導・UTM) を見直し、既存の計測 (GA4 の参照元・`nav_click`) で前後を比べられる形にする。
- **停止条件**: 送客が測れないうちに投稿を増やさない。インプレッションやいいねを送客の代わりにしない。
- **完了条件**: 媒体別の送客が 2 か月分記録され、SNS 領域の構えの判断が領域の台帳 `data/business/domain-stances.json` に反映されている。
- **2026-12-09**: オーナー判断で X・Instagram・Threads の投稿を止めた (台帳の channel に反映済み)。このカードの送客の記録は、戦略を練り直すときの材料として読む。投稿を増やす判断 (③) は、練り直した戦略が決まるまで行わない。

### [REPO-PRIVATE-DECISION-01] リポジトリの非公開化を、CI の実行時間を 1 か月測ってから判断する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:gh run list --limit 200 --json name,createdAt,updatedAt] [起票:2026-11-15] [期日:2026-12-15] [領域:管理] [待ち:観測]

- **背景 (オーナー決定 2026-11-14)**: e-Stat の app ID は公開の値で、取得は Mac と CI の両方でできる。リポジトリを非公開にすると GitHub Actions の無料枠 (分) が効き、CI の実行時間がそのまま費用になる。公開のままなら実行時間は無料。
- **やること**: 11-15 から 12-15 までの 1 か月、workflow ごとの実行時間 (run の `updatedAt - createdAt` の合計) を `gh run list` で集計し、非公開プランの無料枠・超過単価と比べる。測るだけで、公開範囲は変えない。
- **停止条件**: 測定の途中で公開範囲を変えない。実行時間の合計だけを根拠に決めず、公開リポジトリであることに頼っている点 (README・OSS 表記・外部の参照) の洗い出しも同じ判断で行う。
- **完了条件**: workflow 別の月間実行時間の表と、非公開にした場合の月額の見積もり (単価の出典付き) が残り、非公開にする/しないをオーナーが決めている。

### [RANKING-MAKING-OF-LINK-01] 閲覧の多い雑学ランキングに「このランキングの作り方」の 1 行を置き、ノウハウ記事への導線を測る
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-07] [領域:商品] [待ち:観測] [期日:2026-12-19]
- **2026-12-04 前提の変更**: 案内先は有料のノウハウ記事ではなく e-Stat × Claude Code キットにする (キットの公開後)。

- **経緯**: `KNOWHOW-PRODUCT-PILOT-01` の「雑学の読者から拾う導線」案 (a)。「年収1000万円」のような事実でない収益の主張の代わりに、作り方への興味という事実に基づく入口を試す。
- **済み (2026-10-19・未デプロイ)**: ①② を実装した。GSC 2026-W41 の 28 日クリック上位の食の雑学 5 件 (納豆支出・米数量・カップ麺支出・アイスクリーム支出・緑茶数量) の出典の欄の下に `/blog/cc-estat-01-setup` への 1 行を置いた (`RankingMakingOfLink.tsx`、対象は `RANKING_MAKING_OF_KEYS`)。クリックは共通の監視が `nav_surface=ranking_making_of` で数える。
- **次**: まとめての本番デプロイのあと、③ 4 週のクリック数と、連載から note の有料ノウハウへの遷移を記録する。
- **停止条件**: 広告のように見せない (PR 表記の要らない、サイト自身の記事への 1 行に留める)。全ランキングに一括で出さない。
- **完了条件**: 4 週の導線クリック数が記録され、続ける・広げる・やめるの判断が `KNOWHOW-PRODUCT-PILOT-01` に書かれている。
- **本番反映 (2026-11-15・#1275)**: 納豆の支出のページに `/blog/cc-estat-01-setup` への 1 行が出ていることを Googlebot UA で確認した。4 週のクリック数は 2026-12-13 に読む。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 本番の納豆の支出ページ (HTTP 200) に data-nav-surface=ranking_making_of が 1 か所あり、cc-estat-01-setup へのリンクが出ている。一方 nav-click-surfaces.csv (W46〜W49・28 日窓で W49 は 11-08〜12-05) に ranking_making_of の行は 0 件 (ranking_same_survey など件数 1 の行は載るので、反映後約 3 週間のクリックは 0 件)。 / 残り: 反映後 4 週 (11-15〜12-12) のクリック数の確定記録と、続ける・広げる・やめるの判断の KNOWHOW-PRODUCT-PILOT-01 への記載。12-04 の前提変更 (案内先を e-Stat × Claude Code キットにする) は未実施。 / 次に見る日: 2026-12-19 (W50 の取得で反映後 4 週がそろい、0 件が続くか読める)

### [RELATED-ARTICLES-BASELINE-01] 共通化した大画像の関連記事を計測し、画像サイズの次の比較を判断する
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-11-12] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **実装記録 (2026-11-12)**: 県・ランキング・テーマの本文を `features/content-navigation/RelatedArticles` に統一。見出し「関連記事」、大画像の `ArticleTeaserCard` と共通 `CardGrid`、表示形式 `related-articles-large-v1`。選定条件は従来どおり。ローカル確認段階で、本番の計測開始日は未確定。
- **計測契約**: `nav_impression` はカードの 50% 以上が前面タブで連続 1 秒見えたら、ページ表示中のカードごとに 1 回。`nav_click` は共通クリック監視で送り、`nav_label=blog:<slug>`、`nav_surface=area_blog/ranking_blog/theme_blog`、`card_variant` を突合する。ランキング・テーマの旧ラベルは題名だったため、そのまま前後比較しない。短時間のクリックや同じカードの複数クリックは分子に入るので、クリック数/有効表示数はユニーク利用者のクリック確率ではない。
- **記録先**: 既存の週次 GA4 取得が `data/ga4/snapshots/<週>/related-articles.csv` と `.meta.json` に Japan-only・28 日の記録を保存する。日付・ページ・端末・記事・表示形式ごとの eventCount。重複する週の 28 日値を足さない。新しい認証・管理画面操作は不要。
- **再開条件・実行順**: ① 通常の本番反映時に反映日をここへ記録 ② 最初の週次取得で metadata 成功と表示/クリックの識別を確認 ③ 反映後だけの 28 日間について、記事別・ページ種別・端末別に表示数とクリック数/有効表示数を記録 ④ 小画像を試す必要があるか判断し、試す場合は共通部品だけを変更して表示形式の版を更新する。
- **停止条件**: metadata の失敗・分母欠損・標本不足は効果不明とし、0% や大画像の勝利と扱わない。県とランキングは掲載記事・読者が異なるため、単純な差を画像サイズの効果にしない。
- **完了条件**: 大画像の基準値と限界を記録し、維持または条件をそろえた次の比較を判断する。遷移後の閲読は既存 `read-progress` / `internal-transitions` を補助情報とし、関連記事経由だけの因果効果とは断定しない。
- **本番反映日 (2026-11-15・#1275)**: 計測の開始日はこの日。最初の週次取得 (11-21) で metadata と表示・クリックの識別を確かめ、反映後だけの 28 日間は 2026-12-13 に読む。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): W49 の meta は status ok・Japan・2026-11-08〜2026-12-05・7,211 行・生成 12-12。表示形式は related-articles-large-v1 のみ。反映後 (11-15〜12-05) の 21 日: nav_impression 9,043・nav_click 197・クリック率 2.18%。surface 別は ranking_blog 4,438/155 (3.49%)、theme_blog 1,704/33 (1.94%)、area_blog 2,639/9 (0.34%)、municipality_related 262/0。W47 4,107/85→W48 6,953/166→W49 9,519/204 (28 日窓の累積)。 / 残り: 反映後だけの 28 日 (11-15〜12-12) はまだ取れていない (W49 は 12-05 まで)。端末別・記事別の表と、小画像を試すかの判断の記録。 / 次に見る日: 2026-12-19 (W50 の取得 (窓 11-15〜12-12) でちょうど反映後 28 日がそろう)

### [PV-100K-LEVERS-01] 月10万PV (28日 93,000) へ向けて、新規ページより「見えているのに取れていないクリック」と「1訪問のページ数」を動かす
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-19] [領域:サイト] [待ち:時期] [期日:2026-12-31]

- **現状 (2026-10-19 実測、GSC 2026-W41 rolling28d / GA4 W38〜W41)**: 28日 PV 44,662 (流入の 90% が検索)、PV/クリック 3.6、1セッション 1.92 ページ。ranking は 1 ページ 12.6 PV で戦略モデルの 120 に届かず、供給拡大だけでは届かない。順位 4〜15 位・表示 500 以上のページ 197 本は CTR 2.4% (サイト平均 3.5%)。Direct は bot 混入の疑いがあり判定の分母に入れない。想定寄与は現在の単価を維持できた場合の計算で、実績ではない。
- **レバー (寄与の大きい順)**:
  | # | レバー | 想定寄与 (28日 PV) | 時期 | 実行カード |
  |---|---|---|---|---|
  | 1 | 近接ページ 197 本の CTR 改善 (CTR 2.4→4.0%) | +15,000 | 11 月重点候補 | `SEO-CTR-CANDIDATES-01` / `CONTENT-FOOD-TRIVIA-01` ② |
  | 2 | 市区町村ランキングの表示を受けるページを 88→300 | +9,000 | 12 月 | `MUNI-CITY-PAGE-SNIPPET-01` / `MUNI-RANKING-EXPANSION-01` |
  | 3 | 回遊 1.92→2.3 ページ/セッション | +9,000 | 11 月重点候補 | `KAIYU-HUB-01` / `NAV-CLICK-COVERAGE-01` |
  | 4 | index 未登録のうち需要のある ranking を回復 | +2,500 | 定常 | `GSC-COVERAGE-DEPLOY-01` |
  | 5 | 新記事は月 15〜20 本の上限内で近接クエリの空白へ | +3,000〜6,000 | 定常 | `CONTENT-FOOD-TRIVIA-01` / blog-seo-strategist |
  | 6 | areas のクリック 0 ページを noindex か集約 | 0 | 12 月 | `RANK-THIN-01` の基準を areas にも適用 |
- **共通事業方針 (HARM)**: 読者は気になった品目・県の順位の一次統計値をすぐ確かめたい。PV は AdSense の先行指標 (`site-pageviews`)。次の検証は title 変更ページの 4 週後 CTR と、`nav_click` 計測後の 2 ページ目到達率。
- **月次計画との折り合い**: 11 月の `/monthly-plan` で #1+#3 を 1 テーマの重点候補として判断する。
- **停止条件**: #1 を 50 ページ変えて 4 週後 CTR が +0.5pt 未満なら title ではなく順位の問題なので #4・#6 へ振り替える。#2 で表示ページを増やしても 1 ページ当たり PV が 20 を割れば市区町村の拡大を止める。
- **完了条件**: `PV-PLAN-REVIEW-2026Q4-01` (2026-12-31) で W52 の里程標 79,000 と比べ、各レバーの実績 (変更日・4 週後の CTR / PV) がこのカードに記録されている。T2 ゲート (28日 93,000) 到達で閉じる。
- **統合 (2026-10-26 オーナー判断): `PV-PLAN-REVIEW-2026Q4-01`** 2026-12-31 に PV の実績を里程標と比べ、AdSense 月¥1万への重点を見直す
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 4 行のうち 3 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[PV-PLAN-REVIEW-2026Q4-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **完了条件**: 判定の結果 (実績・差・次の重点候補) を事業戦略 §6 の里程標表と 2027-01 の月次計画に書いた。

### [CI-LEAD-TIME-01] デプロイの skip と指標生成の省略の効果を実測する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:gh run list --workflow deploy-workers.yml] [起票:2026-11-06] [領域:管理] [待ち:観測] [期日:2026-12-19]

- **起点**: 2026-11-06 に `scope` job・`needsMetricMetadata`・`.husky/pre-push`・PR を開く時機の規則を入れた (`.claude/rules/branch-workflow.md`「待ち時間を増やさない運用」)。push から本番まで約 40 分が基準値で、skip の判定と PR の短縮は本番でまだ動いていない。
- **やること**: ① main へ入ったあと、本番に関係しない push で Deploy job が skip されることを run で確かめる ② 関係する push で必ずデプロイされることを確かめる ③ 指標に無関係な PR の Build Check が 10.9 分から約 6.7 分になるかを測る (算式: 10.9 − 生成 4.2) ④ PR 検査の cancel の割合が 21/34 から下がるかを 2 週間後に見る。
- **完了条件**: 4 点の実測を `.claude/rules/branch-workflow.md` に記録している。
- **実測 (2026-11-24・`gh run list --workflow deploy-workers.yml --branch main`)**: 11-06〜11-23 の 20 run は push 4・手動起動 16。② 本番に効く push (11-13・11-14・11-21 の 2 回) は 4 回とも Deploy が success で、必ずデプロイされた。① 本番に関係しないパスだけの push が main に 1 回も無く、skip はまだ観測できていない。③ (Build Check の時間) と ④ (PR 検査の cancel 率) は未計測。
- **期日の引き直し (2026-11-24)**: ①② は 11-24 に実測を記録した。③④ (Build Check の時間・PR 検査の cancel 率) は 2 週の観測の後
- **期日の引き直し (2026-12-06)**: ③④ (Build Check の時間・PR 検査の cancel 率) は未計測。次の main への PR で測る

### [SIMPLIFY-FAILING-AUTOMATION-01] 1 週間で失敗が続く定期 workflow を、直すか止めるか 1 本ずつ決める
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-10-11] [領域:管理] [期日:2026-12-19] [待ち:観測]

- **経過 (2026-10-11)**: 失敗率 100% の 4 本と高失敗率の workflow を調べ、SEO keyword・ブログ是正日次・アフィリエイト週次を直し、Gemini 日次は schedule を外した (develop `88b6d5c90`)。Security Scan と Develop Quality Gate は回復済み。Health Check は計測の auth_required と A8 の成果ゲートが直るまで落ち続ける。
- **次**: 直せないもの、`SIMPLIFY-PORTFOLIO-CUT-01` で止める系統のものは schedule を外して workflow を削除し、`npm run ci:workflows` を同じ差分で実行する。定期実行は main の定義で動くので、修正の main マージ日から 7 日後に `gh run list --created ">=<マージ日>"` で失敗率を数え直す。
- **完了条件**: 直近 7 日の run で失敗率 50% 超の定期 workflow が 0 本。
- **数え直し (2026-11-23・11-16 以降の定期実行 47 run)**: 失敗率 50% 超は 4 本。
  - `ai-content-gemini-daily.yml` (6/7): 原因の HTTP 400 は 11-22 に直り、修正後の手動実行 (run 44992638911) は成功。次の定期実行で確かめる。
  - `post-deploy-smoke.yml` (定期 1/1): その後のデプロイ後の実行は 4 回続けて成功。
  - `affiliate-ga4-weekly.yml` (2/2): 計測ゲートが `inventory-snapshot-stale(19d>10d)` で落ちていた。11-13 の `dce7c7c6a` で `--check-size` を付けた在庫の監査が記録を書かなくなり、この workflow は `--json --check-size` の 1 回で在庫を作り直していたので、記録が 11-03 のまま止まった。作り直しとサイズの検査を 2 回の呼び出しに分けた (2026-11-23)。手元で作り直すと在庫の鮮度の理由は消えた。main に入った後の次の土曜 (11-29) の run で確かめる。
  - `quality-suite-weekly.yml` (1/1・4 週連続): `QUALITY-SUITE-WEEKLY-RED-01` で扱う。
- **年間計画へ移した (2026-11-24)**: ai-content-gemini-daily の次の定期実行と affiliate-ga4-weekly の 11-29 の run の成否を読む (2026-12-03 に workflow ごと削除したので不要)
- **期日の引き直し (2026-12-06)**: 12-06 の一覧で直近の実行が失敗の workflow は 4 本。直しは develop にあり (cabc878ba・866b06f00・57f25c2f9)、main 反映日から 7 日後に失敗率を数え直す

### [SYNC-SNAPSHOTS-DRYRUN-DESC-01] sync-snapshots の試走の説明と実装を合わせる
タグ: [インフラ・計測] [種類:不具合] [実行:sweep] [起票:2026-11-14] [領域:サイト] [待ち:観測] [期日:2026-12-19]

`sync-snapshots.yml` の入力 `dry_run` は「生成のみ」と説明しているが、`.claude/skills/db/sync-snapshots/run.sh` (81 行目付近) は試走のとき生成も R2 反映も省き、予定のコマンドを表示するだけである (2026-11-14 Codex の読み取りレビューで確認)。試走で生成物を確かめられると思って起動すると何も得られない。

- 次: 説明を実装に合わせるか、試走で生成までを行うよう run.sh を直す (どちらかを選んで理由を残す)
- 完了条件: workflow の説明と run.sh の動作が一致し、試走の run のログで確かめた
- **済み (2026-11-24・未コミットの手元)**: 動作は変えず、`sync-snapshots.yml` の dry_run の説明・SKILL.md・local-environment.md を「task と順序を表示するだけ (生成も R2 反映もしない)」に揃えた。契約テスト 17 件 pass。残りは main 反映後に試走の run のログで表示だけになることを確かめる。
- **年間計画へ移した (2026-11-24)**: main 反映後の run の確認待ち。
- **期日の引き直し (2026-12-06)**: 12-03 に main へ反映済み。次の試走の run のログで表示だけになることを確かめる
- **変更 (2026-12-15)** 2026-12-15 の実測 (まだ判定できない): main の workflow の説明は『表示するだけ (生成も R2 反映もしない)』に反映済み。12-03 以降の sync-snapshots の run 7 件 (最新 49282498874・12-14) はすべて SNAPSHOT_DRY_RUN: false で、試走 (dry_run=true) の run は 1 件も存在しない。 / 残り: dry_run=true の run のログで表示だけになることの確認 (run が無い) / 次に見る日: 2026-12-19 (試走の run は誰かが dispatch しないと生まれない。次の週次で dry_run=true の run があるか確認し、無ければ owner 依頼か期日の引き直し)

### [GSC-CANONICAL-REDIRECT-01] 正規URLを示す内部リンク・サイトマップ・転送先を揃える
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **GSC案19 / P2（次に着手）**: canonical・内部リンク・sitemap・転送先の矛盾を対象URL単位で調べ、正規URLへ揃える。
- **GSC案20 / P3（条件確認後）**: 301連鎖が残る箇所は移転の意味を保って最終URLへ直接転送し、内部リンクも更新する。
- **owner / 入力**: ranking-ui-manager・site-ux-manager。10-16監査のcanonical関連例示とHTTP転送履歴、既存UrlPolicy / middleware。Google選択canonicalが異なる8例は現時点で301→200であり、現行不具合とは断定しない。
- **次 / 順序**: ①現行index対象URLから優先調査 ②実際に矛盾/連鎖のある写像だけ是正 ③通常UA・Googlebot UAとURL Inspectionで着地を確認する。ブログ統合先の判断はBLOG-DUPLICATE-AUDIT-01が所有する。
- **停止条件**: 内容の違うページを一律canonical化しない。全旧URLをトップへ転送しない。過去のGSC分類だけで現行転送を変更しない。公開は別途指示で行う。
- **完了条件**: 対象ごとの正規URL・処置・根拠があり、採用箇所の信号が一致する。案20は連鎖解消または維持理由を記録する。
- **2026-11-01 実測・局所修正（未デプロイ）**: ブログ一覧の2・10・24・25ページの本番HTMLは全て canonical `/blog`。未完了ブログ32 URLはページ分割の一覧（1〜32ページ）から全件HTMLリンクで辿れたため、親一覧のcanonical矛盾を修正。1ページ目は`/blog`、2ページ目以降は各`?page=n`をcanonical/OG URLに使う。公式根拠: https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading 。**次**: デプロイ後に2・10・32ページのcanonicalと次ページの`<a href>`を本番で確認し、32 URLの再クロール・登録をURL Inspectionで観測する。Google側の登録改善は未判定。
- **棚卸し (2026-11-22)**: 本番の `/blog?page=2`・`10`・`32`・`33` は 200 で、canonical は各ページ自身を指し、次ページへのリンクもある。残りは 32 URL の URL Inspection での登録の観測 (期日 12-12) と、案 20 の 301 連鎖の扱い。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 本番の canonical: ?page=2・10・32・41 はそれぞれ自分自身 (https://stats47.jp/blog?page=N)。?page=42 は 404。URL 検査 12-12 の 500 件 (blog 記事 69 件含む) に /blog?page= の URL は 0 件で、起票の『未完了ブログ 32 URL』の一覧がどの記録に固定されているかは確認できていない。 / 残り: 32 URL の URL Inspection での登録の観測。案 20 (301 連鎖) の連鎖解消か維持理由の記録。 / 次に見る日: 2026-12-19 (12-19 の週次の取得後に URL 検査へ 32 URL を入れるか判断できる)

### [GSC-404-VALUE-TRIAGE-01] 内部リンク・被リンク・過去流入のある404を優先分類する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:サイト] [期日:2026-12-19] [待ち:観測] [待ち:ログイン]

- **GSC案21 / P2（次に着手）**: 404例示を内部リンク・取得できる被リンク・過去GSC流入と照合し、救済価値があるURLを選ぶ。
- **owner / 順序**: gsc-analyst・site-ux-manager。10-16監査の12,658件は総数、例示は1,000件という範囲を保持する。現sitemap・内部リンクあり→過去流入/被リンクあり→意図的廃止の順に分類する。
- **次**: 対応する移転先があれば個別301、現役ページなら原因修正、代替がなければ404/410維持を選ぶ。土砂災害Geoの404はPR #1140で是正済み（本番・Googleライブ検査の証拠: `data/gsc/ui-audits/2026-10-17-remediation.json`）。既知の本文410リンクはBLOG-LINK-410-REMAP-01へ統合する。
- **仕分け (2026-11-23・W47 の例示 999 件・是正キュー `data/gsc/coverage-remediation/coverage-remediation-queue.json`)**: 410 は 806 件で、意図的な廃止なので放置する。今は 200 で sitemap にあるものは 25 件で、`observe-after-fix` の観測に任せる。転送済みは 3 件、正規 URL が別にあるものは 7 件、リソースは 38 件。判断が要ったのは、今も 404 で sitemap に無い 121 件。過去の GSC 流入 (全週の `pages.csv` の合計) はクリック 0 件、表示のあるものは 9 件だけで、ブログからのリンクは 0 件だった。内訳と処置は次のとおり。
  - **Geo のデータ ID 22 件** (`/geo/datasets/W01` など): 全ページの RSC データに入る広告除外の一覧 (`AD_FREE_PATH_PREFIXES`) が、公開できない非商用データの URL まで書き出していた。一覧をページが存在するデータだけに絞った (`ad-free-paths.ts`・develop・未デプロイ)。
  - **数字だけのパス 86 件** (`/22`・`/1,740` など): 今の HTML には出どころが見つからない。中身が無いので 404 のまま置く。
  - **Kindle の第 2〜4 弾の商品ページ 10 件** (表示は最大 104・クリック 0): 商品一覧から外した本で、移転先が無いので 404 のまま置く。`/products/service-geo-service-01` も同じ (テストで不在を固定済み)。
  - **`/category/food-beverage`**: 自社の note 記事から張られていた唯一の被リンクの 404。note 側のリンクは `NOTE-CIRCULATION-LINK-FIX-01` で `/themes/household-food-spending` へ置換済み。
  - **`/components/AgingHeatmap`・`/charts/$`・`/api/ranking/manufacturing-sales-private/download`**: 記事のサンプルコードの文字列と、廃止した指標のダウンロードの URL。404 のまま置く。
- **残り**: ① 次のリリースの 2 週後 (広告除外の一覧の修正が本番に出てから)、GSC の 404 の例示から `/geo/datasets/` が新しく増えていないことを確かめる。② 被リンクは GSC の「リンク」レポートからしか取れず、欠測を 0 と扱っていない。被リンクの照合は、リンクの書き出しを週次の取得に足すときに行う (今回は未照合)。
- **停止条件**: 被リンク情報の欠測を0と扱わない。無関係なページへの転送や廃止ページの大量復活をしない。公開は別途指示で行う。
- **完了条件**: 調べたURL群の優先度・処置・移転先根拠・既存カードへの対応が残り、採用した修正が検証可能な単位になっている。
- **変更 (2026-12-15)** 2026-12-15 の実測 (ログインが要る): 是正キューの入力 source_observed_at は 2026-11-21 のまま (generated 12-12)。/geo/datasets/ の 22 件は status resolved-by-design・current_http 404 (last_checked 11-28)。ad-free-paths.ts の修正は 9c7e51f06 (11-23 release) 経由で main に入っており、本番の /ranking/natto…・/ranking/agricultural-output の HTML に geo/datasets/ の文字列は 0 件 (修正が効いている)。/geo/datasets/W01 は 404。 / 残り: 『リリースの 2 週後 (12-07 以降) の GSC の 404 例示に /geo/datasets/ が増えていない』の確認。GSC の 404 例示の新しい export が 11-21 以降無い (gsc は auth_required、submitted-view は 12-02 が最終)。被リンクの照合は未着手。 / 次に見る日: 2026-12-19 (オーナーの Mac での weekly:collect (土曜) で GSC の再ログインと export が入った後に読む)
- **観測 (2026-12-16)** 11-21 の404標本1,000件のうち現行サイトマップの25件は12-16にすべて200・自己canonical・noindexなし。過去のpages.csvのURL完全一致は50件。410で最後に記録のあった28日窓にクリックがある4件（noise-regulation-rate、nuclear-power-plant-count、biomass-power-station-count、construction-contract-sewerage）はいずれもisActive:false。12-19 に新しい404例示でGeoの再流入と被リンクを優先照合。移転先の同一性が確認できる場合だけ個別転送。週次URL検査の旧ランキング25件枠がタグで埋まる問題を是正し、初回CIで実採用を確認する。

### [OPENDATA-DEMAND-WAVE-01] 検索の需要の手がかりがある未展開の題材を、公的統計から波で足す
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-17] [領域:データ] [期日:2026-12-15] [待ち:時期]

- **背景 (2026-11-17 オーナー指示「幅広く展開しないと需要があるか分からない」)**: GSC はページがある語しか記録しないので、出す前の需要は Google のサジェストで見た (225 回の取得・679 種。)
- **進行中の 13 本 (2026-11-17 に定義を非公開で追加)**: 学力調査の国語 2・小 6 自己肯定感・夢 2・学校が楽しい 2・友達関係 2、道路交通センサス 3 (混雑度・大型車混入率・混雑時旅行速度)、降雪時の交通事故 1。取り込みの workflow `external-metric-ingest.yml` は main を checkout して `ingest-metric.mjs` の `METRIC_KEYS` を読むので、定義が main に入るまで値を作れない (手元には非公開 R2 の読み取りの認証情報が無い)。2026-11-17 のリリース後の試験実行 (run 44059477866) は、公開済みの 5 本の候補が台帳から外れていて 1 本目で止まった。一括の対象を台帳に候補が残る指標だけにする修正 `d18e2a825` は develop にあり、main に入るまで取り込めない。公開済みの 5 本は `--metric` 指定の復元 (provenance の restore) も同じ検査で止まるので、候補を外す代わりに status を変えるか、復元の経路を別に持つかを決める。済み (2026-11-18): 修正は PR #1283 で main に入り、`external-metric-ingest.yml` で 13 本 × 47 県 (611 行) を R2 の新しいキーへ上げ、読み戻して 13 本とも 47 県を確認した (run 44203405913)。残りの手順: (b) 13 本を `isActive: true` にして KNOWN・sitemap を生成し直す (c) その次のリリース直後に `sync-snapshots` の ranking-items → ranking-values を回し、ranking-items の OGP の段が落ちたら回し直す (d) 本番の `/ranking/<key>` が Googlebot UA で 13 本とも 200 を確かめ、improvements の `OPENDATA-RANKING-EFFECT-01` に 13 本と公開日を足す。済み (2026-11-18): (b) a1d09d14f で 13 本を isActive: true にし、KNOWN・sitemap は sync-ranking-keys (5bbdd916f) で develop に入った。(c) sync-snapshots の ranking-values (run 44215694484) と ranking-items (run 44214572308。OGP の段は values の 404 で一度落ち、回し直しで成功) を回した。(d) リリース PR #1285 (cf3d2b379、デプロイ run 44242824251) のあと、本番の `/ranking/<key>` が Googlebot UA で 13 本とも 200 (title が指標名)。効果の観測は improvements の `OPENDATA-RANKING-EFFECT-01` へ引き渡した。確認待ち: 極性 (国語 2・小 6 自己肯定感は高いほど良い、降雪時の事故は高いほど悪い、ほかの 9 本は中立。`data/metrics/policy/polarity.ts`) 。道路 3 本の surveyId `road-statistics` は、調査の名前の台帳 `data/surveys/master/source-names.json` が道路交通センサスを既にこの調査へ割り当てているので正本どおり (2026-11-17 確認)。
- **次 (実行順)**: ① 2026-11-17 の 28 本 (学力 3・熱中症・75 歳以上の事故・NDB 10・学力と道路と降雪の 13) の判定 (improvements の `OPENDATA-RANKING-EFFECT-01`・`OPENDATA-NDB-EFFECT-01`、期日 12-15) を読む。② 上の題材から、出典が 47 県・同じ時点でそろうものを open-data-curator が展開の台帳へ候補として足す (`/data/open-data`)。③ 1 波 10〜20 本で、今日と同じ手順 (定義 → 取り込み → 公開 → 本番の実測) で出す。
- **波の止める条件 (各波の公開から 28 日後に判定)**: 波のうち検索の表示が 0 のページの割合が、既存ランキングの 12 週の実測 41% (2026-07) を大きく上回る (目安 60% 超) か、GSC の「クロール済み - インデックス未登録」が波の本数を超えて増えたら、次の波へ進まず、題材の選び方を見直す。表示とクリックが付いた題材だけ、同じ出典の指標を足して深掘りする。
- **停止条件・禁止**: 民間調査の数値を出典にしない。値の検査 (47 県・単位・出典) を通らない指標は出さない。既存の公開系列の差し替え (交通事故の 2025 年など) はオーナーの承認を取ってから。
- **完了条件**: ① の判定が記録され、② で台帳に足した候補のうち少なくとも 1 波が公開され、その波の 28 日後の判定が improvements に登録されている。
- **観測 (2026-12-20)** 2026-12-20 Muse 由来の候補: #1424 子育て・避難場所・AED・介護の施設を対象人口当たりで見る市区町村ランキング (自治体標準オープンデータの公開がばらつくので欠損と 0 を分けられるか先に確かめる。#1417 との重なりも切り分ける); #1426 気象庁の代表地点の猛暑日・熱帯夜・降水・積雪と長期の推移 (代表地点の選び方と地点名の注記が条件); #1430 こども家庭庁の保育所等の待機児童 (内訳と定義の注記つき。いまある指標は放課後児童クラブの待機児童だけ); #1431 警察庁の交通事故の個票の市区町村の人口当たりランキングと曜日×時間帯のヒートマップ (いまの交通事故の系列を差し替えるならオーナーの承認); #1432 の 11〜22 (ごみ・地形・在留資格・J-SHIS など) は名前だけを残し、01〜10 の判定より前には着手しない

### [PRICE-DATA-PACK-REVIEW-01] データ集の価格実験を 2026-12-30 に判定し、導線を増やす
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-11-04] [期日:2026-12-30] [領域:商品] [待ち:時期]

- **起点 (2026-11-04 オーナー決定)**: note のデータ集 13 本を値下げした (テーマ別 12 本 ¥980・総合集 ¥2,980。)
- **分かっていること**: 値下げ前の 2026-10 はテーマ別 12 本で計 93 PV、総合集 14 PV、売上 ¥0。データ集の公開は 10 月 24〜25 日で、観測は約 1 週間。10 月 31 日以降の売上は未確認で、次の土曜の記録で読む。買った人がいた場合の対応は未決。
- **次**: ① 導線: 有料データ集の閲覧を増やす (`PRODUCT-REFERRAL-MEASURE-01` と合わせ、ランキングと記事の案内のクリックを週次で読む) ② 判定日に基準どおり続ける・変える・止めるを決め、`price-history.json` の `status`・`result` と `product-strategy.json` の `decisions` に書く ③ 実験の判定後に、有料の下書き 54 本を公開するかを 1 本ずつ決める。
- **同時の変更 (2026-11-04)**: 同じ日に note の 13 本の題へ「都道府県別」「CSV・Excel」などの検索語を入れた (本文・価格は不変)。判定では価格の効果と題の効果を分けられない。
- **判定**: 導線を入れてから 8 週で 5 件以上売れたら続ける。1〜4 件なら価格か見せ方を 1 回だけ変える。0 件ならデータの単体販売を止める。基準の 5 件は仮の値で、月 1,000 PV 弱の閲覧を前提にしている。期日の 2026-12-30 は導線が今日入った場合の日付なので、導線が遅れたら後ろへずらす。旧価格の購入者の有無は未確認。
- **停止条件・禁止**: 判定まで価格を重ねて変えない (前後を比べられなくなる)。価格を変えるときは `update-note-price.mjs` を使い、先に履歴へ書く。不安を煽る訴求で閲覧を増やさない。
- **完了条件**: 判定の結果と次の価格が履歴と決定の記録にあり、商品の台帳に反映されている。
- **観測 (2026-12-20)** 2026-12-20 Muse 由来: #1407 12-30 の判定では、売上件数とは別に閲覧から購入への転換と案内のクリックを分けて記録する。見本の追加・30 指標の代表化・「1 法人内」の文言は判定後の候補 (Muse の閲覧 48・総合集 2 はカードの 10 月の値と期間が違う); #1449 転載・商用利用のライセンスの料金表と法人向けの請求書払いは、12-30 の判定の後に、事業戦略 §8「需要が未確認の法人営業基盤を先に作らない」を条件に検討する

### [CI-NPM-CACHE-01] workflow 49 本のうち 46 本が npm ci をキャッシュ無しで実行している
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:サイト] [期日:2026-12-19] [待ち:観測]

- **事実 (11-08〜11-21 の 1,000 run)**: npm ci は 42〜83 秒、キャッシュの復元は 9〜14 秒 (develop gate・PR で実測)。deploy は 83 秒、fetch-metrics は 3 job とも約 80 秒。
- **次**: 人が待つ deploy-workers・blog-auto-publish・data-refresh・sync-snapshots から復元を入れ、残りへ広げる。
- **完了条件**: 4 本の run で npm ci の step が 20 秒未満になった実測を、このカードに書いた。
- **進捗 (2026-11-24・fd7a9f7af)**: 人が待つ 4 本の workflow の 6 job に node_modules の復元だけのキャッシュを足した (key は develop gate と同じ)。残り: 4 本の実 run で npm ci の step が 20 秒未満になったかを実測する。キャッシュの key の名前が node20 のままで、全 workflow は Node 22 で動く (動作への影響は無いが名前と実体が合わない)。
- **観測 (2026-11-25)**: キャッシュ追加後の最初の main の Deploy (45516018452) は初回で miss、npm ci は 30 秒。保存後の 2 回目以降の run で 4 本を測る。
- **期日の引き直し (2026-12-06)**: キャッシュ保存後の run での npm ci の秒数は未計測。次の main の run 4 本で測る

### [CI-PR-WAIT-01] PR の検査は中央値 12.9 分で、安い検査で落ちても赤と分かるまで約 13 分かかる
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **事実**: `pr-quality-check.yml` の Unit Tests は web 250 秒 + packages 334 秒 + admin 83 秒を 1 job で直列 (12.1 分)。
- **次**: ①Unit Tests を develop gate と同じ並列の job に分ける ②metadata の生成を build と並べる ③Static Gates が落ちたら残りを止める ④preflight に Web unit と Catalog Gates を足すかを決める (`CI-TOOLING-FOLLOWUP-03` の preflight の追補と合わせる)。
- **完了条件**: PR の run の中央値と、Static Gates の失敗が赤になるまでの時間を、前後の実測で比べて書いた。
- **進捗 (2026-11-24・a622ab186)**: Unit Tests を suite ごとの並列にし、Static Gates が落ちたら run を止めるようにした (変更前は Static Gates の失敗が 3.5 分なのに赤になるのは約 14 分後)。残り: push 後の PR で所要を実測する。metadata の生成を build と並べる案は見送った。actionlint は手元に無く未実行。
- **観測 (2026-11-25)**: 変更後の PR の run は #1301 の 1 件 (14.8 分。Static Gates 6.1 分)。3 件たまってから中央値を出し、Static Gates を落とした run の時間も測る。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 11-24 以降の PR run 60 件中 success 29 件の所要の中央値は 13.3 分 (変更前の記録 12.9 分から短縮なし。最大 19.3 分)。クリティカルパスは Build Check (約 8 分) → Representative E2E。失敗 run 3 件 (46123920992・48046913170・48936269725) は Admin E2E・Unit Tests (packages)・Catalog Gates / Representative E2E の失敗で、Static Gates の失敗は 1 件も無く『Stop run when Static Gates fail』は全て skipped のため、Static Gates 失敗から赤までの時間は未測定。 / 残り: Static Gates が落ちた run での赤になるまでの時間の実測 (その事例がまだ無い)。中央値が 12.9 分から下がっていない点の次の手 (metadata 生成の並列化・preflight 追加の再判断) を書く / 次に見る日: 2026-12-19 (Static Gates 失敗の事例待ち。週次で pr-quality-check の run を再集計)

### [CI-CRON-TIMING-01] 定期実行が R2 の鍵と時刻で人の作業・互いの計測とぶつかる
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **事実**: ①11-14 23:29 の手動 deploy が、`r2-isr-gc` (最大 25.6 分) と `cleanup-r2-sns-videos` の直後で開始まで 21.8 分待った ②schedule の起動は cron より 3.3〜7.5 時間遅い (fetch-metrics は 01:00 JST の予定が 06:53・07:35) ③`fetch-metrics-weekly` と `quality-suite-weekly` が同じ cron `0 16 * * 5` で、13 job と本番への巡回が重なる。
- **次**: ①GC と cleanup を実際に動く時刻で人の作業時間から外す (鍵を prefix で分ける案は、書き込み先の照合が先) ②後段 (note-figure・ledgers・seo-keyword・smoke) を時刻ずらしでなく workflow_run でつなぐ ③品質系を計測の後へつなぐ。
- **完了条件**: 2 週の run で、後段が計測の完了の後に起動し、手動 deploy の鍵待ちが 5 分未満だった記録がある。
- **進捗 (2026-11-24・d6a5d415b)**: R2 の GC と動画の掃除を人の作業の時間帯の外へ出し、台帳 2 本を計測の後へ workflow_run でつないだ。残り: 2 週分の run の記録で効果を確かめる。seo-keyword・smoke・quality-suite を計測の後へつなぐ件は未着手。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): r2-isr-gc は deploy 後の workflow_run で実行され (12-11〜12-14 の 12 件が各 1.5〜4 分)、cleanup-r2-sns-videos は 12-02・12-09 の 13:10〜01:22Z に schedule 実行 (各約 2.5 分)。一方 quality-suite-weekly は cron '0 16 * * 5' のままで 12-12 は 08:01Z に起動し、fetch-metrics-weekly の schedule 08:08Z と 7 分差で重なっている (どちらも 1 時間超走る)。seo-keyword-cycle・smoke・quality-suite を計測の後へつなぐ件は未着手のまま。手動 deploy の鍵待ち 5 分未満の記録は未確認。 / 残り: quality-suite・seo-keyword・smoke を計測完了後の workflow_run へつなぐ実装、手動 deploy の鍵待ち時間の実測 (2 週分) / 次に見る日: 2026-12-19 (次の土曜の週次で 2 週分の run を再集計。つなぎ替えの実装が先)

### [GEO-SOURCE-PUBLISH-PERF-01] Geo原典の生成・公開時間を計測し、検証強度を保って待ち時間を減らす
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:cd apps/web && npx vitest run scripts/geo-source-publish.test.ts] [起票:2026-09-13] [領域:データ] [期日:2026-12-15] [待ち:観測]

- **済み (2026-11-14・148517aa4)**: 4 件固定バッチを上限 4 の worker pool に変え、失敗の後は新しい投入を止めて実行中の全件の完了を待つことをテストで固定した。
- **残り (計測)**: Geo 原典の次の CI run (同じ scope と bytes) で metrics-prepare / metrics-publish-dry-run / metrics-publish-apply を取り、run 34726806521 (準備 42分29秒・dry-run 37分07秒・apply/readback 2時間41分53秒) と並べて記録する。lock 待ちは `gh run view <id> --json createdAt,jobs` で、run の作成時刻とジョブの開始時刻の差から求める。短縮が実測で確かめられるまでは高速化を完了としない。
- **残り (実装)**: 計測で HEAD と解凍の寄与を見てから、候補の重複解凍と HEAD の整理を選ぶ。buildExactPlan・preflight・共有 writer の前後で、1 件あたり HEAD が 4 回以上発生している。原典 SHA と生成コードと schema に結び付けて、検証済み生成物を再利用・再開する仕組みを設計し、失効条件と失効時の再生成をテストで拒否・固定する。
- **残り (判断)**: コード push を検証だけにし、公開は明示 scope の CI に分けるかを決める。推奨は分けることで、理由は現状の develop push が全件の再生成・公開を起動するからである。準備を書き込み lock の外に出すかは、巨大 artifact の保存・転送・復元にかかる時間と費用を実測してから採否を決める。
- **完了条件**: 対象テストが、並行上限 4・失敗後の停止・ETag の変更・gzip と decoded の不一致・scope 漏れ・生成物の失効・catalog の順序の異常を拒否すること。同じ scope と bytes の CI で、全フェーズと待ち時間・API 数・転送量の変更前後が残っていること。変更なし・一部変更・再開・全件監査のどの経路でも、公開対象と同じ強度の検証を取り落とさないこと。採用しなかった案には実測の理由を残すこと。
- **追補 (2026-11-22・全体の洗い出し)**: 11-14 の run は r2-write の鍵を 109 分持った (準備 41 分・dry-run 39 分・publish 27 分)。同時刻の blog-auto-publish は 119.8 分 (中央値 15.1 分)。準備と dry-run を鍵の無い job に分け、鍵を publish の job だけにすれば約 27 分になる。
- **棚卸し (2026-11-25)**: 11-21 の run 44917511900 は job が 1 本で 3 時間 37 分と、基準の run と構造が違い比べられない。次の Geo 原典の run で各段を測る (再確認日 12-15)。

### [GSC-SOURCE-FRESHNESS-01] GSCのUI監査と既存計測の観測日・取得範囲を揃える
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **済み**: 週次CIのHTML index signal検査の12分上限超過を直して全量2,751 URLを保存した (2026-10-17)。送信済みビューの概要export (`export-coverage-playwright.mjs`) と、`submitted-totals.json`・`data/gsc/coverage-submitted-history.csv` (台帳 `gsc.coverage-submitted`) への記録、鮮度検査 `submitted-view-freshness` (`submittedViewMaxAgeDays: 8`)、KPI `index-coverage-rate` を実装した (11-11、画面操作は未検証)。
- **基準値 (GSC 11-06更新)**: 送信済みは登録6,729・未登録1,977 (検出-未登録1,134 / noindex 578 / クロール済-未登録127 / robots 58 / 404 48 / リダイレクト17 / リダイレクトエラー10 / 5xx 5)、未送信は登録764。追う指標は送信済みの登録率 6,729 / 8,706。
- **次 (11-14の取得の後)**:
  1・2 は済み (2026-11-24): 11-21 の取得で `data/gsc/coverage-drilldown/2026-W47/submitted-totals.json` と 2026-W47 の行 (登録 7,967・未登録 1,448) ができ、基準 (11-06 の 6,729 / 1,977) と同じ桁。`planned` の印は `d9e312314` で外れ、`.claude/config/review-wiring.json` の週次・月次入力に read を足した。
  3. 概要zipに「確認」列があれば `ingest-gsc-export.py` に足す。
  4. KPIの値が同じ桁で `data/measurement-cycle/LATEST.md` に出るかを確かめる (11-24 時点の LATEST.md は 2026-W46 の窓で missing。11-28 の計測の後に読む)。
  5. 送信済みビューの理由別ドリルダウンも週次の取得に足す。
- **効果観測の登録 (improvementsの枠待ち)**: activeが5 / 5で空きが無い。枠が空いたら `improvement-triage` で `GSC-THEME-POST-EFFECT-01` (`[kpi: operating-cost]`・`[target: -262 requests]`・期日2026-11-18、基準は11-10〜11-11の24時間のテーマPOST 262件、観測は `data/cloudflare/snapshots/<日付>.json` の `googlebot`) と `GSC-SUBMITTED-INDEX-EFFECT-01` (`[kpi: index-coverage-rate]`・targetなし・期日2026-12-09、基準は登録6,729・未登録1,977) を足す。`NOTE-FISCAL-PEER-SALES-01` は11-15に判定不能で、期日を12-07へ延ばしたため枠は空かない。最短は `RELATED-ARTICLES-EFFECT-01` など他の施策を判定して閉じること。詳細は `data/improvement/gsc-improvement/improvement-log.md`。
- **元の順序の残り**: sourceごとに観測日・取得日・母集団・標本数・欠測を照合し、最新coverageを既存CSV/manifest gateで取り込むか部分UI監査 (`data/gsc/ui-audits/2026-10-16.json`) を補助証拠に留めるかを決める。HTTP/sitemap collectorの出力との接続を検証して既存キューを保持したまま再構築し、修正版のmain週次CIで新queueとsourceの取得範囲を照合する。集計期間はsearch-growthのObservationと元summaryで照合し、週フォルダ名から推定しない。owner は gsc-analyst。
- **停止条件**: UI例示を全件データと扱わない。欠測を0で埋めない。認証情報を監査JSONへ保存しない。古い入力で新しい状態を巻き戻さない。pendingを母集団の違う旧件数と単純比較しない。
- **完了条件**: 各sourceの鮮度・取得範囲・成功/部分成功/欠測が追跡でき、キュー更新の前後差分とgate結果が残る。source未取得を成功扱いしない。
- **期日の引き直し (2026-11-24)**: 1・2 は済み。11-28 の計測の後に KPI の出方 (4) を読み、3・5 に進む
- **追補 (2026-11-30)**: `data/gsc/history-finalized7d.csv` の W47 は表示 99,473 件で W46 の 208,092 件の半分以下 (`missing_days` は 0)。収益化ゲートの判定はこの行を読むので、欠けでないかを確かめる
- **期日の引き直し (2026-12-06)**: URL Inspection の段の失敗は、記録の書き戻しの rebase が backlog.md で衝突して止まるのが原因 (fetch-metrics-weekly.yml の書き戻しの段)。57f25c2f9 (12-06・develop) がカード単位の 3 方向マージ (resolve-backlog-conflict.mjs) で解くようにした。定期実行は main の定義で動くので、main 反映後の週次の run で URL Inspection の記録が進むかを見る。それまで url-inspection-freshness は合格にならない
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): operations-cycle (12-14): url-inspection-freshness PASS (latest 12-12・age 2d)、submitted-view-freshness FAIL (latest captured 12-02・12 日)、snapshot-freshness FAIL (W49 が最新・期待 W50)、search-growth-sources FAIL (coverage が古い)。KPI『インデックス登録率』は measurement-cycle に 86.8% (W49・登録 8,189・未登録 1,249) で出ている。history-finalized7d.csv の W47 は表示 99,473・missing_days 0 で、日次 daily.csv (11-13〜19 が 1 日 1.0〜1.4 万) と整合し、欠けではなく実際の段差。 / 残り: 手順 3 (『確認』列の取り込み) と 5 (理由別ドリルダウンの週次取得) の実測。submitted-view-freshness が合格すること (gsc 再ログインと weekly:collect)。修正版の main 週次 CI で新 queue と取得範囲を照合した記録。 / 次に見る日: 2026-12-19 (12-19 (土) の weekly:collect と W50 snapshot の後に freshness 検査が合格するか読める)
- **観測 (2026-12-16)** 管理画面「品質と検索 → 検索インデックス」に母集団別の日付、認証失敗、未登録内訳の差を表示。是正キューの入力は11-21、12-16の同期時点で4週前（同期時に週齢が更新されない不具合を修正）。12-19 に gsc-analyst が送信済みビューと全体を別々に照合し、12-02 の未登録1,249に対して既知の9理由が1,247だった差2の理由・未対応の列とドリルダウン取得を確認。取得失敗なら前回値を維持し、原因不明の差を既存理由に割り当てない。
- **観測 (2026-12-19)** 2026-12-19 W50: KPI ツリーのインデックス登録率が 12-17 の取得 (88.4%) を入れず 12-02 の値 (86.8%) を出す

### [GSC-INTERNAL-DISCOVERY-01] 未登録候補の孤立ページとHTMLリンクの到達経路を是正する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:サイト] [待ち:観測] [期日:2026-12-25]

- **GSC案11 / P2（次に着手）**: GSC-COVERAGE-DEPLOY-01の優先候補から、sitemapだけで発見され内部リンクのないページを抽出する。
- **GSC案12 / P2（次に着手）**: 関連するカテゴリ・調査・県ハブから重要ページへ直接到達できる入口を作る。
- **GSC案13 / P3（条件確認後）**: 操作ボタンや検索フォームでしか到達できない重要ページが確認された場合、hrefのある通常HTMLリンクを補う。
- **owner / 順序**: site-ux-manager・gsc-analyst。既存サイト内リンク監査で優先候補の入口と経路を確認→不足する文脈リンクだけ修正→リンク先の200/canonical/表示を検証する。重複率是正はSITEWIDE-DUPLICATE-LINK-RATIO-01へ接続する。
- **2026-11-01 実測・局所修正（未デプロイ）**: 未完了の県×テーマ401 URLのうち386件に県トップからの`<a href>`が無かったので、`areas/[areaCode]/page.tsx`に残り45テーマを開閉式の「その他のテーマ」として追加した (契約テスト通過)。ランキング487 URL・市区町村ランキング6 URL・Geoデータセット3 URLは既存の入口からHTMLリンクを確認したので一括リンク追加はしない。`/blog/tags`は本番HTMLが「タグはまだありません」で (ビルド時の空R2 fallbackの固定)、タグ一覧ページをruntime描画に変更した。
- **次**: まとまったデプロイ後に ① 県トップ代表HTMLで53リンク・遷移先200/自己canonicalを確認し、同じ固定401 URLを14/28日後のURL Inspectionで追う ② `/blog/tags`のタグリンクと対象`/tag/生活コスト`への到達を実測する。GSC再認証後の新exportが取れるまでは10-17を最新件数と扱わない。
- **停止条件**: 全ページリンクの一括追加をしない。未登録理由を孤立と決めつけない。サイト内リンクが既に十分なら修正を作らず証拠を残す。公開は別途指示で行う。
- **完了条件**: 優先候補ごとに入口・到達経路・修正要否があり、採用した導線がHTMLから辿れる。案13は採否と根拠を残す。
- **2026-11-11 実測 (GSC 最終更新 11-06・本番 HTTP・サイトマップ 11 本)**: 送信済みの「検出 - 未登録」1,134 件は全件「前回のクロール: 該当なし」。先頭 1,000 件はランキング 397・県×テーマ 239・市区町村 133・市区町村ランキング 133・ブログ 68・japan 18。W44 記録のランキング 472 件のうち 451 件は 7-1 時点でサイトマップに載っていた (新規ではない)。4 月の「表示回数 1 以上」集合 (`indexable-ranking-keys.ts`) に入るのは 1 件。ハブ 394 ページ (トップ・/ranking・カテゴリ・テーマ・県・japan・調査・タグ) のサーバー HTML からリンクされないランキングは全体 293/2,596 (11%)、未クロール群 92/472 (19%)。`/ranking` のランキングへのリンクは 4 本、`/category/population` は 22 本。[仮説] 一覧ページからの入口不足が未クロールの一因。孤立は 19% に留まるので主因とは言えない。**次**: `/ranking` と各カテゴリページのサーバー HTML に全ランキングへの `<a href>` を出す案の採否を決め、採るなら固定の 92 URL を 14/28 日後に URL Inspection で追う。
- **カテゴリ・調査ページの全件リンク (2026-11-11 実装・未デプロイ)**: カテゴリと調査のランキング表 (`CategoryRankingTable`) はページ送り (20 行) なので、サーバーの HTML に出るランキングへのリンクは先頭 20 件だけだった (本番 `/category/population` は 156 件中 22 本)。表の下に、畳んだ「全 N 件を名前の一覧で見る」(`RailCard` collapsible + `RailNavRow`。家計のテーマの品目一覧と同じ形) を足した。localhost の実測: `/category/population` はサーバー HTML の `<a>` が 156 本、`/survey/kakei-chousa` は 869 本。畳んだ中身は `hidden` の要素として HTML に入る。重さ: 1 リンク約 360 バイトで、`/category/population` は一覧の HTML が 60KB、`/survey/kakei-chousa` は 339KB (同じ内容が RSC の payload にも入るので増分はその約 2 倍)。`/ranking` の索引ページは 2026-10-28 にオーナー合意した構成なので変えていない。**次**: 本番へ出した後、本番 HTML でリンク数を確かめ、未クロールの固定 92 URL (ハブからリンクが無かったランキング) を 14/28 日後に URL Inspection で追う。家計調査の調査ページの重さを減らすかはオーナー判断。
- **本番反映と確認 (2026-11-11)**: PR #1249 のデプロイ後、Googlebot UA で取得した本番の HTML に、ランキングへの `<a>` が `/category/population` で 156 本、`/survey/kakei-chousa` で 869 本あった。HTML の大きさは 991,538 バイトと 1,983,351 バイト (`/category/population` はデプロイ前 829,367 バイト)。
- **期日の引き直し (2026-12-06)**: GSC の記録待ち。12-12 の土曜の取得の後に記録を読む
- **2026-12-10 実測 (本番のサーバー HTML・Googlebot UA)**: 是正キューで未クロール (検出 - 未登録) の 569 URL について、ハブ 350 ページ (トップ・/ranking・カテゴリ・テーマ・県・調査・タグ・/blog ほか) と標本 160 ページの `<a href>` からの被リンクを数えた。ランキング 297 件は全件がハブ 2 ページ以上 (中央値 3) からリンクされる。市区町村ページ 197 件は県トップと同じ県の市区町村ページ (北海道で 179 本) からリンクされる。市区町村ランキング 18 件は市区町村のテーマ 24 ページから全件リンクされる。県×テーマ 11 件は県トップの 1 本だけ。**ブログ 41 件は 40 件がハブ・タグ・標本のどこからもリンクされず、`/blog?page=N` の 7〜21 ページ目にだけ出る。ページ送りは前後の 1 ページへのリンクしか無いので、`/blog` から 7〜21 回たどらないと届かない。** [仮説] ブログの古い記事が未クロールで残る一因はこの深さ。**次**: `/blog` のページ送りに全ページ番号へのリンクを出す案 (深さが 2 になる) の採否をオーナーが決める。採るなら固定の 41 URL を反映の 14/28 日後に URL Inspection で追い、クロール済みが 21 件 (半数) を超えれば仮説を支持、超えなければ深さ以外の理由を調べる。範囲外の `/blog?page=36`〜`60` が記事 4 件を返すこと (全 974 記事は 35 ページで足りる) も同じ修正で確かめる。
- **2026-12-11 実装 (develop・本番は未反映)**: オーナーの指示で `/blog` のページ送りに全ページ番号へのリンクを足した (`apps/web/src/app/blog/page.tsx`・総ページ数は `readBlogIndexPageFromR2` の `totalPages`)。localhost で 1・10・41 ページ目に 41 ページ分のリンクが出ることを確かめた。上の行の訂正: 1 ページは 24 記事で、全 974 記事は 41 ページ。範囲外のページが返していた 4 件は人気記事の枠などで、記事一覧は空だった。範囲外は `notFound()` にしたが、localhost の応答は 200 + noindex + 一覧なし (`loading.tsx` があり応答が先に始まるため) で、404 にはなっていない。**次**: 本番反映はオーナーの指示を待つ。反映した日を起点に、固定の 41 URL を 14/28 日後に URL Inspection で追う (判定は上の行のとおり)。反映後に本番で `/blog?page=42` の応答 (状態コードと noindex) を確かめる。
- **2026-12-11 本番反映 (PR #1339・09:35 UTC マージ・デプロイ run 48755535828 success)**: 本番の `/blog`・`?page=10`・`?page=33` に 41 ページ分のリンクが出る (Googlebot UA)。範囲外の `/blog?page=42` は 200 で、記事一覧なし・`<meta name="robots">` が `index, follow` と `noindex` の 2 つ出る (404 にはならない)。**追跡の起点は 2026-12-11**: 固定の 41 URL を 12-25 と 2027-01-08 に URL Inspection で読む。
- **2026-12-11 範囲外を 404 に (PR #1340・10:22 UTC マージ・デプロイ run 48763009765 success)**: `app/blog/loading.tsx` が応答を先に始めていたので外した (記事ページは自分の `loading.tsx` を持つ)。本番 (Googlebot UA) で `/blog?page=42`・`999` が 404、`/blog`・41 ページ目・タグ一覧は 200。
- **2026-12-11 県×テーマの相互リンク (PR #1341・11:05 UTC マージ・デプロイ run 48769728849 success。本番で同じ 46 県・県の 45 テーマ・全国のテーマから 47 県を確認)**: 県×テーマのページへのリンクは県トップの 1 本だけで、同じテーマのほかの県・同じ県のほかのテーマ・全国のテーマのページからは 0 本だった (本番 HTML で確認)。テーマページ共通のレイアウト (`ThemePageLayout.tsx`) の最後に「<テーマ>を都道府県別に見る」(47 県) と「<県>のほかのテーマ」を足した。localhost で `/areas/13000/aging-society` から同じテーマの 46 県と東京都の 45 テーマ、`/themes/aging-society` から 47 県へリンクが出る。県別ページを持たないテーマ (ports など) には出さない。**次**: 本番反映の日を起点に、12-10 に未クロールだった県×テーマ 11 件を 14/28 日後に URL Inspection で読む (6 件を超えてクロール済みなら仮説を支持)。
- **2026-12-11 市区町村の比較ページの名前をリンクに (PR #1342・11:48 UTC マージ・デプロイ run 48776523333 success。本番で東京都の人口動態から 36 件・北海道の少子高齢化から 6 件を確認)**: 市区町村ページへは県トップ・同じ県のほかの市区町村ページ (東京都 62 本・北海道 179 本)・県内ランキング (全件) からリンクが届いていた (本番 HTML)。未クロールの 197 件は 30 都道府県以上に散らばり、北海道でも 179 件中 8 件で、リンクの薄さで説明できる偏りは無い。抜けていたのは県×テーマの市区町村比較 (`/areas/<県>/<テーマ>/cities`) の表の名前で、県内上位 3 件の名前を市区町村ページへのリンクにした (`app/areas/[areaCode]/[themeSlug]/cities/page.tsx`)。localhost で東京都の人口動態から 36 件・北海道の少子高齢化から 6 件 (未クロールの函館市を含む) へリンクし、リンク先は 200。
- **2026-12-11 ランキングは変えない (オーナー決定)**: カテゴリ 17 ページの合計でサイトマップのランキング 2,507 件すべてにリンクが届く (11-11 の「11% が一覧から孤立」は解消済み)。ランキング 600 ページの標本で、未クロールの 332 件が受けるリンクは中央値 6 本、ほかの 2,194 件は 5 本で、未クロールの方が少なくリンクされている形跡は無い。標本の 4 割近くに同じ 11 件 (銀行の個人預金・米の消費量など) へのリンクが出ており、分散する案はあるが効果は見込みにくいので採らない。
- **2026-12-12 タグのページどうしをリンク (develop・未反映)**: サイトマップのタグ 71 件 (12-10 の URL 検査) は登録 45・検出のみ 14・古い 404 8・古い noindex 3・未認識 1 で、未登録の 26 件は本番で全件 200 と index。入口は 900 件のリンクを並べた `/blog/tags` と記事のタグ (記事の約半数が最大 5 本) だけで、タグのページからほかのタグへのリンクは 0 本だった。タグのページに記事 5 本以上のタグ (サイトマップと同じ基準) への「ほかのタグ」を足し、localhost で 1 ページ 72 本を確認した。次: 本番反映の日から 14・28 日後に未登録 26 件を URL 検査で読み、13 件を超えてクロールされていれば仮説を支持する。
- **変更 (2026-12-15)** 2026-12-15 の実測 (まだ判定できない): 本番: /blog?page=10 に全ページ番号のリンクが 40 本ある・/blog?page=42 は 404。タグ『生活コスト』は 200 で『ほかのタグ』と /tag/ リンク 73 本。main への反映は 12-11 (#1339〜#1342) と 12-12 06:00 UTC (#1343)。URL 検査の追跡は固定 41 URL を 12-25 と 2027-01-08、県×テーマ 11 件を 14/28 日後、タグ 26 件を 12-26 と 2027-01-09 に読む計画で、まだ 14 日に満ちていない。最新の URL 検査 (12-12) は 500 件中登録 261・検出 - 未登録 173・クロール済 - 未登録 19。 / 残り: 14/28 日後の URL Inspection 判定 (41 件中クロール済み 21 超で仮説支持、県×テーマは 6 件超、タグは 13 件超)。固定 41 URL の一覧が data/ に保存されているかは未確認。 / 次に見る日: 2026-12-25 (最初の 14 日後 (12-11 反映の 41 URL・県×テーマ 11 件))
- **観測 (2026-12-17)** Muse #1352 から: 2026-12-17 の本番の /municipalities/ranking/manufacturing-shipment-amount の HTML に、ほかの市区町村ランキングへのリンクが 1 本も無い (県別ページ・テーマ・都道府県ランキングへのリンクはある)。収益が最大のページから同じ分野の市区町村ランキングへ進めず、年間商品販売額などの側からのリンクも無い可能性がある。次: RelatedContentNavigation の台帳で同じ分野の市区町村ランキングを数本出せるかを見る。完了条件: 市区町村ランキングどうしが同じ分野でつながる
- **観測 (2026-12-18)** 記事・テーマ・県ページのどこからも参照が無い県ランキングを再計算した (2026-12-18)。公開キー 2,549 件中 944 件 (報告書は 945)。HTML 上は孤立していない: 944 件すべてが所属カテゴリのページ (先頭 20 件の表と、畳んだ名前の一覧) とサイトマップにあることを本番の GET 35 回で確かめた。/ranking の索引ページには標本 8 件のリンクが無い。944 件のうち GSC の 28 日 (11-06〜12-03) に行があるのは 679 件、クリックがあるのは 227 件。文脈つきの導線を足す候補 (クリックの多い順): police-officer-count 45 (テーマ safety。ただし最新年が 2021 年で、search-growth の候補はデータ更新待ちで保留中)、kerosene-consumption-quantity 22 と onigiri-consumption-expenditure 11 と bread-group-consumption-quantity 10 (テーマ household-food-spending)、cup-noodles-consumption-quantity 21 (同題材の記事 3 本の rankingKeys)、local-bonds-prefecture 15 と business-tax 12 (テーマ local-finance)、library-staff 13 (テーマ education-culture の図書館の群)、road-general-prefectural-length 7 (テーマ roads)。テーマの台帳は指標ごとに選定の根拠を書く形なので、theme-designer の作業として足す。全件の相互リンクは作らない
- **観測 (2026-12-18)** 2026-12-18: 記事・テーマから参照の無かった県ランキングのうち、検索クリックのある 19 指標をテーマの「全指標」の一覧に補足の指標 (role: context) として足した (household-food-spending 10・local-finance 3・education-culture 3・roads 1・safety 2)。章や図は変えていない。本番に出るのは次のリリース
- **観測 (2026-12-18)** 2026-12-18 訂正: テーマの全指標の一覧に足したのは 17 指標 (安全のテーマの 2 指標は、安全の指標の集合を固定するテストに当たるので外した)
- **観測 (2026-12-20)** 2026-12-20 Muse 由来: #1445 内部リンクのグラフの監査 (入るリンクの数・深さ・孤立ページ) を孤立ページの是正の入力にする; #1448 「都道府県から探す」の 47 の県名がサーバーで描いた HTML に <a href> として出ているかを検査する

### [GSC-MESSAGE-TRIAGE-01] GSC通知を現在の問題・処置・確認期日へ対応付ける
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:サイト] [期日:2026-12-19] [待ち:観測] [待ち:ログイン]

- **GSC案39 / P2（次に着手）**: GSC通知を現在の障害・修正後観測・任意改善・実績通知に分類し、同じ原因を既存カードへまとめる。
- **owner / 入力**: gsc-analyst。`data/gsc/ui-audits/2026-10-16.json` の直近16通知と各レポートの現在値。全142通知を確認済みとは扱わない。
- **次 / 順序**: ①重要な未確認通知が残るかを確認する ②各通知に対象種別・現状・対応カード/対応不要理由・次回確認日を対応付ける ③既存週次GSC運用へ分類手順を統合する。単発の運用整備として閉じ、毎週の正常確認をbacklog化しない。
- **停止条件**: 通知の問題種別数を影響URL数と読み替えない。実績通知で不具合を起票しない。新しい常駐collectorや外部通知送信を自動追加しない。
- **完了条件**: 対象通知に未分類がなく、現在の問題は既存カードに接続し、既存運用で再利用する手順と保存先が定まる。
- **2026-11-11 実測 (GSC 最終更新 11-06・本番 HTTP・サイトマップ 11 本)**: 11-09 の通知「サイトマップ内のページが登録されない新しい要因」は robots.txt ブロック (58) とリダイレクト (17)。送信済みビューの noindex 578 件は全件が市区町村ページで、クロール日は 8 月〜10-21 (データブック公開 `436f46b43` より前)。robots ブロックは見えた 10 件が市区町村ページでクロール日は 5 月 (解除 5-23 より前)。サイトマップの市区町村 1,741 件から 70 件を Googlebot UA で取得し全件 200・`index, follow`。両方とも 11-11 に GSC で「修正を検証」を開始した (表示: 検証 開始・開始日 2026/11/11)。**次**: 11-25 以降に検証結果の通知と送信済みビューの 2 件数を読む。合格しなければ残った URL の robots メタと HTTP を読み直す。
- **期日の引き直し (2026-12-06)**: GSC の記録待ち。12-12 の土曜の取得の後に記録を読む
- **2026-12-10 実測**: 送信済みビューの noindex は 578 (11-06)・579 (11-21)・558 (12-02) で、Google の再クロールが進まず減りが遅い。現行サイトマップ 13,782 URL のうち、県・県×テーマ・市区町村の全 4,279 件と、その他の 816 件 (小さい種類は全件・ランキング・ブログ・市区町村ランキングは各 60 件) を Googlebot UA で取得し、全件 200・`index, follow`・X-Robots-Tag 無し。サイトマップ側に noindex の混入は無く、直す対象は無い。**次**: 12-12 の取得で 558 の減りと検証結果を読む。12-26 になっても 500 件超が残り検証も未完了なら、送信済みビューの noindex の例を書き出してクロール日を見る (10-21 以後のクロールで noindex なら実装を疑う)。
- **2026-12-10 実測 (続き)**: サイトマップの残り 9,503 件も Googlebot UA の HEAD で全件 200 (合計 13,782 件・404 とリダイレクトの混入なし)。送信済みビューの 404 39・リダイレクト 39 も古いクロールの状態で、サイトマップ側に直す対象は無い。同日に URL 検査を手動で起動し (run 48515789366・success)、500 件中 269 件が登録済み、是正キューの pending 682 件のうちランキング 48 件が done に移った。
- **変更 (2026-12-15)** 2026-12-15 の実測 (ログインが要る): 送信済みビューの noindex は W47 (11-21) 579 → W49 (12-02) 558 で、12-12 の取得は入っていない (operations-cycle: submitted-view-freshness FAIL・latest captured 12-02・age 12d>8d。measurement-cycle: gsc(auth_required))。URL 検査 12-12 は noindex タグ除外 1 件 (前日比 -3)。市区町村ページの検証結果の通知は読めていない。 / 残り: 検証結果の通知と送信済みビューの 2 件数の更新値 (GSC のログインが要る)。12-26 の時点で 500 件超が残り検証が未完了なら noindex の例の書き出しに進む。 / 次に見る日: 2026-12-19 (オーナーの GSC 再ログイン後の weekly:collect (土曜) の次に読む。12-26 が判断の期日)
- **観測 (2026-12-16)** 12-19 の更新後に検証通知と送信済みnoindex（前回558）を照合。12-26 に500件超かつ未完了なら例示を取得し、市区町村の10-21変更より後の再クロール有無、現在のrobotsとcanonical、サイトマップ掲載有無で分ける。再クロール後も除外の現行URLだけ修正対象。

### [GSC-DATASET-NESTED-SCHEMA-01] DatasetのGSC再検証結果を確認し、出典メタデータを是正する
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-10-16] [領域:サイト] [期日:2026-12-19] [待ち:観測] [待ち:ログイン]

- **GSC案03 / P1（最優先・順序2）**: 入れ子Datasetの説明不足・欠落の修正をGoogle側で検証する。
- **GSC案04 / P2（次に着手）**: 出典SSOTからcreator・license・対象年・地域・単位を正しく引き継ぐ。案03と同じ生成処理で扱う。
- **owner / 順序**: ranking-ui-manager・市区町村ページ担当。P1のGoogle再検証結果確認を優先し、P2の出典メタデータ確認へ進む。監査: `data/gsc/ui-audits/2026-10-16.json`、本番反映・GSC操作の証拠: `data/gsc/ui-audits/2026-10-17-remediation.json`。
- **修正前の実測**: GSC Dataset（最終更新 10-15）は description 長さ不正 775、欠落 83、計 858 アイテム無効。license / creator 欠落は各 1,092。原因は入れ子 (`isBasedOn`) の Dataset の説明が短いか無いこと。
- **次 / 順序**: ①10-23にGSCのdescription長さ不正775件・欠落83件の検証結果と前回クロールを確認する（両方10-17に「検証: 開始」）。失敗した場合は該当URLと入れ子項目を特定して再現する ②P2のcreator / licenseは対応する出典SSOTの作成者・利用条件を特定したものだけ引き継ぐ（調査名を組織名として流用しない）。PR #1140で本番反映済み、対象6ページ×通常/Googlebotの必須description検査と再帰回帰テストは通過。証拠は `data/gsc/ui-audits/2026-10-17-remediation.json`。公式: https://developers.google.com/search/docs/appearance/structured-data/dataset?hl=ja
- **残る照合**: 出典SSOTと作成者・利用規約・対象年・地域・単位の一致を確認する。858は無効アイテム数として追跡し、ページ数や通常検索の未登録数と混同しない。
- **停止条件**: 親 Dataset の本文だけを水増しして解消としない。出典の作成者・利用条件を推測で埋めない。追加の本番反映は別途オーナー指示で行う。
- **完了条件**: 親と入れ子の Dataset を辿る回帰テスト、対象の型検査、本番代表HTMLの必須項目検査が通り、再クロール後に該当エラーが解消したことを確認する。デプロイ前・再クロール前はそれぞれ区別して記録する。
- **期日の引き直し (2026-12-06)**: GSC の記録待ち。12-12 の土曜の取得の後に記録を読む
- **変更 (2026-12-15)** 2026-12-15 の実測 (ログインが要る): data/gsc/ui-audits には 2026-10-16・10-17 の 3 ファイルだけで 12 月の Dataset レポートの記録は無い。gsc は auth_required のため GSC の Dataset レポート (description 長さ不正 775・欠落 83) の検証結果は取れない。 / 残り: GSC の Dataset レポートの検証結果と前回クロール日 (ログインが要る)。出典 SSOT と creator・license の照合 (P2) は未実施。 / 次に見る日: 2026-12-19 (オーナーの GSC 再ログイン後 (土曜の weekly:collect) に Dataset レポートを読む)
- **観測 (2026-12-20)** 2026-12-20 Muse #1446: apps/web/src/app/blog/[slug]/page.tsx の JSON-LD は Article だけで BreadcrumbList が無い (コードで確認済み)。数回の作業で直せる

### [GSC-ROBOTS-INDEXED-01] 公開ダウンロード・廃止OGPのGoogle再取得と除外を確認する
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-10-16] [領域:サイト] [期日:2026-12-19] [待ち:観測] [待ち:ログイン]

- **GSC案24 / P2（本番HTTP確認済み・Google検証中）**: robotsブロック済み登録584件のうち576件は公開CSV/JSON、8件はOGP。公開ダウンロードに限定してcrawlを許可しX-Robots-Tag:noindexを読ませる。公開画像と廃止URLのHTTP応答も読めるようにする。
- **owner / 入力**: gsc-analyst・site-ux-manager。対象・内容確認・ローカル検証は `data/gsc/ui-audits/2026-10-16-remediation.json`。変更はrobots.ts・download route・middleware、恒久方針はcoding-standards.md。
- **次 / 順序**: PR #1139をmainへ反映し、本番31 URLは全件期待どおり。デプロイ・purge・post-deploy smokeの最終結果は `data/gsc/ui-audits/2026-10-16-remediation.json` のreleaseを参照。GSCのrobots.txt再取得リクエストは受理済み、584件の警告は10-16に「検証: 開始」。10-23にGoogleの再取得とnoindex/404/410による除外を確認する。Google側の検証完了前にカードを閉じない。
- **観測 (2026-10-22 GSC通知)**: 「robots.txt によりブロックされましたが、インデックスに登録しました」の検証結果が「修正できませんでした」(一部のページが引き続き影響を受けている) で届いた (Message type WNC-10031170)。
- **停止条件**: API全体は開放しない。ダウンロード/画像機能を壊さない。Googleがnoindex/404/410を取得する前に解消としない。ローカル実装を本番反映済みとしない。
- **完了条件**: 本番で意図したHTTP/robotsが配信され、対象URLのGoogle再取得でダウンロードの検索除外・廃止画像の除外が確認できる。正常画像は取得可能。noindex対象増加は意図した除外として評価する。
- **2026-11-11 実測 (GSC 最終更新 11-06・本番 HTTP・サイトマップ 11 本)**: 「robots.txt によりブロックされましたが、インデックスに登録しました」は 23 件 (検証は「失敗しました」表示)。一方、許可したダウンロード API がクロールされ、全既知の「クロール済み - 未登録」2,413 件は W44 記録 1,000 件中 959 件が `/api/ranking/*/download?format=…`、32 件が `storage.stats47.jp` の JSON。kml は 1 ファイル 2.5MB。**次**: 23 件が 0 になったらダウンロードの許可を Disallow に戻す案を `GSC-CRAWL-WASTE-01` で判断する (Dataset 構造化データの `contentUrl` が同じ URL を指すので、戻す前に Dataset の検証への影響を確かめる)。
- **期日の引き直し (2026-12-06)**: GSC の記録待ち。12-12 の土曜の取得の後に記録を読む
- **変更 (2026-12-15)** 2026-12-15 の実測 (ログインが要る): 本番: robots.txt に Allow: /api/ranking/*/download? があり、ダウンロード API は HTTP 200 + x-robots-tag: noindex を返す (意図どおり)。GSC の『robots.txt によりブロックされましたがインデックスに登録』は 11-21 入力で 17 件 (11-06 の 23 から減)。それ以降の GSC 値は無い (gsc auth_required)。 / 残り: Google 側の検証完了と 17 件が 0 になったことの確認 (GSC のログインが要る)。0 になった後のダウンロード許可を戻す判断は GSC-CRAWL-WASTE-01。 / 次に見る日: 2026-12-19 (オーナーの GSC 再ログイン後の土曜の取得)

### [GSC-COVERAGE-DEPLOY-01] カバレッジ是正後の再クロールと残存ソフト404を確認する
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [検証:node .claude/scripts/gsc/build-coverage-queue.mjs --no-probe] [起票:2026-09-07] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **GSC案08 / P2（次に着手・coverage内優先1）**: 現sitemap内soft404の15 URLを公開URLテストと修正後クロールで再評価する。
- **GSC案09 / P2（次に着手）**: クロール済未登録146 URLをテンプレ別に分け、登録済み同種ページと本文・重複・検索意図を比較する。
- **GSC案10 / P2（次に着手）**: 検出未登録971 URLを検索需要・公開後日数・内部リンク・独自性で順位付けする。各URLへ対応要否と根拠を残す。
- **GSC案14 / P2（次に着手）**: streaming HTMLの断片で空ページと判定せず、ブラウザー表示とGoogle公開URLテストの本文・資源を照合する。
- **GSC案15 / P2（次に着手）**: 案09で固有情報不足が確認された県ページから、全国差・推移・近隣比較・集計注意を補う小規模案を作る。単純な文字数増加や47県一括rewriteはしない。
- **GSC案36 / P2（次に着手）**: 固定URL群に変更日・修正後クロール・登録・検索表示・クリックを結び付ける。計測契約が完成したら既存改善台帳へ引き渡し、反復観測だけのbacklogを増やさない。
- **owner**: gsc-analyst（最新入力との照合・再クロール観測）
- **現状**: 是正は2026-09-07にPR #939（main `5d05cd6e1`）で本番反映済み (旧市区町村カテゴリsoft404は301、未知カテゴリ410 + noindex)。現sitemap内soft404 15件は本番200・自己canonical・index可を確認し、2026-10-17までに15/15の登録リクエストが受理された (自動化gsc-4はPAUSED)。Google保存状態は依然soft404で、登録完了・件数改善は未確認。根拠: `data/gsc/ui-audits/2026-10-16-remediation.json`。経過は `git log -p -- .claude/todo/backlog.md`。
- **次**: 修正後の lastCrawlTime・登録状態を既存の日次Inspectionで再確認し、未再クロールならサイトマップ再取得・クロール統計を照合する。現在200・ライブテスト合格・送信受理だけで登録済みとしない。
- **優先対象の絞り込み案 (10-16)**: soft404 15件・クロール済未登録146件・検出未登録971件の計1,132 URLを候補母集団にする（全件の現HTTPは未検査）。需要・最終クロール・内部リンク・本文の独自性で優先付けし、まず既存15件と需要のある小標本を調べる。
- **観測の判断条件**: 登録済み6,700とsitemap6,574は対象集合が異なるので割り算しない。
- **停止条件**: 古いW32入力を当週データとして再生成しない。通常ページへGoogle Indexing APIを送らない。デプロイ前のURLを同一観測窓へ混ぜず、Google再クロール前の件数不変だけでeffect/noneにしない。
- **完了条件**: develop→mainのCIがgreenで、上記の本番HTTP・構造化データ・sitemap検証がすべて合格する。失敗時の`coverage-alert`起票と、回復時の自動closeを少なくとも一方はGitHub Actionsで実測し、デプロイ後exportで市区町村カテゴリsoft404が0になる。
- **2026-11-11 実測 (GSC 最終更新 11-06・本番 HTTP・サイトマップ 11 本)**: 送信済みの「クロール済み - 未登録」127 件は県×テーマ 70・ランキング 24・市区町村 21・ブログ 11・調査 1 (クロール日は 6 月〜11 月)。県×テーマはテーマ 35 種に散り、最多は aging-society の 8 件。県×テーマはサイトマップに 2,491 件あり、「検出 - 未登録」にも 239 件ある。**次 (案09・15 の入力)**: 登録済みと未登録の県×テーマを同じテーマで並べ、本文・固有の値・重複の差を比べてから、薄い組み合わせを noindex にするか内容を足すかを決める。
- **県×テーマ 2,491 ページの比較 (2026-11-11・案09 の入力)**: 入力は GSC 送信済みビュー (最終更新 11-06) の「検出 - 未登録」239 件・「クロール済み - 未登録」70 件の全 URL と、W44 の検索実績 (28 日)。① 2,491 ページ中 1,836 ページ (74%) に検索の表示があり、合計は 28 日で 44,401 表示・1,063 クリック (1 ページ 0.43 クリック)。② 未クロール 239 件は新しいテーマに偏る: 2026-07-04 追加の 11 テーマ (517 ページ) は 7 件 (1.4%・全て tourism)、09-09 以降に追加した 42 テーマ (1,974 ページ) は 232 件 (11.8%)。③ クロール済み未登録 70 件は古いテーマの方が率が高い (07-04 追加 6.0%・09-09 以降 2.0%)。最多は aging-society の 8 件 (指標 25・図 5) で、指標の少ないテーマに偏らない。④ 指標の数と登録の関係: 新テーマのうち指標 6 以下の 16 テーマは表示あり 73%・1 ページ 0.35 クリック、指標 20 以上の 9 テーマは 69%・0.40 で、薄いテーマほど登録されないという差は無い。未クロール率だけは指標 6 以下 14.8%・20 以上 5.9% と差がある。⑤ 同じテーマの未登録ページと表示のあるページ 3 組 (public-assistance 31000/13000・retail-commerce 07000/14000・aging-society 05000/14000) は、指標カードの数が同じで HTML の大きさの差は 0.3% 以内 (本文の文字数は測れていない)。⑥ `/areas/<県>/tourism` は表示ありが 47 中 9 ページと最少で、7〜8 月のリダイレクトエラー 10 件・404 3 件の履歴がある (現在は 200)。**判断材料としての結論**: テーマ単位・指標の数・県単位のどれで切っても、noindex にする根拠になる偏りは無い。未クロールは公開から 5 週間のページへの到達待ちの形で、クロール済み未登録は全体の 2.8%。**次**: noindex は行わない。11-11 に始めた検証と内部リンクの追加 (`GSC-INTERNAL-DISCOVERY-01`) の後、次の送信済みビューの記録 (11-14 以降) で 239・70 の増減を見る。tourism の 38 ページが表示を得るかを同じ記録で追う。
- **期日の引き直し (2026-12-06)**: GSC の記録待ち。12-12 の土曜の取得の後に記録を読む
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 送信済みビュー W49 (12-02): 登録 8,189・未登録 1,249 (登録率 86.8%)・検出 - 未登録 484 (11-21 は 692)・クロール済 - 未登録 115 (110)・ソフト 404 0・noindex 558・5xx 4・robots 0。URL 検査 12-12 は 500 件中 261 が登録済み (12-10 は 269、11-21 は 370)・検出 - 未登録 173・クロール済 - 未登録 19。是正キュー: 追跡 2,914・pending 616 (入力 11-21・source_age 1 週)。 / 残り: 12-12 以降の送信済みビュー (未取得)。ソフト 404 15 件の再クロール後の登録確認。coverage-alert の失敗起票と回復 close の Actions 実測、develop→main CI green の確認。案 09・15 の小規模補強案。 / 次に見る日: 2026-12-19 (オーナーの GSC 再ログイン後の土曜の取得で送信済みビューを更新する)
- **観測 (2026-12-16)** 12-16 公開検査279件合格。12-12 未登録ランキング235件・10-16ソフト404修正15件・11-21標本のうち掲載中の404が25件、5xxが4件。12-10→12-12の共通432件で登録へ27・逆0。管理画面 /site/index-coverage と data/gsc/coverage-remediation/index-watch.json で追跡。12-19 は取得状況を確認。本変更が入った初回の週次CIで gsc-analyst が ①固定50件と未確認の修正15件の検査 ②公開検査と結果の保存 ③変更後のクロールとPASSの両方を検証。欠測週は比較せず、実際の再クロール後も未登録なら県×テーマと記事の本文・意図・内部リンクを同種の登録済みURLと比較。次の確定28日窓で表示とクリックも照合し、HTTP成功だけでは閉じない。
- **観測 (2026-12-20)** 2026-12-20 Muse #1446: noindex による除外 45,702 件 (W47 は 4,603 件) の内訳をテンプレート別に棚卸しする

### [MUNI-RANKING-EXPANSION-01] 市区町村ランキング拡充 (全量公開 2026-09-01 実施済み・残は SSDS 未使用分)
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-09-01] [領域:データ] [待ち:観測] [期日:2026-12-19]

- **owner**: Claude Code (選定・監査) + オーナー (公開承認)
- **済み (経過の全文は `git log -p -- .claude/todo/backlog.md`)**: 品質監査未了 2 件の判断と SSDS 未使用 733 指標の判定・公開 (2026-10-22、判定の記録 `packages/data-configs/src/geo-scope/municipality-ssds-expansion.ts`)。非 SSDS 第 1 バッチ (住宅・土地統計調査 2023 の 13 指標、2026-10-28、判定の表 `packages/data-configs/src/geo-scope/municipality-housing-survey-expansion.ts`)。
- **残り (次の拡充はここから)**: 非 SSDS 3,349 表 (R2 estat-catalog `npm run estat:catalog:search -- <語> --collect-area 3`) は表ごとに軸 pin 設計が要る長尾。非 SSDS の表は `citySource` が無いと取り込みが市区町村を飛ばす。
  - **次の候補 (第 2 バッチ)**: 国勢調査 2020 の市区町村表 (共働き世帯・従業地など SSDS に無い軸)、経済センサス 2021 の産業別、人口動態の母の年齢別出生。1 バッチ 20 件まで・公開 4 週の計測を次のバッチの条件にする (`SSDS-DEMAND-BATCH-01` と同じ)。
  - 未公開の unknown (火災 2・自動車保険 2・家計の費目 4) は cities.json 不在または監査未了。
- **計測**: 公開後に GSC/GA4 で市区町村面を実測する。pilot の 9/21 判定は confounded (doc 44 記録済み)。
- **関連**: doc 44 WP8 / `MUNI-AI-CONTENT-01` (trigger 1 は成立。trigger 2=解説スロット・3=オーナー承認 は未成立)
- **期日の引き直し (2026-12-06)**: 計測待ち。市区町村ページの検索の実績を 12-19 の週次の記録で読む
- **観測 (2026-12-15)** 12-19 は保存済み検索実績を確認。SSDS 22表の未対応197件の査定は SSDS-CITY-COVERAGE-01 で行い、ここでは採用可能な組だけを受け取る。非SSDSは `npm run estat:catalog:pull` → `npm run estat:catalog:search -- 国勢調査 --collect-area 3` で表ID・地域粒度・総数軸を照合する。県庁所在市限定、母集団不一致、定義重複、写し不足では止める。完了条件は採用分の citySource・対象年・対象自治体数・テーマと調査の導線が一致し、承認後に正規URLの到達と公開後4週の実績を確認できること。
- **観測 (2026-12-17)** 社会・人口統計体系の未対応 197 項目の査定が済んだ。候補は卸売業事業所数 (C350201)・小売業事業所数 (C350202)・小売業従業者数 (retail-employees)・標準財政規模 (standard-financial-scale-municipal)。いずれも 1,741 市区町村。保留のうち「通勤 1 時間以上の世帯の割合」「保育所・デイサービスまでの距離の割合」は割合の指標にすれば候補になる (data/estat/ssds-city-coverage/decisions.json)

### [MUNI-PREF-RANKING-EXPAND-01] 県×指標の市区町村ランキングを (指標, 県) の組単位で広げる
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-13] [領域:サイト] [期日:2026-12-19] [待ち:観測]

- **背景 (2026-11-13 オーナー方針)**: 市区町村のページは SEO を踏まえてできるだけ検索に出す。
- **費用の見立て**: 1 描画 約 1.5 秒 = $0.00003 (Workers CPU $0.02/100 万 ms)。8,037 ページ (171 × 47) が毎日 1 回描画されても月 約 $7。根拠の実測は `data/improvement/cloudflare-cost-improvement/improvement-log.md` の CF-CPU-URL-01。
- **次**: (1) 採否を (指標, 県) の組単位に変える。値のある自治体が `MIN_MUNICIPALITIES_PER_PREFECTURE_RANKING` 以上の組だけを、R2 の values から生成スクリプトで git 定数にし、ページ・sitemap・内部リンク・`url-policy.ts` が同じ集合を読む。(2) 第 1 波は GSC で表示のある市区町村ランキングの指標を全県へ。以降は 1 波 約 2,000 ページ。(3) 県別ページの HTML の edge 保持を 7 日にする (`CF-EDGE-TTL-01`)。波ごとの検査は同じ形の繰り返しなので Workflow を使う。
- **停止条件**: 各波の 14 日後に、日次の `workers_cpu_ms` と請求サイクルの累計ペース検査が warning のまま増えている、または GSC の県別ページで「クロール済み - インデックス未登録」が登録数を上回るなら次の波へ進まず、本文テンプレートを見直す。第 1 波は `MUNI-PREF-RANKING-OBS-01` (既存 470 ページの 4 週観測) の結果を読んでから始める。
- **あわせて確かめる (2026-11-13 レビュー)**: 全国版は HTML に上位 50 件だけを出すので、51 位以下の市区町村ページ (`/areas/<県>/cities/<市>`) への静的なリンクが全国版から無くなった (以前は `?page=N` から辿れた)。sitemap には全件が載っているが、内部リンクの他の経路 (県のページの市区町村一覧・県別ランキング) で全市区町村に届くかは数えていない。県別ランキングを広げると各県の全自治体へのリンクが戻る。
- **完了条件**: 成立する (指標, 県) の組がすべて県別パスで表示され、sitemap に載り、波ごとの CPU と登録数が改善ログに記録された。
- **棚卸し (2026-11-25)**: 第 1 波は既存 470 ページの 4 週の記録 (`MUNI-PREF-RANKING-OBS-01`・2026-11-26) を読んでから始める。
- **期日の引き直し (2026-12-06)**: 計測待ち。市区町村ページの検索の実績を 12-19 の週次の記録で読む

### [MUNI-TITLE-MAGNITUDE-01] 市区町村ランキングの title・説明文で、1 万〜10 万の値が「1万人」のように丸まって見える
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-28] [領域:サイト] [待ち:時期] [期日:2026-12-19]

- **証拠 (2026-10-28 localhost)**: 北海道の出生数の県別ページの title が「1位 札幌市（1万人）」になる (実値 10,352 人)。共通の整形 `formatReadableMagnitude` (`packages/data-configs/src/unit/unit-display.ts`) が小数 1 桁で丸め、末尾の 0 を落とすため。全国版の title (`buildMunicipalityRankingMeta`) と県別ページ (`buildMunicipalityPrefectureRankingMeta`・要約文) が同じ整形を使う。
- **次**: ① 万の位に切り替える下限を決める (案: 10 万未満は「10,352人」のように桁区切りで書く) ② 整形は単位の正典 (`.claude/rules/unit-semantics-standards.md`) の部品なので、変えるとほかのページの表示も変わる。影響するページを数えてから直すか、市区町村の title だけ別の整形にするかを決める ③ テストで「10,352人」を固定する。
- **同じ整形の別の症状 (2026-10-28)**: 単位が「指数」の指標で「1位 武蔵野市（1.48指数）」「飛島村（2.1指数）」と単位名がそのまま付く。直すときに一緒に扱う。
- **完了条件**: 1 万〜10 万の値が title・説明文で丸めずに読め、テストで固定されている。
- **進捗 (2026-10-28)**: 県別ページ (`/municipalities/ranking/<key>/<県>`) の title・要約は develop の `formatMunicipalityValueText` で「10,352人」「1.48」(指数を付けない) になっており、ページ単位のテスト 2 件で固定した (共通の整形に戻すと落ちる)。**残り**: 全国版の `buildMunicipalityRankingMeta` (`municipality-page-meta.ts`) は `formatReadableMagnitude` のままで「1万人」「1.48指数」が出る。`MUNI-PAGE-SEO-01` の 2026-11-21 の判定の後に同じ整形へ替える (1 行)。
- **期日の引き直し (2026-11-24)**: 着手条件の MUNI-PAGE-SEO-01 の判定が W48 の Should (11-26)
- **期日の引き直し (2026-12-09)**: 着手条件の MUNI-PAGE-SEO-01 は 2026-11-22 に effect/none で判定済み。いま着手できる (1 行の変更)

### [PRODUCT-FUNNEL-DEPLOY-01] ブログ・ダウンロードの商品導線と地図用ダウンロードを本番に出し、4 週のクリックを測る
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-17] [領域:商品] [待ち:観測] [期日:2026-12-19]

- **中身**: ① ブログ 10 記事のデータ集の案内 (`apps/web/src/features/products/storefront.ts` の `BLOG_DATA_PRODUCTS`) ② CSV ダウンロード後の「業務の資料」回答者への案内 (`findDataProductForRanking`) ③ ランキングの地図用ダウンロード (`/api/ranking/<key>/download?format=kml|geojson`)。2026-10-17 に本番反映 (PR #1143)、マイマップでの読み込み確認と小島の塗り漏れの修正 (`58ae94b91`・PR #1190) は 10-28 に済み。
- **次**: ① 週次の GA4 取得に足した `file-downloads.csv` (`journey-ga4-reports.mjs`、形式 × 指標 × 回数) を最初の土曜の取得で確かめる (`file-downloads.meta.json` に error が無く `kml` / `geojson` の行が出ること。本物の GA4 では未取得) ② 反映日を境界に、4 週の `nav_click` (`surface=blog_product` / `ranking_product`) と `file_download` の形式別を読み、効果判定は improvements へ別 ID で引き渡す。
- **note 素材集の判定 (先に固定)**: 無料記事 2 本 (`h-howto-excel-filled-map`・`h-howto-csv-mojibake`) の末尾に素材集 (`prefecture-map-chart-assets-pack`・¥4,000) への案内を足した。2026-11-27 に、素材集の売上が 2 件以上なら地図の素材を形式別に増やす検討へ進み、0 件なら案内を外す。閲覧が 4 週で 30 未満なら案内の位置の問題として扱う。売上と閲覧は土曜の note ダッシュボードの記録 (`data/note/dashboard/`) で読み、取得に失敗した週は判定不能とする。
- **① は撤退 (2026-12-05 オーナー決定)**: ブログ 10 記事のデータ集の案内は、4 週でクリックが 0 だったので外した (実験の台帳の `EXP-017`。develop に入れ、本番反映はまだ)。10 記事の外の 1 記事 (`assembly-answer-chatgpt-5steps`) の案内は残っている。「次」の ② で読むのは `ranking_product` と `file_download` だけになる。
- **停止条件**: Workers の CPU が閾値を超える場合 (KML 生成は未計測。`CF-CPU-SURGE-01` と照合) は地図形式を外す。
- **完了条件**: 本番で 3 つの導線が表示・動作し、4 週の計測の開始日が improvements に記録された。
- **期日の引き直し (2026-12-06)**: ① は 12-05 に取り下げ済み。残りは導線の観測で、12-19 の週次の記録で読む

### [UI-FOLLOWUP-01] 第 3 波の画面変更で見つけた表示の残り (検算欄の式・タップ領域など)
タグ: [UI・UX] [種類:不具合] [実行:sweep] [起票:2026-11-14] [待ち:観測] [期日:2026-12-19]

- **済み (2026-11-14・3025556f8)**: 表示の 5 件を直した。Geo の検算欄は結果を値に、内訳の式を補足に分け、折り返しの指定を数値タイルの側へ移した。県別の検算ページの人口は整数に丸めた。LinkRowNav のリンクは sm 未満の幅で高さ 44px にした。運営者の写真は 2 ページとも 48px にそろえた。ランキング詳細の「推移」カードは観測が 2 点だけのとき 0 を含む縦軸にした。変更の前後は幅 375px と 1280px の画像で確かめた。
- **残り (計測)**: ranking/total-population の mobile の field LCP は 2026-11-06 の p75 で 4,943ms のままで、lab の LCP 要素は地図でなくバナーや見出しである。初期表示に地図が入る幅で、実ユーザーの LCP と地図の発見の遅れを取り直す。実ユーザーの値は週次 (土曜) の記録から読むので、次の記録が出るまで着手できない。
- **完了条件**: 取り直した計測の結果 (LCP の p75・LCP 要素・取得日・取得コマンド) を `data/improvement/performance-improvement/improvement-log.md` に記録している。
- **再確認日 (2026-11-14 設定)**: 期日は契機を確かめる日である (次の週次記録で LCP を取り直す)。まだなら期日を延ばす。
- **期日の引き直し (2026-11-24)**: 実ユーザーの LCP は土曜の週次記録から読む
- **期日の引き直し (2026-12-06)**: 週次の品質スイートの結果待ち。直し (866b06f00) が main に出た後の run で読む
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): data/psi/history.csv の ranking/total-population mobile の LCP (lab) は 11-28 11,135ms・12-04 11,936ms・12-12 11,300ms と 10,317ms (10 月 19 点は 4,051〜7,545ms だったので悪化)。実ユーザーの LCP p75・LCP 要素の取り直しは improvement-log.md に未記録 (最新の記載は PERF-RANKING-LCP-03、11-06 までの値)。 / 残り: field LCP p75・LCP 要素・取得日・取得コマンドを improvement-log.md に記録 (lab が 4〜7 秒から 10 秒超へ悪化した点の原因確認も要) / 次に見る日: 2026-12-19 (土曜の週次記録 (CrUX/GSC の確定値) が出る日)

### [PAGE-UI-REVIEW-COVERAGE-01] ページ UI の週次確認で読むべき画面の 9 割が読まれず、新しい指摘の行き先が無い
タグ: [UI・UX] [種類:不具合] [実行:対話] [起票:2026-11-08] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **観測 (2026-11-08・W44 週次レビュー)**: `data/page-quality/metrics/ui-review-latest.json` (監査 2026-10-30) は `reviewStatus: reviewed` だが、読んだ切り出しは 196 枚中 22 枚で、読み残し 63 画面・全部読めたページ 0。 (参照: #1015)
- **次**: 読み残しの原因 (エージェントの読む上限か、切り出しの枚数か) を `quality-suite-weekly.yml` の page-quality job のログで確かめ、全ページを読める形にする。指摘 10 件のうち直すものはテンプレートごとの `UI-FIX-*` カードへ分ける。
- **完了条件**: 次の週次確認で `readCoverage.unreadScreens` が 0 で、Issue #1015 の指摘がすべてカードか見送り理由に振り分けられている。
- **進捗 (2026-11-24)**: 原因は、run 44829320471 で agent が 11 回のやり取り・20 秒で自分から終え、208 枚中 8 枚しか読まなかったこと (上限や時間切れではない)。プロンプト `.claude/prompts/ci/page-ui-review.md` に「全枚数を読み終えるまで返さない・読んだ枚数を summary に書く」を足した。残りは次の週次の run で読んだ枚数を確かめること。
- **期日の引き直し (2026-12-06)**: 12-05 の run はレビューが 214 ターンで止まった。上限を 300 にした直し (866b06f00) が main に出た後の run で読む
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 12-12 の run 48950044659 の Page quality audit は 207 ターンで終了 (上限 300)、ログ『読んだ切り出し 204/204 枚』、ui-review-latest.json の readCoverage は expectedTiles 204・readTiles 204・unreadScreens [] (空)。ただし同 json の agent の summary 文は『読んだ枚数 100 / 204 枚。最初の 104 枚は画像が差し替わり見られていない』と書いており、readCoverage の数字と食い違う。Issue #1015 は OPEN (12-12 更新)、新しい指摘 17 件は backlog に UI-FIX 系 5 行あるが 17 件すべての振り分け (カードか見送り理由) は確認できず。 / 残り: agent の summary と readCoverage の食い違いの説明、Issue #1015 の指摘 17 件のカード化または見送り理由の記録 / 次に見る日: 2026-12-19 (次の週次の run で readCoverage と summary が一致するかを見る)
- **観測 (2026-12-19)** 2026-12-19 W50 レビュー: UI 検査の残 44 件に行き先のカードが無い

### [UI-CHART-TEXT-LOOP-01] チャートの文字のはみ出し・重なりを座標で検出し、起票から修正・本番確認までのループに乗せる
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **背景 (2026-09-25 実測)**: `/areas/13000` の `StackedAreaChart` で縦軸の目盛りが左に 4〜12px 切れ (`computeMarginsByRatio` の固定幅比)、note のビール月別折れ線 SVG (`b-kakei-beer-peak-month/data/beer-months-by-year-timeseries.svg`、`svg-builder` の `line.ts`) で凡例と斜めの月ラベルが重なる。
- **方針 (検出 → 起票 → 修正 → 本番確認)**:
  1. **検出**: ①`chart_text_issues` — 週次ページ品質監査のブラウザ検査で、SVG の `<text>` の外接矩形が描画範囲から 2px 超出るもの (overflow: visible は除外) と、文字どうしが小さい方の 25% 以上かつ 3px 四方以上重なるもの (スクロールで描かせてから測る。スクロール処理は `ui-probe.ts` の共通関数)。②`blog_svg_text_issues` — 記事 SVG を `svg-lint.mjs` の `findChartTextIssues(svg)` で静的に検査 (`checkImages` が画像 URL を消す前に呼ぶ)。
  2. **起票**: 2 指標を `UI_METRIC_KEYS` と `page-quality-budgets.json` (warning・閾値 0) に足し、既存の `ui-findings.ts --sync` で `UI-FIX-<種類>` カードにする。
  3. **修正の振り分け** (`chartFixGuide`): D3 は軸つき部品すべてに `fitSvgViewBox` を適用。記事 SVG は `.claude/scripts/blog/plan-svg-text-fix.ts @<batch>` で `regen-fixes` / `generator-fix` / `no-data` / `clean` に振り分け、`generator-fix` は `svg-builder` を直す。R2 反映はオーナー承認なので `[実行:ユーザー]` カードを起票して `--mark-owner` で紐付ける。
  4. **本番確認**: 次の週次で消えたら done、残れば pending に戻る。
- **途中成果**: ブランチ `wip/ui-chart-text-loop-01` (commit `f8344bf3c`、2026-09-25 時点の develop の上。develop へは未取り込み)。検出は本番の代表URL 12 件で `/areas/13000` の縦軸切れを検出済み。D3 14 部品への `fitSvgViewBox` 適用・`check-svg-text.ts` と `plan-svg-text-fix.ts` のテストは未完・未検証。
- **次 (実行順)**: ①WIP ブランチを develop へ追従させて型チェック ②生成器の通常テスト (`packages/svg-builder/src/charts/__tests__/text-layout.gate.test.ts`) を維持したまま旧WIPとの差分を整理 ③公開済み記事 SVG の該当件数を実測し、`quality-gate.mjs` を error にするか件数固定の baseline にするか決める ④修正済みの `line.ts` でビール SVG を作り直し差分を確認 ⑤D3 の共通処理を型チェック・テストし、localhost の `/areas/13000` で `chart_text_issues` が 0 になることを確かめる ⑥残りのテスト ⑦週次監査を 1 回手動で流し、カードに手順が載ることを確かめる。
- **関係するカード**: `AREA-DATABOOK-CHART-FIX-01` ② は同じ D3 部品を触るので WIP を先に取り込ませる。`NAV-CLICK-COVERAGE-01` P3 と `SITE-DISPLAY-SEMANTICS-AUDIT-01` も週次監査の同じファイル群に指標を足すので並行実装しない。
- **停止条件・禁止**: R2 反映・ワークフローの dispatch・本番デプロイはオーナー承認。公開済み SVG の該当が多い場合、gate を error にして無関係なコミットを止めない (新規・再生成分だけ止める)。
- **完了条件**: 週次監査が 2 指標を計測して UI-FIX カードに振り分け手順が載り、`/areas/13000` の縦軸切れとビール SVG の重なりが本番で 0 件になっている。
- **確認が要る (11-03 の棚卸し)**: 途中成果のブランチ `wip/ui-chart-text-loop-01` が手元の remote-tracking に無い (`git branch -r --list '*ui-chart-text*'` が空)。リモートに残っているか確かめる
- **棚卸し (2026-11-22)**: 検出器 (`check-svg-text.ts`・`findChartTextIssues`) と予算 (`chart_text_issues`) は入っているが、`data/page-quality` に実測値が無く、ビールの SVG はリポジトリに無い。次は週次ページ品質監査を 1 回流して `chart_text_issues` を記録し、`/areas/13000` の縦軸とビールの SVG (note の R2 原稿) を検出器に通す。
- **確認 (2026-11-23)**: 途中成果のブランチ `wip/ui-chart-text-loop-01` はリモートにも無い (`git ls-remote --heads origin 'wip/ui-chart-text*'` が空)。commit `f8344bf3c` の作業は失われたものとして、次は ① の検出から作り直す。
- **棚卸し (2026-11-25)**: 検出器・予算・D3 14 部品への対応は入っている。11-20 の監査に chart_text_issues の記録が無く、次の週次監査の実測を待つ。
- **期日の引き直し (2026-12-06)**: 週次の run の記録待ち。12-12 の週次の後に読む
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 12-12 の full 監査 (generated_at 2026-12-12T08:14Z, commit f0eb280f2) の R2 latest.json では chart_text_issues が 50 URL に記録され、値ありは 41 URL でどれも 0、9 URL は value null (『first navigation failed before UI probe』等)。null の中に /areas/13000 (縦軸切れ対象)・/themes/population-dynamics・/ranking/total-population が含まれる。ビール月別 SVG の検査結果は見つからず。git の data/page-quality には chart_text_issues の列・行が無い (LATEST.md は上位 100 件のみ)。 / 残り: /areas/13000 で chart_text_issues が測れて 0 になること (今は未測定)、ビールの SVG の重なり 0 の確認、UI-FIX カードへの振り分け手順の掲載 / 次に見る日: 2026-12-19 (次の土曜の週次監査で /areas/13000 の navigation が通り値が入るかを見る)

### [QUALITY-SUITE-WEEKLY-RED-01] 週次フル品質検査 (main) が 3 週続けて失敗している
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-11-14] [領域:サイト] [待ち:観測] [期日:2026-12-19]

- **観測 (2026-11-14)**: `quality-suite-weekly.yml` の main の run が 10-30 (`41122877579`)・11-06 (`42295351706`)・11-13 (`43513853562`) の 3 回とも failure (Issue #1202)。
- **再現**: `gh run view 43513853562 --log-failed`。手元では `npm run test --workspace apps/web -- population-profile-ui bridge-inspection-age-ui`。
- **次**: ① 3 回の run の失敗 job とテスト名を並べ、毎回落ちるものと 1 回だけのものを分ける ② 毎回落ちるものから、job ごとに原因を実証して直す (公開 R2 の取得失敗が絡むものは `CI-LIVE-R2-TEST-FLAKE-01` と重なるかを先に確かめる) ③ 落ちた E2E の artifact でサーバーの例外が読めるかを確かめる (`E2E-FAILURE-EVIDENCE-01` の残り)。
- **完了条件**: main の `quality-suite-weekly` が 1 回 success になり、Issue #1202 が自動で閉じる。
- **① 済み (2026-11-16)**: 3 回の run (41122877579・42295351706・43513853562) を比べた。**毎回落ちるもの**: E2E の blog-detail.spec.ts (:24・:29・:40・:56。`toBeVisible` が要素を見つけられない)、blog-list.spec.ts (:21・:29・:98。h2 を持つ `main a[href^='/blog/']` が見つからない)、comparison.spec.ts :45 (`toHaveURL`)、header-navigation.spec.ts :41・:95、Theme quality audit (10-30・11-06 は `AssertionError [ERR_ASSERTION]`。どの assert かは未特定)、OGP image audit (原因は毎週違う。11-06 は data-muni-manufacturing の short-title の生成失敗、11-13 は gloves-… の article.md の R2 fetch 失敗)。**3 回中 2 回**: unit の bridge-inspection-age-ui と population-profile-ui の 10 秒タイムアウト。**1 回だけ**: header-navigation :34、public-route-contract :36 (10-30)、Page quality audit (11-06)。unit のログに「R2クライアントを取得できませんでした / getCloudflareContext」が繰り返し出ており、blog E2E と同じ原因か (`CI-LIVE-R2-TEST-FLAKE-01`) は未確認。`affiliate-ga4-weekly` (#1207) は計測ゲート (inventory-snapshot-stale・A8 の照合不足) で落ちており、別の原因。**次**: ② blog E2E から、失敗時のスクショ artifact で R2 の取得失敗かテストデータかを分ける。
- **追記 (2026-11-16)**: ② に入るときは、Theme quality audit の assert が 3 回とも落ちている件 (どの assert かは未特定) と、OGP 監査で data-muni-manufacturing の short-title の生成が 11-06 に失敗した件も、このカードで扱う。
- **4 回目 (2026-11-20・run 44829320471)**: 失敗した job は Full web build and E2E (10 件)・OGP image audit (r2-static の欠落 2 件)・Theme quality audit (14 件のチャート依存が実データの契約を満たさない)・Update weekly quality alert。E2E は blog-list の記事カード・comparison のカテゴリタブ・header-navigation のサイドバーの現在地とテーマ一覧のリンクなどで、① の「毎回落ちるもの」と重なる。
- **進捗 (2026-11-24・7c91e5215)**: 毎回落ちていた E2E 10 件を今の画面 (10-28〜29 の変更) に合わせた (手元の dev で 10 件通過)。残り: テーマ品質の監査の error (urban-parks は直した。職業別賃金 8 指標の 18 件は THEME-URBAN-PARKS-HISTORY-LOSS-01 へ移した)、OGP 監査の r2-static の欠落 2 件。どちらも R2 のデータ側。main の run が success になるかは次の週次で確かめる。
- **観測 (2026-11-25)**: main の直近 4 回 (10-30・11-06・11-13・11-20) はすべて failure、Issue #1202 は OPEN。修正 (7c91e5215) の後の週次はまだ走っていない。Theme quality audit の error 18 件は 77aa6447b で 0 になった (手元の再実行)。OGP の r2-static 欠落 2 件が残る。
- **12-05 の run の失敗 job を直した (2026-12-06・未デプロイ)**: テーマの画面の監査は全国のページを開いていたので東京都を覚えた状態で開き、地域の切り替えはボタンで数え、章は空でないかだけを見る (手元で 55 テーマ通過)。総当たりの unit 2 件は 30 秒に、ページ品質の画面確認は上限 300 回に、その書き戻しの backlog.md の衝突は fetch-metrics-weekly と同じ解き方に、OGP の欠落 2 件 (R2 に実在) は存在確認の一時的な失敗なので 1 回取り直すようにした。main 反映後の週次が success になるかで確かめる。
- **期日の引き直し (2026-12-06)**: 失敗 4 job の直し (866b06f00) は develop にあり未反映。main 反映後の週次の run が緑になるかを見る
- **main 反映後の run (2026-12-06・47604255224・b667e9491)**: 10 job 中 8 job が success (E2E・unit・ページ品質を含む)。残る 2 job の原因: ① Theme quality audit は `npm run theme:quality:test` の glob が 11-21 にテストを packages/ops へ移した後の空の置き場 `.claude/scripts/themes/__tests__/` を指して「Could not find」で落ちていた (develop で glob を外した。手元で 569 件通過) ② OGP はランキング画像 1,956 件の R2 の manifest が `manifest-invalid` で、自己修復が 1 回 500 件ずつしか直さず 1,456 件残った (画像の欠落は 0)。generate-ogp-images.yml を 500 件 × 3 回回して消化中。次: ① の main 反映後と ② の消化後に quality-suite-weekly を 1 回 dispatch して緑を確かめる
- **再実行 (2026-12-06・47619855883・main 250ce25c1)**: 10 job 中 9 job が success で、前回落ちた Theme quality audit と OGP image audit も通った。Page quality audit だけが job の上限 120 分で取り消された (run の結論は cancelled)。ログの最後は 08:23 の「ブラウザ検査: other--search /search?q=人口」で、その後 39 分は出力が無い。前回 (47604255224) は同じ job が 88 分で success。止まった箇所は未特定。次: `page-quality` の全ページ検査で、検索ページの検査の後に何を実行するかを読み、1 ページごとの時間の上限が無ければ足す。再現: `gh run view 47619855883 --log --job <Page quality audit の job id> | tail`。完了条件 (main で 1 回 success) はまだ満たしていない。
- **観測 (2026-12-15)** 12-12 の run 48950044659 は「Theme quality audit」の job だけが失敗。監査そのものは errors 0 で、後段の Claude による確認が `.local/ci/theme-followup/plan.json` を作らずに終わり、check-theme-review.mjs が「Missing evidence」で落ちた。再現: `gh run view 48950044659 --log-failed`
- **変更 (2026-12-15)** 2026-12-15 の実測 (目標に届いていない): 12-12 の schedule run 48950044659 (main) は 10 job 中 9 job success、Page quality audit も success (前回 cancelled を解消)。失敗は Theme quality audit の 1 job のみで『AssertionError [ERR_ASSERTION]: Missing evidence: .local/ci/theme-followup/plan.json』(08:11:49Z、artifact theme-followup-evidence から plan.json が取れていない)。run の結論は failure。12-07 の workflow_dispatch run 47922422613 は success だったが schedule の main は 5 週連続で success なし。 / 残り: Theme quality audit の plan.json 欠落の原因調査と修正、その後に main で 1 回 success (Issue #1202 自動クローズ) / 次に見る日: 2026-12-19 (次の土曜の schedule run。修正後は dispatch でも確認可)
- **観測 (2026-12-16)** 2026-12-16: 「Missing evidence: …/plan.json」の原因は欠落ではなかった。run 48950044659 の artifact に plan.json は有り、モデルが証拠を絶対パスで返したため、検査がリポジトリのルートを二重に付けて「無い」と判定していた。record-theme-review.mjs が記録するときにリポジトリ内の絶対パスを相対へ直すようにした (テスト 1 件を追加)。週次は main で走るので、効くのは次の本番反映の後。反映後の週次が success になるかで確かめる。

### [CI-SPEED-STATIC-GATES-HEAVY-STEPS-01] Static Gates の重い step (Commit-back Contract 115 秒 / SEO Meta Factual 46 秒) を軽くするか scheduled へ寄せる
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:node .claude/scripts/lib/check-runtime-budget.cjs] [起票:2026-09-18] [期日:2026-12-19] [領域:管理] [待ち:観測]

- **済み (2026-11-14・e541e1997)**: 4 step (Workflow Commit-back / SEO Meta Factual / Image Generation Pipeline / Theme Portfolio State) の予算を `.claude/config/check-runtime-budgets.json` の `ciSteps` に合計 100 秒で登録した。各 step は末尾で `check-runtime-budget.cjs --ci-step <name> --elapsed-sec "$SECONDS"` を呼び、予算超過は警告、予算の 2 倍超過は step の失敗になる。SEO Meta Factual の R2 読み取りは 16 並列から 48 並列にした。統合していた DOCS-CHECK-CI-SPEED-01 は、Docs Governance and Link Guard が CI で 1 秒、手元の `npm run docs:check` が 1.7 秒で、直す対象が無かった。
- **残り**: このコミットが載った PR の PR Quality Check で、4 step の所要秒を `gh run view <run id> --json jobs` から読み、合計が 100 秒以下かを 3 run 以上で確かめる。変更前の 5 run (2026-11-13) は合計 82〜107 秒で、内訳は Commit-back 1 秒、SEO Meta Factual 19〜24 秒、Image Generation Pipeline 30〜41 秒、Theme Portfolio State 27〜41 秒だった。
- **残り (合計が 100 秒を超える run が残った場合)**: Image Generation Pipeline は型検査 18.8 秒と vitest 14.5 秒が直列なので、並べて走らせるか差分連動にする。Theme Portfolio State は 45 本のテストファイルのうち 19 本が tsx で指標の定義 3,342 本を読み込み、プロセスの起動が所要の大半を占めるので、読み込みを減らすか差分連動と週次の全数に分ける。
- **完了条件**: 変更後の 3 run 以上で 4 step の合計が 100 秒以下であり、`node .claude/scripts/lib/check-runtime-budget.cjs` が通る。
- **期日の引き直し (2026-12-06)**: 観測待ち。次の main への PR の検査時間で読む

### [R2-AUTHORITATIVE-GUARD-ENFORCE-01] R2 の正本の上書きと読み戻しの止めを、CI でも「止める」に切り替える
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-14] [領域:管理] [待ち:時期] [期日:2026-12-19]

- **済み (2026-11-14)**: 区分表 `packages/r2-storage/src/scripts/r2-key-classes.ts` と `diff-push-r2.ts` の止めを入れ、正本を更新する workflow 10 本に `--allow-authoritative-overwrite` を付けた。CI では当面、正本の上書きと読み戻しの不一致を警告して続行する。
- **着手の契機**: フラグ付きの YAML が main に出ること (定期実行は main の workflow 定義で動く)。期日は契機を確かめる日で、まだなら延ばす。
- **やること**: (1) main に出た後の定期実行 (data-refresh・sync-snapshots・blog-auto-publish・quality-suite-weekly ほか。affiliate-ga4-weekly は 2026-12-03 に削除) を一巡ぶん見て、`R2 authoritative overwrite` と `R2 readback mismatch` の警告注釈が出ていないかを確かめる。出ていれば、その呼び出しにフラグを足すか区分表を直す (特に `.claude/skills/db/sync-snapshots/run.sh` の全体 push と `publish-blog.yml` の索引の push)。(2) 本物の R2 で、1 回の PutObject の ETag が MD5 になること、空の prefix の一覧がエラーにならないことを run のログで確かめる。(3) 警告が 0 になったら、R2 に書く workflow の env に `R2_AUTHORITATIVE_GUARD: enforce` を足す。(4) 定着したら `resolveAuthoritativeGuardMode` の CI の既定を enforce に変え、`r2-storage-design.md`「書き込みの承認」の段階導入の項を消す。
- **完了条件**: CI の既定が enforce で、正本を上書きする workflow がすべてフラグを明示し、直近 1 週の定期実行に警告注釈も失敗も無い。
- **期日の引き直し (2026-12-06)**: フラグ付きの YAML は 12-03 の本番反映で main に出た。定期実行の一巡ぶんの警告注釈を 12-19 に読む

### [BACKLOG-LOOP-WEEKLY-ENABLE-01] バックログ自動処理 (週 1 回) を GitHub 側で有効にする
タグ: [エージェント・SSOT] [種類:改善] [実行:ユーザー] [起票:2026-11-14] [領域:管理] [待ち:時期] [期日:2026-12-27]

- **済み (2026-11-14)**: 対象を「sweep・機械を宣言し、待ちの無いカード」に絞り、不具合 → 今月の重点領域 → tier → 起票日の順に並べるよう直した。schedule は日曜 01:30 JST の週 1 回にした。
- **着手の契機**: この変更が main に出ること (定期実行は main の workflow 定義で動く)。期日は契機を確かめる日で、まだなら延ばす。
- **やること (オーナー)**: `node .claude/scripts/backlog-loop/build-backlog-queue.mjs --dry-run --top 10` で先頭の並びを見てから、`gh workflow enable backlog-loop-daily.yml` を打つ。あわせて `backlog-routing-policy-weekly.yml` の定期実行を戻すかを決める (自動化インベントリに「自動処理を再開するときに戻す」とある)。
- **確認**: 最初の run で、処理した 2 件が queue の先頭と一致し、ledger の evidence に選んだ理由が入っている。先頭に並ぶ 2026-10-11 起票の UI-FIX-* 9 枚が、その後の週次の監査で出し直されていない古い指摘なら、先に閉じる。
- **完了条件**: 週次の run が 2 週続けて成功し、処理したカードが優先順位どおりである。
- **期日の引き直し (2026-12-06)**: backlog-loop-daily の定期実行は 11-28・12-05 の 2 週続けて success (12-06 の gh run list)。残りは、処理したカードが queue の先頭と一致するかを台帳で確かめること
- **変更 (2026-12-15)** 2026-12-15 の実測 (目標に届いていない): 定期実行は 11-28・12-05・12-13 の 3 回連続 success。12-13 run 49077367675 は queue 先頭 2 件 (BLOG-SCATTER-SOURCE-YEAR-01・BLOG-STACKED-MOBILE-WEB-01) を選び先頭と一致したが、permission_denials_count 2 で record-backlog-outcome が拒否され、最終メッセージ『2 件とも record-backlog-outcome で記録できませんでした』。ledger.json の当該 2 件の attempts は 12-05 の 1 件ずつだけで 12-13 の evidence が無い。。記録が 0 件でも検証が成功になっていた。12-15 に、結果をファイルで渡す形 (record-backlog-outcome.mjs --input) と、1 件も記録が無い run を失敗にする検査を足した。[仮説] 拒否の原因は証拠の文章に入ったバッククォート / 残り: main に反映した後の週次 2 回で、処理した 2 件の結果が台帳に残ること。拒否が続けば許可の形を調べ直す / 次に見る日: 2026-12-27 (main への反映後、最初と 2 回目の日曜の run を読む)
- **観測 (2026-12-17)** 11-28・12-05・12-13 の 3 回は正常終了したが、解消は 0 件 (費用 $0.87・$0.38・$0.40)。対象の 4 枚はどれも無人では閉じられず、見送った同じカードを選び直していた。一度見送ったカードは、その後に日付つきの追記があるまで選ばないようにし、0 件の回は実行の要約に警告を出すようにした。効くのは develop に入った後の回から。対象は BLOG-FIGURE-FOLLOWUP-01 と STRATEGY-GATE-TABLE-01 の 2 枚だけなので、閉じられる小さいカードを sweep と宣言しない限り次も 0 件になりうる

### [SIMPLIFY-REVIEW-LOOP-EXECUTION-01] 週次レビューを「書く」から「Must を実行する」側へ寄せ、active 施策を上限 5 件まで減らす
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run docs:check] [起票:2026-10-11] [領域:計画] [待ち:観測] [期日:2026-12-19]

- **事実 (2026-10-11 実測)**: 配線は健全だが、W37〜W39 の Must が 1/3・0/3・0/3 (W40 は 2/2)、NSM 週次収益は全週「判定不能」だった。 (参照: db4abc0a0・94e5b456a)
- **次**: (1) improvements.md を月次で上限 5 件 (2026-10-27 に 10 から変更) まで削る (improvement-triage の排他 write)。削除基準は「`[target:]` が無い」「計器が止まっていて判定できない」。(3) `review-wiring.json` の requiredSections 6 を「サマリー / 計画 vs 実績 / 申し送り」の 3 に減らしてよいか、`/weekly-review` の所要時間を 1 回測ってから決める。
- **残り**: W41〜W44 の週次レビューで Must の達成率を読む。判定日 2026-11-08 (W44 のレビューの翌日)。
- **完了条件**: active ≤ 10、`[target:]` なし 0、4 週連続で Must ≥ 2/3。
- **追補 (2026-11-21・週次レビュー W46)**: backlog は 377 枚で目安 200 枚を超え、W45・W47 は削減を定常に置いて進まなかった。W48 の Must 1 (377 枚から 20 枚以上減らす) の主 ID をこのカードにした。手順: 期日超過のカード (`npm run backlog:waits -- due --week <週>`) を今週やる・期日を引き直す・消すのどれかに決め、完了カードは `record-backlog-outcome.mjs` で記録してから消す。完了の目安: `npm run backlog:waits -- flow` の総枚数 ≤ 200。
- **判定 (2026-11-24)**: 完了条件は未達。Must の達成率は W40〜W47 が 2/2・1/2・1/2・3/3・— (W44 は記録なし)・2/3・2/3・3/3 で、「4 週連続で 2/3 以上」は W44 の欠けで数えられない (W45〜W47 の 3 週は満たす)。`[target:]` の無い施策は 5 件 (DG080)。W48 の期日超過 22 枚は処置を記録した (消す 4・今週やる 2・期日の引き直し 16)。総枚数は 357。次は W48 の Must の達成で 4 週連続を確かめ、`[target:]` なしを improvement-triage で減らす。
- **期日の引き直し (2026-11-24)**: W48 の Must 1 の主 ID。W48 末に Must の達成率と [target:] なしの件数を読み直す
- **期日の引き直し (2026-12-06)**: 判定 (12-06): 残す。Must は W45〜W48 で 4 週連続 2/3 以上。残る条件の [target:] なしは 1 件 (ADSENSE-DESKTOP-AUTOADS-01・docs:check の DG080)。improvement-triage が目標値を付けるか行を消したら、このカードを消す
- **変更 (2026-12-15)** 2026-12-15 の実測 (目標に届いていない): W49 週次レビュー (12-12) は『Must 0/3』(Must 1 は一部未達・2 3 とも未達)。Must ≥2/3 の連続は W45〜W48 の 4 週で止まり W49 で途切れた。docs:check の DG080 は [target:] なし 2 件 (ADSENSE-DESKTOP-AUTOADS-01・CULTURE-RANKINGS-EFFECT-01)。measurement-cycle (W49) の improvements は active 15 件で完了条件の ≤10 を超える。 / 残り: [target:] なし 0・active ≤10・4 週連続 Must ≥2/3 のすべて。improvement-triage で 2 件に目標値を付けるか行を消し、active を 5 件上限へ削る。Must の連続を W50 から数え直す / 次に見る日: 2026-12-19 (W50 の週次レビュー (土曜) で Must の達成と active 件数を読む)
- **観測 (2026-12-19)** 2026-12-19 W50: 週次要約の期日超過の判定待ち 0 件と、backlog 運用 KPI の 2/12 件が食い違う (OPENDATA-* の期日 12-15 は超過)

### [DATA-QUALITY-LOOP-01] 全指標のデータ品質を機械チェックし、「誤り・古さ・終了・薄さ」の 4 基準で継続的に直すループを作る
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:データ] [待ち:観測] [期日:2026-12-19]

- **判断基準 (上から最初に当てはまる処置)**:
  1. 値・単位・年表記が誤っている → すぐ直す
  2. 公式にもっと新しい年が公表されている → 更新する。GSC 表示の多い順
  3. 調査が終了し新しい年が無い → 公開を続け、ページに「○年で調査終了」を明示する。後継統計があれば差し替える
  4. 観測 1〜2 年かつ需要ほぼ 0 → noindex 候補
  - 「古い」の目安は「最新年が公式の最新公表から公表周期 1 回分以上遅れている」。需要は順番を決めるためだけに使う (4 を除く)。
- **仕組み**: 週次の監査がキュー `data/data-quality/checks/queue.json` (要約 `LATEST.md`) を作る。周期は配信年からの推定なので、「更新」には推定周期による誤検出が混ざる (患者調査 3 年・漁業センサス 5 年など)。処置の前に公式の最新公表 (各省の公表ページか SSDS の掲載年次一覧 `kiso_ken.xlsx`) で確かめる。年カバレッジ監査の要拡張候補は `YEAR-COV-*` カードとして自動起票される (`CYCLE-HEALTH-01` ②)。`ESTAT-CATALOG-REVIEW-01` (取り込めていない・更新が止まっている統計の確認) は 2026-10-26 にこのカードへ統合した。
- **処置済み・切り出し済み (2026-10-27 まで)**: 需要順に約 15 指標を処置した (years の拡張・表の切り替えは data-refresh で R2 反映済み)。今の取得の仕組みで足せないものは `DATA-FOOD-SELF-SUFFICIENCY-MAFF-01`・`DATA-MEDICAL-FACILITY-SOURCE-01`・`DATA-FLOOD-STATS-FILES-01`・`FISHERY-2024-DB-01`・`DATA-ROAD-LENGTH-SOURCE-01` へ切り出した。手動投入の書き手 (`.claude/scripts/data/lib/stats-values-writer.mjs`) は recipe を焼くように直し、`recipe.unbaked` 21 件は 2026-10-19 に再投入済み。
- **次**:
  ① 週 5 指標ずつ、キューの「2 更新」を需要の多い順に処置する (処置済みの指標を除く)。R2 反映はオーナー承認後に data-refresh (dryRun で合格してから dryRun: false)。
  ② 週次の `ranking-integrity-audit` でデータ品質ゲート 100% (`recipe.unbaked` 0) を確かめる。
  ③ `low-elevation-population-ratio-5m` の書き手 `packages/gis/src/geo-analysis/low-elevation-population-overlay.py` が `meta.recipe` を書かない (作り直すと未焼きに戻る)。書き手を変えると manifest の `definitionSha256` が合わず `npm run geo:audit-low-elevation` が止まる (`audit-geo-analysis-artifacts.ts:470`) ので、単独では直さず、次に低標高の Geo を再生成するとき (G04-a の ZIP 176 件と 1km メッシュ人口が要る) に同じ作業で直す。直し方は `node --import tsx .claude/scripts/data/lib/print-metric-recipe.ts low-elevation-population-ratio-5m` の出力を `meta.recipe` に入れ、`audit` で recipe の有無も検査する。
- **完了条件**: 週次の監査が全指標の古さ・表記を検出してキューへ積み、キューの処置状況が管理画面か週次レビューで見え、4 週続けて「新規検出 ≤ 処置件数」で残件が減っている。
- **統合 (2026-11-22 棚卸し): `RANKING-AI-CONTENT-REWRITE-01`** ランキングの AI 解説を読み直し、薄い・古い・誤りのあるものから書き直す。対象の選び方はこのカードの 4 基準に合わせる。
- **棚卸し (2026-11-22)**: `LATEST.md` は 11-14 のまま。11-21 の土曜の監査は最後まで走ったが、`data/ranking/integrity-audit.json` が 1,095,155 バイトで 1 MiB の上限を超え、記録のコミットごと止まった (W47 の監査記録は 1 件も残っていない)。書き出しを詰める修正を入れた (develop。11-14 の版で 913KB から 619KB)。11-28 の土曜で記録が残ることを確かめてから、4 週分の件数の推移を並べる。
- **棚卸し (2026-11-25)**: 手元の `integrity-audit.json` は 11-14 のまま (913KB)。11-28 の週次監査で 1 MiB 未満で記録に残るかを見てから 4 週の推移を並べる。
- **観測 (2026-12-05・W48 週次レビュー)**: データ品質ゲートの通過率が 100% → 87.4% (normalized.stale 359)。週次監査 ranking-integrity は異常ありだが、前回の受け皿カード (RANKING-INTEGRITY-VIOLATIONS-1124-01) は閉じていて行き先が無い。違反の振り分けもこのカードで扱う。
- **期日の引き直し (2026-12-06)**: W50 の Should 3 で扱う。12-12 の週次レビューで結果を読む
- **切り分け (2026-12-06)**: 12-05 の通過率 87.4% の不合格 (normalized.stale 359 件・332 指標) は、すべて検査側の誤検知だった。11-14 から正規化 snapshot は中身が同じなら前回の generatedAt を引き継ぐ (4d4b0436c) ので、「現在から 30 日超え」の絶対鮮度 (07-29 追加。前提は「書き手が毎回上書きする」) に、11-04 から中身の変わらない snapshot が 31 日目にそろって掛かった。書き手は 11-30 の sync-snapshots でも written=616・時刻を引き継いだ=1,823・failed=0 で動いていた (R2 の作り直しも承認も不要)。絶対鮮度の判定を外し (`packages/ranking/src/scripts/lib/normalized-freshness.ts`)、直した監査を R2 に当てて鮮度違反 0 件・通過率 100% (2,624 指標) を確かめた。書き手が止まったことは sync-snapshots の run の失敗で、値が変わったのに追従しないことは相対鮮度 (8 日) で見る
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): キュー LATEST.md は 2026-12-11 生成 (active 3,198 指標): 誤り 0・更新 1,012・調査終了候補 137・noindex 候補 106。integrity-audit.json は 721,795 バイト (1 MiB 未満) で 12-12 の記録に残る。normalized.stale は 0 件、recipe.unbaked 0、stats.ok true。audit 全体の ok は false (countChecks.categoryMissing 30 件が原因と見えるが未精査)。4 週の『新規検出 ≤ 処置件数』の推移表は見当たらない。 / 残り: 週ごとの新規検出と処置件数の 4 週推移の記録、countChecks.categoryMissing 30 件の扱い、週 5 指標の処置の実績 / 次に見る日: 2026-12-19 (次の土曜の週次監査でキューを再生成。W50 の Should 3 で推移を並べる)
- **観測 (2026-12-15)** 2026-12-15: 百貨店・スーパー販売額 (department-supermarket-sales) は、配信中の values.json の 2025 年が 20 都道府県分しか無く、表示単位の台帳では値なし (no-values) になっている。ページは 200 で 1 位東京都 1,371 億円と出る。コンビニと同じ月間値の混同かは未確認。年計の表と値の範囲を e-Stat で照合する
- **観測 (2026-12-19)** 2026-12-19 週次監査 ranking-integrity が ❌: 件数 (home/survey/category) の下限・レシピ (k)・値の検証 (l) が落ちた。ログ .local/weekly-audits/2026-12-19/ranking-integrity.log。再現: npm run weekly:audits (ranking-integrity)
- **観測 (2026-12-19)** 2026-12-19 ranking-integrity の内訳: (e) 公開中なのにカテゴリの items.json に無い指標 37 件 (c2c575e92 で公開の一覧に足した後、master の snapshot が作り直されていない) → sync-snapshots.yml only=master を起動 (run 50429743688)。完了後に監査の (e) が 0 件になることを確かめる。(k) rice-cultivated-area・rice-harvest-volume ほか 3 件は定義が estat → external に変わったのに R2 の値が古い取得元のまま (取り直しは R2 の観測値の上書きで承認が要る)。(l) 検証が済んでいない指標が 25 → 97 件

## 2027-01

### [ADSENSE-SENSITIVE-CATEGORY-01] テーマページの本文に出た性的な広告を、AdSense のカテゴリのブロックで止める
タグ: [収益化] [種類:意思決定] [実行:対話] [起票:2026-12-17] [領域:広告] [期日:2027-01-01] [待ち:観測]

- **担当工程** [S] `growth-orchestrator` オーナーが止めたカテゴリを `data/adsense/` の週次の記録と `docs/00_プロジェクト管理/02_事業戦略.md` §4.1 に日付つきで残す。
- **起点**: Muse の提案 #1356 (2026-12-14 の画面確認で、テーマページの本文の途中に性的な広告が出た)。
- **切り分け (2026-12-17)**: テーマページの広告枠はすべて AdSense の配信で、自前の広告 (アフィリエイト) は停止中のため出ていない。コードでは個々の広告の中身を選べないので、止めるのは AdSense の管理画面だけ。性的な広告そのものは 2026-12-17 の確認では再現していない。
- **次 (オーナーの操作)**: AdSense の「ブロックのコントロール」→ stats47.jp →「デリケートなカテゴリの管理」で、性的な内容に当たるカテゴリをブロックする。どこまで止めるか (性的なものだけか、出会い系・美容整形なども含めるか) もここで決める。
- **影響**: 止めた分の入札が減る。カテゴリ別の収益は git の記録に無いので、減る額は管理画面のカテゴリの一覧に出る割合で見る。
- **停止条件**: 一般のカテゴリまで広く止めない。止めた後 2 週で 1,000 PV あたりの収益が落ちたら、止めた範囲を見直す。
- **完了条件**: 性的な内容のカテゴリがブロックされ、止めたカテゴリと日付が記録されている。
- **起票元** #1356
- **観測 (2026-12-18)** 2026-12-18: オーナーの指示で、AdSense (pub-9055416085403520) の「ブロックのコントロール」→「デリケートなカテゴリ」の標準カテゴリ「性に関する内容」をブロックした。読み込み直して「ブロック済み」を確認 (操作と確認は別セッション)。ブロック前の過去30日で、このカテゴリは広告の表示の0.9%、収益の5.7%。ほかのカテゴリは変えていない (アルコールとギャンブルは以前からブロック済み)。次: 2026-12-22 にテーマページを開いて性的な広告が出ないかを確かめ、data/adsense/history.csv で 12-18 前後の日次収益を比べる。2027-01-01 に、停止条件の 1,000 PV あたりの収益を前後2週で比べ、5.7% を超えて落ちていたら止めた範囲を見直す
- **変更 (2026-12-18)** 2026-12-18 オーナーがカテゴリ「性に関する内容」をブロック済み。残りは 12-22 と 2027-01-01 の観測

### [RANKING-PREF-LEVEL-GAP-01] 市区町村だけの指標 538 件に都道府県ランキングを作る
タグ: [指標拡充] [種類:不具合] [実行:対話] [検証:node .claude/scripts/estat/check-ssds-level-coverage.mjs --summary] [起票:2026-12-08] [領域:データ] [期日:2027-01-16] [待ち:観測]

- **担当工程** [M] `ranking-expander` が先行30件の確定28日を確認し、表示実績のあるカテゴリから県版の追加分を選定。
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: 試行の 30 件を公開して様子を見てから、残りへ広げる。538 件を一度に直さない。公開は次のリリース。

- **証拠 (2026-12-08)**: 2026-10-22 のコミット 73219e0f8 が社会・人口統計体系の市区町村の表だけを出典に指標を作ったため、同じ項目が都道府県の表にあるのに都道府県ランキングが無い指標が 538 件ある (`node .claude/scripts/estat/check-ssds-level-coverage.mjs --list`)。うち 13 件は都道府県の同じ項目を別の指標がすでに使っており、統合の対象。5 項目を e-Stat から引いて 47 都道府県の値が返ることを確かめた。
- **済み (2026-12-08)**: 両方の表の項目の対応表 `data/estat/ssds-level-links.json` (878 件) を週次の候補の列挙が作る。新しい取りこぼしは PR の検査とコミット前の検査 (`npm run estat:ssds-level:check`) が止める。拡充の順番待ちは該当の 525 件を先頭に並べ (`build-expansion-queue.mjs --next`、`cityMetricKey` が直す指標)、週次の監査が残りの件数と順番待ちの停滞を出す。
- **済み (2026-12-08・試行 30 件)**: 市区町村のページの表示回数が多い 30 件の出典を都道府県の表にし、市区町村の出典は `citySource` で元の表・項目のまま明示した (市区町村の値は変わらない)。e-Stat の API で 30 件とも同じ県の重複 0・定義の最新年まで 47 県がそろうことを確かめ、公開中の市区町村の値の県ごとの合計と比べて同じ項目であることを確かめた (比の中央値 1.000。ずれは政令指定都市の市と区の二重計上・調べていない町村・秘匿で説明がつく)。基準は 508 件。`projected-population-2050-city` は都道府県の `projected-population-2050` (別の推計) と同じ内容なので外した。
- **済み (12-15)** 先行30件の本番は全件200・canonical一致・noindexなし。週次候補再生成で消えた30件を Git の旧キューと照合し published に復元。県と市の同名URLを計測時に分離。保存済み W49 の pages.csv では市30件・県0件が一致し、公開後の評価はまだできない。
- **実測 (12-15)** 県候補3,908件中、県版を足す495件は最終年47県・単位・年区分などで480件通過（単位の全半角等で落ちた13件を再検査）。推計人口6件は同名定義、財政53件は純計等を確認。残る421件の変更案は市の出典・調査IDを維持。市の22表901項目中、公開指標と直接対応しない197項目は195項目に数値、5項目は同値のみ、2項目は写しなし。別表・別単位の重複を確認する。義務教育学校数 E3901 は人口当たりの既存題と重なり、総数が候補に残らない例。
- **検証 (12-15)** 管理画面 `/data/expansion` と週次の `npm run estat:expansion-audit` が検査結果を共有。県版追加495件中384件は現設定、37件は終年を延長して最新年47県・市の既存行不変と追加0行を確認。74件は保留（市町村財政53、既存同名6、年区分10、単位4、最新年欠測1）。検証済みの変更案は `npm run estat:expansion-audit -- --proposals /tmp/reviewed-proposals.json` で出す。古い差分を使わない。
- **次** [M] 先行30件は12月15日を追跡開始日とし、12月16日以降の確定28日間（最短2027年1月12日終了）で県版の実績を市版と分けて判定。`build-expansion-queue.mjs --next 30` が0件なら追加を止める。未観測はゼロ扱いせず継続観測。市街化区域面積・大型小売店数・公営保育所等数など市版に検索流入があるものから、年別の欠測・集計定義・重複・誘導先を検査。公開後は実URL・正規URL・計測を再確認。再集計は `npm run estat:catalog:pull` → `npm run estat:ssds-observations -- --out /tmp/ssds.json` → `npm run estat:coverage -- --observations /tmp/ssds.json --out /tmp/coverage` と `npm run estat:ssds-cities -- --out /tmp/coverage/cities.csv`。この集計だけで出る proposals.json は年範囲検証前のため投入しない。
- **年**: 都道府県の表は多くの指標で今の `years` (市区町村の範囲) より古い年まで 47 県がそろう (例: 地方税 1975〜、小売業年間商品販売額は 2023 年まで)。今回は市区町村の値を変えないため `years` を据え置いた。週次の `sync:estat-years` が都道府県の台帳から足す。
- **やり方**: 新しい指標を作らず、既存の指標の出典を都道府県の表の項目に替えて `entities` を `["prefecture", "city"]` にする (市区町村の値は `packages/data-configs/src/ingest/city-source.ts` が同じ項目名で引く)。取り込みは `data-ingester`、公開は `ranking-publisher`。直したら `check-ssds-level-coverage.mjs --shrink` で基準を縮める。
- **未確認**: 市町村財政の一部 (歳出決算総額・自主財源額) で、都道府県の表の値が市区町村の単純な合計より 3〜7% 小さい理由 (市町村間の重複を除いた純計か)。e-Stat の定義ページで確かめ、ページの注記 (`note`) に書くかを決める。キー名の末尾が `-city` / `-municipal` の指標は、都道府県のランキングの URL にもその名前が残る。
- **完了条件**: `check-ssds-level-coverage.mjs --summary` が 0 件 (都道府県版を出さないと決めた指標は、理由を付けて対象から外す仕組みを足してから外す)。
- **観測 (2026-12-15)** 538件は当初値。12-15 の県版未作成495件だけを本件で追跡。74件の調査は SSDS-FINANCE-BASIS-01（53）、SSDS-YEARFORMAT-SOURCE-01（10）、SSDS-PREF-EXCEPTIONS-01（11）へ分離。E3901 は SSDS-TITLE-COLLISION-01、市の未対応197件は SSDS-CITY-COVERAGE-01。先行30件の追跡が消えたら選定を止める。
- **再開時の確認** 1-16 の週次取得後、`data/gsc/snapshots/<最新週>/summary.json` の rolling28d が確定・欠測なし・開始日が2026-12-16以降かを確認。保存済み pages.csv の /ranking/ と /municipalities/ranking/ を同じキーで別集計。記録なしはゼロに変えず、条件未達なら次の週次に再確認日を更新。
- **実行順** `node .claude/scripts/estat/measure-expansion-impact.mjs` → `node .claude/scripts/estat/build-expansion-queue.mjs` → `npm run estat:expansion-audit -- --proposals /tmp/reviewed-proposals.json` → `node .claude/scripts/estat/build-expansion-queue.mjs --next 20`。公開追跡、検査の版、候補の件数を管理画面で照合。対象は levelGap が真かつ検証済み変更案と一致する既存キーだけ。--preview の結果は投入しない。
- **実装条件** 県版に表示のあるカテゴリで、対象となる候補が出たら `npm run backlog -- update --id RANKING-PREF-LEVEL-GAP-01 --waits none --reason "確定週と採用根拠を記載"` で着手可能に戻す。年延長37件は changes.years を確認し、市の全行不変、最新年47県、調査と単位の一致を再検査。公開・isActive変更・R2正本上書きは承認範囲を確認する。公開後は実URL・内部リンク・canonical・インデックス方針と次の確定28日を照合。
- **変更 (2026-12-15)** 先行30件は12月15日に公開を確認。最短の28日間が終了する2027年1月12日以降、最初の土曜に確定週の有無を確認。待たずにできる検証は別IDへ分けた。

### [CYCLE-HEALTH-01] 「検出 → 起票 → 計画 → 実行 → 完了 → 振り返り」のサイクルを各段の停滞信号つきで確実に回す
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:管理] [待ち:観測] [期日:2027-01-16]

- **オーナー指示 (2026-09-25)**: バックログの改善・週次レビューで新しいカードが増え、配線し、改善を繰り返す。このサイクルを確実に回す。
- **設計**: 各段に「止まったら見える信号」を 1 つ置き、新しい仕組みは作らず既存の週次メトリクス Issue と管理画面 `/strategy/lanes` に出す。信号は 検出 → 起票 (7 日たってもカードに結ばれていない指摘)・起票 → 分類 (DG058/059/075)・分類 → 計画 (DG076〜078)・計画 → 実行 (Must の達成率と連続未達。2 週連続未達は分割か降格)・実行 → 完了 (Due 超過 DG054・判定できない効果測定・完了済み ID を参照する計画)・振り返り → 起票 (申し送りがカード ID に結ばれているか)。
- **済 (2026-09-26)**: `.claude/scripts/metrics/lib/cycle-health.mjs` (テスト `cycle-health.test.mjs`) が週次メトリクス Issue の「🩺 サイクルの健全性」表を出す。`/weekly-plan`・`/weekly-review` に連続未達と申し送り ID の決まりを追記。年カバレッジ監査の要拡張候補は `.claude/scripts/data/sync-year-coverage-backlog.mjs` で自動起票 (週次 `estat-year-coverage-audit-weekly.yml`)。
- **次 (残り)**: 「振り返り → 起票」の行を実数にする (週次レビューの申し送りに ID が付いているかを数える)。他の検出器 (ranking-integrity・provenance・`/audit-units`) の自動起票は `DATA-QUALITY-LOOP-01` ①② で同じ形に寄せる。
- **関連カード (ここで重複実装しない)**: `UI-REVIEW-LOOP-VERIFY-01`、`DATA-QUALITY-LOOP-01`、`EFFECT-TARGET-MARKERS-01`、`STRATEGY-FOCUS-2026-10-01`。
- **完了条件**: 週次メトリクス Issue に 6 信号が 4 週続けて出て、検出 → 起票の未結び件数と Due 超過が減り、Must の連続未達が 2 週以内に解消されている。
- **棚卸し (2026-11-22)**: 「振り返り → 起票」の行に、カード ID・EXP・Issue に結ばれた件数を出すようにした (`packages/ops/src/metrics/lib/cycle-health.mjs`、テスト 8 件)。残りは完了条件の 4 週の観測なので、12-19 に 4 週分の出力を確かめる。
- **変更 (2026-12-15)** 2026-12-15 の実測 (一部だけ確かめた): 健全性の表は週次レビューの手順 5 (generate-weekly-metrics-issue.mjs) の出力にだけ出て、W49 のレビュー記録には写っていなかった。GitHub の Issue への掲載は 2026-W19 が最後。12-15 に、同じ集計を管理画面 /plan/status と `npm run backlog:waits -- status` に出した (設計は docs/02_実装計画/50_バックログ管理基盤の再設計.md) / 残り: 週次レビューの記録に指標の表を 4 週続けて残し (W50 から数え直す)、未達の推移を比べること / 次に見る日: 2027-01-16 (W50 から W53 の 4 週分の記録がそろう土曜)

### [RANKING-RAIL-CIRCULATION-01] PC のランキングの右レールの下の空きに、回遊の導線を足すかを決める
タグ: [UI・UX] [種類:意思決定] [実行:対話] [起票:2026-11-12] [領域:サイト] [待ち:観測] [期日:2027-01-09]

- **起点 (2026-11-12 オーナー)**: PC でランキングを開くと、右レールの中身が本文より短く下が空いている (総人口のランキング・1440px で約 840px。)
- **案 (未決定)**: 分野のランキング一覧の後、追従する広告の上に「この県が 1 位の指標」「同じ調査のランキング」のような導線を足す。右レールは本文の横にあるときだけ出るので PC だけの話。既存の部品 (`RelatedContentNavigation`・`RankingItemsSidebar`) と台帳 `data/content/` の関係で作れるかを先に見る (専用の部品を作らない)。
- **判断の材料**: 回遊は PV の主なレバー (KPI `site-circulation-rate`)。サイト内の遷移は週次の `internal-transitions.csv` (referrer) で読む。追従広告の 2 週の結果 (ユニット `stats47-ranking-table-side` の視認率・収益) を見てから、広告と導線の並び順を決める。
- **停止条件・禁止**: 追従する広告と導線が重ならない・隣り合わないようにする (広告の枠の台帳の共通のルール)。右レールに独立したスクロールを作らない (`ui-components.md`)。
- **完了条件**: 足すか足さないか、足すなら何をどこに置くかをオーナーが決め、足す場合は実装の別カードに渡している。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 足す (ranking→ranking 3,868 PV が最大、追従広告の視認率 0.32→0.50) / 本番反映
- **2026-11-30 の実装 (38e07422c)**: 既存の SurveyCard の「同じ調査のほかのランキング」(上位 5 件) を、PC (rail 幅) では右レールの最後・追従広告の直上の `SameSurveyRankings` へ移した (同じ 5 件を 2 回出さないため、上段の一覧は rail 幅で隠す)。スマホは変わらない。各行に `data-nav-label={rankingKey}` を付けた (surface は ranking_same_survey のまま)。vitest 98 ファイル 525 件・web の型検査が通過。localhost の目視は未実施。残り: 本番反映の後、nav_click の surface=ranking_same_survey の件数とランキング間の回遊を 4 週比べる
- **追補 (2026-11-30・収益の壁打ち)**: 1,000 PV あたりの収益はブログ ¥86・ランキング ¥58・テーマ ¥27・地域 ¥29・検索 ¥10 (2026-W47)。導線を足すかの判断には、低い種類のページからブログ・ランキングへ送る案も並べる
- **変更 (2026-12-15)** 2026-12-15 の実測 (まだ判定できない): 実装 38e07422c (11-30) が main に入ったのは PR #1337 のマージ (2026-12-09 20:08 -0800 = 12-10 04:08 UTC) で、4 週は 2027-01-07 に満ちる。nav-click-surfaces.csv の ranking_same_survey は W48 48 クリック・W49 55 クリック (28 日窓。旧 SurveyCard 時代の値が混じり反映後だけの値ではない)。本番 HTML には data-nav-surface=ranking_same_survey が 2 か所ある。 / 残り: 反映後 4 週の ranking_same_survey 件数とランキング間回遊の比較 (2027-01-07 以降)。localhost の目視は未実施と記録されたまま。 / 次に見る日: 2027-01-09 (1/7 に 4 週が満ち、その直後の土曜の週次記録 (窓が 12-10〜1-6 を含む) で読める)
- **観測 (2026-12-20)** 2026-12-20 Muse #1444: 「次の 1 クリック」の 3 枠 (同じ県を深く・同じテーマを横に・意外な差) を右レールの導線の中身の案にする

### [AREA-THEME-COMMENTARY-02] 解説の判定 (2027-01-06) の後に、対照に残した 5 テーマと残りの 1 件へ解説を付けるかを決める
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-09] [領域:サイト] [待ち:観測] [期日:2027-01-06]

- **前提**: 2026-12-09 に解説 2,332 件を本番へ出した (改善ログ AREA-THEME-RELEASE-2026-12-09-2・判定は improvements.md の AREA-THEME-COMMENTARY-OBS-01 / OBS-02)。
- **次**: 判定で悪化が無ければ、対照に残した fishery-marine・labor-wages・climate・local-economy・waste-recycling の都道府県×テーマに解説を書く (`packages/ai-content/src/scripts/generate-area-theme-commentary.ts --themes <5 テーマ>`)。審査で 4 回落ちた water-services/05000 (秋田県の水道) も同時に書き直す。
- **停止条件**: 判定前に対照 5 テーマへ付けない。判定が悪化なら付けず、OBS の次の一手 (R2 から外す) を先に行う。
- **完了条件**: 5 テーマ (と 05000) の解説が本番に出ているか、付けないと決めた理由が改善ログにある。

### [STP-AI-WATCH-01] AI Overviews による雑学系流入の侵食を四半期で定点観測する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-05] [領域:サイト] [待ち:時期] [期日:2027-01-05]

- 2026-10 月次計画で improvements から降格。再開条件: 2026-10 の四半期観測枠。手順: S1 代表クエリを GSC finalized 期間で固定 → 重複しない期間の clicks/impressions/CTR/position を比較 → AI Overviews 表示有無が取れなければ「S1 CTR 低下の観測」に限定 → 対照群と比較し持続的低下のみ次候補を最大 3 件 (`[kpi: search-clicks]`)。
- 効果判定エンジン対象外 (S1 代表クエリ群と S2・S3 対照群の query 集合比較)。
- **観測 (2026-12-20)** 2026-12-20 Muse 由来の観測項目の候補: #1434 AI 引用の監査 (代表 50 ページの冒頭の結論・出典・表の形); #1443 AI の 3 層の計測 (GSC の生成 AI レポート・GA4 の AI Assistant の 28 日 309 セッション・bot と referrer)

### [DEPS-DEPENDABOT-GROUP-01] dependabot の next・sharp の更新を、ルートの overrides と同じ PR で上げる
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-10] [領域:管理] [待ち:時期] [期日:2027-01-05]

- **trigger**: 次に dependabot が next または sharp の更新 PR を作ったとき (それまでは [DEPS-OVERRIDES-DRIFT-GATE-01] の検査が食い違いを止める)。
- **事象**: 2026-10-10 は next の更新が 2 本 (#1102 ルート・#1117 apps/web)、sharp が 1 本 (#1087) に分かれ、どれもルートの overrides を上げなかった。
- **手順**: `.github/dependabot.yml` で next・sharp を `groups` にまとめる。dependabot が overrides を書き換えない場合は、更新 PR に overrides を足す手順を `/deploy` の依存更新の節に書く。
- **完了条件**: 次の next / sharp の更新が 1 本の PR になり、overrides も同じ版に上がっている。
- **再確認日 (2026-11-14 設定)**: 期日は契機を確かめる日である (dependabot が next か sharp の更新 PR を作ったかを見る)。まだなら期日を延ばす。
- **期日の引き直し (2026-12-06)**: 契機はまだ来ていない (11-14 以降に dependabot の next・sharp の更新 PR は無い。12-06 の gh pr list)

### [MINIMUM-WAGE-2026-01] 2026年度地域別最低賃金
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [領域:データ] [待ち:時期] [期日:2027-01-05]

- **owner**: open-data-curator
- **source**: GitHub #652
- **trigger**: 厚生労働省または各地方最低賃金審議会が2026年度の47都道府県別実額を正式公表したとき。
- **次**: 目安額ではなく正式決定額の一次資料を確認し、既存 `minimum-wage-by-region` の年次追加として扱う。
- **完了条件**: 47県の正式額・発効日・前年差を一次資料で照合し、既存keyのR2観測値を更新する。
- **禁止**: 中央審議会の目安額や新聞表を正式額として公開しない。
- **再確認日 (2026-11-14 設定)**: 期日は契機を確かめる日である (2026 年度の決定額が公表済みかを見る)。まだなら期日を延ばす。
- **期日の引き直し (2026-11-24)**: データ領域で 11 月の重点外。12 月の月次計画で取り込むかを決める
- **期日の引き直し (2026-12-06)**: 12 月の月次計画の重点に入っていない。1 月の月次計画で取り込むかを決める。引き継ぎ (旧 BLOG-DUPLICATE-AUDIT-01 の残り): R2 の minimum-wage-by-region は 2024 年度までで 2025 年度も無い。取り込んだら、ブログ minimum-wage-1000yen-prefecture と minimum-wage-increase-rate-prefecture-gap を最新年度で取り直す

### [GSC-MOBILE-PERF-PLAN-01] 実ユーザー性能とモバイルの検索意図から必要な改善を選ぶ
タグ: [UI・UX] [種類:意思決定] [実行:対話] [起票:2026-10-16] [領域:サイト] [期日:2027-01-05] [待ち:時期]

- **GSC案34 / P2（次に着手）**: CrUX・GSC CWV・既存PSIの取得状況を確認し、実ユーザー計測とラボ計測、URL単位とorigin単位を区別する。
- **GSC案31 / P3（条件確認後）**: モバイルで結論・表に到達しにくいことを実測した場合、検索意図に沿って配置変更を採用する。
- **GSC案35 / P3（条件確認後）**: 重い地図・チャート・画像、表示ずれの原因を特定できた場合、本文の早期表示・画面外の遅延読み込み・寸法確保から必要な対策を選ぶ。
- **owner / 順序**: performance-auditor・site-ux-manager。GSC優先ページの端末別流入と性能を確認→同テンプレ代表をモバイルで実測→原因と影響範囲を特定→既存実装カードへ統合する。GeoはGEO-UIUX-SPEED-01、県目次はAREA-TOC-MOBILE-01、既存品質errorはPAGE-QUALITY-ERROR-BACKLOG-01が実装を所有する。
- **停止条件**: CrUX欠測を良好/不良と扱わない。スコア満点だけを目指さない。主要本文を遅延させない。標本や権限不足は未確認とし、取得可能な代替と限界を記録する。
- **完了条件**: 計測範囲・対象端末・問題の有無・3案の採否が決まり、採る場合は根拠・対象・検証指標を既存カードへ引き渡す。判断だけで改善効果ありとしない。
- **期日の引き直し (2026-11-24)**: 判断のカードで 11 月の重点外。12 月の月次計画で採否を決める
- **期日の引き直し (2026-12-06)**: 12 月の月次計画の重点に入っていない。1 月の月次計画で採否を決める
- **観測 (2026-12-20)** 2026-12-20 Muse 由来: #1445 CWV をページの種類ごとに広告・地図・表・フォントへ切り分ける実測の手順; #1446 地域ページ /areas/[code] (Perf 48〜69・LCP 最大 6,001ms・TBT 最大 1,772ms・JS 約 1,853KB・2026-12-18 の PSI) を優先して実測する代表にし、画面の外の節を遅れて hydrate させる案もここで扱う

### [GSC-PARAM-URL-POLICY-01] パラメーター別の検索対象と同一状態URLの整理方針を決める
タグ: [インフラ・計測] [種類:意思決定] [実行:対話] [起票:2026-10-16] [領域:サイト] [期日:2027-01-05] [待ち:時期]

- **GSC案22 / P3（条件確認後）**: UTM・並び替え・県選択・年度選択の内容差を確認し、独立して検索対象にするか、正規URLへまとめるかを決める。
- **GSC案23 / P3（条件確認後）**: 同じ表示状態のパラメーター順序違い・不要な既定値等が増殖している場合、リンク生成側で正規化する案を採用する。
- **owner / 入力**: site-ux-manager・ranking-ui-manager。10-16監査の代替canonical833例、現行UrlPolicy、実HTMLとリンク生成元。現状が適切なcanonicalである例を欠陥扱いしない。
- **次 / 順序**: パラメーターごとに内容差・読者用途・検索需要・canonical・内部リンクを表にする→同じ状態を表す組だけ特定→最小の正規化案を選ぶ。信号整合の実装はGSC-CANONICAL-REDIRECT-01へ接続する。
- **停止条件**: 年度/地域の違いを一律に消さない。共有URLや絞り込み操作を壊さない。問題が見つからなければ変更しない。
- **完了条件**: 対象パラメーターの維持/統合と根拠が決まり、採用案には対象生成元・保持する機能・回帰条件がある。
- **2026-11-11 実測 (GSC 最終更新 11-06・本番 HTTP・サイトマップ 11 本)**: 未送信で登録済みの 764 件 (先頭 500 件) に `/municipalities/ranking/<key>?page=`・`?pref=` 137 件、`/ranking/<key>?s47_ogp=<hash>` 23 件、`/blog?page=` 17 件、`/themes/<slug>?pref=` 3 件 (こちらは 301)。`?page=`・`?pref=`・`?s47_ogp=` の 3 例は 200 で canonical が本体を指す。`?s47_ogp=` 付きのページ URL がどこから張られているかは未確認。**次**: `s47_ogp` をページ URL に付けている生成元を探し、付けない形にできるかを決める。
- **期日の引き直し (2026-11-24)**: 判断のカードで 11 月の重点外。12 月の月次計画で採否を決める
- **期日の引き直し (2026-12-06)**: 12 月の月次計画の重点に入っていない。1 月の月次計画で採否を決める
- **観測 (2026-12-20)** 2026-12-20 Muse #1445: パラメーター付き URL の増え方と、表の全行がサーバー側の HTML にあるかを確かめる項目にする

### [BLOG-NOTEBOOKLM-RESEARCH-01] NotebookLM の調査材料を記事に入れる段を試し、公式 API (企業版) を使うか決める
タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [起票:2026-10-28] [領域:サイト] [期日:2027-01-05] [待ち:時期]

- **用意済み**: `/notebooklm-research` に「新規記事の調査段」を書いた。非公式 CLI (`~/bin/notebooklm`) の回答をそのまま `contents/blog/<slug>/research.md` に保存し、`write-blog-headless.ts` が author prompt に足す (白書の数値は書かせない)。Claude は回答を読まないのでこの段の Claude トークンは 0。ログイン (`notebooklm login`) は人がブラウザで行い、期限切れになると止まる。CI では使えない。
- **次**: 型B 以外の記事 3 本で research.md あり・なしを書き分け、critic の指摘 (背景の根拠不足) が減るかを headless-runs.csv と review.md で比べる。
- **決めてほしいこと**: 効果があれば、企業版 (Gemini Notebook Enterprise・Google Cloud のライセンスが要る) の公式 API に移すか。移さない場合は対話セッションで人がログインして回す運用のまま。
- **期日の引き直し (2026-12-06)**: 12 月の月次計画の重点に入っていない。1 月の月次計画で試すかを決める

### [SSDS-DEMAND-BATCH-01] SSDS未使用項目の需要ファースト展開
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [領域:データ] [期日:2027-01-05] [待ち:時期]

- **owner**: ranking-expander
- **trigger**: GSC、記事企画、テーマ欠測のいずれかで具体的な検索需要が確認できたとき。
- **制約**: 約4,000件の未使用項目や約17万metric相当を一括投入しない。1バッチ最大20件、公開後4週の実測を次バッチのgateにする。
- **棚卸し (2026-11-25)**: 着手の条件は、検索需要が確認できたとき。12 月の月次計画で需要の有無を再確認する。
- **期日の引き直し (2026-12-06)**: 着手の条件 (検索需要の確認) はまだ無い。1 月の月次計画で再確認する
- **観測 (2026-12-15)** 1-05 は需要調査。12-15 の新規2,049件・細分1,364件だけを対象に `/data/expansion?group=fresh` と fine、既存記事・テーマ・地域ページを照合。県版追加495件は RANKING-PREF-LEVEL-GAP-01 に限定。全表の再集計は `npm run estat:catalog:pull` → `npm run estat:ssds-observations -- --out /tmp/ssds.json` → `npm run estat:coverage -- --observations /tmp/ssds.json --out /tmp/coverage`。tables.csv の未参照は未採用の証明にならないため、metrics.csv・surveys.csv で別表・別名・派生指標を除く。細分は既存ページの内訳で足りるか先に確認。
- **停止・完了** `node .claude/scripts/estat/build-expansion-queue.mjs --next 20` が空なら生成せず、次の確定週に再確認。採用時は検索意図ごとの正規URL、出典・比較年、誘導元と戻り先を確認し、実測候補と見送り理由を同じ台帳に記録する。

## 2027-03

### [REFERENCE-METRIC-FOLLOWUP-01] 参考文献由来の指標の追補 (熱中症の人口当たり・男女比の 2025 年国勢調査)
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-08] [領域:データ] [期日:2027-03-31] [待ち:時期]

- **担当工程** [S] `estat-researcher` 熱中症1年分で分母と地域範囲の一致を確認。
- **内容**: ① `heatstroke-deaths` は実数のみ。人口 10 万人当たりの計算型 metric (`fetcherKey: calculated`) を足すと県の比較に使える。② `sex-ratio-age-20-39` は 2015・2020 年のみ。2025 年国勢調査の 5 歳階級別人口が公表されたら年を足す (`.claude/scripts/data/fetch-census-sex-ratio-20-39.mjs`)。
- **trigger**: ①は熱中症を扱う記事やテーマを作るとき。②は 2025 年国勢調査の年齢別確定値の公表時。
- **完了条件**: それぞれ指標が R2 に反映され、ランキングページで確認できる。
- **棚卸し (2026-11-22)**: ① の `heatstroke-deaths-per-100k` (人口 10 万人当たり。calculated・`isActive:false`) を足した (`metrics:check` 通過、dry-run で 12 年 564 行)。残りは main に入ったあと calculated-stats で値を R2 に上げてから `isActive:true` にすること。② の 2025 年国勢調査の男女比は公表待ち。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き・公開。理由: dry-run で 564 行・検査通過
- **2026-11-30 の確認**: heatstroke-deaths-per-100k の値は公開 R2 に 2013〜2024 年・564 行がある (11-27)。残りは isActive を true にして公開の経路 (ranking-items・KNOWN・本番確認) を通すこと。計算型なので data-refresh では作られない
- **変更 (2026-12-17)** ① の熱中症の人口当たりは公開済み (本番 200)。② は 2025 年国勢調査の年齢別の確定値の公表待ち。期日は公表の有無を見に行く日

### [DATA-ROAD-LENGTH-SOURCE-01] 道路統計年報の 10 指標を最新の年報まで取り、年の表記を時点に合わせる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-21] [領域:データ] [期日:2027-03-31] [待ち:時期]

- **担当工程** [S] `open-data-curator` 道路年報1指標で公表年と基準日を照合。
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: 社会・人口統計体系の更新を待つ。道路統計年報の値は混ぜない。

- **年の表記**: 配信は「2023 年度」と表示し、`road-total-length-with-expressway` は「3月31日現在」と注記している。この 2 つを合わせて読むと 2024 年 3 月 31 日の値に見えるが、実際は 2023 年 3 月 31 日の値である。
- **次**: ① 道路統計年報 2025 年版 (表 2 道路現況総括表・表 3 道路実延長内訳の総括表など。国交省のページは xlsx だけ) から 2024 年 3 月 31 日時点の都道府県別の値を取り込むか、SSDS の次の更新を待つかを決める。取り込むなら取得元の切り替えと provenance を先に設計し (`DATA-FOOD-SELF-SUFFICIENCY-MAFF-01` と同じ進め方)、SSDS と重なる年は値の一致を検査する ② 年の表記を時点に合わせるか (例: 「2023 年 3 月 31 日現在」)、注記を直すかをオーナーが決める。10 指標と SEO タイトルに効くので一括で行う。
- **停止条件**: 年の表記は、オーナーが決めるまで変えない。R2 への反映はオーナー承認後。
- **完了条件**: 10 指標が最新の年報の時点まで R2 に入るか、待つと決めて理由が書かれている。年の表記が時点と食い違わない。
- **2026-11-30 オーナー判断 (判断表)**: 取り込む。理由: 年がずれて見えている・自給率と同じ手順
- **2026-11-30 判断待ち (`wave2/data` の 59e086d8c・取り込まず)**: 道路統計年報と公開値 (社会・人口統計体系) が同じ時点で一致しない (10 指標中 8 指標が 1〜5 県違う)。選択肢: (a) 社会・人口統計体系の更新を待つ (推奨) (b) 一致する 2 指標だけ取り込む (c) 年報へ寄せる
- **変更 (2026-12-17)** 2026-12-13 に社会・人口統計体系の更新を待つと決めており、手元で進む工程が無い。期日は更新の有無を見に行く日

### [DATA-SHUKUHAKU-CORRECTION-01] 宿泊旅行統計の 2026 年分を足すときに、層化基準の変更による系列の断絶を書く
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-08] [領域:データ] [待ち:時期] [期日:2027-03-01]

- **trigger**: 社会・人口統計体系の `0000010107` (G7101〜G7103) か `0000010207` (#G04308) に 2026 年の値が載ったとき。
  観光庁「宿泊旅行統計調査」のページ (`https://www.mlit.go.jp/kankocho/tokei_hakusyo/shukuhakutokei.html`) によると、
  2026 年 1 月分から層化基準が従業者数から客室数に変わった。
- **次**: 4 指標の `years.to` を 2026 にするときは、系列の断絶を metric config の `note` と観光テーマの「客室稼働率と宿泊供給の参考」章の説明に書く。
  社会・人口統計体系が引き続き「従業者数10人以上の施設」の値を収めるかを、e-Stat の項目定義 (`https://www.e-stat.go.jp/koumoku/koumoku_teigi/G`) で確かめてから書く。
- **済 (2026-10-08)**: 正誤表 (令和 7 年 8 月 26 日) は全施設の推計値の訂正で、社会・人口統計体系の 4 項目 (従業者数10人以上の施設) とは別系列なので R2 の値をそのまま使う。4 指標の説明の範囲と観光テーマの章の説明は直した。
- **完了条件**: 2026 年の値を取り込んだ 4 指標に、系列の断絶が note と章の説明に書かれている。
- **再確認日 (2026-11-14 設定)**: 期日は契機を確かめる日である (社会・人口統計体系に 2026 年の値が載ったかを見る)。まだなら期日を延ばす。
