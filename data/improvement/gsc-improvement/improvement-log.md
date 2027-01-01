# GSC 改善ログ

GSC（Google Search Console）の継続的追跡と改善施策の記録。

> **2026-04-25**: 推測ベース判定の根絶ルール（`.claude/rules/evidence-based-judgment.md`）に基づく rewrite 後の新しい log。旧版は `archive/improvement-log-until-2026-04-21.md` 参照。

**運用ルール:**
- Append-only。過去エントリは改変しない
- 日付は絶対日付（YYYY-MM-DD）
- 数値はソース明示（例: 「URL Inspection 2026-04-25 取得 / `.claude/state/metrics/gsc/url-inspection/2026-04-25.csv`」）
- 施策とコミット hash をペアで記録
- snapshot ディレクトリは本ログと一緒にコミット
- **想定効果は必ず根拠を併記**（過去事例 / Google 公式ガイド / 計算式）
- **実測値は取得コマンドへのリンク併記**

## [LOCAL-FINANCE-GUIDE-OBS-01] 地方財政講座を検索で見つけた人が地元の決算まで読めるか

2026-12-27 に [PR #1510](https://github.com/uruhayato373/stats47/pull/1510) を main に統合（8b736d1e44）。[配信処理](https://github.com/uruhayato373/stats47/actions/runs/52076107550) で講座を配信し、[23 URLのキャッシュ更新](https://github.com/uruhayato373/stats47/actions/runs/52077865958) を実施。

「地方交付税が一番多い県」を調べる人は、総額、住民1人当たり、歳入比で首位が変わることを見落としやすい。第7講で三つの計算を示し、選んだ地域の数字で無料で試せるようにした。学習（A）の需要を扱い、購入意図は仮定しない。講座は1つの正規URLに集約し、全国テーマ、ランキング6件、記事7件、地域の決算ページと用語検索から該当箇所に案内する。

- **公開確認（2026-12-27 JST）**　curl で本番113 URL（県47・市区町村49・記事7・ランキング6・テーマと講座・サイトマップ2）を検査し、すべて HTTP 200。県の交付税額・人口当たり額・歳入比、市区町村の経常収支比率と全国中央値を照合した。別途 `node --import tsx apps/web/scripts/audit-local-finance-exercises.ts <取得先のR2ルート>` で実習用の47県・1,741市区町村を確認した。Playwright で検索と歳入比ランキングから第7講へ遷移し、島根県の実習に進めた。初回訪問の全国版と、地域を記憶した再訪の県別版を分けて確認した。
- **検索への掲載**　Googlebot の User-Agent で取得した講座HTMLは `index, follow`、自己参照の canonical、本文24講、ページ内リンク244件の参照先あり。サイトマップの第0分割に正規URLが1件。16時56分に `/submit-sitemap` 相当の Search Console API でサイトマップの送信が受理された（HTTP 204）。直後の `/inspect-url` 相当の結果はGoogle未認識。登録完了と流入増加は未確認。
- **検索流入の基準**　GSCの確定7日分を2026-W48〜W51の4週で合算（11月20日〜12月17日）。講座を除く14 URL中、記録がある10 URLで254クリック、41,519表示、CTR 0.61%。残る4 URLの値は不明。W51だけで183クリック、39,700表示を占め、地方交付税の歳入比ランキングは103クリック、23,268表示。公開前から需要が急増している。
- **検証**　2027-02-06に2027-W01〜W04（1月1日〜28日）の確定日を確認し、講座単独と同じ14 URLを含む計15 URLを別々に集計する。28日で合計280クリック（基準254の10%を切り上げて26増）を運用目標とする。これは予測値ではない。公開前後の記録範囲、交付税に関する検索需要、順位、既存ページからの流入の移動を確認する。年末年始や需要変化が重なるため、合計の増減だけで因果を判定しない。講座単独の記録がなければインデックス状態と内部リンクを確認する。地域実習への遷移はGA4の計測記録がある場合に別集計し、検索クリックとは混ぜない。
- **再集計**　リポジトリ直下で実行する。正規URLの完全一致のみ数え、フラグメントや県選択パラメータの付いた行は除外する。未取得の週は集計を止める。

```bash
python3 - <<'PY'
import csv, json
from pathlib import Path
urls = {'https://stats47.jp'+p for p in '''/blog/local-allocation-tax-total-per-capita-ratio
/blog/allocation-tax-area
/blog/fiscal-health-50years-trend
/blog/fiscal-strength-vs-current-balance-municipal
/blog/nagano-municipal-finance
/blog/ishikawa-municipal-finance
/blog/settlement-card-five-numbers-municipal
/ranking/local-allocation-tax-prefecture
/ranking/local-allocation-tax-ratio-pref-finance
/ranking/fiscal-strength-index-prefecture
/ranking/current-balance-ratio
/ranking/real-public-debt-service-ratio
/ranking/future-burden-ratio
/themes/local-finance
/themes/local-finance/guide'''.split()}
guide = 'https://stats47.jp/themes/local-finance/guide'
for year, first in [(2026, 48), (2027, 1)]:
    rows = []
    for week in range(first, first+4):
        root = Path(f'data/gsc/snapshots/{year}-W{week:02d}')
        if not (root/'pages-finalized7d.csv').exists():
            print(root, '未取得')
            break
        period = json.loads((root/'summary.json').read_text())['finalized7d']
        assert period['isFinalized']
        with (root/'pages-finalized7d.csv').open() as f:
            weekrows = [r for r in csv.DictReader(f) if r['page'] in urls]
        print(period['periodStart'], period['periodEnd'], len(weekrows), sum(int(r['clicks']) for r in weekrows))
        rows.extend(weekrows)
    else:
        for label, group in [('合計', rows), ('講座', [r for r in rows if r['page']==guide])]:
            print(year, label, len({r['page'] for r in group}), [sum(int(r[k]) for r in group) for k in ['clicks','impressions']] if group else '記録なし')
PY
```

## [AREA-THEME-RELEASE-2026-12-09-2] 都道府県×テーマ 45 テーマ・県のトップ・テーマのトップの解説を本番に出した (OBS-02 の反映)

- **反映**: 2026-12-09 (PR #1336 → main `0581d2315`、deploy-workers run 48313634849 success)。公開の段 (`generate-area-theme-commentary.ts`) は 2,332 件を監査して 2,332 件公開・0 件止め (run のログ `{"files":2332,"written":2332,"blocked":0}`)。
- **本番の確認 (2026-12-09・curl)**: `/areas/47000`・`/themes/aging-society`・`/areas/23000/agriculture-production`・`/areas/23000/tourism` が HTTP 200 で FAQPage 1 つ。R2 `app/areas/47000/commentary.json`・`app/themes/aging-society/commentary.json`・`app/areas/23000/themes/{agriculture-production,tourism}/commentary.json` が 200、対照の `app/areas/01000/themes/fishery-marine/commentary.json` は 404 (付けていない)。
- **判定日**: 28 日後の **2027-01-06**。after 窓 2026-12-10〜2027-01-06 を OBS-02 の基準 (2026-11-09〜12-06) と比べる。再現: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-12-10 --end 2027-01-06 --dims page --filter "page*=stats47.jp/" --limit 25000` を OBS-02 の群で集計する。
- **交絡**: 同日の PR #1335 (先行 3 テーマ・OBS-01) と同じ判定窓。OBS-01 の 3 テーマは OBS-02 の「今回の 45 テーマ」に含めず別群で読む。

## [AREA-THEME-COMMENTARY-OBS-02] 解説を都道府県×テーマの 45 テーマ・県のトップ・テーマのトップへ広げる (5 テーマは付けずに残す)

- **状態**: 生成済み・本番未反映 (2026-12-09)。反映日と判定日 (反映の 28 日後) は反映時に追記する。
- **中身**: Claude headless (Sonnet・effort low) が書き、決定的な監査と別リクエストの審査を通ったものだけを git に置く。
  - 都道府県×テーマ 45 テーマ: 2,107 ページ (不合格で残った 1 件は water-services/05000。審査が順位の向きの取り違えを 4 回止めた)。
  - 県のトップ `/areas/<県>`: 47 県 (ページの「特徴」と同じ選定の 8 指標)。
  - テーマのトップ `/themes/<テーマ>` (全国の値): 37 テーマ。13 テーマは公式の全国の系列がある指標が 0〜2 件で飛ばした。
  - 公開時の監査 (`generate-area-theme-commentary.ts --source-base https://storage.stats47.jp`) は 2,332 件すべて通過・blocked 0。費用は API 換算 約 $66。
- **対照**: fishery-marine・labor-wages・climate (OBS-01 の対照群) に local-economy・waste-recycling を足した 5 テーマの都道府県×テーマには付けない。全部に付けると、サイト全体の変動と解説の効果を分けられないため。判定後に付ける。
- **基準 (反映前 28 日 2026-11-09〜12-06、GSC page 次元、`node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-09 --end 2026-12-06 --dims page --limit 25000`)**:

  | 群 | URL | click | imp | CTR | 平均順位 |
  |---|---:|---:|---:|---:|---:|
  | 都道府県×テーマ 今回の 45 テーマ | 1,902 | 663 | 23,799 | 2.79% | 9.0 |
  | 都道府県×テーマ 先行 3 テーマ (OBS-01) | 130 | 98 | 6,231 | 1.57% | 9.8 |
  | 都道府県×テーマ 残す 5 テーマ | 231 | 131 | 8,495 | 1.54% | 11.6 |
  | 県のトップ | 46 | 16 | 722 | 2.22% | 11.3 |
  | テーマのトップ (付ける) | 58 | 28 | 1,054 | 2.66% | 14.3 |
  | テーマのトップ (残す 5) | 5 | 2 | 147 | 1.36% | 33.1 |

- **判定**: 反映後 28 日の after 窓で、今回の 45 テーマの表示・クリックの増減率を、残す 5 テーマの増減率と比べる。想定効果値は置かない (根拠になる過去事例が無い)。
  県のトップとテーマのトップは対照が無い (テーマのトップの残す 5 は表示 147 で比較に足りない) ので、前後の変化だけを記録し効果とは呼ばない。

## [AREA-THEME-RELEASE-2026-12-09] 都道府県×テーマの解説 141 ページを本番に出した

- **反映**: 2026-12-09 (PR #1335 → main `bad8528a7`、deploy-workers run 48254815268 success。公開の段は 141 件を監査して 141 件公開・0 件止め)。
- **本番の確認 (2026-12-09)**: R2 `app/areas/<県>/themes/<テーマ>/commentary.json` は git の 141 件すべて HTTP 200。`curl -s https://stats47.jp/areas/23000/manufacturing` に
  「愛知県の製造業の解説」、`/areas/13000/aging-society`・`/areas/01000/population-dynamics` にも解説がある。対照群の `/areas/13000/climate` には無い。
- **判定日**: 28 日後の **2027-01-06**。AREA-THEME-COMMENTARY-OBS-01 の付ける群 3 テーマと対照群 3 テーマを、after 窓 2026-12-10〜2027-01-06 と
  反映前の 2026-11-09〜12-06 で比べる。

## [AREA-THEME-COMMENTARY-OBS-01] 都道府県×テーマのページ 3 テーマ × 47 県に解説とよくある質問を付ける (2026-12-09 生成・本番は次の main 反映)

- **何をしたか**: `/areas/<県>/<テーマ>` は本文がほぼ図だけで、文章は説明文の 1 文だった。製造業・少子高齢化・人口動態の 3 テーマ × 47 県 = 141 ページに、
  その県の値・年・全国順位だけで書いた解説 (200〜380 字) とよくある質問 (3〜4 問) を付ける。本文は `data/areas/theme-commentary/<テーマ>/<県>.json`、
  デプロイ時に配信値で監査して通ったものだけ R2 `app/areas/<県>/themes/<テーマ>/commentary.json` へ出す。書き手と審査は headless `claude -p`
  (Sonnet・effort low)。141 件すべて 1〜3 回目で監査と審査を通過、API 換算 $4.26 (1 件 約 $0.03)。
- **試験の組み方**: 表示回数の順に交互に割り付けた。付ける群 = manufacturing・aging-society・population-dynamics、付けない対照群 =
  fishery-marine・labor-wages・climate。対照群には判定まで解説を付けない。
- **基準 (2026-11-08〜12-05、GSC の page 次元、`/areas/<県>/<テーマ>`)**:
  付ける群 manufacturing 47 URL / 46 click / 2,588 imp / 順位 8.1、aging-society 37 URL / 29 click / 2,006 imp / 7.7、population-dynamics 46 URL / 25 click / 1,852 imp / 14.5。
  対照群 fishery-marine 47 URL / 60 click / 2,163 imp / 8.4、labor-wages 46 URL / 16 click / 1,949 imp / 18.1、climate 46 URL / 18 click / 1,721 imp / 13.1。
- **想定効果**: 置かない [根拠が無い: このサイトで解説の効果判定はまだ 1 件も確定していない (最初は MUNI-AI-CONTENT-OBS-01 の 2027-01-08)]。
- **判定**: 本番反映の 28 日後。付ける群と対照群の、反映前後 28 日の表示・クリック・順位の変化を比べる。日付は反映日が決まったら追記する。
- **検証コマンド**: `node .claude/scripts/metrics/gsc-query.mjs --start <開始> --end <終了> --dims page --filter "page*=stats47.jp/areas/" --limit 25000` を
  `/areas/<県>/<テーマ>` の第 2 区分 (テーマ) で集計する。

## [MUNI-RELEASE-2026-12-09] 市区町村ページの比較表・よくある質問・JSON-LD と、市区町村ランキング 718 指標の解説を本番に出した

- **反映**: 2026-12-09 (PR #1334 → main `4f6fb9fb2`、deploy-workers run 48238243336 success)。
- **本番の確認 (2026-12-09)**: `curl -s https://stats47.jp/areas/10000/cities/10202` に「人口が近い県内の市区町村」「高崎市のよくある質問」と
  `"@type":"AdministrativeArea","name":"高崎市"` がある。R2 の `app/municipalities/ranking/<key>/ai-content.json` は git の 718 件すべて HTTP 200。
- **判定日**: 28 日後の **2027-01-06**。対象は MUNI-AI-CONTENT-OBS-02 (97 指標)・OBS-03 (610 指標)・MUNI-CITY-PAGE-SNIPPET-01 (市区町村ページ。
  基準は 2026-11-08〜12-05 の「市名 + 人口」の検索語: 表示が多いのに CTR 0.17%)。比較の窓は 2026-12-10〜2027-01-06 と、反映前の 2026-11-09〜12-06。

## [MUNI-AI-CONTENT-OBS-03] 市区町村ランキングの解説を、公開中の残り 610 指標へ広げる (2026-12-09 生成・本番は次の main 反映)

- **対象**: 公開中の市区町村ランキング 727 指標のうち、解説の無かった 610 指標 (表示 50 未満か 0)。これで解説は 718 指標。
  付けていないのは対照群 8 指標 (OBS-01 の判定 2027-01-08 まで) と `movers-in` (審査が指標の定義と値の不一致を指摘。MUNI-MOVERS-IN-DEF-01)。
- **基準 (2026-11-09〜12-06・28 日)**: 610 指標のうち GSC に表示のある 506 URL / クリック 216 / 表示 6,203 / CTR 3.48% / 表示加重の平均順位 7.8。
  取得: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-09 --end 2026-12-06 --dims page --filter "page*=stats47.jp/municipalities/ranking/" --limit 25000`
- **生成**: Sonnet 書き手 × Sonnet 審査・effort low。609 件通過・不合格 1 件・計 $27.05 (API 換算)・入力 425 万 / 出力 100 万トークン。
  書き手 Haiku の試走は 6 指標中 1 件の通過で採らなかった。デプロイ時の生成器で 610 件すべて `aiContent: written` を確認。
- **想定効果**: 置かない ([target] 無し)。表示の少ない層で、主眼は表示の増加 (順位) の方。
- **判定**: OBS-02 と同じく、本番反映日から 28 日後に対照群 8 指標との差の差で、表示・CTR・平均順位を見る。OBS-01 が悪化を示したら外す。

## [MUNI-AI-CONTENT-OBS-02] 市区町村ランキングの解説を、表示の多い 97 指標へ広げる (2026-12-09 生成・本番は次の main 反映)

- **対象**: 解説の無い市区町村ランキングのうち、GSC 2026-11-09〜12-06 の表示が 50 以上の 99 指標 (OBS-01 の対照群 8 指標は除く) のうち、公開中の 97 指標 (manufacturing-shipment・per-taxpayer-income は市区町村ランキングとして公開されていない旧 URL で、解説が出ないので外した)。
  生成は `packages/ai-content/src/scripts/generate-municipality-commentary.ts` (決定的な監査と別リクエストの審査を通ったものだけ)。
- **基準 (2026-11-09〜12-06・28 日)**: 97 URL / クリック 465 / 表示 12,340 / CTR 3.77% / 表示加重の平均順位 8.1。
  取得: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-09 --end 2026-12-06 --dims page --filter "page*=stats47.jp/municipalities/ranking/" --limit 25000`
- **想定効果**: 置かない ([target] 無し)。OBS-01 の 10 指標の差の差が出るまで、量の根拠になる過去事例が無い。
- **判定**: 本番反映日から 28 日後に、同じ期間の対照群 8 指標と CTR・平均順位の差の差で見る。期日は本番反映日が決まったら
  improvements.md の OBS-01 の行と同じ判定に入れる。OBS-01 が悪化 (対照群より CTR か順位が悪い) を示したら、この 97 指標の解説も
  R2 から外す (`data/municipalities/ai-content/` から消して再生成する)。生成: 98 回の生成で監査・審査の不合格 0、計 $4.40 (API 換算)。

## [MUNI-AI-CONTENT-OBS-01] 市区町村ランキング 10 指標の解説 (データの考察・FAQ) の効果観測 (2026-12-08 本番表示)

- **変えたこと**: 表示の多い市区町村ランキング 10 指標に解説を付けた (079e2e955、`data/municipalities/ai-content/<key>.json`)。backlog `MUNI-AI-CONTENT-EXPAND-01` の ①。
- **本番反映**: R2 `app/municipalities/ranking/<key>/ai-content.json` の Last-Modified が 2026-12-08 11:43〜11:44Z。2026-12-09 に Googlebot UA の curl で 10 件すべての HTML に「データの考察」があることを確かめた。
- **処置群**: annual-sales-amount・day-time-population-ratio・elementary-school-count・garbage-total-output・habitable-area・junior-high-school-count・manufacturing-establishments・manufacturing-shipment-amount・total-area-excluding-northern-territories-and-takeshima・total-population。10-22 からの試験の census-population-change-rate-5y は、処置の時期が違うため含めない。
- **対照群**: 解説の無い市区町村ランキング (1 段の URL) のうち、baseline の表示が処置群の最小 (361) 以上の 8 件。public-assistance-purpose-expense-municipal・restaurant-count・retail-store-count・municipal-resident-tax・high-school-count・population-density-per-km2-inhabitable-area・future-burden-ratio-city・woodland-area。
- **baseline (2026-11-09〜12-06 の 28 日)**:
  - 取得コマンド: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-09 --end 2026-12-06 --dims page --filter "page*=stats47.jp/municipalities/ranking/" --limit 25000`。1 段の URL `/municipalities/ranking/<key>` だけを集計する。

  | 群 | URL | clicks | imp | CTR | position (imp 加重) |
  |---|---|---|---|---|---|
  | 処置群 | 10 | 579 | 11,325 | 5.11% | 7.4 |
  | 対照群 | 8 | 102 | 3,864 | 2.64% | 7.0 |
  | 解説の無い 1 段の URL 全体 (参考) | 615 | 789 | 22,687 | 3.48% | 7.8 |

  処置群の clicks の 71% (411) は manufacturing-shipment-amount の 1 件。判定は合計と、この 1 件を除いた 9 件の両方で出す。
- **想定効果**: 置かない。市区町村ランキングに解説を足した前例は試験の 1 指標だけで、前後の比較は記録していない。閾値エンジンは群の差の差を集計しないので `[target:]` は付けず、手動で判定する。
- **判定期日と手順**: 2027-01-08 (after 窓 2026-12-09〜2027-01-05 の 28 日 + 取得遅延 3 日)。上と同じコマンドを after 窓で実行し、2 群の CTR と position の変化を差の差で並べる。年末年始で検索の量が動くので、clicks の絶対数ではなく対照群との差で読む。
- **判定の基準**: 処置群の CTR か position が対照群より良い方向に動いていれば、解説を残し、表示の多い順に次の 10 指標へ広げる。処置群の CTR・position が対照群より悪い方向に動いていれば、広げるのを止めて原因を確かめる (`MUNI-AI-CONTENT-EXPAND-01` の停止条件)。差が対照群の週ごとの揺れより小さければ、もう 28 日観測を延ばす。
- **交絡**: 同じ窓で、県別解説の生成をやめる変更 (都道府県ランキングの生成側だけ・表示は変わらない) が develop にある。市区町村ランキングの描画は変えていない。

## [RANKING-VIEW-CONSOLIDATE-01] 同じ指標の見方違いの 118 ページを親のページの計算方法へ統合 (2026-11-25 develop に commit・本番反映日は未定)

- **変えたこと**: 同じ groupKey・同じ題の指標の、親以外のランキングページ 118 件 (親 106 件) を、親のページの計算方法 (`?norm=`) へ 301 で転送した。指標とデータは有効のまま (テーマ・県ページ・商品が使う)。KNOWN・サイトマップ・インデックス対象・一覧から外した。内訳は人口で割った見方 62 件 (dev の値で「親 ÷ 総人口」と全県で比例、比の変動係数 3% 未満) と、分母が人口・面積でない見方 56 件 (親の計算方法に series として公表値を出す)。オーナー決定 (2026-11-25): 見方は 1 ページの計算方法だけに持つ。
- **baseline (GSC スナップショット 2026-W46・28 日 = `data/gsc/snapshots/2026-W46/pages.csv`)**: 転送した 118 ページは計 131 クリック・5,453 表示 (データのあったのは 54 ページ)。親 106 ページは計 903 クリック・17,563 表示。ランキングページ全体は 9,342 クリック。118 ページのうち 18 件は親より表示が多い (例: public-bath-count-per-100k 1,190 表示・8 クリック、middle-school-students-1-per 776 表示・19 クリック)。
- **想定効果**: 置かない。転送で見方の中身が検索エンジンに渡る HTML に出なくなる (計算方法の切替はブラウザ側) ので減る可能性があるが、このログに同じ型の過去事例が無い。`[target]` も置かない (effect-verdict は insufficient-target で pending に留まる)。
- **検証コマンド**: 反映から 28 日後の週次スナップショット `data/gsc/snapshots/<週>/pages.csv` で、親 106 ページ + 旧 118 ページの合計クリック・表示を baseline と比べる。旧 URL の転送は `curl -sI -A "Mozilla/5.0 (compatible; Googlebot/2.1)" https://stats47.jp/ranking/manufacturing-shipment-amount-per-employee` が `301` と `location: /ranking/manufacturing-shipment-amount?norm=manufacturing-shipment-amount-per-employee` を返すこと。
- **本番反映**: 2026-11-25 21:05Z (PR #1304 のマージ 30d4f6ca5・デプロイ run 45701103895)。反映直後に 118 件すべてが `301` で `/ranking/<親>?norm=<見方>` を返すことを curl で確かめた。本番の `app/ranking/manufacturing-shipment-amount/item.json` に series の選択肢 2 件が入っていることも確かめた。
- **実測**: 未取得 (判定は 2026-12-23 以降の週次スナップショット)。
- **判定期日**: 2026-12-23 (本番反映 + 28 日)。合計クリックが baseline の 1,034 (903 + 131) から 10% 以上減っていれば、表示が多かった 18 件の見方を HTML に出す方法 (サーバーで描く見方の別 URL) を検討する。減っていなければ記録して終了。
- **交絡**: 同じ週に 2 件の UI 変更 (fd8dee3ba の線の 2 重・c645f1159 の右レールと AdSense の表記) を develop に入れている。ページの見た目の変更で、検索結果の順位には直接効かない想定だが分けて測れない。

## [GSC-CRAWL-WASTE-01] テーマ・県×テーマの表示直後の POST の廃止 (2026-11-11 デプロイ)

- **デプロイ日**: 2026-11-11 00:43Z (PR #1249、本番反映)。詳細は backlog `GSC-CRAWL-WASTE-01`。
- **変えたこと**: テーマ・県×テーマのページが表示直後に Server Action の POST を出していた経路を無くした。
- **baseline (Cloudflare zone 集計・UA に Googlebot を含む・反映前 24 時間 2026-11-10T00:41Z〜11-11T00:41Z)**: POST 合計 285 件。内訳は県×テーマ 254 件・テーマ 8 件 (計 262 件)、Geo 23 件。
- **想定効果**: 県×テーマとテーマの 262 件が 0 になる [根拠: 本番の 2 ページで同じ URL への fetch が 0 件になったことを 2026-11-11 に確認]。Geo の 23 件は別の経路なので対象外で残る想定。
- **検証コマンド**: 2026-11-12 以降の 24 時間で上と同じ Cloudflare zone 集計を取り直す。日次記録 `data/cloudflare/snapshots/<日付>.json` の `googlebot` に入る見込み (2026-11-09 時点のスナップショットにはこのキーが無い。未取得なら unavailable と読み、0 とは読まない)。
- **実測**: 未取得 (2026-11-11 時点)。
- **判定期日**: 2026-11-18。262 件が 0 に近ければ記録して終了。残るなら、残った POST の送信元ページを URL 別に分けて次の原因を探す。
- **KPI**: `operating-cost` (Workers の処理を無駄に消費する経路の削減)。
- **交絡**: Googlebot の来訪頻度そのものが日によって変わるため、件数の比較は絶対数でなく「県×テーマ・テーマの POST が 0 か」で見る。
- **improvements.md への登録**: 登録時の枠が無く未登録 (active 5/5)。枠が空いた時点で `[kpi: operating-cost]` `[target: -262 requests]` で登録する。

## [GSC-INTERNAL-DISCOVERY-01] サイトマップ内の未登録を減らす施策の観測 (2026-11-11 デプロイ)

- **デプロイ日**: 2026-11-11 (PR #1249)。詳細は backlog `GSC-INTERNAL-DISCOVERY-01`・`GSC-SITEMAP-LASTMOD-01`・`GSC-MESSAGE-TRIAGE-01`。
- **変えたこと**: (1) 2026-11-11 に GSC の検証 5 件 (noindex 578・robots ブロック 58・404 48・リダイレクトエラー 10・5xx 5 = 699 件) を開始。(2) カテゴリ・調査ページから全ランキングへのリンクと、`/geo/history` 166 件のサイトマップ掲載を本番へ出した。
- **baseline (GSC 送信済みビュー・最終更新 2026-11-06)**: 登録済み 6,729・未登録 1,977 (検出-未登録 1,134・noindex 578・クロール済-未登録 127・robots 58・404 48・リダイレクト 17・リダイレクトエラー 10・5xx 5)。
- **想定効果値**: 置かない [根拠が無い: 登録数の増え方を計算できる過去事例が無い。検証で解消が見込めるのは現在 200・index 可と確認済みの 699 件までで、再クロールの時期は Google 次第]。このため `[target:]` を付けず、効果判定エンジンの対象外で手動判定する。
- **検証コマンド**: `data/gsc/coverage-submitted-history.csv` の登録済み・未登録と理由別件数を、2026-11-14 の週次取得から基準と並べる。
- **実測**: 未取得 (2026-11-11 時点)。
- **判定期日**: 2026-12-09 (反映から 4 週)。登録済みが基準 6,729 より増え、検証対象の理由 (noindex・robots・404・リダイレクトエラー・5xx) の件数が減っていれば記録して終了。動かなければ [仮説] 検証が不合格になった、または再クロールが来ていない。検証期日 12-09 に URL Inspection API で 699 件から 20 件を抜き取り、最終クロール日と判定を取る。
- **KPI**: `index-coverage-rate` (2026-11-11 に追加したガードレール)。
- **交絡**: 同じ窓で `MUNI-PREF-RANKING-OBS-01` の県別 470 URL と `MUNI-PAGE-SEO-01` の索引対象拡大 (1,741 件) が登録数を増やす。基準の未登録 1,977 にはそれらの検出-未登録が混ざる。
- **improvements.md への登録**: 枠が無く未登録 (active 5/5)。枠が空いた時点で `[kpi: index-coverage-rate]` で登録する。

## [RANKING-CTR-01] 「露出は伸びたのにクリックが伸びない」の切り分け (2026-08-21)

W30〜W33 の週次計画に 4 週連続で載りながら着手されていなかった切り分け。実行:
`node .claude/scripts/gsc/analyze-ctr-seesaw.mjs <週A> <週B>` / `--weekly`
(入力は `snapshots/*/{pages,daily}.csv`・ネットワーク不要・read-only)。

### 前提として直した集計の誤り: アンカー行

`pages.csv` には `#見出し` 付き URL が独立行として入る。W33 実測で **312 行・39,934 imp・
clicks 3 (CTR 0.01%)** で、これは page 次元の imp の **26%**。4 週で 19,598 → 39,934 (+104%) と
急増している (例: `/blog/convenience-store-density-map#まとめ` 等 4 変種で最新週 +1,766 imp・
clicks 0)。

**日付次元には含まれない。** 非アンカー合計 ÷ `daily.csv` 合計が W29〜W33 の 5 週とも
**104.4〜105.0%** で安定しており、page 次元だけがこの行を持つ。したがって
**アンカー行を除外せずに page 次元で CTR を出すと系統的に過小評価**になる。
除外前は blog の CTR を 1.90% と読んでいたが、除外後の実際は **3.26%** (ranking 3.80% と同水準)。

### 実測 1: 4 週スパンでは CTR は落ちていない (むしろ改善)

W29 (6/20-7/17) と W33 (7/17-8/13) は 28 日窓で重複 1 日 = 実質非重複。アンカー除外で:

| | imp | clicks | CTR |
|---|---|---|---|
| W29 | 96,898 | 2,922 | 3.02% |
| W33 | 111,622 | 3,634 | **3.26% (+0.24pp)** |

**増分だけの CTR は 4.84%** でサイト平均を上回る。面別でも blog 2.67%→3.26% (+0.59pp / clicks +513)、
ranking 3.87%→3.80% (-0.06pp)。**この期間に CTR を落とした面は無い。**

### 実測 2: 「落ちた」の実体は最高値からの反落

日次を全 snapshot から連結すると 148 日 (3/19〜8/13) の連続系列が作れる (`--weekly`)。

| 週 | clicks | imp | CTR | pos |
|---|---|---|---|---|
| 7/10-16 | 823 | 25,464 | 3.23% | 8.18 |
| 7/17-23 | 892 | 23,239 | **3.84%** | 8.08 |
| 7/24-30 | 912 | 26,816 | 3.40% | 8.12 |
| 7/31-8/06 | 866 | 25,293 | 3.42% | 8.12 |
| 8/07-13 | **930** | 30,995 | 3.00% | 7.79 |

**3.84% は 21 週の全期間で最高値**。3.00% は 5 月以降の常用帯 (3.0〜3.3%) の下端であり新安値ではない。
clicks 930 は期間最高。週次計画の「CTR -0.42pp」はこのピーク週を基準に取ったもの。

### 実測 3: 本物の問題は最新週の増分の質

隣接 snapshot の差は「入った週 − 出た週」になる。W32→W33 の差 = **(8/07-13) − (7/10-16)**:

- 非アンカーの増分 **+6,380 imp / +101 clicks = 限界 CTR 1.58%** (同週平均 3.26% の半分未満)
- 内訳: ranking +4,019/+74 (63%) / areas(県×テーマ) +793/+3 / areas(市区町村) +513/**-3** /
  blog +621/+31 / category +297/**0** / themes +132/**0**
- 面別 CTR は areas(市区町村) 1.11%→0.75%、category 1.18%→0.69%、themes 2.32%→1.90%

**最も薄いのは areas(市区町村)**: 4 週で imp 1,223→2,398 と倍増して clicks は +1、CTR 1.39%→0.75%。

### 判定と次の一手

- 週次計画の前提「露出が伸びているのに CTR が落ちている」は **4 週スパンでは成立しない** (+0.24pp)。
  施策としての CTR 改修を全面展開する根拠は現時点で無い。
- 実在する問題は **最新週に増えた露出の 63% が ranking で、それが平均の半分の CTR しか出していない**こと、
  および **areas(市区町村) / category / themes がほぼクリックゼロで露出だけ増えている**こと。
- 次: W34 snapshot (8/23 生成) で同じ差分を取り、最新週の増分 CTR 1.58% が続くかを見る。
  1 週だけなら変動、2 週続けば ranking の新規露出クエリを `queries.csv` で名指しする。
- **副次的な要確認**: `pages.csv` を読む 5 スクリプト
  (`build-remediation-queue` / `build-ai-content-queue` / `analyze-winning-patterns` /
  `extract-low-ctr-ranking-pages` / `build-placement-map`) は**いずれもアンカー行を明示的に扱っていない**。
  slug 完全一致で弾いている経路は実害が無いが、前方一致で束ねる経路があれば CTR が半減して見える。
  含めるか外すかは判断であって偶然に任せる状態ではない。

## [RANKING-GONE-RESTORE-01] 誤410からの復帰 → effect/none 確定 (2026-08-05)

- **施策**: 2026-07-03 に誤 GONE 化していた 56 ranking を復帰 (commit `4381f530e` 3 件 + `7fa49a4fc` 53 件)。
  想定効果: 410 で失われた imp の回復。
- **実測 (2026-08-05)**:
  - **56 キー全件が W27〜W31 の 5 週すべてで GSC impressions 0**。
    取得: `for sha in 7fa49a4fc 4381f530e; do git show $sha -- apps/web/src/config/gone-ranking-keys.ts | grep -E '^-  "' | sed 's/^-  "//; s/",$//'; done | sort -u > /tmp/restored.txt`
    → `awk -F',' 'NR==FNR{k[$1];next} FNR>1{n=split($1,p,"/ranking/"); if(n<2)next; key=p[2]; sub(/[?#].*/,"",key); sub(/\/$/,"",key); if(key in k){c+=$2; imp+=$3; u++}} END{print u+0, c+0, imp+0}' /tmp/restored.txt snapshots/<週>/pages.csv`
  - **打ち切りではない**: W31 の `pages.csv` は 2,814 行・imp 最小値 1 = imp≥1 のページを全件収録。「上位 N 件から漏れた」ではなく **imp が実際に 0**。
  - **ページは健全**: `curl -A Googlebot https://stats47.jp/ranking/{births,marriages,ratio-65-plus}` → 全件 **200** + 正しいタイトル (2026-08-05)。`sitemap-ranking-keys.ts` にも掲載済み。
- **判定**: **effect/none**。復帰から 4 週以上経っても imp が 1 も戻っていない。ページ側・sitemap 側に欠陥は無く、
  410 で deindex された URL の再収録が進んでいないことが残る説明。
- **次の一手**: URL Inspection API で 56 キーの `coverageState` を確定する (現行の日次サンプル 500 URL に 1 件も含まれていない)。
  未収録なら sitemap 再送信で再収録を促す (Indexing API は通常ページ対象外 — 下記 INDEXING-AUTO-01)。
  → `RANKING-REINDEX-01` (期日 2026-08-19) として起票。

## [TRIAGE-2026-07-03] 期日到達施策の effect/* 確定 (improvement-triage)

期日到達済み施策をバックログ (`.claude/todo/improvements.md`) と同期して判定確定。実測ソースは各行に併記。

- **BLOG-WAVE-2026-05-25-auto → effect/none 確定**: 実測 W21→W26 clicks 127→94 (-33) / imp -787 / CTR 1.12%→0.89% (下記 §BLOG-WAVE-2026-05-25-auto の 2026-06-28 自動計測)。同期間サイト全体 clicks +75% (1,110→1,947, `.claude/state/metrics/gsc/history.csv`) の中で対象 53 記事のみ減 = 想定リフト (+131 clicks/週) 未達。**[仮説]** title reframe が既得 query との整合を崩した (下落上位: temperature-extremes -31 / price-index -22 / child-height -10 clicks)。**検証コマンド**: 対象 slug を W22/W26 の `snapshots/*/queries.csv` で query 別 diff。**検証期日**: 2026-07-12 (weekly-review)
- **BLOG-WAVE-2026-05-29-auto → effect/none 確定**: 実測 W21→W26 clicks 7→5 (-2) / imp 1,258→881 (-377)。position 4 記事全て悪化 (+0.5〜+1.7)。サイト全体 +75% 成長下で横ばい以下
- **SEO-TITLE-FIX-01 → effect/partial 確定**: 対象 /areas/ 群 GSC clicks 4→50 / imp 671→5,249 (W21→W26, `snapshots/{2026-W21,2026-W26}/pages.csv` を `awk '$1 ~ /\/areas\//'` で集計、取得日 2026-07-03)。ただし area-category +705 URL index化 (W23)・AREA-PROFILE-FIX-01 解消と交絡し単独寄与は分離不能
- **BLOG-CTR-05 → effect/none 確定**: 3 記事 (child-height/manufacturing-aichi/temperature-extremes) W22→W26 clicks 59→11 / imp 5,882→2,337。temperature-extremes は position 9.14→9.03 でほぼ不変なのに CTR 1.31%→0.38% と急落。/category は imp 89→281 (W23→W26) と増加だが clicks 5→6。**[仮説]** title 変更による CTR 悪化 (query mix 変化の交絡あり)。**検証期日**: 2026-07-12
- **INDEXING-AUTO-01 → RETIRED 2026-07-23 (準拠是正)**: Google Indexing API は公式に JobPosting/BroadcastEvent VideoObject 専用 (quickstart, アクセス日 2026-07-23) で通常ページは対象外。cron `gsc-auto-resubmit-daily.yml` を schedule 削除・retired stub 化、`auto-resubmit.mjs`/`submit-cities-indexing.mjs` の publish path 撤去、coverage queue の `resubmit` action を `observe-after-fix` へ改名。過去送信履歴 (`resubmit-history.json` 累計 7,635 success) は証拠保持。effect は公式仕様外のため未実証で終了 (URL Inspection 観測は `gsc-url-inspection-daily.yml` で継続)。詳細は下記 §[INDEXING-AUTO-01]。正典: `.claude/skills/analytics/search-growth/reference/platform-contract.md`
- **COVERAGE-LOOP-01 → effect/pending (期日 2026-07-14 に再設定)**: 件数減判定に必要な次週 GSC UI export が未取込 (`.claude/state/gsc/coverage-totals-history.csv` は 2026-W25 の 1 行のみ)。次: 人間 export → `ingest-gsc-export.py` + `build-coverage-queue.mjs`
- **COVERAGE-DEACT-01 → effect/partial 確定**: 意図した空200→410 は本番実測で達成 — `curl -s -o /dev/null -w "%{http_code}" -A Googlebot https://stats47.jp/ranking/{marine-aquaculture-output,university-advancement}` → 410 (2026-07-03)。**副作用**: 同時の一括棚卸し (gone-ranking-keys.ts +398 キー, commit a179526) が実データ保有 56 キーを誤GONE化し本番 410 誤配信 → 2026-07-03 全復帰 (births/marriages/ratio-65-plus = 200 実測、同 curl)。再発防止は ranking-key-consistency.test.ts (GONE∩KNOWN=∅ / GONE∩isActive=∅ を CI 検証)。GSC soft404/404 減 + imp 回復は RANKING-GONE-RESTORE-01 (期日 2026-07-31) で追跡

## [BLOG-WAVE-2026-06-10-manual]

- **status**: 終了 (判定不能のまま。2026-10-10 オーナー判断 = `EFFECT-TARGET-MARKERS-01` の (a)。台帳 `closed-waves.json`。effect ラベルは付けていない)
- **wave_id**: 2026-06-10-manual / **記事数**: 6
- **remediated_at**: 2026-06-10 (週 2026-W24)
- **before**: 2026-W23 → **after**: 2026-W40 (経過 16 週)
- **計測日**: 2026-10-04 (自動: measure-gsc-impact.mjs)

| slug | imp (before→after) | clicks | CTR | position |
|---|---|---|---|---|
| `frozen-gyoza-spending-prefecture-gap` | 0→3759 (+3759) | 0→19 (+19) | 0.0%→0.5% (+0.51pp) | 0.0→9.6 (+9.6) |
| `library-books-prefecture-gap` | 37→74 (+37) | 0→2 (+2) | 0.0%→2.7% (+2.70pp) | 8.9→8.6 (-0.3) |
| `pachinko-participation-prefecture-gap` | 0→56 (+56) | 0→1 (+1) | 0.0%→1.8% (+1.79pp) | 0.0→6.3 (+6.3) |
| `pharmacist-income-prefecture-gap` | 0→4 (+4) | 0→1 (+1) | 0.0%→25.0% (+25.00pp) | 0.0→15.3 (+15.3) |
| `tofu-consumption-prefecture-gap` | 0→690 (+690) | 0→27 (+27) | 0.0%→3.9% (+3.91pp) | 0.0→5.9 (+5.9) |
| `yogurt-spending-prefecture-gap` | 0→31 (+31) | 0→1 (+1) | 0.0%→3.2% (+3.23pp) | 0.0→6.0 (+6.0) |

**wave 合計**: imp 37→4614 (+4577) / clicks 0→51 (+51) / CTR 0.00%→1.11% (+1.11pp)

### 判定

- **[終了]** 2026-10-10 — 是正から 16 週。before の clicks が 0 (W23 0 → W40 67) で伸び率を出せず、標本も不足 (insufficient-sample)。同じ期間のサイト全体は 8.2 倍で、wave の効果を切り分けられない。事前の目標値が無く、後付けは状況 4 で書けない。以後は閾値エンジンの対象外 (再開するときは台帳から行を消し、事前の target を付けて新しい wave として測る)
- **[判定] effect/pending** — ガード insufficient-target, insufficient-sample により判定不能
- **[根拠データ]** clicks (6 記事合計) 0→51 (delta +51 / 相対 +∞% / 想定値未登録) / window 2026-W23→2026-W40 (16 週)
- **[閾値 SSOT]** `.claude/scripts/lib/effect-verdict/thresholds.mjs` v1.0.0 (full ≥ 80.0% / partial ≥ 30.0% / adverse ≤ -10.0%)
- **[ガード]** insufficient-target (想定効果値 (target delta) が機械可読な形で登録されていない) / insufficient-sample (before imp 37 < sample.minImpressionsBefore 100)
- **[再現コマンド]** `node .claude/scripts/blog/measure-gsc-impact.mjs --wave 2026-06-10-manual`
- **[subject]** BLOG-WAVE-2026-06-10-manual / 判定日 2026-10-04 (自動: effect-verdict engine)

## [BLOG-WAVE-2026-06-07-manual-3]

- **status**: 終了 (判定不能のまま。2026-10-10 オーナー判断 = `EFFECT-TARGET-MARKERS-01` の (a)。台帳 `closed-waves.json`。effect ラベルは付けていない)
- **wave_id**: 2026-06-07-manual-3 / **記事数**: 3
- **remediated_at**: 2026-06-07 (週 2026-W23)
- **before**: 2026-W22 → **after**: 2026-W40 (経過 17 週)
- **計測日**: 2026-10-04 (自動: measure-gsc-impact.mjs)

| slug | imp (before→after) | clicks | CTR | position |
|---|---|---|---|---|
| `automotive-industry-transformation-map` | 220→7130 (+6910) | 10→163 (+153) | 4.5%→2.3% (-2.26pp) | 6.4→5.3 (-1.1) |
| `marriage-unmarried-crisis` | 277→3084 (+2807) | 4→39 (+35) | 1.4%→1.3% (-0.18pp) | 9.3→7.2 (-2.1) |
| `sports-urban-paradox` | 392→1185 (+793) | 12→49 (+37) | 3.1%→4.1% (+1.07pp) | 7.3→5.5 (-1.8) |

**wave 合計**: imp 889→11399 (+10510) / clicks 26→251 (+225) / CTR 2.92%→2.20% (-0.72pp)

### 判定

- **[終了]** 2026-10-10 — 是正から 17 週。clicks の伸び 11.1 倍 (W22 26 → W40 288) は 3 ページだけの小標本で、同じ期間のサイト全体 8.4 倍と対照群なしでは区別できない。事前の目標値が無く、後付けは状況 4 で書けない。以後は閾値エンジンの対象外 (再開するときは台帳から行を消し、事前の target を付けて新しい wave として測る)
- **[判定] effect/pending** — ガード insufficient-target により判定不能
- **[根拠データ]** clicks (3 記事合計) 26→251 (delta +225 / 相対 865.4% / 想定値未登録) / window 2026-W22→2026-W40 (17 週)
- **[閾値 SSOT]** `.claude/scripts/lib/effect-verdict/thresholds.mjs` v1.0.0 (full ≥ 80.0% / partial ≥ 30.0% / adverse ≤ -10.0%)
- **[ガード]** insufficient-target (想定効果値 (target delta) が機械可読な形で登録されていない)
- **[再現コマンド]** `node .claude/scripts/blog/measure-gsc-impact.mjs --wave 2026-06-07-manual-3`
- **[subject]** BLOG-WAVE-2026-06-07-manual-3 / 判定日 2026-10-04 (自動: effect-verdict engine)

## [BLOG-WAVE-2026-06-07-manual-2]

- **status**: 終了 (判定不能のまま。2026-10-10 オーナー判断 = `EFFECT-TARGET-MARKERS-01` の (a)。台帳 `closed-waves.json`。effect ラベルは付けていない)
- **wave_id**: 2026-06-07-manual-2 / **記事数**: 3
- **remediated_at**: 2026-06-07 (週 2026-W23)
- **before**: 2026-W22 → **after**: 2026-W40 (経過 17 週)
- **計測日**: 2026-10-04 (自動: measure-gsc-impact.mjs)

| slug | imp (before→after) | clicks | CTR | position |
|---|---|---|---|---|
| `household-spending-prefecture-gap` | 586→3661 (+3075) | 23→182 (+159) | 3.9%→5.0% (+1.05pp) | 7.7→4.2 (-3.5) |
| `local-government-debt-burden` | 662→8938 (+8276) | 19→398 (+379) | 2.9%→4.5% (+1.58pp) | 7.0→5.0 (-2.0) |
| `price-index-high-low-prefecture` | 1366→718 (-648) | 27→4 (-23) | 2.0%→0.6% (-1.42pp) | 9.0→8.4 (-0.6) |

**wave 合計**: imp 2614→13317 (+10703) / clicks 69→584 (+515) / CTR 2.64%→4.39% (+1.75pp)

### 判定

- **[終了]** 2026-10-10 — 是正から 17 週。clicks の伸び 8.9 倍 (W22 69 → W40 614) は同じ期間のサイト全体 8.4 倍とほぼ同じで、wave の効果を切り分けられない。事前の目標値が無く、後付けは状況 4 で書けない。以後は閾値エンジンの対象外 (再開するときは台帳から行を消し、事前の target を付けて新しい wave として測る)
- **[判定] effect/pending** — ガード insufficient-target により判定不能
- **[根拠データ]** clicks (3 記事合計) 69→584 (delta +515 / 相対 746.4% / 想定値未登録) / window 2026-W22→2026-W40 (17 週)
- **[閾値 SSOT]** `.claude/scripts/lib/effect-verdict/thresholds.mjs` v1.0.0 (full ≥ 80.0% / partial ≥ 30.0% / adverse ≤ -10.0%)
- **[ガード]** insufficient-target (想定効果値 (target delta) が機械可読な形で登録されていない)
- **[再現コマンド]** `node .claude/scripts/blog/measure-gsc-impact.mjs --wave 2026-06-07-manual-2`
- **[subject]** BLOG-WAVE-2026-06-07-manual-2 / 判定日 2026-10-04 (自動: effect-verdict engine)

## [BLOG-WAVE-2026-06-07-manual]

- **status**: 終了 (判定不能のまま。2026-10-10 オーナー判断 = `EFFECT-TARGET-MARKERS-01` の (a)。台帳 `closed-waves.json`。effect ラベルは付けていない)
- **wave_id**: 2026-06-07-manual / **記事数**: 3
- **remediated_at**: 2026-06-07 (週 2026-W23)
- **before**: 2026-W22 → **after**: 2026-W40 (経過 17 週)
- **計測日**: 2026-10-04 (自動: measure-gsc-impact.mjs)

| slug | imp (before→after) | clicks | CTR | position |
|---|---|---|---|---|
| `consumer-price-regional-gap` | 207→3 (-204) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 9.5→3.7 (-5.9) |
| `curry-roux-consumption-gap` | 0→1845 (+1845) | 0→33 (+33) | 0.0%→1.8% (+1.79pp) | 0.0→5.0 (+5.0) |
| `doctor-income-prefecture-gap` | 0→9 (+9) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 0.0→5.7 (+5.7) |

**wave 合計**: imp 207→1857 (+1650) / clicks 0→33 (+33) / CTR 0.00%→1.78% (+1.78pp)

### 判定

- **[終了]** 2026-10-10 — 是正から 17 週。before の clicks が 0 (W22 0 → W40 38) で伸び率を出せず、同じ期間のサイト全体は 8.4 倍で、wave の効果を切り分けられない。事前の目標値が無く、後付けは状況 4 で書けない。以後は閾値エンジンの対象外 (再開するときは台帳から行を消し、事前の target を付けて新しい wave として測る)
- **[判定] effect/pending** — ガード insufficient-target により判定不能
- **[根拠データ]** clicks (3 記事合計) 0→33 (delta +33 / 相対 +∞% / 想定値未登録) / window 2026-W22→2026-W40 (17 週)
- **[閾値 SSOT]** `.claude/scripts/lib/effect-verdict/thresholds.mjs` v1.0.0 (full ≥ 80.0% / partial ≥ 30.0% / adverse ≤ -10.0%)
- **[ガード]** insufficient-target (想定効果値 (target delta) が機械可読な形で登録されていない)
- **[再現コマンド]** `node .claude/scripts/blog/measure-gsc-impact.mjs --wave 2026-06-07-manual`
- **[subject]** BLOG-WAVE-2026-06-07-manual / 判定日 2026-10-04 (自動: effect-verdict engine)

## [BLOG-WAVE-2026-05-29-auto]

- **status**: 終了 (判定不能のまま。2026-10-10 オーナー判断 = `EFFECT-TARGET-MARKERS-01` の (a)。台帳 `closed-waves.json`。effect ラベルは付けていない)
- **wave_id**: 2026-05-29-auto / **記事数**: 4
- **remediated_at**: 2026-05-29 (週 2026-W22)
- **before**: 2026-W21 → **after**: 2026-W40 (経過 18 週)
- **計測日**: 2026-10-04 (自動: measure-gsc-impact.mjs)

| slug | imp (before→after) | clicks | CTR | position |
|---|---|---|---|---|
| `agriculture-hokkaido-dominance` | 103→229 (+126) | 0→2 (+2) | 0.0%→0.9% (+0.87pp) | 9.3→7.1 (-2.3) |
| `manufacturing-aichi-dominance` | 858→7192 (+6334) | 5→29 (+24) | 0.6%→0.4% (-0.18pp) | 8.7→7.3 (-1.4) |
| `manufacturing-shipment-prefecture-ranking` | 159→45 (-114) | 0→2 (+2) | 0.0%→4.4% (+4.44pp) | 8.1→6.3 (-1.7) |
| `sewerage-water-supply-gap` | 138→0 (-138) | 2→0 (-2) | 1.4%→0.0% (-1.45pp) | 9.9→0.0 (-9.9) |

**wave 合計**: imp 1258→7466 (+6208) / clicks 7→33 (+26) / CTR 0.56%→0.44% (-0.11pp)

### 判定

- **[終了]** 2026-10-10 — 是正から 18 週。clicks の伸び 4.9 倍 (W21 7 → W40 34) は同じ期間のサイト全体 9.9 倍以下で、wave の効果を切り分けられない。事前の目標値が無く、後付けは状況 4 で書けない。以後は閾値エンジンの対象外 (再開するときは台帳から行を消し、事前の target を付けて新しい wave として測る)
- **[判定] effect/pending** — ガード insufficient-target により判定不能
- **[根拠データ]** clicks (4 記事合計) 7→33 (delta +26 / 相対 371.4% / 想定値未登録) / window 2026-W21→2026-W40 (18 週)
- **[閾値 SSOT]** `.claude/scripts/lib/effect-verdict/thresholds.mjs` v1.0.0 (full ≥ 80.0% / partial ≥ 30.0% / adverse ≤ -10.0%)
- **[ガード]** insufficient-target (想定効果値 (target delta) が機械可読な形で登録されていない)
- **[再現コマンド]** `node .claude/scripts/blog/measure-gsc-impact.mjs --wave 2026-05-29-auto`
- **[subject]** BLOG-WAVE-2026-05-29-auto / 判定日 2026-10-04 (自動: effect-verdict engine)

## [BLOG-WAVE-2026-05-25-auto]

- **status**: 終了 (判定不能のまま。2026-10-10 オーナー判断 = `EFFECT-TARGET-MARKERS-01` の (a)。台帳 `closed-waves.json`。effect ラベルは付けていない)
- **wave_id**: 2026-05-25-auto / **記事数**: 53
- **remediated_at**: 2026-05-25 (週 2026-W22)
- **before**: 2026-W21 → **after**: 2026-W40 (経過 18 週)
- **計測日**: 2026-10-04 (自動: measure-gsc-impact.mjs)

| slug | imp (before→after) | clicks | CTR | position |
|---|---|---|---|---|
| `aging-rate-akita-vs-okinawa` | 39→17 (-22) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 11.2→7.6 (-3.6) |
| `alcohol-prefecture-map` | 66→4961 (+4895) | 0→89 (+89) | 0.0%→1.8% (+1.79pp) | 7.0→6.5 (-0.6) |
| `barber-beauty-salon-regional-gap` | 34→238 (+204) | 0→3 (+3) | 0.0%→1.3% (+1.26pp) | 7.9→7.7 (-0.1) |
| `birth-death-gap-decline` | 51→33 (-18) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 12.4→7.0 (-5.4) |
| `bonito-catch-prefecture` | 231→13075 (+12844) | 4→97 (+93) | 1.7%→0.7% (-0.99pp) | 8.5→6.1 (-2.4) |
| `brazilian-resident-population-prefecture-gap` | 18→26 (+8) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 6.7→6.0 (-0.6) |
| `child-height-regional-gap` | 2005→471 (-1534) | 14→4 (-10) | 0.7%→0.8% (+0.15pp) | 10.2→8.9 (-1.3) |
| `commercial-land-price-trend` | 27→2 (-25) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 6.8→5.5 (-1.3) |
| `commercial-sales-productivity-gap` | 153→4 (-149) | 2→0 (-2) | 1.3%→0.0% (-1.31pp) | 7.7→6.5 (-1.2) |
| `communication-cost-burden` | 37→8 (-29) | 1→0 (-1) | 2.7%→0.0% (-2.70pp) | 8.3→6.6 (-1.6) |
| `consumer-price-regional-gap` | 216→3 (-213) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 9.2→3.7 (-5.5) |
| `cpi-change-regional-pattern` | 56→0 (-56) | 1→0 (-1) | 1.8%→0.0% (-1.79pp) | 7.7→0.0 (-7.7) |
| `expenditure-structure-comparison` | 16→26 (+10) | 0→1 (+1) | 0.0%→3.8% (+3.85pp) | 9.4→5.8 (-3.6) |
| `fertility-fiscal-nexus` | 25→5 (-20) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 11.0→5.8 (-5.2) |
| `fertility-rate-prefecture-gap` | 148→1514 (+1366) | 0→4 (+4) | 0.0%→0.3% (+0.26pp) | 11.5→5.1 (-6.4) |
| `fiscal-health-50years-trend` | 25→19 (-6) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 8.2→3.9 (-4.3) |
| `fishery-catch-aquaculture-shift` | 133→2286 (+2153) | 0→15 (+15) | 0.0%→0.7% (+0.66pp) | 10.8→9.2 (-1.7) |
| `fishery-species-prefecture-specialty` | 273→17 (-256) | 3→0 (-3) | 1.1%→0.0% (-1.10pp) | 8.1→6.5 (-1.5) |
| `food-trio-prefecture-map` | 340→114 (-226) | 6→1 (-5) | 1.8%→0.9% (-0.89pp) | 7.6→7.1 (-0.5) |
| `foreign-overnight-guests-prefecture-gap` | 34→5 (-29) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 8.4→9.0 (+0.6) |
| `habitable-area-land-use` | 754→2545 (+1791) | 5→18 (+13) | 0.7%→0.7% (+0.04pp) | 8.1→7.7 (-0.4) |
| `highschool-starting-salary-gap` | 390→92 (-298) | 7→1 (-6) | 1.8%→1.1% (-0.71pp) | 9.1→6.7 (-2.4) |
| `household-income-tokyo-okinawa` | 25→3 (-22) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 10.4→2.7 (-7.7) |
| `household-spending-before-after-inflation` | 37→19 (-18) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 6.2→5.7 (-0.5) |
| `housing-cost-livability-trend` | 71→277 (+206) | 1→6 (+5) | 1.4%→2.2% (+0.76pp) | 7.7→8.5 (+0.8) |
| `ict-digital-divide-composite-analysis` | 12→3 (-9) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 8.5→5.3 (-3.2) |
| `inflation-rate-prefecture-gap` | 82→4 (-78) | 1→0 (-1) | 1.2%→0.0% (-1.22pp) | 6.6→7.0 (+0.4) |
| `konbu-consumption-prefecture-gap` | 34→2896 (+2862) | 0→99 (+99) | 0.0%→3.4% (+3.42pp) | 6.5→4.2 (-2.3) |
| `local-tax-regional-gap` | 109→371 (+262) | 2→8 (+6) | 1.8%→2.2% (+0.32pp) | 7.1→6.3 (-0.8) |
| `marriage-divorce-okinawa` | 50→311 (+261) | 0→7 (+7) | 0.0%→2.3% (+2.25pp) | 7.1→6.9 (-0.2) |
| `marriage-unmarried-crisis` | 275→3084 (+2809) | 4→39 (+35) | 1.5%→1.3% (-0.19pp) | 9.2→7.2 (-2.0) |
| `minimum-wage-1000yen-breakthrough` | 118→6 (-112) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 12.1→3.7 (-8.5) |
| `minimum-wage-gap-regional-economy` | 20→38 (+18) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 7.8→6.2 (-1.6) |
| `park-green-space-gap` | 334→660 (+326) | 4→3 (-1) | 1.2%→0.5% (-0.74pp) | 7.2→7.5 (+0.3) |
| `pharmacy-count-prefecture-ranking` | 15→18 (+3) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 8.7→7.7 (-1.1) |
| `pollution-complaints-regional-map` | 62→29 (-33) | 1→4 (+3) | 1.6%→13.8% (+12.18pp) | 8.0→7.4 (-0.6) |
| `population-density-urbanization` | 285→1651 (+1366) | 4→10 (+6) | 1.4%→0.6% (-0.80pp) | 8.7→7.6 (-1.1) |
| `population-migration-tokyo-concentration` | 28→1 (-27) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 9.2→4.0 (-5.2) |
| `post-office-last-window` | 78→22 (-56) | 1→0 (-1) | 1.3%→0.0% (-1.28pp) | 6.5→7.9 (+1.4) |
| `precipitation-snow-regional-gap` | 155→8664 (+8509) | 1→79 (+78) | 0.6%→0.9% (+0.27pp) | 12.5→7.2 (-5.3) |
| `prefectural-height-male-female-gap` | 10→25 (+15) | 0→1 (+1) | 0.0%→4.0% (+4.00pp) | 8.5→6.7 (-1.8) |
| `price-index-high-low-prefecture` | 1527→718 (-809) | 27→4 (-23) | 1.8%→0.6% (-1.21pp) | 8.8→8.4 (-0.4) |
| `recycling-rate-gap` | 60→2 (-58) | 1→0 (-1) | 1.7%→0.0% (-1.67pp) | 7.8→10.0 (+2.3) |
| `savings-rate-gap` | 20→8 (-12) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 7.2→5.9 (-1.3) |
| `school-nonattendance-pattern` | 32→40 (+8) | 0→3 (+3) | 0.0%→7.5% (+7.50pp) | 11.0→8.3 (-2.7) |
| `sugar-consumption-prefecture-gap` | 19→2 (-17) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 7.7→8.5 (+0.8) |
| `sunshine-pacific-vs-nihonkai` | 146→1862 (+1716) | 0→20 (+20) | 0.0%→1.1% (+1.07pp) | 7.8→5.9 (-2.0) |
| `temperature-extremes-map` | 2415→1632 (-783) | 36→7 (-29) | 1.5%→0.4% (-1.06pp) | 8.9→7.3 (-1.7) |
| `truck-driver-2024-crisis` | 67→10 (-57) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 5.8→6.2 (+0.4) |
| `unemployment-structure` | 66→1697 (+1631) | 1→23 (+22) | 1.5%→1.4% (-0.16pp) | 6.9→6.3 (-0.7) |
| `unemployment-tertiary-industry-link` | 13→10 (-3) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 6.5→4.9 (-1.6) |
| `wage-vs-living-cost` | 25→130 (+105) | 0→2 (+2) | 0.0%→1.5% (+1.54pp) | 6.9→7.6 (+0.8) |
| `water-sewage-crisis` | 39→37 (-2) | 0→0 (+0) | 0.0%→0.0% (+0.00pp) | 10.8→8.3 (-2.6) |

**wave 合計**: imp 11300→49691 (+38391) / clicks 127→548 (+421) / CTR 1.12%→1.10% (-0.02pp)

### 判定

- **[終了]** 2026-10-10 — 是正から 18 週。clicks の伸び 4.7 倍 (W21 127 → W40 597) は同じ期間のサイト全体 9.9 倍以下で、wave の効果を切り分けられない。事前の目標値が無く、後付けは状況 4 で書けない。以後は閾値エンジンの対象外 (再開するときは台帳から行を消し、事前の target を付けて新しい wave として測る)
- **[判定] effect/pending** — ガード insufficient-target により判定不能
- **[根拠データ]** clicks (53 記事合計) 127→548 (delta +421 / 相対 331.5% / 想定値未登録) / window 2026-W21→2026-W40 (18 週)
- **[閾値 SSOT]** `.claude/scripts/lib/effect-verdict/thresholds.mjs` v1.0.0 (full ≥ 80.0% / partial ≥ 30.0% / adverse ≤ -10.0%)
- **[ガード]** insufficient-target (想定効果値 (target delta) が機械可読な形で登録されていない)
- **[再現コマンド]** `node .claude/scripts/blog/measure-gsc-impact.mjs --wave 2026-05-25-auto`
- **[subject]** BLOG-WAVE-2026-05-25-auto / 判定日 2026-10-04 (自動: effect-verdict engine)

## [BLOG-WAVE-2026-05-23-manual]

- **status**: 終了 (判定不能のまま。2026-10-10 オーナー判断 = `EFFECT-TARGET-MARKERS-01` の (a)。台帳 `closed-waves.json`。effect ラベルは付けていない)
- **wave_id**: 2026-05-23-manual / **記事数**: 10
- **remediated_at**: 2026-05-23 (週 2026-W21)
- **before**: 2026-W20 → **after**: 2026-W40 (経過 19 週)
- **計測日**: 2026-10-04 (自動: measure-gsc-impact.mjs)

| slug | imp (before→after) | clicks | CTR | position |
|---|---|---|---|---|
| `child-height-regional-gap` | 1719→471 (-1248) | 13→4 (-9) | 0.8%→0.8% (+0.09pp) | 10.6→8.9 (-1.7) |
| `consumer-price-regional-gap` | 250→3 (-247) | 1→0 (-1) | 0.4%→0.0% (-0.40pp) | 7.3→3.7 (-3.6) |
| `fiscal-self-reliance-gap` | 583→1413 (+830) | 16→22 (+6) | 2.7%→1.6% (-1.19pp) | 8.8→7.6 (-1.2) |
| `fishery-species-prefecture-specialty` | 273→17 (-256) | 3→0 (-3) | 1.1%→0.0% (-1.10pp) | 8.1→6.5 (-1.5) |
| `habitable-area-land-use` | 658→2545 (+1887) | 2→18 (+16) | 0.3%→0.7% (+0.40pp) | 8.1→7.7 (-0.4) |
| `overnight-guests-inbound-recovery` | 383→184 (-199) | 1→0 (-1) | 0.3%→0.0% (-0.26pp) | 8.3→7.0 (-1.3) |
| `park-green-space-gap` | 225→660 (+435) | 2→3 (+1) | 0.9%→0.5% (-0.43pp) | 7.5→7.5 (+0.0) |
| `population-density-urbanization` | 259→1651 (+1392) | 4→10 (+6) | 1.5%→0.6% (-0.94pp) | 11.1→7.6 (-3.5) |
| `price-index-high-low-prefecture` | 1403→718 (-685) | 26→4 (-22) | 1.9%→0.6% (-1.30pp) | 8.5→8.4 (-0.1) |
| `temperature-extremes-map` | 1388→1632 (+244) | 21→7 (-14) | 1.5%→0.4% (-1.08pp) | 9.1→7.3 (-1.9) |

**wave 合計**: imp 7141→9294 (+2153) / clicks 89→68 (-21) / CTR 1.25%→0.73% (-0.51pp)

### 判定

- **[終了]** 2026-10-10 — 是正から 19 週。clicks の伸び 0.88 倍 (W20 89 → W40 78) に対し、同じ期間のサイト全体の直近 28 日クリックは 13.2 倍で、wave の効果を切り分けられない。事前の目標値が無く、後付けは状況 4 で書けない。以後は閾値エンジンの対象外 (再開するときは台帳から行を消し、事前の target を付けて新しい wave として測る)
- **[判定] effect/pending** — ガード insufficient-target により判定不能
- **[根拠データ]** clicks (10 記事合計) 89→68 (delta -21 / 相対 -23.6% / 想定値未登録) / window 2026-W20→2026-W40 (19 週)
- **[閾値 SSOT]** `.claude/scripts/lib/effect-verdict/thresholds.mjs` v1.0.0 (full ≥ 80.0% / partial ≥ 30.0% / adverse ≤ -10.0%)
- **[ガード]** insufficient-target (想定効果値 (target delta) が機械可読な形で登録されていない)
- **[再現コマンド]** `node .claude/scripts/blog/measure-gsc-impact.mjs --wave 2026-05-23-manual`
- **[subject]** BLOG-WAVE-2026-05-23-manual / 判定日 2026-10-04 (自動: effect-verdict engine)

## 新規エントリテンプレ（必ず参照: `.claude/rules/evidence-based-judgment.md`）

```markdown
### [PHASE-NN] タイトル
- **デプロイ日**: YYYY-MM-DD / コミット: <hash>
- **想定効果**: <定量値> [根拠: <データ源 or 過去事例リンク>]
- **検証コマンド**: <curl / wrangler / API 呼び出し>
- **実測 (before)**: <値 + 取得日 + 取得コマンド>
- **実測 (after)**: <値 + 取得日 + 取得コマンド>
- **判定**: effect/* [根拠: 実測 / 想定 = X%、経過 N 日]
- **未確定 / 仮説**: <あれば「[仮説] 〜 / 検証期日 YYYY-MM-DD」形式>
```

## 実証チェックリスト（effect/* ラベルを付ける前に必須）

参照: `.claude/rules/evidence-based-judgment.md`

- [ ] URL Inspection API daily で coverageState 別件数の前後比較を取った
- [ ] 仕様主張がある場合、Google 公式ドキュメント URL を引用した
- [ ] 比較対象（before / after / baseline）が明確
- [ ] NG ワード（「のはず」「兆候」「浸透待ち」等）を使っていない
- [ ] 効果が想定の 80% 未満なら、未達理由仮説と次の検証コマンドを書いた

未満なら effect/full / effect/partial を付けない。effect/pending のままにすること。

---

## Action Log

### [RANK-LINK-01] サイト横断内部リンク監査 + theme→410 リンク修正

- **デプロイ日**: 2026-06-12 / ブランチ: `claude/dazzling-knuth-23fd05`
- **監査結果 (実測 2026-06-12、/tmp/audit-rank-links.mjs で R2 公開 URL + git TS を横断)**:
  - KNOWN_RANKING_KEYS 2,121 件のうち R2 `app/category/{key}/items.json` 未掲載 **137 件**
    (内訳: economy 26 / laborwage 25 / commercial 15 / population 13 / socialsecurity 12 /
    administrativefinancial 12 / tourism 10 / 他 8 カテゴリ 24。全リスト: 監査スクリプト再実行で再現可)
  - category+theme+blog どの導線からもリンクされない true orphan **120 件** (137 件の部分集合)
  - theme 定数 → 410 ページへのリンク **3 件** (dwelling-per-floor-area / prefectural-income-per-capita / per-capita-prefectural-income-h27)
  - blog source-link 14 キーは全件 KNOWN (問題なし)
- **実施 (コード)**:
  - `per-capita-prefectural-income-h27`: isActive true 化 + GONE_RANKING_KEYS から除去 + KNOWN 再生成で追加
    (R2 item.json/values.json/stats values すべて 200 を curl で確認済 → 410→200 化)
  - `local-economy` テーマ: `prefectural-income-per-capita` → `per-capita-prefectural-income-h27` に差替
  - `living-housing` テーマ: `dwelling-per-floor-area` (inactive・観測値なし) → `housing-floor-area` (KNOWN・active) に差替
  - `prefectural-income-per-capita`: 観測値未投入の placeholder (source.kind=external/unknown, values.json 404) のため isActive false 化。410 は意図どおり
  - `population-migration-inter-prefecture`: entities=migration-flow のペア観測 metric でランキングページ非対象。コード内に /ranking/ リンクなし → 410 のまま正常 (修正不要と判定)
- **検証コマンド**: `npm run validate:config --workspace=@stats47/data-configs` (error 0) / `npx tsc --noEmit -p apps/web/tsconfig.json` (pass) / vitest url-policy + all-themes (19 pass) / `node /tmp/audit-rank-links.mjs` 再実行で theme not-KNOWN 0 件
- **残タスク**: (1) ユーザーが GitHub Actions `sync-snapshots.yml` を only=master で手動実行 → category items.json 137 件 gap 解消 (orphan 120 件が category 導線獲得) (2) デプロイ後 `curl -A Googlebot https://stats47.jp/ranking/per-capita-prefectural-income-h27` で 200 実測
- **判定**: effect/pending [検証期日 2026-07-12: GSC W27 snapshot で zero-imp ranking 件数 (W23 基準 ~1,285) の減少を比較。category 導線追加 137 件 + theme 導線 2 件が対象]

### [URL-INSP-2026-05-16] URL Inspection 日次測定（--limit 10 実行）
- **実行日**: 2026-05-16
- **実行コマンド**: `node .claude/scripts/gsc/url-inspection-daily.cjs --limit 10`
- **結果**: PASS 10 / NEUTRAL 0、coverageState は全件「送信して登録されました」(10/10)
- **生データ**: `.claude/state/metrics/gsc/url-inspection/2026-05-16.csv`
- **LATEST.md**: `.claude/state/metrics/gsc/url-inspection/LATEST.md`
- **前日比 (5/10 → 5/16)**: PASS -81、NEUTRAL -9、対象 URL 数 -90（前日 100 件 → 今回 10 件のサンプル縮小による）
- **判定**: 実証値のみ記録。effect ラベル付与なし（サンプルサイズ小、未登録 1.6 万件への影響判定には次回 1,500 URL full run が必要）

### [PHASE-9] middleware + sitemap ゼロベース再構築

- **デプロイ日**: 2026-04-26 / コミット: `b4b7a31c` (P0) + `bb4303e9` (P1) + `4dec30e5` (P2-A) + `0ec26659` (P2-B+C) + `e97b6db7` (smoke-test fix)
- **PR**: #121 (本体 4 commit) + #122/#123/#125 (hotfix)
- **背景**: 9 個の累積 Fix で middleware/sitemap の整合性が破綻、Google から「設計が定まっていないサイト」と判定。批判レビュー (2026-04-26) で 7 致命傷を特定:
  1. `gone()` の `Cache-Control: no-store` がクロール予算を 410 群に吸収
  2. 削除シグナルが 410/200+noindex/200 に分裂
  3. 301→410 リダイレクトチェーン
  4. sitemap 重複 URL 3 件 (manufacturing-net-value-added-private 等)
  5. lastmod が bulk timestamp で全件同一 → Google が無視
  6. INDEXABLE_AREA_CATEGORIES が middleware [population, economy] vs sitemap [population] で乖離
  7. KNOWN_*_KEYS が 28 日古い、自動同期なし

- **施策内容**:
  - **P0**: `gone()` を `public, max-age=86400, s-maxage=604800` + `X-Robots-Tag: noindex` / sitemap 重複排除
  - **P1**: UrlPolicy データ層導入 (`apps/web/src/lib/url-policy.ts`) + middleware 4 セクション再構築 + 301→410 解消 + lastmod 戦略変更（ranking 削除 / blog は published_at 固定 / tag は集計）
  - **P2-A**: KNOWN_*_KEYS 自動同期 workflow (`.github/workflows/sync-known-keys.yml`、毎日 JST 07:00)
  - **P2-B**: middleware で RSC 以外の Vary を `Accept-Encoding` のみに最小化
  - **P2-C**: sitemap index 化、8 segment (static/themes/areas/ranking/blog/categories/surveys/tags) 分割

- **想定効果**: クロール予算 -40%（業界実績、CDN cacheable 410 化）→ 1 ヶ月で「クロール済み未登録」-3,000 〜 -5,000 件
  [根拠: Google 公式 https://developers.google.com/search/docs/crawling-indexing/http-caching + Phase 6 既存施策の URL Inspection API 観測パターン]

- **検証コマンド**:
  ```bash
  # P0: 410 cache control
  curl -sI https://stats47.jp/dashboard/13000 | grep -iE "cache-control|x-robots"

  # P1: 301→410 解消
  curl -s -L -o /dev/null -w "%{http_code} hops:%{num_redirects}\n" \
    https://stats47.jp/ranking/prefecture/non-existent-key

  # P2-B: Vary 最小化
  curl -sI https://stats47.jp/ | grep -i "^vary:"

  # P2-C: sitemap index
  curl -s https://stats47.jp/sitemap.xml | head -15

  # 全体効果: URL Inspection daily の coverageState 別件数推移
  cat .claude/state/metrics/gsc/url-inspection/LATEST.md
  ```

- **実測 (before, 2026-04-25 baseline)**:
  - URL Inspection 301 URL サンプル: PASS 206 / クロール済未登録 27 / 検出未登録 16 / 404 40
    取得: `.claude/state/metrics/gsc/url-inspection/2026-04-25.csv`
  - GSC 全体 (W17): Clicks 424 / Impressions 14,373 / CTR 2.95% / Avg Pos 10.50
    取得: `.claude/state/metrics/gsc/LATEST.md`
  - 登録済み 1,860 / 未登録 16,628 / 5xx 2,047 (W17 snapshot)

- **実測 (after, デプロイ直後 2026-04-26)**:
  - **本番動作確認**: 全 5 項目想定通り動作（PR #121 コメント参照）
    - `cache-control: public, max-age=86400, s-maxage=604800`
    - `x-robots-tag: noindex`
    - `vary: Accept-Encoding`
    - sitemap index 8 segment 完備
    - sitemap 重複 0 件
  - **GSC 効果反映**: URL Inspection daily で観測予定（4/27 早期警戒 / 5/02 中間判定 / 5/09 W18 終了判定）

- **判定**: effect/pending [根拠: デプロイ直後、Google 反映観測未完]
  - 早期警戒: 4/27-28 で再クロール件数 / 日 > 5
  - 5/02 cutoff 目標: 登録済 > 2,000 (+140) / 未登録 < 14,500 (-2,128)
  - 5/09 cutoff 目標: 登録済 > 2,300 / 未登録 < 12,000

- **未確定 / 仮説**:
  - **[仮説]** Cache-Control: public 化により Google のクロール頻度が下がり、新コンテンツへ予算が回る
    検証コマンド: `node .claude/scripts/gsc/url-inspection-daily.cjs` で再クロール件数の日次推移
    検証期日: 2026-05-09
    期日後判定: 再クロール件数 > 50/日 なら仮説支持、< 10/日 なら仮説棄却

  - **[仮説]** sitemap index 化により Google が segment ごとに submission を認識し、ranking 338 / blog 121 / areas 141 のうちどこが詰まっているか分離可能
    検証: GSC ダッシュボードの「サイトマップ」セクションで各 sitemap-{n}.xml の登録進捗を観測
    検証期日: 2026-05-02

- **5/9 撤退/継続ライン（2026-04-27 事前固定、判定時に動かさない）**:
  - **継続条件 (PHASE-10 着手)**: W18 (5/2) 時点で Impression > 16,000 OR W19 (5/9) 時点で 登録済 > 2,200 / 未登録 < 14,500
  - **撤退条件 (技術 SEO 注力停止、コンテンツ路線へ切替)**: W19 (5/9) 時点で Impression < 15,000 かつ 登録済 < 2,000
  - **どちらにも該当しない場合 (中間)**: PHASE-9 を effect/partial で確定、その時点で URL Inspection で coverageState 別の差分を再評価
  - **根拠**: W17 baseline は Imp 14,373 / 登録済 1,860 / 未登録 16,628。撤退ラインは「6 週間で改善幅 5% 未満」を不発と判定する一般的な SEO 観測サイクルに基づく
  - **注意資源方針**: 5/9 までは新規 middleware/sitemap 修正を行わない。観測のみ。エンジニアリング工数はコンテンツ生成（ブログ・Instagram・note）に振り替える

- **2026-04-27 中間検証 (実装層)**:
  - **結果**: ✅ middleware/canonical 完全動作
  - **検証文書**: `.claude/state/metrics/gsc/middleware-verification/2026-W17.md`
  - **判定**: 実装層 effect/full（30/30 サンプルで 410 / canonical 設定確認）。Google 反映層は引き続き effect/pending
  - **PHASE-10 候補の取り消し**:
    - D-1 (`/blog/tags/` middleware 拡張): 不要（実測 30/30 が 410）
    - D-2 (/ranking canonical 修正): 不要（`generate-meta-data.ts:121-123` で完全実装済み）
  - **新発見**: SEO レビューで挙がった「middleware カバー外」「canonical 不備」の両仮説とも、**実証で誤りだった**。コードの上っ面パターンマッチングで仮説を立てるのは危険、curl 実証が必須。

- **2026-04-27 観測インフラ修正**:
  - GitHub Actions `gsc-url-inspection-daily.yml` の timeout-minutes を 20 → 30 に引き上げ（直近 run が 20m18s で cancel されていたため）
  - 1,500 URL 処理は約 8 分 + setup overhead を見込んで 30 分に余裕を持たせた

- **2026-04-27 PHASE-10 候補抽出 (A1 / A2 / A3)**:
  - **A1**: GSC last28d query 取得 (期間 2026-03-29 〜 2026-04-25)
    - 全クエリ 535 / 取得 Imp 1,747（GSC 全体 14,373 のうち 12%、残り 88% は匿名化 = GSC API 仕様）
    - Position 11-20 / Imp ≥ 10: **2 件のみ**（page-2 候補）
    - Position 4-10 / CTR 0% / Imp ≥ 10: **14 件**（機会損失候補、より大きなレバー）
    - 出力: `.claude/state/metrics/gsc/page2-queries-2026-W17.csv` / `ctr-zero-page1-queries-2026-W17.csv`

  - **A2**: 各クエリのヒット URL マトリクス取得
    - 16 クエリ → 13 URL（重複あり、1 URL に複数クエリ集約）
    - 出力: `.claude/state/metrics/gsc/page2-targets-2026-W17.csv` / `page2-url-aggregated-2026-W17.csv`

  - **A3 結果: 強化候補トップ 5（集約 Imp 順）**:

    | 順位 | URL | 集約 Imp | クエリ数 | Pos | 現状 SEO | 強化方針 |
    |---|---|---|---|---|---|---|
    | 1 | /blog/health-life-expectancy-structure | 104 | 1 | 12.0 | `seo_title` 設定済だが訴求弱い | リライト: 1 位県名・差分値入り (例: 「【2023】健康寿命ランキング47都道府県｜1位大分県・47位岩手県・差2.33歳」)|
    | 2 | /ranking/starting-salary-highschool | 59 | 3 | 6.9-9.0 | `seo_title` 設定済 | リライト: 1 位県名・金額入り |
    | 3 | /ranking/inpatient-rate-per-100k | 29 | 2 | 4.5-5.3 | **seo_title / seo_description が空** | 新規設定: 1 位県名・具体値入り（最大の機会、コスト最小）|
    | 4 | /blog/birth-rate-fertility-ranking | 19 | 1 | 5.1 | (要確認) | リライト |
    | 5 | /ranking/roadside-station-count | 14 | 1 | 11.2 | **seo_title / seo_description が空** | 新規設定: 1 位県名・駅数入り（最大の機会、コスト最小）|

  - **重要観察**: 全 5 候補で **CTR 0%**。順位 4-12 位なら CTR は通常 1-15% あるべき。**順位の問題ではなく、title/description の差別化問題が支配的**。
    - 候補 3, 5 は seo_title が **DB で空** → 設定するだけで CTR 0% → 5-10% の可能性大
    - 候補 1, 2, 4 は設定済だが訴求が弱い → 1 位県名・具体値リライト

  - **B1 + B3 のマージ**: コンテンツ加筆 (B1) と CTR リライト (B3) を分けるより、**5 件の seo_title / seo_description を一括再設計**するのが最小コスト最大効果。実装は DB UPDATE → `/sync-remote-d1` のみ（middleware / sitemap には触れない = PHASE-9 計測を汚さない）。

  - **次の Todo**: B1+B3 統合 として、5 件の seo_title / seo_description を DB に設定 + 反映。

### [PHASE-10] (B1+B3) トップ 5 SEO リライト本番反映

- **デプロイ日**: 2026-04-27 / Time Travel ブックマーク (sync 直前): `00003fdf-00000000-0000505a-dc965e7c2e8c9f96700d7a4586abce81`

- **対象 4 行** (5 候補のうち #4 fertility-rate-prefecture-gap は既存最適でリライト不要):
  1. ranking_items / starting-salary-highschool (Imp 59, Pos 6.9-9.0): seo_title リライト「【2023年】高卒初任給ランキング47都道府県｜1位 三重 20.8万円・47位 沖縄 16.5万円」
  2. ranking_items / inpatient-rate-per-100k (Imp 29, Pos 4.5-5.3): seo_title 新規設定「【2023年】入院受療率ランキング47都道府県｜1位 高知 1,785人・47位 神奈川 665人 (10万人あたり)」
  3. ranking_items / roadside-station-count (Imp 14, Pos 11.2): seo_title 新規設定「道の駅 数ランキング47都道府県｜1位 北海道 110か所・47位 東京 2か所 (2018年)」
  4. articles / health-life-expectancy-structure (Imp 104, Pos 12.0): seo_title リライト「【2023年】健康寿命ランキング47都道府県｜1位 大分県・47位 岩手県・差2.33歳」

- **共通設計原則**: 1 位県名・47 位県名・年度・具体値（数値+単位）・「47都道府県」キーワードを必ず含める。これにより「健康寿命ランキング 都 道府県 2023」のような具体的検索意図に直接マッチ + SERP 表示時に数値が目を引く

- **想定効果**: 4 件 × 平均 Imp 50 × CTR 改善 0% → 5% = +10 Click/月（短期、Google 再クロール後）。長期的には CTR 5-15% で +30-50 Click/月。
  根拠: 順位 4-12 位の標準 CTR は 1-15% (Advanced Web Ranking 2024 等の業界統計)。現状 0% は title が検索意図と乖離 or 訴求不足のシグナル

- **検証コマンド**:
  ```bash
  # 現値確認 (R2 item.json の seoTitle。完全DBレス。旧 D1 indicators / 本番 D1 は廃止)
  for key in starting-salary-highschool inpatient-rate-per-100k roadside-station-count; do
    echo "$key: $(curl -s "https://storage.stats47.jp/app/ranking/$key/item.json" | jq -r '.item.seoTitle')"
  done
  
  # 本番 origin の <title> 確認 (Googlebot UA)
  for url in https://stats47.jp/ranking/inpatient-rate-per-100k \
            https://stats47.jp/ranking/roadside-station-count \
            https://stats47.jp/ranking/starting-salary-highschool \
            https://stats47.jp/blog/health-life-expectancy-structure; do
    echo "=== $url ==="
    curl -s -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" "$url" | grep -oE '<title>[^<]+</title>' | head -1
  done
  
  # 5/2 (W18) と 5/9 (W19) で当該クエリの CTR 推移を再測定
  /fetch-gsc-data last28d query
  ```

- **実測 (before, 2026-04-27 baseline、UPDATE 直前)**:
  - 本番 D1: ranking_items 2 件で seo_title NULL、1 件で「高卒初任給ランキング 都道府県別【2023年｜47都道府県比較】」(具体値なし)、articles 1 件で「都道府県別 健康寿命ランキング｜寿命は延びたが不健康期間も延びた」(年度・具体値なし)
  - GSC W17: 4 候補すべて CTR 0%、合計 Imp 206
    取得: `.claude/state/metrics/gsc/page2-targets-2026-W17.csv` / `page2-url-aggregated-2026-W17.csv`

- **実測 (after, 2026-04-27 デプロイ直後)**:
  - 本番 D1: 4 行すべて新 seo_title が rows_written=1 で UPDATE 成功
  - 本番 origin: 4 URL すべて新 `<title>` を即時返却（ISR キャッシュをすり抜け、revalidate 発動）
  - 完全な検証ログ: 本ファイルの直前のコマンド出力 + 上記 Time Travel ブックマーク

- **判定**: effect/pending [根拠: デプロイ直後、Google 再クロール待ち]
  - 早期警戒: 5/2 (W18) で当該 4 URL の CTR が依然として 0% なら title が SERP に反映されていない可能性。Google Search Console URL Inspection で再クロールリクエスト
  - 5/2 cutoff 目標: 4 URL 合計 Click +5（1 件あたり 1 click 以上）
  - 5/9 cutoff 目標: 4 URL 合計 Click +10、CTR 平均 5% 以上

- **未確定 / 仮説**:
  - **[仮説]** 1 位県名と具体値を入れた title が CTR を 0% → 5%+ に改善する
    検証: 上記 5/2 / 5/9 GSC スナップショット
    検証期日: 2026-05-09
    期日後判定: 4 URL の CTR 平均 ≥ 3% で仮説支持、< 1% で仮説棄却（その場合は別の要因 — 順位低下や検索意図の不一致）

- **PHASE-9 単一変数効果計測との分離**:
  - 本施策は middleware / sitemap / canonical には触れていない（DB UPDATE のみ）
  - PHASE-9 effect 判定（5/9）における登録ページ数・未登録件数の変化には影響しない
  - title/description リライトは「既存登録済 URL の CTR 改善」が目的のため、PHASE-9 (インデックス覆瀾改善) と独立に評価可能

### [PHASE-10] (B2-1) 新規記事追加: 病床利用率マップ

- **デプロイ日**: 2026-04-27 / Time Travel ブックマーク (sync 直前): `00003fe2-00000000-0000505a-2b5f5eb2f957adf1d3c3be42e22c88ed`
- **slug**: `hospital-bed-utilization-map`
- **公開 URL**: https://stats47.jp/blog/hospital-bed-utilization-map
- **公開フロー**: ローカル draft → publish-article → sync-articles (ローカル D1) → wrangler r2 object put × 6 ファイル → wrangler d1 execute INSERT (本番 D1) → 本番 origin で HTTP 200 確認

- **記事構成**:
  - title: 「病床は埋まっているか? 47都道府県」
  - seo_title: 「47都道府県の病床利用率ランキング2023｜佐賀81.5%・福島64.9%で16.6pt差」
  - チャート 4 個 (タイルマップ / 上位下位 bar / 受療率散布図 / 医師数散布図)
  - 内部リンク: 4 ranking ページ + 2 既存ブログ記事

- **想定効果** (3 ヶ月):
  - GSC 既存クエリ「一般病床の病床利用率が最も高い都道府県」(4 表現で計 Imp 284 / 月) の受け皿として確実な Click 化
  - 期待 Click +30-50/月 (CTR 5-10% 仮定)
  - 関連クエリ拡大による Imp +200-400/月
  - 既存 `/ranking/inpatient-rate-per-100k` (B1+B3 強化済) への内部リンクで相乗効果

- **検証コマンド**:
  ```bash
  curl -s -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" \
    https://stats47.jp/blog/hospital-bed-utilization-map | grep -oE '<title>[^<]+</title>' | head -1
  
  # 5/2 (W18) と 5/9 (W19) で当該記事の Imp / Click を再測定
  /fetch-gsc-data last28d page
  ```

- **判定**: effect/pending [根拠: 公開直後、Google クロール待ち]
  - 5/2 cutoff 目標: ページ単位 Imp > 10 (Google が認識)
  - 5/9 cutoff 目標: ページ単位 Click > 5、関連クエリ群 (病床利用率系) 合計 Imp > 350

- **B2 残タスク** (W18 以降に着手検討):
  - B2-2: 食卓マップ (豆腐/焼酎/昆布) 記事
  - B2-3: 県債 × 所得分析記事

### [PHASE-10] (B2-2) 新規記事追加: 食卓マップ (豆腐・焼酎・昆布)

- **デプロイ日**: 2026-04-27
- **slug**: `food-trio-prefecture-map`
- **公開 URL**: https://stats47.jp/blog/food-trio-prefecture-map
- **対象クエリ**: 豆腐 +500% / 焼酎 +400% / 昆布 +160% (前期比、GSC W17)
- **想定効果** (3 ヶ月): 食材消費系クエリのインデックス受け皿として +50-150 Click/月
- **独自切り口**: 3 食材の地域パターン比較 + 「宮城が豆腐 1 位で焼酎 47 位」「北海道は昆布産地なのに消費 46 位」「京都の昆布消費 45 位 = 質的消費」など意外性で訴求
- **判定**: effect/pending [根拠: 公開直後、Google クロール待ち]

### [PHASE-10] (B2-3) 新規記事追加: 県債は誰が返す?

- **デプロイ日**: 2026-04-27
- **slug**: `prefectural-debt-future-burden`
- **公開 URL**: https://stats47.jp/blog/prefectural-debt-future-burden
- **対象クエリ**: 県債 +175% / 地方債 +175% / 所得 都道府県 +160% (前期比、GSC W17)
- **想定効果** (3 ヶ月): 地方財政・人口構造クエリで +30-100 Click/月
- **独自切り口**: 既存記事 `local-government-debt-burden` (歳入比ベース) と被らない **「将来負担スコア = 県債歳入比 × 高齢化率 ÷ 現役世代比率」** という独自指標で世代間負担を可視化。秋田 148.3 vs 東京 14.1 で 10 倍超の差
- **判定**: effect/pending [根拠: 公開直後、Google クロール待ち]

### [PHASE-10] B2 サマリー (2026-04-27 完了)

新規記事 3 本を 1 日で公開完了。GSC で急上昇している 3 つのクエリ群（医療需給 / 食材消費 / 地方財政）の受け皿を確立した:

| 記事 | 想定 Click 増/月 | 想定 Imp 増/月 |
|---|---|---|
| /blog/hospital-bed-utilization-map | +30-50 | +200-400 |
| /blog/food-trio-prefecture-map | +20-50 | +100-200 |
| /blog/prefectural-debt-future-burden | +15-30 | +50-150 |
| **合計** | **+65-130/月** | **+350-750/月** |

5/2 (W18) と 5/9 (W19) の GSC snapshot で実測予定。あわせて、これらの記事は B1+B3 で強化した既存 ranking ページへの内部リンクハブとして機能し、相乗効果が期待できる。

- **2026-04-27 sitemap audit (B1+B3 並行調査)**:
  - 実装ファイル: `apps/web/src/app/sitemap.ts` + `apps/web/src/app/sitemap.xml/route.ts`
  - 実 sitemap 確認 (curl): 各 segment の URL 件数
    - 0 (static): 8 / 1 (themes): 17 / 2 (areas): 141 / 3 (ranking): 338 / 4 (blog): 121 / 5 (categories): 17 / 6 (surveys): 42 / **7 (tags): 0**
  - **🔴 発見 1: tags segment 0 件**
    - 期待値: ローカル D1 で `count(*) >= 5` のタグが 8 件 (regional-disparity, declining-birthrate 等)
    - 実 sitemap: 0 URL
    - 推定原因: `sitemap.ts:225-227` の `catch {}` が D1 アクセスエラーを握りつぶして空配列で fallback。エラーログなしのため真因不明
    - 修正案 (PHASE-11-1): `catch (e) { console.error('sitemap segment failed', e); return []; }` で観測性向上 → 本番デプロイ後 Cloudflare Pages logs で真因特定
    - 影響: 5+ 記事のタグ 8 件が Google にクロールされない（小規模だが取りこぼし）
  - **🟡 発見 2: lastmod が blog 以外なし**
    - PHASE-9 で「bulk timestamp 同一値で Google が無視」を回避するため意図的削除
    - 副作用: ranking が新年度データに更新されても Google に通知できない
    - 改善案 (PHASE-11-2): `ranking_data.max(updated_at) by ranking_key` を引いて URL ごとに lastmod 設定
  - **🟡 発見 3: INDEXABLE_RANKING_KEYS 338/1,920 = 17% のみ sitemap 入り**
    - 戦略判断による 80% 除外。残り 1,582 件は 410 で意図的に index 除外
    - 5/9 効果判定後に再選定するか継続するかは経営判断 (PHASE-11-3)
  - **5/9 まで sitemap には触らない方針** — PHASE-9 単一変数効果計測の独立性確保のため

### [INDEXING-AUTO-01] Indexing API による問題 URL 自動再送信 — RETIRED 2026-07-23

> **⚠️ RETIRED 2026-07-23**（準拠正典:
> `.claude/skills/analytics/search-growth/reference/platform-contract.md`）: Google Indexing API の公式対象は
> JobPosting または BroadcastEvent を含む VideoObject ページのみ
> (https://developers.google.com/search/apis/indexing-api/v3/quickstart、アクセス日 2026-07-23。
> "can only be used to crawl pages with either job posting or broadcast event markup")。
> 下記 2026-06-06 時点の「汎用ページも URL_UPDATED で再クロール促進は可能」は **公式仕様の誤読** であり訂正する。
> 通常ページ (ranking/area/theme/blog/410) への送信を停止し、sitemap/内部リンク/canonical/content 修正 +
> URL Inspection 観測 (observe-after-fix) へ移行した。cron `gsc-auto-resubmit-daily.yml` は schedule 削除・
> retired stub 化、`auto-resubmit.mjs`/`submit-cities-indexing.mjs` は publish path 撤去済。
> **過去の送信ログ (下記実績・`resubmit-history.json`) は監査証拠として保持する (削除しない)。**

以下は退役前の履歴 (証拠として保持):

- **デプロイ日**: 2026-05-23 (初回送信), 2026-06-06 (全 CSV 集約修正)
- **想定効果 (当時・仕様誤読を含む)**: 「クロール済み - インデックス未登録」の URL が Indexing API `URL_UPDATED` で再クロール → インデックス率向上。200 URL/day 上限で段階的に改善。~~汎用ページも `URL_UPDATED` で再クロール促進は可能~~ ← **誤り (上記 RETIRED 注記で訂正)**。効果は補助的。
- **自動化**: `.github/workflows/gsc-auto-resubmit-daily.yml` (毎日 JST 06:30 = UTC 21:30)
- **スクリプト**: `.claude/scripts/gsc/auto-resubmit.mjs --execute --max 200`
- **入力**: `.claude/state/metrics/gsc/coverage-drilldown/` 以下の全 CSV (indexed-submitted 除外)、7 日以内 dedup
- **実績 (2026-06-06 時点)**:
  - 総送信: 2,235 success / 386 error (うち quota 超過・resubmit 系)
  - 最終送信: 2026-06-06 JST 06:30 (200 URLs)
  - 現在のプール: 1,825 URLs (dedup 後、3,149 ユニーク URL 中)
- **2026-06-06 修正**: `findLatestCsv` (最新 1 件) → `findAllCsvs` (全 CSV 集約) に変更。W23 ドリルダウン (1 URL) 追加後に W22 unindexed-urls-combined.csv (3,140 URL) が無視される問題を修正。
- **検証コマンド**: `node .claude/scripts/gsc/auto-resubmit.mjs --dry-run`
- **実測**: effect/pending [送信済みだが Google インデックス反映を URL Inspection で未観測。検証期日: 2026-06-20、`node .claude/scripts/gsc/url-inspection-daily.cjs --limit 50` で coverageState 変化を確認]
- **未確定 / 仮説**:
  - **[仮説]** Indexing API 送信で 30 日以内に一部 URL の coverageState が「送信して登録されました」に遷移する。検証期日: 2026-06-20
  - **注意**: `redirect-urls.csv` (W19) も含まれているが、リダイレクト先の最終 URL は別途 sitemap に含まれているため送信は無害 (dedup で再送 7 日制限あり)。

### [COVERAGE-LOOP-01] GSC カバレッジ是正ループ構築 + 初回サイクル

- **構築日**: 2026-06-16 / 正典: `.claude/skills/analytics/gsc-coverage-remediation/SKILL.md` (旧 docs/02 doc 12 を 2026-07-12 統合) / スキル: `/gsc-coverage-remediation`
- **背景**: GSC「ページ」未登録 ~17,900 件 (登録済 ~2,600)。実 URL で精査すると **大半は意図的削除・旧URL・設計ブロックで是正対象外**。「sitemap が参照しているのに 404/soft404/5xx = 生きてるのに誤登録」だけが真の actionable と判明。これを週次で順次是正する閉ループを構築。
- **構築物**:
  - `ingest-gsc-export.py` — GSC UI export (cp932 zip) を正規化 → `coverage-drilldown/<週>/<category>-drilldown.csv` + `category-totals.json` + `coverage-trend.csv`
  - `build-coverage-queue.mjs` — actionable URL を本番 HTTP 実測 (Googlebot UA) → A/B 分類 → SSOT `.claude/state/gsc/coverage-remediation-queue.json` (状態保持) + `LATEST.md` + `coverage-totals-history.csv` + curated `coverage-live-resubmit-urls.csv`
  - `/gsc-coverage-remediation` skill — 取り込み→ビルド→content-check を gsc-analyst 委譲→記録→経過観測
  - **命名規約**: 生 drilldown は `-drilldown.csv` (auto-resubmit が拾わない)。live だけ curated `-urls.csv` に出す → INDEXING-AUTO-01 の「死んだ404を送信して quota 浪費」を構造的に回避 (上記 redirect-urls.csv 注意の再発防止)。
- **初回サイクル実測 (2026-06-16, week 2026-W25)**:
  - GSC 総件数: 404=8,378 / crawled-not-indexed=2,937 / robots=2,651 / noindex=1,434 / redirect=1,277 / soft404=383 / 5xx=200
  - 本番実測で actionable 追跡 1,583 URL → 要対応 **190 件**: resubmit 85 (404/5xx→現在200・例 `ranking/income-per-capita`/`birthrate-total`) / content-check 97 (soft404→現在200) / fix-5xx 1 (`/opengraph-image?…` 500) / verify-intent 7 (旧内部パス `/tmp/*.json`・`/.local/d1` 等、404維持が正)
  - curated 再送信 CSV 85 URL 出力済 (`coverage-drilldown/2026-W25/coverage-live-resubmit-urls.csv`) → `gsc-auto-resubmit-daily.yml` が次回拾う
- **想定効果**: resubmit 85 件の indexed 化 + soft404 97 件のうち補強分。根拠: 全件 200 を本番実測済 (生存確認)。トレンドは登録済 1,371(5/05)→2,604(6/12) 回復・未登録 20,239(6/05)→17,893(6/12) 減少 (出典: GSC「ページ」推移 CSV `coverage-trend.csv`)
- **検証コマンド**: `python3 .claude/scripts/gsc/ingest-gsc-export.py && node .claude/scripts/gsc/build-coverage-queue.mjs` (次週 export 後) → `coverage-totals-history.csv` で 404/soft404 件数減・登録済増を確認 / 個別は `node .claude/scripts/gsc/url-inspection-daily.cjs --limit 50`
- **判定**: pending [構築完了・初回キュー生成済。effect は次週 export 後の件数差 + resubmit URL の coverageState 遷移を実測してから。検証期日: 2026-06-23]
- **未確定 / 仮説**:
  - **[仮説]** resubmit 85 件は既に 200 を返す生存ページなので、Indexing API 送信で 1-2 週内に coverageState が「送信して登録されました」へ遷移する。検証期日: 2026-06-23、`url-inspection-daily.cjs` で確認。期日後に遷移ゼロなら sitemap 未掲載を疑い `KNOWN_RANKING_KEYS`/sitemap 整合を確認 (`project_ranking_publish_pipeline_gap`)。
  - **[仮説]** soft404 97 件の一部は観測値が薄い (1年のみ等)。content-check (gsc-analyst) で R2 観測値の年数を確認し、thin なら補強 or noindex、十分なら resubmit 格上げ。

- **2026-06-16 content-check 実行結果 (soft404→現在200 の 97 件を gsc-analyst 2体で実データ判定)**:
  - **resubmit 6** (データ完備=Google の誤判定 → curated CSV に格上げ、85→91): `themes/labor-wages` (client-rendered chart で JS 未クロール) + ranking 5 (`other-charges-consumption-expenditure` 47pref/18yr・`nursery-teacher-annual-income` 47pref/13yr・`public-health-nurse-annual-income`・`high-school-teacher-annual-income` 各47pref/3yr・`barber-beautician-annual-income` 42pref/3yr、全て ai-content あり)
  - **deactivate 32** (★真の修正対象): `university-advancement`/`electricity-consumption`/`agricultural-output-city`/`ssdse-*` 系等 **32 ranking が 200 を返すのに `values.json` 404 = データ無しの空ページ**。`packages/data-configs/src/metrics/<key>.ts` に config も無く、`KNOWN_RANKING_KEYS` に残った orphan が空シェルを 200 描画している (`project_ranking_publish_pipeline_gap` の逆パターン)。→ KNOWN/sitemap から除去し 404/410 化 or noindex すべき (resubmit は禁物=空ページを送信してしまう)
  - **noindex 13**: city ページ 7 (`/areas/{pref}/cities/{city}` SSR本文 ~92字の空テンプレ) + `/search` 1 + 未公開 blog 5 (`migration-destination-ranking-factors` 等、200 で本文0=公開されたことがない) → robots noindex or 正しく 410
  - **enrich 46**: area×category 45 (`/areas/{pref}/labor-wages` 等、本文6870字が全県一致=全国チャート流用で県名のみ差。Google の near-duplicate 判定は正しい→県別データ補強まで indexing 不適) + 未公開だが md ありの blog 1 (`medical-access-regional-gap`)
  - **判定**: content-check 完了。verdict は SSOT (`coverage-remediation-queue.json` の `content_verdict`/`content_signal`) に永続化済 (build の HTTP 再分類で上書きされない)。resubmit 6 は次回 CI で送信。deactivate/noindex/enrich はコード/config 変更が要るため follow-up (下記)。
- **follow-up (COVERAGE-LOOP-01 から派生)**:
  1. **deactivate 32 → COVERAGE-DEACT-01 実装済 (2026-06-16)**: 根本原因は **stale ISR prerender** — 本 OpenNext 構成は revalidate が効かず、過去デプロイ時の prerender 200 が再デプロイまで配信される (`feedback_home_pure_ssg_r2_empty`、`x-nextjs-cache: STALE` で確認)。32 本は現在 config も R2 (all.json 2169/item.json/values.json) も無いのに stale 200 を返していた。→ `apps/web/src/config/gone-ranking-keys.ts` に 32 本追加 (middleware:72 `isGone`→410 で stale ページより前段で短絡)。KNOWN(2121)/sitemap には元々不在のため変更不要。GONE∩KNOWN=0 検証済・url-policy test 13/13 pass。**次デプロイで有効化** → 本番 410 を Googlebot UA で実測したら queue を done に。queue: content_verdict=deactivate / wave 2026-06-16-coverage-deact / status in-progress。
  2. **noindex 13** (未着手): city/search/未公開blog を noindex or 410。
  3. **enrich 46** (未着手): area×category の県別データ化 (全国テンプレ流用の解消)。情報設計 `docs/01_技術設計/03_情報設計.md` の area ページ責務と併せて判断。

- **2026-08-24 再監査・対策実装 (wave `2026-08-24-gsc-indexability`)**:
  - W32 GSC export 2,456 URL を Googlebot UA で再実測。HTTP 200 の374 URLは HTML の robots と not-found title も検査し、未修正の **200 soft-404 74件**（ranking 52 / blog 10 / city 12）を分離した。
  - ranking/blog の未登録 slug は middleware allowlist で 410、実在 city は親県解決を修正し、整備済み360市のみ index・その他は noindex。area×theme 29件は県固有の最新観測値を server HTML に追加。localhost で 410 / noindex / 固有本文を実測済み。
  - 監視誤差を是正: URL fragment を除去・重複排除、設定移設後0件になっていた KNOWN/GONE 読込先を修正、検索実績/是正キュー/既知/削除URLを日次ローテーション。sitemap・OGP・静的素材と正常noindexを設計どおりへ自動分類する。
  - queue は pending 419→170、in-progress 105、resolved-by-design 2,181。旧survey/内部資産404 14件は発生源修正済みとして resolved-by-design。**effect/pending** — deploy 後に74件の410/noindexと29件の固有本文を本番実測し、次週GSC export / URL Inspectionで減少を確認する。

- **2026-09-07 入力鮮度・自治体URL再監査**:
  - **GSCメッセージ根拠**: 2026-09-03のDataset警告は重大=`description`欠落、推奨=`license` / `distribution.contentUrl`欠落の3件で、今回の構造化データ補完と一致。2026-09-07のsitemap警告はrobots blockedで、sitemap絞り込み132件の例はすべて旧city URL、最終クロールは2026-04〜05。現行robotsは2026-05-23からcityを許可済みのため、過去シグナルの再クロール待ちと判定しrobotsを緩和しない。旧city-categoryは今回sitemapから除外・親profileへ301する。
  - **原因の実証**: `.claude/state/gsc/coverage-remediation-queue.json` は `week=2026-W32`、元データの `category-totals.json` は `date=2026-08-06` なのに、2026-09-06の週次runで `generated_at=2026-09-06` へ更新されていた。検索成長側はこの生成日を鮮度として読んでいたため、5週古いUI母集団を利用可能と判定した。
  - **実装**: 元観測日と週齢を`source_observed_at` / `source_age_weeks`として保存し、同週または1週前だけを通常buildで許容する。2週以上古い入力、未来週、保存週と観測日の不一致は停止し、週次workflowの`coverage-alert`へ接続した。移行前キューも`week`の週末を観測日として復元し、`generated_at`へ戻らない。HTTP再実測がfreshでもUI coverageがstaleならsource全体をpartial/staleにする。市区町村カテゴリ720 URLはsitemapから除外し、既知カテゴリは親プロフィールへ301、未知カテゴリは410。自治体ランキングのDataset JSON-LDはdescription・canonical・license・contentUrl等を補完した。
  - **ローカル実測**: `node .claude/scripts/gsc/build-coverage-queue.mjs --no-probe` はW32を「5週古い」としてexit 1、`--next 1`は既存キューの読み取りを継続。検索成長テスト75件、GSC/運用テスト32件、web対象テスト48件、web type-check・ESLint・production buildは合格（2026-09-07）。production build中のR2/font取得は社内proxy証明書で失敗したが既存fallbackで完走した。
  - **baseline / 最新実測**: UI export W32（2026-08-06）= 404 8,110 / soft404 407 / 5xx 49 / crawled-not-indexed 3,352。W36（最終更新2026-09-04）= 404 12,367 / soft404 450 / 5xx 18 / crawled-not-indexed 2,697 / discovered-not-indexed 692 / 登録済み5,095 / 未登録23,609。履歴はW25/W32/W36の3点になった。W36の詳細3,147 URLを全件HTTP実測し、現在200のobserve-after-fix 789、現在404で設計どおりのsurvey 4、content-check 11（うち市区町村カテゴリ5）、既存enrich 23へ分類した。
  - **現在**: 最新入力は`source_observed_at=2026-09-04` / `source_age_weeks=1`で検索成長パイプラインもfresh。2026-09-07にPR #939（main `5d05cd6e1`）で本番反映し、PR CI / Cloudflare deploy / post-deploy smoke / R2 ISR GC / CDN全体パージはすべて成功した。Googlebot UAで旧市区町村カテゴリsoft404 5件=全件301、親プロフィール=200、未知カテゴリ=410 + noindex、sitemap内の旧カテゴリ=0件 / 市区町村プロフィール=360件を実測。自治体Datasetも`description` / `license` / `distribution.contentUrl`を本番HTMLで確認した。判定は **effect/pending**、観測残は`.claude/todo/improvements.md`の`COVERAGE-LOOP-01`を正典とする。
  - **追加是正**: 通常上限2,500件では647件を未実測にしたため、actionable 5カテゴリ（各最大1,000件）を全件確認できる既定5,000件へ引き上げた。
  - **検証期日 / 次**: 2026-09-14の次回exportで市区町村カテゴリsoft404 5→0と全体差分を判定する。デプロイ後28日で5→0にならない場合は、代表URLの`coverageState` / `lastCrawlTime` / Google選択canonicalをURL Inspection APIで取得し、再クロール未到達とURL信号不一致を分ける。

### [PHASE-9-FOLLOWUP] Cloudflare token 集約 + Smoke Test cascade fix

- **対応日**: 2026-04-26 / コミット: `e97b6db7`
- **内容**:
  - Cloudflare API token を「stats47」1 個に集約（D1 Edit + R2 Storage Edit + Pages Edit + Account Settings Read）
  - 旧 token 7 個を Cloudflare ダッシュボードから削除
  - GitHub Actions の PR 作成 permission を有効化（`gh api -X PUT /repos/.../actions/permissions/workflow`）
  - Phase 9 デプロイで smoke-test の `/areas/01000/landweather` 200 期待が 410 仕様と矛盾し失敗 → smoke-test を 410 期待に修正 + `population` ケース新設

- **教訓**: middleware 仕様変更時は **post-deploy smoke test を事前更新** すること（→ knowledge 記録: 「Phase 9 deploy が smoke-test を破壊した cascade」）

## [TRIAGE-2026-09-07] Due 超過施策の実測確定 (improvement-triage)

- **RANKING-KEYS-SYNC-01 → 解消済み確定**: `d938d04cf` (KNOWN キー生成の一時障害是正) と
  `cb117c110` (2026-08-18・PR 作成ガードの `gh pr view` CLOSED 誤判定是正) の両修正後、
  2026-08-31 に実走した sync が `ea50d06f6` (「新規 ranking キーと 4 調査を KNOWN/SITEMAP へ同期」)
  として実際に commit・PR 化・merge されたことを `git log` で確認 (PR #866/#821 系列)。
  是正後スクリプトが正しい差分を出し PR が実際に作られる、という残件の完了条件を満たした。

- **BLOG-QUEUE-TRACK-01 → 解消済み確定**: `.claude/state/blog/topic-queue.json`
  (2026-09-06 生成) を実測すると `summary.inProgress: 0` で、報告されていた「2 件が
  in-progress のまま公開済」という状態ずれは現状存在しない (`done: 81` / `pending: 94`)。
  topic-queue は実行のたびに公開状態から再構築される設計のため、今回の drift は解消済みと確定する。

- **BLOG-WAVE-2026-07-09-MANUAL → effect/none 確定**: `farmland-crisis-abandoned-land` の
  wave_id が `auto-brushup-history.json` に未登録のため `measure-gsc-impact.mjs --wave
  2026-07-09-manual` は `wave が履歴に無い` で自動判定不能。remediation コミット (`36c60f8db`、
  2026-07-09) を挟む GSC snapshot を手動突合すると、直前 2 週 (W27: 53 clicks/751 imp/CTR 10.06%/
  pos 6.43、W28: 61 clicks/664 imp/CTR 9.19%/pos 6.28) に対し直近 4 週 (W33: 19/421/4.51%/7.24、
  W34: 19/498/3.82%/7.08、W35: 27/573/4.71%/7.09、W36: 33/729/4.53%/6.72) は
  clicks で約 -46%〜-69%、CTR で約半減という一貫した下落を示す。同期間サイト全体の clicks は
  `.claude/state/metrics/gsc/history.csv` で W27 2,244 → W36 6,053 (+170%) と大幅成長しており、
  対象記事のみが成長トレンドに反して劣化している。他の brushup wave (05-25-auto/05-29-auto) を
  effect/none と確定した際と同じ「サイト全体成長下での対象記事のみの減少」パターンに一致するため、
  この行は effect/none として確定する。**副次課題**: wave_id 登録漏れ (是正コミットが
  remediation-queue.json だけを更新し auto-brushup-history.json に書かなかった) が再発しており、
  今後の brushup では両方の更新を確認すること。

- **RANKING-CTR-01 → 判定確定 (2026-08-21 分析の追認とクローズ)**: 上記 §RANKING-CTR-01
  (2026-08-21) の実測で「4 週スパンでは CTR は落ちていない (W29 3.02% → W33 3.26%、+0.24pp)」
  ことが既に確定しており、当該行が前提としていた「露出は伸びたのにクリックが伸びない」は
  4 週スパンでは成立しないことを確認済み。CTR 改修を全面展開する根拠は無いとの結論のまま
  2026-09-07 まで進捗が動いていないため、この投資判断としては effect/none 相当でクローズする。
  同エントリが特定した狭い問題 (最新週増分の質・areas市区町村/category/themesのクリック希薄化) は
  独立した継続監視事項として残し、必要なら新規エントリで追跡する。

### [COVERAGE-LOOP-01] 旧市区町村カテゴリsoft404是正の検証完了 (2026-09-24)

- **デプロイ日**: 2026-09-07 (PR #939、main `5d05cd6e1`)
- **検証対象**: `.claude/todo/improvements.md` の `COVERAGE-LOOP-01` に書かれた検証条件「次回exportで市区町村5→0と全体差分を判定する」(期日 2026-09-14)
- **検証コマンド**: `rg '"action": "content-check"' -B10 .claude/state/gsc/coverage-remediation-queue.json`（現在のcontent-check対象URL一覧を確認） / `cat .claude/state/gsc/coverage-totals-history.csv`（soft-404総数の週次推移を確認）
- **実測 (2026-09-24、対象exportの観測日は2026-09-20 = W38)**: `coverage-totals-history.csv` のsoft-404はW36(2026-09-04) 450件 → W38(2026-09-20) 445件 (Δ-5)。`coverage-remediation-queue.json` のcontent-check対象URLはW36時点で11件（うち旧市区町村カテゴリ5件、本ログの2026-09-07エントリに記載）だったが、W38時点では5件（`/areas/17000/safety`、`/blog/apple-expenditure-ranking`、`/areas/24000/labor-mobility`、`/areas/33000/fishery-marine`、`/tag/製造業`）に減り、このいずれも旧市区町村カテゴリのURLではない。旧市区町村カテゴリのsoft-404は1件も残っていない。全体soft-404の減少数(-5)と旧市区町村カテゴリの消失件数(5件)が一致している。
- **判定**: 行に書かれた検証条件を実測が満たした。旧市区町村カテゴリsoft-404の5→0を確認し、全体soft-404の差分もこれと整合する。`.claude/todo/improvements.md` の `COVERAGE-LOOP-01` 行を削除する。
- **未確定 / 仮説**: この是正がクリック数・表示回数の増加そのものに寄与したかは別軸であり、gsc-blog-wave以外のGSC施策(本施策を含む)はまだ閾値エンジンの判定対象外（`[gsc-page:]` 等の目印が未設定のため）。COVERAGE-LOOP-01はcoverage是正の技術的な完了確認であり、effect/* ラベルは付与しない。

### [SEARCH-GROWTH-CYCLE-01] 効果判定エンジン適用不可のためクローズ (2026-09-26)

- **対象**: `.claude/todo/improvements.md` の `SEARCH-GROWTH-CYCLE-01` (finalized 7日でKPI判定・rolling 28日で候補発見・週1〜2件採択の運用サイクル)
- **判定不能の理由 (effect/* を付けず行削除)**: 本行が測っているのは「候補の週次採択件数」というオーナー承認の運用cadenceであり、`.claude/scripts/lib/effect-verdict/` に登録済みの3 adapter (gsc-blog-wave / adsense / gsc-improvements) はいずれも単一ページまたはURL prefixのGSC clicks差分を判定する設計 (`gsc-improvements-adapter.mjs`は`[gsc-page:]`prefix必須)。承認件数はページ単位のGSC実測ではないため、この行に`[gsc-page:]`や`[target:]`を付けても`extractGscPages`の対象にならず、engineが未来永劫`skipped`にすらならず「対象外」のまま放置される。
- **決着**: 効果判定バックログ (improvements.md) からは削除する。運用cadence自体の追跡は既に `weekly.md` / `monthly.md` (2026-09-06時点で「候補3件が承認待ち」の記載あり) で継続しており、二重管理にしない。
- **再開条件**: オーナー承認が進み週次採択が始まった後、`search_growth_status` / `search_growth_measure` (seo-observability) の実測で個別採択施策がページ単位のGSC効果を持つ場合は、その施策単位で新規に`[gsc-page:]`付き行をimprovements.mdへ起票する。

### [BLOG-SEO-PACE-01] 効果判定対象外 (プロセス規律違反) としてクローズ (2026-09-26)

- **対象**: `.claude/todo/improvements.md` の `BLOG-SEO-PACE-01` (月15〜20本上限内での需要確認済み候補の小バッチ公開)
- **判定不能の理由**: 2026-09-07実測で確認された事実は「月85本公開という上限運用の規律違反」であり、GSC clicks/impressionsのbefore/after比較で判定する効果ではない。是正すべきは公開ペースの実行統制であって、ページ単位のGSC効果ではないため、本エンジンの`[gsc-page:]`+`デプロイ済`+`[target:]`の3点セットが原理的に成立しない (どのページ・どの日のデプロイを指すか対応が無い)。
- **決着**: improvements.mdから削除する。行が既に指摘していたとおり、月次配分の再設計と実行統制はstrategy-advisorの月次計画 (`.claude/todo/monthly.md`) の担当範囲であり、improvement-triageのeffect判定バックログには残さない。
- **再開条件**: 公開ペースの規律が守られるようになった後、特定バッチ (型ポートフォリオ・topic-queue起点) の記事群がGSC表示を得たかは既存の`BLOG-SEO-TYPES-01`/`BLOG-SEO-QUEUE-01`が引き続き追跡する (重複起票しない)。

### [SITE-LINKROT-01] BLOG-LINKROT-01への統合によりクローズ (2026-09-26)

- **対象**: `.claude/todo/improvements.md` の `SITE-LINKROT-01`
- **統合理由**: 2026-09-07実測の内容が `BLOG-LINKROT-01` と同一の `.claude/state/site/link-audit.json` (2026-09-05生成、壊れリンク6件) を参照する完全な重複行だった (行内に「同上」と明記)。片方だけを更新すると台帳がドリフトするため、`BLOG-LINKROT-01` 側に一本化する。
- **決着**: improvements.mdから本行を削除。以後の壊れリンク是正判定・目印付与 (`[gsc-page:]`等) は `BLOG-LINKROT-01` に記録する。

## 地方債記事と既存財政商品導線の修正（2026-10-02、FUNNEL-CTA-01関連）

対象は `/blog/local-government-debt-burden` と `/products/data-p-04`、`/products/kindle-k-s1-06`。地方債現在高の分母を歳出決算総額に訂正し、2022年度・都道府県財政・ストック対フローを明示。既存の `TrackedProductLink` と計測先を再利用する。Office実機互換性や現在販売版v2の検証完了は主張しない。公開日2026-10-02。商品導線はPR #1062、main `cdc043a1713bf6a56954d3ba6d08f27036c58ef0`（12:23:06Z merge）。記事修正版はdevelop `8208ab283d47e41c7d851cbff3241ee0ea510e9d`、公開run37007325517 SUCCESS。ISRを更新する同一mainコードの再deploy run37007676597 SUCCESS。12:42:56Zの本番3URL×desktop/mobile確認は全6ケースPASS（本文、metadata/JSONLD、canonical、商品リンク、価格/販売先、Office未確認表示、横幅390px）。初回post-deploy smoke37007434638はhealth11/11・Playwright48 PASS。

比較窓は2026-09-04〜10-01（before）と2026-10-03〜10-30（after）。公開日10-02を除く直前28日と直後28日。両窓は重ねず、GSC確定値の反映を3日以上待つ。GSCはcanonical URLを固定し、fragment行を除いてclicks・impressions・CTR・positionを国とdevice別に取得する。GA4はJapan/organicの対象landing sessions、engaged sessions、商品ページ遷移session数と率、既存product_clickの内訳を同じ期間条件で取得する。外部販売リンクclickを購入と扱わず、Coconala/KDPの実購入件数・売上は別途オーナー提供の実データで確認する。新しいイベント・外部送信先・カスタムディメンションは追加しない。

既存W39 GSCは2026-08-28〜09-24のrolling28日で461click/3,863impression、CTR11.93%、平均position4.78。既存GA4の2026-08-30〜09-26ではJapanの対象landing610sessions、494engaged sessions、file_download2events。窓とチャネルが一致しないため今回のbeforeには流用しない。購入、導線別率、公開後値は欠測。必要項目未取得や標本不足なら判定不能とする。CTR変化はpositionとquery構成の変化を併記し、順位変動・季節性・同時施策を因果効果から区別する。28日後、実購入と記事→商品の率をbeforeと比較し、増加・減少・判定不能を報告し、数値閾値を後付けしない。

### [SURVEY-LINKAGE-02] 未分類241件の回収が完了したため行を削除 (2026-10-04)

- 判定: 行に書かれた完了条件「未分類241件のうち、provenance辞書で確実に回収できる50 statsDataIdを追加する」を、保存済みの監査値が満たしている。unresolvedは0件で、目標の50件を上回る。
- 根拠データ: `.claude/state/surveys/portfolio.json` の `linkage` (auditedAt 2026-09-27) は metrics 2563 / resolved 2476 / unresolved 0 / coveragePct 100 / uncoveredStatsDataIds 0 / orphanSurveys 0 / badOverrides 0。2026-09-06監査では unresolved 214 (当初241から27件回収済) だった。2026-09-06から2026-09-27の3週間で残り214件が0件になった。
- 未確認の点: これは保存済みの監査結果を読んだ判定で、09-07〜09-27の個別の回収コミットは確認していない。metrics 2563 と resolved 2476 の差 87件が、unresolved に数えられていない理由も未確認。検索クリックへの効果は別軸の話で、effect/* ラベルは付けない。
- 再現コマンド: `node -e "console.log(JSON.parse(require('fs').readFileSync('.claude/state/surveys/portfolio.json','utf8')).linkage)"` (保存値の表示)。再監査は skill `/audit-survey-linkage`。


### [GSC-GEO-DATASET-20261017] Geoの404・入れ子Dataset説明の本番是正

- **本番反映**: 2026-10-17 JST、PR [#1140](https://github.com/uruhayato373/stats47/pull/1140)、main `dce97072cc5d8ad4b071719ef9650524087170bc`。release CI [38974174532](https://github.com/uruhayato373/stats47/actions/runs/38974174532)、deploy [38975435527](https://github.com/uruhayato373/stats47/actions/runs/38975435527)、post-deploy smoke [38977124768](https://github.com/uruhayato373/stats47/actions/runs/38977124768) は成功。
- **技術的な結果**: 本番21チェック通過。Geo全7分析とsitemapが一致し、土砂災害ページは通常/Googlebotとも404→200、canonical正常・noindexなし。県別閲覧と代表4artifactのSHA・bytesがmanifestと一致。Datasetは実際のGSC例6ページ×通常/Googlebotで親・入れ子の説明文を検査し通過。全47県artifactの全数監査ではない。
- **Googleで確認した結果**: Geo公開URLテストは取得成功・登録可能、登録リクエスト受理済み。Dataset description長さ不正775件・欠落83件は両方10-17に「検証: 開始」。Googleの保存済み404・件数の更新、インデックス登録、検証完了は未確認。effect/*は付けない。
- **証拠 / 再確認**: `data/gsc/ui-audits/2026-10-17-remediation.json#productionRelease`。公開gateは `bash .github/scripts/smoke-test-routes.sh https://stats47.jp` と `bash .github/scripts/check-sitemap-index.sh https://stats47.jp`。
- **残件**: 10-23のGSC検証結果と出典別creator/license（各1,092件の推奨警告）は `GSC-DATASET-NESTED-SCHEMA-01` で追跡。標準deployのメタデータ生成・publishを除き、Geoデータ再計算や手動R2変更は実施していない。
- **テストの留保**: post-deployはhealth11/11、Playwright45 passed + 3 flaky（初回main boundingBox null、retry #1で全件成功）、warm-cache28/28。原因は未確定のため `CI-SMOKE-BOUNDING-BOX-01` へ起票。CI成功を初回全件成功とは扱わない。


### [GSC-COVERAGE-DEPLOY-01] 残り4ページの通常登録リクエスト受理（2026-10-17）

- 本番200・自己canonical・index可と、県ごとの本文・数値をPlaywrightで確認。最新日次Inspection（10-16）は4件ともNEUTRAL、直前のGSC画面も未登録soft404で、登録済みURLへの再送はしていない。
- 栃木local-finance、静岡/茨城/福井labor-wagesは各1回の通常リクエストで「URLを優先クロールキューに追加」を確認。前日11件と合わせ15/15受付、未送信0件。gsc-4のみPAUSEDへ変更。専用Chrome・一時profile・google-admin lockは終了時に清掃。
- 受理は登録完了ではない。10-23に修正後lastCrawlTime・登録を確認し、カードは進行中のまま。effect判定なし。証拠: `data/gsc/ui-audits/2026-10-16-remediation.json#release`。


### [SEO-TITLE-CTR-EFFECT-01] 検索 title を変えた 10 ページの効果観測を登録 (2026-10-20)

- **デプロイ日**: 2026-10-20 (JST)。ranking 2 本 (`/ranking/public-phone-count`・`/ranking/total-fertility-rate`) と blog 4 本 (公衆電話・道の駅・高校2年男子身長・健康寿命) は PR #1161 (2026-10-19T20:34Z)。blog 4 本 (住みやすい県・自動車産業・米作・降水) は PR #1162 (2026-10-20T04:57Z)。変更内容の経緯は backlog `SEO-CTR-CANDIDATES-01` の 2026-10-20 の 3 つの記録。
- **本番確認**: 2026-10-20 に Googlebot UA で `curl -s -A 'Mozilla/5.0 (compatible; Googlebot/2.1)' https://stats47.jp<path> | grep -oE '<title>[^<]+</title>'` を 10 ページ全件に実行し、全件が新案の title だった。
- **baseline (GSC 2026-W41 rolling28d 2026-09-11〜10-08、`data/gsc/snapshots/2026-W41/pages.csv` の fragment 無し行)**:

  | path | clicks | imp | CTR | position |
  |---|---|---|---|---|
  | /ranking/public-phone-count | 18 | 6,622 | 0.27% | 6.47 |
  | /ranking/total-fertility-rate | 0 | 99 | 0.00% | 12.62 |
  | /blog/public-phone-count | 13 | 4,682 | 0.28% | 7.93 |
  | /blog/roadside-station-count-prefecture-gap | 17 | 8,407 | 0.20% | 8.65 |
  | /blog/avg-height-high-school-2nd-male | 37 | 5,764 | 0.64% | 7.51 |
  | /blog/health-life-expectancy-structure | 42 | 3,374 | 1.24% | 6.48 |
  | /blog/livable-prefecture-composite-ranking | 187 | 8,214 | 2.28% | 6.67 |
  | /blog/automotive-industry-transformation-map | 214 | 6,428 | 3.33% | 5.43 |
  | /blog/rice-harvest-volume-prefecture-gap | 105 | 6,091 | 1.72% | 6.90 |
  | /blog/precipitation-snow-regional-gap | 68 | 5,367 | 1.27% | 6.89 |
  | 合計 | 701 | 55,048 | 1.27% | — |

  `[gsc-page:]` は前方一致なので、`/ranking/public-phone-count-per-1000` (2 click / 431 imp)、`/blog/public-phone-count-gap` (1 / 17)、`/blog/avg-height-high-school-2nd-male-vs-*` 3 本 (5 / 153) が集計に混ざる (計 8 click / 601 imp、合計の約 1%)。before と after の両方に入るので比較は崩れないが、ページ別の値には含めていない。
- **対照群**: 同ファイルで `#`・`?` を含まない行のうち impressions 500 以上・position 4〜15、上の 10 ページを除いた 123 ページ = 6,051 clicks / 161,200 imp / CTR 3.75% (blog 73 ページ 3,445 / 99,861、ranking 46 ページ 2,211 / 56,036)。抽出: `data/gsc/snapshots/2026-W41/pages.csv` を読み、上の条件で絞る。観測時は同じ 123 URL を after 窓で集計し、search-growth で title を変えた URL (承認日が窓内) を除く。
- **想定効果**: 置かない [根拠が無い]。このログ内の前例は上向きでない: BLOG-WAVE-2026-05-25-auto は W21→W26 で clicks 127→94 (effect/none)、BLOG-CTR-05 は W22→W26 で 59→11 (effect/none、[仮説] query mix の変化)。一方、`SEO-TITLE-FIX-01` (/areas/ 群) は clicks 4→50 で effect/partial だが index 化との交絡があり単独寄与は分離できない。`PV-100K-LEVERS-01` の「CTR 2.4→4.0%」は目標値で、実測に基づく予測ではない。`[target:]` が無いので閾値エンジンは `insufficient-target` で effect/pending に留める。
- **検証コマンド**: ページごとに `node .claude/scripts/metrics/gsc-query.mjs --start 2026-10-21 --end 2026-11-17 --dims page --filter 'page*=<path>'` (取得は 2026-11-21 以降)。search-growth 側は `npm run search-growth:measure -- --candidate <ID>`。
- **観測期限と判定手順**: 2026-11-24。before (09-11〜10-08) と after (10-21〜11-17) はともに 28 日。10 ページ合計とページ別の CTR・position を対照群と並べ (差の差)、position が ±1 位を超えたページは CTR 比較から外す。`/ranking/total-fertility-rate` は baseline 99 imp で標本不足のため count のみ。clicks が baseline 比 -10% 以下 (`thresholds.mjs` adverse.relativeDrop) で対照群が同方向に動いていなければ title を戻す案を backlog へ。想定値が無いので effect/full・effect/partial は付けず、結果を本ログに実測として残して行を削除する。
- **search-growth 台帳**: 承認済み 2 件 (`ctr-opportunity::/ranking/public-phone-count`・`striking-distance::/ranking/total-fertility-rate`) の計測日は 2026-11-03 (14 日)・11-17 (28 日)・12-15 (56 日)。blog 8 本の承認は W44 以降の枠 (週 2 件上限)。
- **未確定 / 仮説**: [仮説] Google が検索結果に別の title を表示している。検証: 検索 3 クエリ (道の駅が多い県 / 公衆電話 なぜ減った / 高校2年生 平均身長) の実表示 title を取得日付きで記録する。検証期日: 2026-11-24。期日後の判定: 表示 title が新案と一致していて CTR が動かなければ title の切り口が原因、不一致なら description と H1 を揃える案を `SEO-CTR-CANDIDATES-01` へ。

- **判定 (2026-11-01・improvement-triage): 判定不能として improvements.md の行を閉じた**。理由: 想定効果値 `[target:]` に置ける根拠が無い。このログ内の前例 (BLOG-WAVE-2026-05-25-auto の clicks 127→94、BLOG-CTR-05 の 59→11) はどちらも effect/none で上向きでなく、`PV-100K-LEVERS-01` の CTR 4.0% は目標であって実測ではない。根拠の無い値を足すと `.claude/rules/evidence-based-judgment.md` 状況 4 に反するため付けない。W43 verdict (`data/effect-verdict/verdicts-2026-W43.json`) は `insufficient-target` と `insufficient-window` (経過 0 週)。効果ラベルは付けていない。
- **引き継ぎ**: 観測の手順 (上の baseline・対照群 123 ページ・検証コマンド・期日 2026-11-24 と「動かなかった場合の次」) はこの節に残す。実施する場合は、行を立て直さずに 11-21 以降にこの節のコマンドで 10 ページを取り、差の差を追記する。search-growth 台帳の 2 件 (11-03・11-17・12-15) は `npm run search-growth:measure` が別系統で測るので影響しない。
- **オーナー決定 (2026-11-25・SEO-TITLE-CTR-CLOSE-01 の選択肢 a)**: 判定不能のまま終了として `closed-waves.json` に記録した。近傍ページとの比較観測 (差の差) は続けない。

### [MUNI-PAGE-SEO-01] 市区町村ページのデータブック化・title の人口化・索引対象の全市区町村化 (2026-10-21 デプロイ)

- **デプロイ日**: 2026-10-21 (JST)。PR #1165 (main db5b5aeb8) のデプロイは Build で止まり (Next.js 15 のサポート期限による OpenNext の拒否。R2 の指標スナップショットとデータブックはその前の段で反映済み)、PR #1166 (main 7dfe689a7) の deploy run 39596982885 で本番へ出た。
- **本番確認 (2026-10-21)**: Googlebot UA の curl で坂出市・千代田区・札幌市の title が新形式 (例「千代田区（東京都）の人口・統計データ｜6.6万人（2025年）・都内47位」)、特別区部 `/areas/13000/cities/13100` は noindex。sitemap の cities セグメント (`/sitemap/8.xml`) は 360 → 1,741 URL、municipalities (`/sitemap/10.xml`) は 191 → 194 URL。坂出市のページは市区町村ランキングへのリンク 174・テーマ 18・関連記事 3。390px で千代田区・札幌市に横はみ出しなし。デプロイ後のスモークテスト (post-deploy-smoke、head 7dfe689a7) は success。
- **変えたこと**: (1) 市区町村ページの title・説明文を人口・前回比・県内順位から作る (`buildCityPageMeta`。例「千代田区（東京都）の人口・統計データ｜6.6万人（2025年）・県内47位」)。(2) 本文を市区町村データブック (`app/areas/<県>/cities/<市区町村>/databook.json`、約 170 指標・県内順位・全国順位) に置き換え、旧 `profile.json` を廃止。(3) 索引・sitemap の対象を手書きの 364 市から市区町村の対象集合 1,741 件 (東京 23 区を含む) へ。(4) 市区町村ランキングの title を「1 位の自治体と値」入りに、全行を市区町村ページへリンク。(5) 都道府県ランキング → 同じ指標の市区町村ランキング、市区町村ランキング → 都道府県ランキング・記事・市区町村テーマ、市区町村ページ → 記事の回遊 (`sameMetric` ほか。nav_surface `ranking_municipality` / `municipality_related`)。
- **baseline (GSC 2026-W41 rolling28d 2026-09-11〜10-08、`data/gsc/snapshots/2026-W41/{pages,queries}.csv`)**:

  | 対象 | 件数 | clicks | imp | CTR | position (imp 加重) |
  |---|---|---|---|---|---|
  | 市区町村ページ `/areas/<県>/cities/<市区町村>` (fragment・query 無し) | 373 URL | 13 | 2,214 | 0.59% | 16.1 |
  | 市区町村ランキング `/municipalities/ranking/<key>` | 65 URL | 448 | 4,686 | 9.56% | 8.6 |
  | 「◯◯市/町/村/区 人口」の検索語 (`(市\|町\|村\|区)\s*人口`) | 341 語 | 2 | 1,840 | 0.11% | 13.7 |

  上位の検索語は「坂出市 人口」213 imp・「岩国市 人口」189 imp (どちらも position 10 前後、clicks 0〜1)。
- **対照群**: 同じ pages.csv で fragment・query 無し、position 9〜20、imp 200 以上、市区町村系 (`/cities/`・`/municipalities/`) を除く 19 URL = 168 clicks / 11,870 imp / CTR 1.42%。抽出は上と同じ csv を読み条件で絞る。
- **想定効果 (計算式)**: 「◯◯市 人口」の検索語群の CTR が対照群の 1.42% まで上がった場合、1,840 imp × (1.42% − 0.11%) ≈ +24 clicks / 28 日。索引対象の拡大 (364 → 1,741 件) による表示回数の増加は根拠となる前例が無いので数値を置かない。閾値エンジンはページ単位で測り、この検索語群を集計しないので `[target:]` は付けず、手動判定にする。
- **検証コマンド**: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-10-22 --end 2026-11-18 --dims query --filter 'query~=(市|町|村|区) ?人口'` と `--dims page --filter 'page*=/areas/'` / `'page*=/municipalities/ranking/'`。本番の title は `curl -s -A 'Mozilla/5.0 (compatible; Googlebot/2.1)' https://stats47.jp/areas/37000/cities/37203 | grep -oE '<title>[^<]+</title>'`。索引は `node .claude/scripts/gsc/inspect-cities-sample.cjs` (公開対象から 50 件抜き取り)。
- **観測期限と判定手順**: 2026-11-21 (after 窓 2026-10-22〜11-18 の 28 日 + 取得遅延 3 日)。active 施策の一覧 (`.claude/todo/improvements.md`) への登録は improvement-triage が行う。before と after の 28 日窓で、上の 3 群と対照群を並べる (差の差)。検索語群の CTR が対照群との差を半分以上縮めていれば title の効果ありとして記録する。市区町村ページの clicks が baseline 比 -10% 以下 (`thresholds.mjs` adverse.relativeDrop) で対照群が同方向に動いていなければ、title の形を戻す案を backlog `MUNI-PAGE-QUALITY-01` へ。
- **未確定 / 仮説**: [仮説] 「◯◯市 人口」の検索で表示されているのは市区町村ページではなく市区町村ランキングやブログ。W41 の city ページ上位 (imp 順) に坂出市・岩国市が無いことが根拠。検証コマンド: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-09-11 --end 2026-10-08 --dims query,page --filter 'query~=坂出市 ?人口'`。検証期日: 次の木曜計測 (2026-10-29) の後。期日後の判定: ランキングやブログに当たっていれば、データブック化後に市区町村ページへ表示が移るかを after 窓で確かめる。
- **交絡の記録 (2026-10-28)**: PR #1193 で県名×市区町村ランキング `/municipalities/ranking/<key>/<県コード>` (10 指標 × 47 県 = 470 URL) を足し、全国版の `?pref=` を 301 で県別ページへ移す。判定では `page*=/municipalities/ranking/` から 2 段の URL (`/municipalities/ranking/[^/]+/[0-9]{5}`) を除いて baseline と並べる。同じ PR でサイドバーの項目と東京都の地図も変わる (title・説明文は変えていない。市区町村ページと全国版の title の数字の整形は判定後に `MUNI-TITLE-MAGNITUDE-01` で変える)。
- **判定 (2026-11-22・improvement-triage): effect/none として improvements.md の行を閉じた**。
  - 取得コマンド: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-10-22 --end 2026-11-18 --dims query --filter 'query~=(市|町|村|区) ?人口' --limit 25000` と、同じ窓の `--dims page --limit 25000`。集計条件は baseline と同じ (fragment と query を除き、正規表現 `(市|町|村|区)\s*人口`、市区町村ページ `/areas/\d+/cities/\d+$`、ランキングは 1 段の `/municipalities/ranking/[^/]+$`)。対照群は W41 pages.csv から baseline と同じ条件で抽出した 19 URL で、baseline の値 168 / 11,870 と一致した。

  | 群 | baseline (09-11〜10-08) | after (10-22〜11-18) |
  |---|---|---|
  | 検索語群 | 341 語 / 2 clicks / 1,840 imp / CTR 0.11% / pos 13.7 | 3,028 語 / 118 clicks / 77,425 imp / CTR 0.15% / pos 9.0 |
  | 市区町村ページ | 373 URL / 13 / 2,214 / 0.59% | 913 URL / 948 / 161,919 / 0.59% / pos 8.6 |
  | 市区町村ランキング (1 段) | 65 URL / 448 / 4,686 / 9.56% | 601 URL / 1,371 / 34,954 / 3.92% (MUNI-SSDS-EXPANSION-01 の新規 541 件と交絡) |
  | 対照群 19 URL | 168 / 11,870 / 1.42% | 214 / 10,434 / 2.05% |

  - 判定: title の効果は確認できなかった。検索語群と対照群の CTR の差は 1.31pt から 1.90pt へ広がり、基準の「差を半分以上縮める」を満たさない。effect/none。
  - 量は大きく増えた (市区町村ページの clicks 13 → 948、imp は 73 倍)。adverse の条件 (clicks が -10% 以下) には当たらない。
  - 量の増加は、索引対象の拡大 (364 → 1,741 件) と title の変更を分けられない。想定効果値を置いていなかったので、量の効果は判定せず記録だけを残す。
  - 検索語群は表示が増え、順位も 13.7 から 9.0 に上がったのに、CTR は 0.15% にとどまった。
  - 次の一手: annual.md のカード `MUNI-CITY-PAGE-SNIPPET-01` (本文で「◯◯市 人口」に文で答える) と `MUNI-TITLE-MAGNITUDE-01` (title の数字の丸め)。

### [MUNI-SSDS-EXPANSION-01] 市区町村ランキング 541 件・市区町村テーマ 10 件の追加と回遊の配線 (2026-10-22 デプロイ)

- **デプロイ日**: 2026-10-22 (JST)。PR #1169 (main a2d744dd5) の deploy run 39743772903。回遊の追加 (検索・主語の切り替え・市区町村ページのほかの分野・同じ指標の 4 組) は同日の後続 PR。
- **変えたこと**: 社会・人口統計体系の未使用コード 733 件を e-Stat 実測で判定し、市区町村ランキングを 175 → 716 件、市区町村テーマを 19 → 29 件にした (判定の記録 `packages/data-configs/src/geo-scope/municipality-ssds-expansion.ts`)。sitemap の municipalities セグメント (`/sitemap/10.xml`) の市区町村ランキングは 716 URL。市区町村ページのデータブックに 24 指標を追加。
- **本番確認 (2026-10-22)**: 新規ランキング 40 件の抜き取りが Googlebot UA で全件 200。新テーマ 10 件・`/municipalities` (29 テーマへのリンク) が 200。
- **baseline (GSC 2026-W41 rolling28d 2026-09-11〜10-08、`data/gsc/snapshots/2026-W41/pages.csv`。fragment・query 無し)**:

  | 対象 | URL | clicks | imp | CTR | position (imp 加重) |
  |---|---|---|---|---|---|
  | 市区町村ランキング `/municipalities/ranking/<key>` (既存 175 件のうち表示のあったもの) | 65 | 448 | 4,686 | 9.56% | 8.6 |
  | 市区町村テーマ `/municipalities/themes/<slug>` | 10 | 7 | 434 | 1.61% | 9.2 |

  新規 541 件・新テーマ 10 件は公開前なので 0。
- **想定効果 (計算式・[仮説])**: 既存 175 件のうち 28 日で表示が付いたのは 65 件 (37%)・1 件あたり 72 imp。新規 541 件が同じ割合と水準なら 541 × 0.37 × 72 ≈ +14,400 imp / 28 日。新規は人口や財政のような需要の大きい指標が少ない (実数の細目が多い) ので、上限の目安として扱う。
- **検証コマンド**: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-10-23 --end 2026-11-19 --dims page --filter 'page*=/municipalities/'`。新規分は `municipality-ssds-expansion.ts` の key に当たる URL だけを数える。索引は `node .claude/scripts/gsc/url-inspection-daily.cjs` の抜き取りで `/municipalities/ranking/` の新規 key を見る。
- **観測期限と判定手順**: 2026-11-22 (after 窓 2026-10-23〜11-19 の 28 日 + 取得遅延 3 日)。新規 541 件の imp の合計と表示が付いた URL の割合を出し、上の計算式と比べる。既存 175 件の clicks が baseline 比 -10% 以下 (`thresholds.mjs` adverse.relativeDrop) で、対照の都道府県ランキングが同方向に動いていなければ、薄いページの増加による共食いを疑い、表示の付かなかった新規 key の noindex を検討する (backlog `MUNI-RANKING-EXPANSION-01`)。active 施策の一覧への登録は improvement-triage が行う。
- **未確定 / 仮説**: [仮説] 実数の細目 (業種別・年齢別・住宅の細目) は検索需要が小さく、表示の大半は財政・人口・空き家・福祉施設に集まる。検証コマンドは上と同じ。検証期日: 2026-11-22。期日後の判定: テーマ別の imp の分布を出し、表示の付いたテーマから順にブログ連載 (`BLOG-MUNI-SERIES-01`) の題材にする。
- **交絡の記録 (2026-10-28)**: after 窓の途中で PR #1193 が県名×市区町村ランキング 470 URL を `/municipalities/ranking/<key>/<県コード>` に足す。新規 541 件の数え方 (`municipality-ssds-expansion.ts` の key に当たる URL) は 1 段の URL だけにし、2 段の URL を含めない。


### [MUNI-PREF-RANKING-OBS-01] 県名×市区町村ランキングの公開後 4 週の観測を登録 (2026-11-01)

- **引き渡し**: backlog `MUNI-PREF-RANKING-ROUTE-01` (実装・公開は完了) の残りの完了条件「4 週のインデックス登録数と表示の記録」を improvements.md の `MUNI-PREF-RANKING-OBS-01` が引き継いだ。カードは削除済み。
- **デプロイ日**: 2026-10-28 (PR #1193、deploy-workers 22:17Z success)。本番確認 2026-11-01: `/municipalities/ranking/manufacturing-shipment-amount/23000` が 200・canonical は自分、sitemap に県別 URL 470 件。
- **baseline (GSC)**: 公開前 28 日 (2026-09-30〜10-27) に県別 URL (`/municipalities/ranking/<key>/<5 桁>`) の行は 0。全国版 10 指標 (query 付き除く) は 546 click / 3,855 imp (製造品出荷額 459/2,480、年間商品販売額 37/371、出生数 14/253、年少人口割合 14/96、中学校生徒数 9/241 ほか)。公開直後の 10-28〜10-29 は県別 URL 190 件に 45 click / 1,223 imp。
- **取得コマンド**: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-09-30 --end 2026-10-27 --dims page --filter 'page*=/municipalities/ranking/' --limit 500` (全国版)、`--start 2026-10-28 --end 2026-10-29 --limit 2000` の出力から `/<key>/<5 桁>` の行を集計 (県別)。
- **想定効果**: 置かない [根拠が無い: 県別ページの前例が無く、全国版の流入と置き換わる分を分けられない]。判定エンジンの対象外 (完了条件が記録であり増減判定でないため)。
- **観測期限**: 2026-11-26。記録する項目と期日後の次の一手は improvements.md の行に書いた。
- **観測結果 (2026-12-05 記録、完了)**: 週次 snapshot `data/gsc/snapshots/2026-W48/pages.csv` (rolling28d 2026-10-30〜11-26。計画の 11-01〜11-25 と 2 日ずれるが 28 日で同じ長さ) から集計。(a) 県別 470 URL のうち imp が付いたのは 464 件 (98.7%)。(b) 県別 URL 合計は 1,137 click / 35,615 imp。(c) 全国版 10 指標は 522 click / 6,081 imp で、baseline 546 click / 3,855 imp に対し click は -24、imp は +2,226。県別が全国版と競合して全体を減らした形は出ていない (県別と全国版の合計 1,659 click / 41,696 imp)。県別の click 上位は小学校児童数 399・中学校生徒数 337・財政力指数 101・出生数 85。(d) 「ページ」レポートの登録数と除外理由は認証付き取得が要るため今回は未記録 (上の (a) は GSC 検索実績に現れた件数であり、登録数そのものではない)。
- **判定**: 完了条件 (4 週の登録・表示の記録) を満たしたので行を削除。増減の判定ではなく effect ラベルは付けない。県別 URL の追加が検索全体を押し上げたかは、同窓で `MUNI-PAGE-SEO-01` (索引対象拡大 1,741 件) と交絡するため断定しない。
- **再現コマンド**: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-10-30 --end 2026-11-26 --dims page --filter 'page*=/municipalities/ranking/' --limit 2000` (snapshot の pages.csv を `data/municipalities/catalog/prefecture-ranking.json` の 10 キーで絞り、`/<key>/<5 桁>` を県別、`/<key>` を全国版として合算)。

### [GSC-INDEXING-2026-11-01] 内部リンク・blog 分割ページ canonical の是正と sitemap 再送信

- **観測**: 2026-10-17 取得の coverage queue に未登録の都道府県×テーマ 401 URL があり、2026-11-01 の本番 HTML 実測では親の県ページから直接リンクされるのは 15 URL。blog 未登録 32 URL は分割一覧から到達可能だったが、`/blog?page=2` 以降も canonical が `/blog` を指していた。
- **変更**: `codex/gsc-indexing-20261101` で県ページの全 53 テーマへの HTML リンクと、blog 分割ページ固有の canonical を実装。2 コミット `f1b150c1a` / `3f4dbb482`。
- **追加で見つけた入口不具合**: 旧本番 `/blog/tags` は 200 でも「タグはまだありません」を表示し、未登録の `/tag/生活コスト` へリンクしていなかった。レスポンスに `x-nextjs-prerender: 1` があり、ビルド時に R2 の空 fallback を静的化していた。タグ詳細は 200 で記事を表示するため、タグ一覧だけを `force-dynamic` に変更した。
- **デプロイ (2026-11-01 11:46 JST)**: 共有 develop に進行中の作業があったため、`origin/main` から切ったリリースブランチを PR #1203 で直接 main にマージ (merge `90bfd79c1`)。Deploy run `41261065978` は成功。CDN 全ゾーンパージ run `41266554185` も成功。PR CI は全必須チェック成功。既存の品質ゲート期限を 11 月末へ更新し、ExcelJS を生成ツール用 devDependency に移して runtime `npm audit --omit=dev` は脆弱性 0 件。
- **本番実測 (Googlebot UA)**: `/areas/43000` は 53 テーマへのリンクを持ち、`/areas/43000/gender-participation` は 200 と自己 canonical。`/blog?page=2`・`?page=10`・`?page=32` は各 URL の自己 canonical、`/blog` と `?page=1` は `/blog` canonical。`/blog/tags` は記事タグを表示し、`/tag/生活コスト` へのリンクがあり、タグ詳細は 200。デプロイ内の本番 route/sitemap smoke は成功。
- **自動スモークの既存失敗**: post-deploy-smoke run `41266516134` は 38 pass / 10 fail。失敗した 2 件のテーマ chart overlap と 8 件の responsive right rail は前回 run `41015446950` と同一で、今回の変更による増加はない。別途 UI owner の是正対象。
- **本番確認**: sitemap index と子 11 件は HTTP 200。公開 sitemap の URL は 9,137 件。代表 24 URL の Googlebot UA 応答は 23 件が 200、意図的廃止 1 件が 410。5xx・空本文・UA 差は検出されなかった。
- **GSC 操作**: 2026-11-01 09:17 JST に `https://stats47.jp/sitemap.xml` を Search Console API で再送信。直後の API 応答は `lastSubmitted=2026-11-01T00:17:50.344Z`、`isPending=true`、warnings/errors は各 0。Google の再取得・登録増は未確認。
- **検証と次の観測**: Web 型チェック、対象テスト 18 件、対象 ESLint、docs check は通過。GSC coverage の最新認証取得は `auth_required` で、比較可能な母集団は 2026-10-17 のまま。次回の認証付き週次取得後に対象 URL の URL Inspection 状態と `indexed_by_inspection` を比較し、効果を判定する。

## [KAKEI-REFLECT-EFFECT-01] 家計調査の反映の検索指標・2 ページ目到達の観測 (2026-11-22 デプロイ)

- **デプロイ日**: 2026-11-22 (PR #1296・main 3e302d305。sync-snapshots の master・ranking-items・blog)。変えたこと: 家計調査 850 指標の 2025 年値、記事 3 本 (laundry-detergent・other-mushroom-quantity・rent-group)、実収入の 2025 年への付け替え、テーマの年の統一。backlog `CONTENT-KAKEI-EXPANSION-01` の完了条件「対象 URL の検索指標と 2 ページ目到達の観測開始日が記録される」をここで満たす。
- **観測開始日**: 2026-11-22。
- **対象 URL**: 家計調査のランキング (`/ranking/` のうち家計調査の指標)・`/survey/kakei-chousa`・`/themes/real-income`・記事 3 本。
- **baseline**: `data/gsc/snapshots/2026-W43/pages.csv` の同じ窓で、家計調査由来のランキング 580 URL = 2,817 click / 51,790 imp (月次計画 `.claude/todo/monthly.md` 重点 1)。
- **想定効果**: 数値を置かない。年値の更新が検索の表示とクリックに与える効果の前例と計算式が無く、根拠を示せない。`[target:]` は付けず閾値エンジンの対象外とし、手動で判定する。
- **検証コマンド**: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-22 --end 2026-12-19 --dims page --filter 'page*=/ranking/'` を公開前 `--start 2026-10-25 --end 2026-11-21` と同じ形で並べる (家計調査の指標に絞る)。2 ページ目到達は GA4 の週次 snapshot (`data/ga4/snapshots/`) の同じ URL 集合で比べる。
- **期日**: 2026-12-20 (公開後 28 日 2026-11-22〜12-19 がそろう日の翌日)。
- **期日に動かなかった場合の次の手**: click が増えず imp だけ増えるなら題名と説明文を見直す。imp も増えなければ [仮説] 2025 年値が再クロールされていない。検証期日 2026-12-20、検証は URL Inspection API で対象 20 URL の lastCrawlTime を取り、2026-11-22 より前なら再クロール待ちとして次の窓 (2027-01-16) へ延ばす。
- **KPI**: `search-clicks`。
- **初回記録** 2026-11-22 時点では未取得。
- **登録時の注意**: active が上限 5 を超えた状態 (DG080 の warning 対象) で、呼び元の指示により追加した。

### 2026-12-20　家計調査の暫定観測

12-19 が GSC の日別応答に無いため判定保留。W43 の過去メモでは580 URL。現行 `data/surveys/kakei-coverage.json` の850件と当時の `data/gsc/snapshots/2026-W43/pages.csv` を完全一致で結ぶと563件、2,781クリック、51,301表示。履歴の2,817クリック・51,790表示を再現できないため、増減率には使わない。今後は今回の850キー（Git a48c8b897）に前後とも固定する。

| 対象 | 10-25〜11-21 検索クリック / 表示 | 11-22〜12-18 までの暫定クリック / 表示 | 10-25〜11-21 国内入口の訪問 / PV | 11-22〜12-19 国内入口の訪問 / PV |
|---|---:|---:|---:|---:|
| ランキング850件の一致行 | 3,190 / 50,026（753件） | 1,890 / 37,828（749件） | 4,668 / 10,558 | 3,193 / 6,736 |
| /survey/kakei-chousa | 5 / 120 | 2 / 74 | 13 / 39 | 13 / 29 |
| /themes/real-income | 1 / 10 | 2 / 15 | 6 / 12 | 19 / 35 |
| 洗濯用洗剤の記事 | 行なし | 8 / 82 | 行なし | 4 / 12 |
| その他のきのこの数量の記事 | 行なし | 4 / 112 | 行なし | 5 / 15 |
| 家賃地代の記事 | 行なし | 0 / 5 | 行なし | 行なし |

国内のランキング入口のPV/訪問は2.26→2.11。GA4 の landing-context と平均値から、同一訪問で2ページ目に到達した人数や率は求められない。12-19 の速報には短時間の広告試験が重なる可能性もある。12-23 に GSC の28日分と GA4 集計の確定状況を再確認し、検索結果が動かなければ上記の20 URLのクロール日照合に進む。訪問単位で確認できない場合は到達率を判定不能として明記する。

再現は下の期間と `--start 2026-10-25 --end 2026-11-21` で比較。GSC は `https://stats47.jp/ranking/<key>`、GA4 は `/ranking/<key>` を完全一致で集計。記事は `/blog/` と `-prefecture-gap` の間が laundry-detergent-consumption-expenditure、other-mushroom-consumption-quantity、rent-group-consumption-expenditure の3件。

```sh
node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-18 --end 2026-12-19 --dims date
node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-22 --end 2026-12-19 --dims page --limit 25000
node .claude/scripts/metrics/ga4-query.mjs --start 2026-11-22 --end 2026-12-19 --dims landingPage --metrics sessions,screenPageViews --japan --limit 25000
```

### 2026-12-26　28日分の照合 (週次 snapshot で代用。クリック・表示の増加は確認できず、原因は未確定。effect/* は付けない)

`gsc-query.mjs`・`ga4-query.mjs` の鍵は CI だけにあり手元で動かないので、GSC の週次 snapshot の28日集計で代用した。850キーは固定し、`/ranking/<key>` を末尾の `?`・`#` 付きも含めて足した。

| 対象 (都道府県ランキング) | W47 (10-23〜11-19) | W51 (11-20〜12-17) | 変化 |
|---|---:|---:|---:|
| 家計調査の850キー | 750 URL・3,187クリック・51,026表示 | 757 URL・2,010クリック・39,118表示 | クリック -36.9%・表示 -23.3% |
| それ以外 | 1,355 URL・5,109クリック・133,034表示 | 1,420 URL・3,204クリック・127,483表示 | クリック -37.3%・表示 -4.2% |

| ほかの対象 (クリック / 表示) | W47 | W51 |
|---|---:|---:|
| /survey/kakei-chousa | 6 / 122 | 2 / 79 |
| /themes/real-income | 1 / 11 | 2 / 14 |
| 記事 laundry-detergent | 行なし | 8 / 81 |
| 記事 other-mushroom-quantity | 行なし | 4 / 112 |
| 記事 rent-group | 行なし | 0 / 5 |

- **予定の窓とのずれ**: 予定は公開前 10-25〜11-21、公開後 11-22〜12-19。W47 の窓は2日早い。W51 の窓には公開前の 11-20・11-21 が入り、最後の 12-18・12-19 が無い。12-20 の暫定値 (27日分で 1,890クリック・37,828表示) も、比較期間の 3,190・50,026 との差 1,300・12,198 が残り1日で埋まる量ではない。
- **判定**: 850キーのクリックと表示は増えていない。effect/* は付けない (効果判定エンジン対象外で、下の交絡があり年値更新の寄与を分けられない)。
- **原因**: 未確定。クリックの減り幅は家計調査とそれ以外でほぼ同じで、表示の減り幅は家計調査のほうが大きい。この差の理由は確かめていない。
- **交絡**: サイト全体の表示の段差 (`SEARCH-IMPRESSIONS-STEP-1112-01`、原因未確定)。Google のコアアップデートが 12-16 に始まり窓の最後に重なる (`data/reviews/analyses/2026-12-22-growth-inventory.md`、status.search.google.com/incidents.json を 12-22 閲覧)。季節による需要の変化は分けていない。
- **2ページ目到達率**: 訪問単位の記録が無いので判定不能。
- **最終クロール日 (両方増えない場合の手順)**: 未取得。週次の `data/gsc/url-inspection/` は集計だけで URL 別の日付が無い。
- **次の期日と判定**: 2027-01-16 に、下の20 URL の lastCrawlTime を URL Inspection API で取る (鍵のある環境が要る)。11-22 より前が11件以上なら [仮説] 再クロール待ちで2025年値が検索に反映されていない、を支持するので次の28日窓を取り直す。10件以下ならこの仮説を棄却し、原因未確定のまま行を閉じる。この日までに日付を取れなければ、原因は判定不能として行を閉じる。
- **20 URL** (今回決めた選び方。850キーのうち W47 の表示が多い順、`/ranking/` を省略): natto-consumption-expenditure, bread-consumption-quantity, icecream-consumption-expenditure, rice-consumption-quantity, soba-udon-dining-consumption-expenditure, cup-noodles-consumption-expenditure, table-salt-consumption-quantity, pork-consumption-quantity, gasoline-consumption-quantity, beef-consumption-quantity, sugar-consumption-quantity, miso-consumption-quantity, tuna-consumption-quantity, tissue-paper-consumption-expenditure, fresh-seafood-consumption-quantity, dining-out-consumption-expenditure, cup-noodles-consumption-quantity, coffee-consumption-quantity, wedding-expense-consumption-expenditure, green-tea-consumption-quantity
- **再現コマンド** (ランキングの表。リポジトリの root で実行):

```sh
node -e 'const fs=require("fs");const keys=new Set(require("./data/surveys/kakei-coverage.json").rows.map(r=>r.key));for(const w of ["2026-W47","2026-W51"]){const s={kakei:[0,0,0],other:[0,0,0]};for(const l of fs.readFileSync(`data/gsc/snapshots/${w}/pages.csv`,"utf8").trim().split("\n").slice(1)){const c=l.split(",");const m=c[0].match(/^https:\/\/stats47\.jp\/ranking\/([^\/?#]+)\/?([?#].*)?$/);if(!m)continue;const b=keys.has(m[1])?s.kakei:s.other;b[0]++;b[1]+=+c[1];b[2]+=+c[2]}console.log(w,JSON.stringify(s))}'
```

## [BLOG-SEO-TYPES-01] 記事型のポートフォリオ (A・B・D2・F・G) の検索の表示とクリックの型別比較 (2026-11-23)

- **対象**: topic-queue (`data/blog/topic-queue.json`) の done 81 本 (A 29・B 12・D2 23・F 7・G 10)。いずれも公開から 4 週以上 (done_at が 2026-10-26 より前)。
- **再開条件**: 各型で、公開から 4 週以上たち表示のある記事が 5 本以上 (A 20・B 12・D2 13・F 7・G 6) を満たした。索引に入ったかは表示の有無で代えた (URL Inspection は D2 の 23 本のうち 12 本しか日次の標本に入っていない)。
- **実測 (`data/gsc/snapshots/2026-W46/pages.csv`)**:

  | 型 | 本数 | 表示の計 | 1 本あたり | 表示の中央値 | 表示 0 | クリックの計 | CTR |
  |---|---:|---:|---:|---:|---:|---:|---:|
  | A | 29 | 7,560 | 261 | 89 | 9 | 152 | 2.01% |
  | B | 12 | 1,957 | 163 | 79 | 0 | 34 | 1.74% |
  | D2 | 23 | 2,560 | 111 | 42 | 10 | 88 | 3.44% |
  | F | 7 | 2,445 | 349 | 330 | 0 | 66 | 2.70% |
  | G | 10 | 1,162 | 116 | 80.5 | 4 | 42 | 3.61% |

- **再現コマンド**: topic-queue の done を `archetype` で分け、`published_slug` を pages.csv の `https://stats47.jp/blog/<slug>` と突き合わせて clicks・impressions を集計する (2026-11-23 のセッションで実行した node の 1 行。比較の母集団と列は上の表のとおり)。
- **判定**: 効果のラベルは付けない (型ごとの比較で、効果判定エンジンの対象外。型の間で題材・公開時期・本数が違い、型そのものの効果と切り分けられない)。F は全 7 本に表示があり中央値が最も高い。D2 は中央値が最も低く、23 本中 10 本が表示 0。
- **[仮説]** D2 の表示 0 は、09-01〜09-02 に 23 本を一度に出して巡回が後回しになったため。**検証**: 表示 0 の 10 本を URL Inspection API で調べ、「検出 - インデックス未登録」「認識されていません」の数を数える。**期日** 2026-12-05 (週次の url-inspection の次の回)。10 本の過半が未登録なら仮説を支持し、内部リンクの追加を検討する。過半が登録済みなら題材の需要の問題として、D2 の新規作成を止めるかを週次レビューで決める。

### [GSC-PRODUCT-SCHEMA-POLICY-01] 商品ページの構造化データは現状を維持する (2026-11-25 オーナー決定)

- **決定**: 商品スニペットは現状を維持し、項目は足さない。販売者リスティングの警告を 0 にすることは目的にしない。
- **根拠**: 2026-10-16 の監査で商品スニペットは有効 24・無効 0。商品は外部の販売先へ案内するページで、本文に無い情報 (レビュー・送料・在庫) は構造化データへ足せない。

## [OPENDATA-RANKING-EFFECT-01] 2026-12-20　2回の公開分の検索観測を終了

GSC の日別記録が12-18まであることを確認。公開翌日から28日間、各URLの完全一致だけを集計した。公開前は未公開。表の数は表示 / クリックの順。行なしはゼロに補わない。11-18 に構造化データの小数表示を修正（09a007ebc）。記事・指標の同時公開もあるため単独の施策効果は確定しない。

| 公開 | 集計窓 | 対象 | 表示 / クリック |
|---|---|---|---|
| 11-17 | 11-18〜12-15 | 学力の小学校算数・中学校数学・中学校自己肯定感 | 35 / 1、43 / 3、行なし |
| 同 | 同 | 熱中症・75歳以上の事故・学力と生活習慣の記事 | 行なし、2 / 0、66 / 3 |
| 11-18（#1285） | 11-19〜12-16 | 国語（小・中）、小学校自己肯定感 | 2 / 0、行なし、5 / 1 |
| 同 | 同 | 将来目標（小・中）、学校の楽しさ（小・中）、友人関係（小・中） | 1 / 0、17 / 0、31 / 1、5 / 0、18 / 1、29 / 3 |
| 同 | 同 | 混雑、大型車混入率、ピーク時旅行速度、降雪事故 | 88 / 5、100 / 5、83 / 4、103 / 7 |

第1回は4/6件の行で146表示・7クリック、第2回は12/13件で482表示・27クリック。既存学力記事 `/blog/academic-achievement-test-prefecture-ranking` は同じ窓で順に1,464 / 39、1,406 / 36。新規19件のうちクリックのあった11件を追加調査の候補に限定する。表示のみの5件は検索語・題名の点検候補。行の無い3件は追加投資を保留。

```sh
node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-18 --end 2026-12-15 --dims page --filter 'page~=(/ranking/(national-assessment-|heatstroke-emergency-transports-per-100k|traffic-accidents-party-a-age-75-plus-per-100k)|/blog/academic-achievement-lifestyle-habits)'
node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-19 --end 2026-12-16 --dims page --filter 'page~=/ranking/(national-assessment-|road-|snow-weather-)'
```

両期間で比較用に `--filter 'page==https://stats47.jp/blog/academic-achievement-test-prefecture-ranking'` も照会。行なしの3件は第1回を `--filter 'page~=/ranking/(national-assessment-junior-high-self-esteem-rate|heatstroke-emergency-transports-per-100k)$'`、第2回を `--filter 'page==https://stats47.jp/ranking/national-assessment-junior-high-japanese-correct-rate'` で再確認。対象キーの完全な一覧は Git a48c8b897 の改善原票を参照。

## [OPENDATA-NDB-EFFECT-01] 2026-12-20　特定健診10件の検索観測を終了

11-17 公開。上記と同じ11-18の修正を含む。11-18〜12-15 の検索で10件すべてに行あり、336表示・12クリック。既存の朝食欠食率は同じ期間で126表示・9クリックで、集計に加えていない。

- 追加調査候補（表示 / クリック）　歩行速度 165 / 4、毎日飲酒 61 / 3、早食い 15 / 3、毎日間食 9 / 1、運動習慣 3 / 1。
- 表示のみで題名・説明文と検索語を点検する候補　喫煙44、降圧薬23、睡眠7、身体活動6、体重増加3。小標本のため検索需要や施策の因果効果は確定しない。

```sh
node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-18 --end 2026-12-15 --dims page --filter 'page*=/ranking/health-checkup-'
```

対象の接尾辞は `{blood-pressure-medication,daily-activity,daily-drinking,daily-snacking,exercise-habit,fast-eating,fast-walking,smoking,sufficient-sleep,weight-gain-10kg}-rate`。比較は breakfast-skipping-rate。

## [BLOG-GROWTH-OBS-NEW-01] 新規記事 29 本の公開 28 日後の観測 (2026-12-23 本番反映)

- **変えたこと**: backlog `BLOG-GROWTH-2026-01` の新規記事 29 本 (審査済み 10・問いの台帳から 14・地図データ 4・洪水と病院学校 1) を公開した。
- **本番反映**: PR #1481 → main 343eeb5d8、deploy run 51194575591。記事は blog-auto-publish run 51179585023。
- **対象の取り出し**: `git show --name-only --format= 964c0b7b7 -- contents/blog` (outbox 掃除の削除差分) の 67 slug を、`git show de4b7e0f0^:data/blog/ledger/articles.json` の台帳に無かったもので分けた。新規 29・更新 38。依頼文の新規 34・更新 33 とは 5 本ずれ、台帳では 5 本が公開前から published だった。件数は台帳側を採る。
- **対象一覧 (29)**: aichi-migration-flow children-more-than-elderly-muni dual-income-household-ratio-vs-total-fertility-rate elementary-school-children-1-per-vs-academic-achievement foreign-resident-count-per-100k-vs-census-population-change general-hospital-bed-count-per-100k-vs-national-medical geo-car-free-elderly geo-flood-zone-hospitals-schools geo-medical-access-2050 geo-school-distance-children geo-snow-area-population-2050 gunma-migration-flow high-school-advancement-rate-vs-per-capita-prefectural hokkaido-migration-flow laspeyres-index-prefecture-vs-male-scheduled-earnings library-count-per-million-vs-hobby-participation-rate miyagi-migration-flow miyagi-municipal-finance new-housing-construction-ratio-vs-census-population-change per-capita-prefectural-income-h27-vs-specific-health per-taxpayer-taxable-income-vs-life-expectancy-at-birth-male public-works-debt-burden-prefecture salt-intake-male-age-adjusted-vs-deaths-cerebrovascular shizuoka-migration-flow shizuoka-municipal-finance specific-health-checkup-participation-rate-vs-national tokyo-municipal-finance vacant-housing-ratio-vs-penal-code-offenses-recognized-per wooden-housing-ratio-vs-building-fire-count-per-100
- **baseline**: 公開前の GSC に行が無い (baseline 0)。比較対象は `data/reviews/analyses/2026-12-22-growth-inventory.md` の公開後 28〜70 日の記事の平均クリック 1.78 (W50・259 本)。
- **想定効果**: 置かない。同条件の前例が無く、1.78 は既存記事の平均で目標値の根拠ではない。`[target:]` を付けないので閾値エンジンの対象外で、手動で判定する。
- **集計窓と確認日**: 窓 2026-12-24〜2027-01-20 (28 日)、確認日 2027-01-24 (GSC の取得遅延 3 日を見込む)。28〜70 日の最終判定の窓は 2027-01-20〜03-03、確認日 2027-03-06。
- **判定条件**: 28〜70 日の 1 本あたり平均クリックが 1.78 を超えなければ新規記事の本数を増やさない。超えれば型別の内訳を見て本数を決める。表示があるのにクリックが無い記事は題名と説明文、表示も無い記事は URL Inspection で index を確かめる。
- **交絡**: 同日公開の更新 38 本・解説 195 件、Google のコアアップデート中の順位変動。
- **実測**: 未取得。
- **再現コマンド**: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-12-24 --end 2027-01-20 --dims page --filter "page*=stats47.jp/blog/" --limit 25000` を上の 29 slug で絞る。

## [BLOG-GROWTH-OBS-UPD-01] 更新記事 38 本の公開 28 日後の観測 (2026-12-23 本番反映)

- **変えたこと**: 既存の公開記事 38 本の図・本文を最新年へ更新・差し替えた (de4b7e0f0 の差し替え 7、5471539f8 の更新 31 のうち公開前から台帳にあったもの)。反映は新規と同じ PR #1481・deploy run 51194575591。
- **対象一覧 (38)**: automotive-industry-transformation-map average-height-primary-school-fifth-grade-male-vs-other bacon-consumption-expenditure-prefecture-gap bonito-catch-prefecture cabbage-consumption-quantity-prefecture-gap carrot-consumption-quantity-prefecture-gap chicken-consumption-quantity confectionery-consumption-expenditure-prefecture-gap consumer-price-regional-gap daikon-consumption-quantity-prefecture-gap designated-difficult-disease-prefecture-gap dining-out-expenditure-ranking electricity-consumption-quantity-prefecture-gap fiscal-health-50years-trend food-trio-prefecture-map fresh-seafood-consumption-quantity-prefecture-gap fresh-vegetables-consumption-quantity-prefecture-gap gasoline-consumption-quantity-vs-densely-inhabited-district hamburger-consumption-expenditure-prefecture-gap household-income-tokyo-okinawa ketchup-consumption-quantity-prefecture-gap livable-prefecture-composite-ranking low-birthweight-rate-prefecture-gap manufacturing-aichi-dominance manufacturing-labor-productivity-pref manufacturing-productivity national-treasure-important-cultural-property-prefecture noodle-consumption-prefecture-character onion-consumption-quantity-prefecture-gap other-meat-consumption-quantity-prefecture-gap per-capita-income-gap persimmon-consumption-quantity-prefecture-gap pharma-medical-device-production-map sashimi-platter-consumption-quantity-prefecture-gap sausage-consumption-quantity-prefecture-gap train-fare-consumption-expenditure-prefecture-gap tuna-consumption-quantity-vs-sex-ratio-total white-bread-consumption-quantity-prefecture-gap
- **baseline (2026-11-24〜12-21 の 28 日。GSC の日別の最終行が 12-21 のため、公開前日 12-23 まで取れない)**: 38 本 430 click / 18,668 imp / CTR 2.30% / imp 加重の平均順位 7.2。noodle-consumption-prefecture-character の 1 本が 159 click (37%)。
- **比較対象**: 2026-11-24 より前に公開済みで今回更新していない記事 790 本の同じ窓: 2,468 click / 105,284 imp / CTR 2.34% / 平均順位 7.8。
- **想定効果**: 置かない。年の更新の前後比較の記録が無い (KAKEI-REFLECT-EFFECT-01 が最初の事例で未判定)。手動で判定する。
- **集計窓と確認日**: 窓 2026-12-24〜2027-01-20 (28 日)、確認日 2027-01-24。
- **判定条件**: 38 本と比較対象の click・imp の変化率の差で読み、noodle を除いた 37 本の向きも併記する。年末年始で検索量が動くため絶対数は使わない。比較対象より悪化したら、題名・URL を変えた記事を特定し、コアアップデート終了まで追加の更新を止める。
- **交絡**: コアアップデート中、新規 29 本・解説 195 件の同日公開、更新に伴う内部リンクの変化。
- **実測**: 未取得 (baseline のみ)。
- **再現コマンド**: baseline `node .claude/scripts/metrics/gsc-query.mjs --start 2026-11-24 --end 2026-12-21 --dims page --limit 25000 --format json`、after は `--start 2026-12-24 --end 2027-01-20`。`https://stats47.jp/blog/<slug>` を上の 38 slug で絞って合算する。

## [BLOG-GROWTH-OBS-AI-01] 都道府県ランキング解説 195 件の公開 28 日後の観測 (2026-12-23 本番反映)

- **変えたこと**: ランキング解説 (考察・FAQ) 195 件を R2 へ公開した (publish-ai-content の 6 回の run)。対象は `/ranking/<key>`。件数は `git show --name-status` の追加 195 (814dd2a66 ほか 6 コミット) と一致。
- **対象一覧 (195 key)**: accommodation-food-services-private-employees accommodation-food-services-private-sales agriculture-forestry-private-employees apartment-dwellings apparel-store-count automobile-acquisition-tax-grant-municipal automobile-environmental-tax-grant-municipal average-persons-per-general-household child-welfare-expense-municipal child-welfare-facility-count cleaning-expense-municipal clinic-bed-count clothing-footwear-expenditure-ratio-multi-person-households commercial-and-neighborhood-commercial-area commercial-establishments commercial-farm-households commuters-by-other-means commuters-by-taxi commuters-from-other-municipalities commuters-to-other-municipalities commuters-to-other-municipalities-male commuters-using-three-plus-modes commuters-within-own-municipality construction-private-sales consumption-expenditure-multi-person-households-per-month cpi-change-rate-culture-recreation cpi-change-rate-utilities culture-recreation-expenditure-ratio-multi-person-households current-balance-ratio debt-service-by-nature-municipal debt-service-by-purpose-municipal dependent-population-index design-application-count detached-houses detached-houses-wooden disaster-recovery-expense-municipal dispatched-workers disposable-income-after-rent divorces donations-received-municipal double-glazed-dwellings dwellings-built-1970-or-earlier dwellings-built-2016-2020 dwellings-tatami-under-6 early-neonatal-deaths education-attainment-graduates-total education-attainment-junior-college elderly-friendly-apartment-dwellings elderly-welfare-expense-municipal elderly-welfare-facility-count employed-persons employed-persons-65plus employed-persons-female employed-persons-mainly-working employer-housing-starts exclusive-industrial-district-area exclusive-residential-district-area female-scheduled-earnings finance-insurance-private-establishments finance-insurance-private-net-value-added fire-service-expense-municipal fiscal-strength-index-prefecture food-store-count foreign-resident-count general-affairs-expense-municipal general-households general-revenue-municipal golf-course-tax-grant-municipal hospital-bed-count-city hospital-count-city hospitals-with-long-term-care-beds households housing-expense-municipal industrial-and-quasi-industrial-area industrial-district-area infant-deaths inflow-population-from-other-prefectures information-communication-private-net-value-added interest-tax-grant-municipal kindergarten-count-city kindergarten-enrollment-city labor-force-population-male large-retail-store-count life-expectancy-at-birth-male light-and-small-special-vehicle-count loans-expense-municipal local-consumption-tax-grant-municipal local-special-grant-municipal low-cost-care-home-count main-households-with-65plus manufacturing-private-establishments marriages mining-private-sales miscellaneous-revenue-municipal municipal-tax-assessed municipal-tax-collected national-treasury-disbursements-municipal nhi-insured-persons non-flush-toilet-population-city non-store-retailer-count nuclear-family-households-ratio nursery-facility-count occupation-clerical-workers occupation-factory-owner-workers occupation-home-based-piecework-workers occupation-personal-service-workers occupation-skilled-workers occupied-dwellings ordinary-construction-expense-municipal other-services-private-sales other-social-welfare-facility-count outflow-population-within-prefecture owner-and-for-sale-housing-starts owner-occupied-dwellings paid-nursing-home-capacity paid-nursing-home-count personal-services-entertainment-private-net-value-added personnel-expense-municipal pharmacists-pharmacies-medical-facilities physical-disability-participation-facility-count physicians-medical-facilities prefectural-disbursements-municipal primary-industry-workers private-employees-company private-employees-individual private-employees-non-company-corporation private-employees-size-30-49 private-establishments private-establishments-company private-establishments-corporate private-establishments-individual professional-services-private-net-value-added professional-services-private-sales property-income-municipal protective-facility-count public-hall-count-city public-nursery-facility-count ratio-never-married-15-plus real-disposable-income real-estate-leasing-private-sales real-public-debt-service-ratio regular-employees reinforced-concrete-dwellings rent-per-tatami-exclusive-dwellings reserve-fund-expense-municipal resident-registry-households-japanese resident-registry-population-japanese-male resident-registry-population-total residential-district-area retail-floor-space retail-private-establishments road-bridge-expense-municipal row-houses-wooden secondary-industry-workers self-employed-and-family-workers senior-welfare-center-count septic-tank-flush-rate single-father-households-3plus-children single-mother-households single-mother-households-1-child single-mother-households-3plus-children single-person-household-old-population-ratio single-person-household-ratio social-welfare-expense-municipal special-nursing-home-capacity specified-small-moped-count subsidies-expense-municipal subsistence-farm-households total-dwellings total-fertility-rate total-households-housing-survey total-revenue-municipal trademark-application-count traffic-safety-grant-municipal transfers-in-municipal transport-communication-expenditure-ratio-multi-person-households transport-postal-private-sales two-wheeled-light-vehicle-count unemployed-persons unemployed-persons-male unoccupied-dwellings urbanization-area use-district-area waste-direct-recycling waste-generated-direct-delivery waste-generated-group-collection waste-generated-planned-collection waste-recycled-after-processing waste-treated-total wholesale-employees wholesale-retail-private-net-value-added workers-in-other-prefecture workers-in-other-prefecture-male workers-in-own-municipality-male workers-living-in-other-prefecture
- **baseline (2026-11-24〜12-21 の 28 日)**: GSC に行のある 121 件が 69 click / 2,237 imp / CTR 3.08% / 平均順位 9.4 (残り 74 件は窓内に表示 0)。
- **比較対象**: 195 件を除く `/ranking/<key>` 2,659 件: 4,847 click / 165,161 imp / CTR 2.93% / 平均順位 6.9。解説の有無を台帳で固定できていない群なので、確認日までに処置群と同程度の表示の URL へ絞り直す。
- **想定効果**: 置かない。都道府県ランキングで解説を足した前後比較の前例が無い。手動で判定する。
- **集計窓と確認日**: 窓 2026-12-24〜2027-01-20 (28 日)、確認日 2027-01-24。
- **判定条件**: 処置群の CTR か順位が比較対象より良い方向に動けば同種の解説を広げる。差が比較対象の週ごとの揺れより小さければ効果なしとして記録する。
- **止める条件**: 先行分の市区町村ランキング解説の判定 (MUNI-AI-CONTENT-OBS-02・03 は 2027-01-06、OBS-01 は 2027-01-08) が悪化なら、この 195 件の判定を待たずに追加の解説生成を止め、この 195 件を外す要否を確かめる。
- **交絡**: コアアップデート中、新規 29 本・更新 38 本の同日公開。
- **実測**: 未取得 (baseline のみ)。
- **再現コマンド**: `node .claude/scripts/metrics/gsc-query.mjs --start 2026-12-24 --end 2027-01-20 --dims page --filter "page*=stats47.jp/ranking/" --limit 25000` を上の key で絞る。baseline は `--start 2026-11-24 --end 2026-12-21`。

## [GSC-MESSAGE-TRIAGE-01] GSC 通知の対応付け (2027-01-01)

2026-10-16 の監査で読んだ 16 件 (`data/gsc/ui-audits/2026-10-16.json` の `messages`) と、その後にカードへ記録した 5 件を分けた。
GSC の画面は今回開いていない。GSC の値は記録済みの週次取得 (最新は送信済みビュー 2026-12-26・全体 2026-12-19) と 12-22 の画面の読み取りを使った。
GSC の全通知 (12-22 時点で 162 件) のうち、この表に無いものは分類していない。

| 通知日・内容 | 分類 | 今の状態と観測日 | 対応カード・理由 | 次回確認日 |
|---|---|---|---|---|
| 12-14 404 の修正の検証が不合格、08-24 404 が新しい要因 | 今の問題 | 送信済みビューの 404 は 35 件で横ばい (12-19・12-26)。検証は「失敗しました」。全体の 404 は 12,658 (10-17) から 10,278 (12-19) に減少し、意図した廃止が中心 | GSC-COVERAGE-DEPLOY-01 | 2027-01-09 |
| 10-22 robots.txt でブロックされたが登録された (検証が不合格) | 今の問題 | 17 件 (11-21) から 69 件 (12-19) に増加 | GSC-ROBOTS-INDEXED-01 | 期日 2026-12-26 を超過。次の GSC の取得で例の URL を仕分ける |
| 11-26 Google が別の正規 URL を選んだ、08-17 正規 URL の指定が無い重複 | 今の問題 | 5 件と 11 件 (12-19) | GSC-CANONICAL-REDIRECT-01 | 期日 2026-12-26 を超過。次の GSC の取得で読む |
| 11-09 サイトマップ内のページが登録されない (robots.txt・リダイレクト) | 修正後の観測 | 送信済みビューの robots・リダイレクトは 0 件で robots の検証は合格 (12-19)。同時に検証を始めた noindex は 579 (11-21)・558 (12-02)・533 (12-19)・524 (12-26) | GSC-COVERAGE-DEPLOY-01 | 2027-01-09 |
| 10-15 サイトマップ内のリダイレクト、09-07 サイトマップ内の robots.txt ブロック | 修正後の観測 (解消) | どちらも送信済みビューで 0 件 (12-19・12-26) | 対応不要。再び 1 件以上になったら GSC-CANONICAL-REDIRECT-01・GSC-ROBOTS-INDEXED-01 へ | 週次の取得で読む |
| 09-26 Dataset の description の長さ、09-03 description の欠落 | 修正後の観測 (解消) | 検証は合格、無効 0・有効 7,830 (レポートの最終更新 12-20) | GSC-DATASET-NESTED-SCHEMA-01 の案 03 は解消 | 不要 |
| 09-09 Dataset の creator の欠落、09-03 の license の欠落 | 任意の改善 | creator 3,783・license 3,905 アイテム (12-20)。本番の市区町村ランキング 1 ページで、親にはあり、入れ子の Dataset に無い (2027-01-01) | GSC-DATASET-NESTED-SCHEMA-01 の案 04 | 2027-01-09 |
| 09-09 商品スニペットの review・aggregateRating、販売者のリスティングの image ほか | 任意の改善 | 外部の販売先へ案内するページで、販売者のリスティングの対象にしない | GSC-PRODUCT-SCHEMA-POLICY-01 (2026-11-25 オーナー決定) で対応しない | 不要 |
| 08-24・09-03・09-12・09-21・10-05 クリック数の到達、09-03・10-05・12-02 月次の実績 | 実績のお知らせ | — | 対応不要 | 不要 |

### 送信済みビューの noindex 524 件

カードで決めた条件「12-26 に 500 件を超え、検証も未完了なら例のクロール日を見る」に当たった。

- **サイト側の実測 (2027-01-01)**: 本番のサイトマップ 49,601 URL から、ページの種類ごとに最大 25 件、計 395 件を Googlebot UA で取得した。noindex・リダイレクト・404・canonical の食い違いは 0 件。1 件だけ `/themes/household-food-spending` が 503 (別件。THEME-R2-FETCH-FANOUT-01)。
- **Google 側の記録**: 12-19 と 12-26 の URL 検査の 786 URL のうち、noindex による除外は `/search` の 1 件だけ (意図した指定)。市区町村ページ 160 件に noindex は無い。
- **未確認**: 524 件の URL とクロール日。週次の取得は noindex の例の一覧を保存していない。全体の noindex 45,702 件 (12-19) の種類別の棚卸しと合わせて GSC-COVERAGE-DEPLOY-01 で扱う。
