# local-finance-dashboard

全国の `/themes/local-finance` と県の `/areas/<県>/local-finance` は共通の `ThemePageLayout` と章の登録簿を使う。講座は `/themes/local-finance/guide` にまとめ、県は `?pref=01000`、開く講は `#lesson-7` の形で渡す。URL の県を切り替えても講座の正規 URL は一つ。

## 講座と実習の更新

- `data/themes/local-finance-lessons.json` の講番号が、出典・設問・解答を `data/themes/local-finance-guide.json` の表・用語・質問と結ぶ。講番号は共有リンクと記事内のリンクでも使う。教材の固定年度と、下記の実習で選ぶ年度は別々に明示する。
- `FinanceExercises.tsx` は県ページで交付税額・歳入総額（千円）、人口（人）、公表歳入比（%）を照合する。47件を同じ年にそろえ、歳入比の差が0.005ポイント以内の直近年を使う。順位は同値を同順位とし、次の順位は自分を上回る件数に1を足す。比較相手は総額と人口当たりの大小が逆転するうち、総額の最も近い県。
- 県内の市区町村別中央値と市区町村ページの実習は同じ `local-finance-trend.json` を使用。数値がある団体を等しく1件ずつ数える。欠測を0とみなさず、特別区の未収録項目を区別する。
- 更新時は R2 の `app/stats` の4指標と `app/areas` の47県の推移を同じ一時ディレクトリに復元し、リポジトリ直下で `node --import tsx apps/web/scripts/audit-local-finance-exercises.ts <appの親ディレクトリ>` を実行する。団体の過不足、中央値、URL、順位と比較先を検査する。講座の例題を更新する際は同じ年度の原表も確認する。

## 構成

- 地域選択は `ThemePrefectureProvider` で共有する。決算カードの2章は `ThemeFinanceCardsSections.tsx` から、財政フローは章の登録簿から読み込む。
- **規模と収支**: 実質収支 / 積立金（財政調整・減債・その他）/ 地方債。
- **財源と将来負担**: 財政力指数 / 経常収支比率 / 実質公債費比率 / 将来負担比率。当該県の観測値を表示する。
- **使途**: 選択県の財政フロー `finance-flow`（R2）。決算カードとフローの年度は独立し、それぞれの実年度を表示する。異なる県の初期フローは流用しない。
- 未選択は規模と収支、財政指標それぞれの章に47都道府県の決算比較表を表示する。フローの章は地域選択へ案内する。全指標索引から定義・ランキングへ到達できる。
- 全国ページでは市区町村別の推移を読み込まない。県内の集計は県本体の会計から分けて表示する。
- 市区町村の財政の推移の図 (`/areas/<県>/cities/<市区町村>/local-finance`) は、この feature の写し (`public/finance-cards/cities`) を読まない。照合済みの `app/stats/<key>/cities.json` から作る派生 `app/areas/<県>/cities/local-finance-trend.json` を読む (`packages/ranking` の `generate-city-finance-trend.ts`。LOCAL-FINANCE-CITY-TREND-01)。写しから取るのは市町村類型の名前だけ。

## データ（完全DBレス: Reference = 総務省 Excel から再生成可能）

| パス | 内容 | 生成 |
|---|---|---|
| `data/finance-cards.json` | 都道府県 47 × 2020-2024 × 12 指標（static import / SSR）| `apps/web/scripts/generate-finance-cards.py` |
| `public/finance-cards/cities/<県コード>.json` | 市区町村 1,741 団体 × 5 年（`type`/`years`/`flow`、client fetch）| `apps/web/scripts/generate-finance-cards-cities.py` |
| `public/finance-cards/similar-averages.json` | 23 類型 × 5 年の平均（=類似団体平均、client fetch）| 同上（市区町村スクリプトが併産）|

> 出典: 総務省 都道府県/市区町村 決算カード xlsx（`https://www.soumu.go.jp/iken/zaisei/card.html`）。年度→ページ: 都道府県は `card.html` 単一 Excel／市区町村は `card-21`〜`card-25.html`（令和2〜6＝2020〜2024）。
> 抽出セル（決算カードレイアウト）: 都道府県=値列 CQ。市区町村=左ブロック CO / 右ブロック CS / 歳入内訳 M / 目的別歳出 BF / 市町村類型 = 「市町村類型」ラベル右。
> **e-Stat には決算カード本体・類似団体区分が無い**（`.claude/rules/estat-api.md` 参照）。

### 再生成手順

```bash
# 都道府県（5 Excel）
cd /tmp && for y_id in "2020:000803850" "2021:000873474" "2022:000937781" "2023:000999084" "2024:001064044"; do \
  y=${y_id%%:*}; id=${y_id##*:}; curl -sA "Mozilla/5.0" -o kessan-$y.xlsx "https://www.soumu.go.jp/main_content/$id.xlsx"; done
python3 apps/web/scripts/generate-finance-cards.py

# 市区町村（card-21..25 から自動スクレイプ＋並列DL＋解析。openpyxl 必須）
python3 apps/web/scripts/generate-finance-cards-cities.py
```

## 残課題

- PBI 元サイトにある **都道府県プロフィール地図**は不要方針のため非掲載。
- 市区町村の年度トレンドは決算カードの取得年（2020-2024）に依存。
