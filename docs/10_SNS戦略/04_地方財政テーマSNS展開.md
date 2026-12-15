---
type: sns-strategy
status: active
tags: [localfinance, sns]
---

# SNS 展開計画 — 地方財政テーマ（2026年3月）

> 2026-03-12 時点の比較テーマ候補。過去の制作例を含む。配信可否は [実行規約 §0](../../.claude/rules/sns-content-standards.md) に従う。

## 既存実績

- Ranking 静止画+動画: 25指標を X/Instagram/TikTok に同時投稿済み
- Bar Chart Race 動画: 25ランキングを 4PF に投稿済み
- Compare / Correlation: 未投稿（コンポーネントは実装済み）

## 地方財政テーマの SNS コンテンツ案

### Ranking（静止画+ショート動画）— `/render-sns-stills` + `/post-x` / `/post-ig-6angles`

制作前に指標の現行キー、年次、単位、着地先を確認する。

| # | ranking_key | テーマ | テンプレ型 | 訴求ポイント |
|---|---|---|---|---|
| S-1 | fiscal-strength-index-prefecture | 財政力指数 | 衝撃事実型 | 「東京の財政力指数は2位以下の2倍」 |
| S-2 | current-balance-ratio | 経常収支比率 | 逆説型 | 「大阪府は収入の100%が固定費に消える」 |
| S-3 | real-public-debt-service-ratio | 実質公債費比率 | 衝撃事実型 | 「北海道だけが18%ライン超え」 |
| S-4 | future-burden-ratio | 将来負担比率 | 問いかけ型 | 「あなたの県の将来の借金、知ってますか？」 |
| S-5 | per-capita-education-expenditure-pref-municipal | 1人当たり教育費 | 問いかけ型 | 「子ども1人にいくら使ってる？」 |
| S-6 | per-capita-welfare-expenditure-pref-municipal | 1人当たり民生費 | 衝撃事実型 | 「福祉に最もお金を使う県は？」 |
| S-7 | local-tax-ratio-pref-finance | 地方税割合 | 対決型 | 「自力で稼ぐ県 vs 交付税頼みの県」 |
| S-8 | personnel-expenditure-ratio-pref-finance | 人件費割合 | 逆説型 | 「職員の人件費が財政を圧迫する県は？」 |
| S-9 | laspeyres-index-prefecture | ラスパイレス指数 | 問いかけ型 | 「あなたの県の公務員給与、国より高い？低い？」 |
| S-10 | avg-salary-admin-prefecture | 一般行政職 平均給与月額 | 衝撃事実型 | 「公務員の月給、県でこんなに違う」 |
| S-11 | governor-salary-prefecture | 知事の給料月額 | 衝撃事実型 | 「あなたの県知事の月給は？最高142万」 |
| S-12 | retirement-allowance-admin-prefecture | 定年退職者 平均退職金 | 衝撃事実型 | 「公務員の退職金、県でこんなに違う」 |
| S-13 | bonus-admin-prefecture | 公務員のボーナス | 問いかけ型 | 「公務員のボーナス、あなたの県は？」 |
| S-14 | avg-salary-police-prefecture | 警察官 平均給与月額 | 衝撃事実型 | 「警察官の月給が最も高い県は？」 |

### Bar Chart Race（時系列動画）— `/bar-chart-race`（--step generate|render|captions）

複数年度データがある指標で「変化」を見せる。

| # | ranking_key | テーマ | 見どころ |
|---|---|---|---|
| BCR-1 | fiscal-strength-index-prefecture | 財政力指数の推移 | バブル期→リーマンショック→現在の変動 |
| BCR-2 | welfare-expenditure-ratio-pref-finance | 民生費割合の推移 | 高齢化で民生費が年々増加する構造 |
| BCR-3 | local-tax-ratio-pref-finance | 地方税割合の推移 | 地方分権改革の効果は出ているか |
| BCR-4 | personnel-expenditure-ratio-pref-finance | 人件費割合の推移 | 行政改革・定員削減の効果 |
| BCR-5 | laspeyres-index-prefecture | ラスパイレス指数の推移 | 2012-2013年に全県が急上昇→急降下する「震災スパイク」が最大の見どころ。国家公務員給与の臨時削減で相対的に地方が高く出た構造を可視化 |

### Compare（2地域比較）— `/preview-remotion --type comparison`

**方針**: 対決ペアと指標テーマを独立管理し、ペア × テーマの組み合わせで動画を量産する。各テーマ5指標を順に比較し、勝敗を積み上げる60〜90秒のショート動画。

#### 指標テーマ

| # | テーマ名 | 訴求 | 指標 |
|---|---|---|---|
| T-1 | 財政比較 | 「財政的に強いのはどっち？」 | 財政力指数 / 経常収支比率 / 実質公債費比率 / 将来負担比率 / 地方税割合 |
| T-2 | 公務員になるなら？ | 「待遇がいいのはどっち？」 | 平均給与月額 / ボーナス / 退職金 / ラスパイレス指数 / 時間外手当 |
| T-3 | 税金の使い方対決 | 「住民にお金を使ってるのは？」 | 1人当たり歳出 / 1人当たり教育費 / 1人当たり民生費 / 人件費割合 / 民生費割合 |
| T-4 | 知事と警察官の給料 | 「トップの給料が高いのは？」 | 知事の給料 / 警察官給与 / 平均給与月額 / ボーナス / 退職金 |
| T-5 | 借金ヤバいのはどっち？ | 「将来の負担が大きいのは？」 | 将来負担比率 / 実質公債費比率 / 経常収支比率 / 民生費割合 / 財政力指数 |

#### 対決ペア

| # | 対決 | コンセプト | 注目ポイント |
|---|---|---|---|
| CMP-1 | 東京都 vs 大阪府 | 2大都市対決 | 知事給料で大阪が逆転（東京50%カット） |
| CMP-2 | 東京都 vs 島根県 | 最強 vs 最弱 | 財政力5倍差。でも実質収支比率は島根が上 |
| CMP-3 | 北海道 vs 沖縄県 | 北と南の端 | 北海道だけ実質公債費比率18%超え |
| CMP-4 | 神奈川県 vs 埼玉県 | 首都圏ライバル | 人口規模が近いのにどこで差がつく？ |
| CMP-5 | 愛知県 vs 大阪府 | 製造業 vs 商業 | 財政力は愛知が上、歳出構造は大きく異なる |
| CMP-6 | 兵庫県 vs 福岡県 | 地方中核対決 | 兵庫の将来負担比率313%の衝撃 |
| CMP-7 | 石川県 vs 富山県 | 隣県対決 | 能登地震で石川の時間外手当が全国1位 |

### Correlation（相関散布図）— `/preview-remotion --type correlation`

2指標の関係性を散布図で見せる。

| # | X軸 | Y軸 | 仮説 |
|---|---|---|---|
| COR-1 | 財政力指数 | 地方税割合 | 財政力が高い県は自力で稼いでいるか |
| COR-2 | 人件費割合 | 経常収支比率 | 人件費が財政硬直化の主因か |
| COR-3 | 1人当たり教育費 | 大学進学率 | 教育投資は進学率に影響するか |
| COR-4 | 財政力指数 | 実質収支比率 | 財政力が高い県ほど黒字か（島根県の逆転も注目） |
| COR-5 | ラスパイレス指数 | 財政力指数 | 財政が豊かな県ほど公務員給与は高いのか |
| COR-6 | 平均給与月額 | 平均年齢 | 年齢が高い県ほど給与も高いのか |
| COR-7 | 知事給料 | 財政力指数 | 財政が豊かな県ほど知事の給料は高いのか |
