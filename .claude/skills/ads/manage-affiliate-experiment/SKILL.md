---
name: manage-affiliate-experiment
domain: ads
description: アフィリエイト クリエイティブ A/B 実験のライフサイクル管理 (plan/start/observe/decide/close)。実験 registry (data/affiliate/experiments.json) と SSOT の variant エントリを整合させ、判定は決定的スクリプトに委ねる。Use when user says "アフィリエイトABテスト", "クリエイティブ実験", "variant 実験", "実験を開始/判定/終了".
primary_agent: affiliate-manager
co_agents: [improvement-triage, ga4-analyst]
---

アフィリエイト広告の **クリエイティブ A/B 実験を registry ベースで運用**する。
配分・計測の技術仕様は `reference/creative-ab-testing.md` (AFF-05 framework、実装済) を参照。

- **実験 registry (SSOT)**: `data/affiliate/experiments.json` — 書込はこの skill のみ
- **variant 実体**: 下記 2 種類 (`kind` で区別する)

### 実験の 2 種類 (★2026-08-04 に `kind: "code"` を新設)

| kind | variant の実体 | 配分 | 決着のしかた |
|---|---|---|---|
| `creative` (従来) | 台帳 `affiliate.ads` の `experimentId`/`variantId`/`weight` | client 加重ランダム + sticky | SSOT の weight 引き上げ / 敗者 `isActive:false` |
| **`code`** (新設) | **コード側の分岐** (どの広告を出すかでなく**どう出すか**) | **決定的ハッシュ** (例 slug) | **コード変更 PR**。weight を触っても変わらない |

`code` 実験は「本文にテキストを出すか 300x250 を出すか」のように**配置・フォーマットを比べる**もので、
広告エントリの差し替えでは表現できない。registry には**必ず登録する** — 登録しないと
`build-affiliate-operations-state.ts` の集約に現れず、稼働中の実験が誰にも見えなくなる
(実際 `blog-inbody-format` は 2026-08-04 の稼働開始時に未登録だった)。

`code` 実験で **weight の変更・`isActive:false` による敗者停止はできない**。close は
「勝ったフォーマットに寄せるコード変更 PR」で行い、registry には結果だけ記録する。
- **判定 (決定的)**: `build-affiliate-operations-state.ts` が invalid / collecting / ready-to-decide /
  inconclusive / closed を評価 (`lib/affiliate-operations-core.mjs`)。**モデルは期限計算・sample 到達判定をしない**
- **禁止**: 勝者の自動反映。effect/* 付与 (improvement-triage の排他領域)。develop push / R2 publish の自動実行

## モード

`/manage-affiliate-experiment [plan|start|observe|decide|close]`

### plan — 実験を設計する (registry 追加はまだしない)

1. 対象枠 (locationCode) と vertical を決め、`data/affiliate/affiliate-operations-latest.json` の
   `measurementGate` が `ready` で `ga4Snapshot` に variant dimension があることを確認
   (blocked のまま実験を始めない)。
2. **停止条件を事前固定**する: `minSamplePerVariant` (既定 1,000 imp) / `minDurationDays` (既定 28) /
   `maxDurationDays` (既定 84) / `primaryMetric` (ctr)。`ready-to-decide` は sample・期間・freshness・
   confound guard を通過して人間へ観測値を提示できる状態であり、勝者確定ではない。単一snapshotへ
   2標本比率検定を当てて「95%有意」を装わず、CTR・相対差・guardを併記して人間が判断する。
3. variant は 2〜3 個に絞る (4 個以上は必要サンプルが急増)。

### start — 実験を開始する

1. 台帳 `affiliate.ads` に同一 `experimentId`・別 `variantId` のエントリを 2〜3 件
   追加 (`/register-affiliate-banner` の Step 4 と同じ形式 + experiment フィールド)。
2. `data/affiliate/experiments.json` の `experiments[]` に registry エントリを追加:
   ```json
   {
     "experimentId": "ranking-sidebar-economy",
     "targetLocation": "sidebar-bottom",
     "variantIds": ["300x250-A", "text-cta-benefit"],
     "startedAt": "YYYY-MM-DD",
     "minSamplePerVariant": 1000,
     "minDurationDays": 28,
     "maxDurationDays": 84,
     "primaryMetric": "ctr",
     "decisionRule": "sample・期間・freshness・confound guard通過後にCTRと相対差を提示し、人間が判断する",
     "status": "active",
     "winnerVariantId": null
   }
   ```
3. 検証: `npx tsx .claude/scripts/ads/build-affiliate-operations-state.ts` で `experiments.invalid` が
   空であること (variant 重複 / weight 不正 / 対象枠不一致 / registry-SSOT 不整合を決定的に検出)。
4. 反映はユーザー確認の上 develop push (`publish-affiliate-ads.yml` が R2 反映)。

### observe — 進行状況を確認する

`affiliate-operations-latest.json` の `experiments` を読む (週次 CI は 2026-12-03 に廃止。生成は 2026-11-28 で凍っている)。更新は
`node .claude/scripts/ads/fetch-affiliate-ga4.cjs 28` (要 GA4 鍵) → `build-affiliate-operations-state.ts`。

`portfolioPilot: true` の実験の `data/affiliate/affiliate-experiment-history.csv` と `affiliate-pilot-readiness-latest.json` は、
週次 CI の廃止 (2026-12-03) で 2026-11-28 から更新されない (履歴として残す。pilot の状態を作る
`build-affiliate-pilot-state.ts` と履歴を追記する `append-ga4-affiliate-history.mjs` も削除した)。pilot を再開するときは、先にこれらを作り直す。
以下は pilot の手順の記録。
最新7日 snapshot だけを合算値とみなさない。sample・最短期間に到達したら、勝者を決めず次の露出停止へ進む。

### mature — portfolio pilot の露出を止めて成果を成熟させる

`affiliate-pilot-readiness-latest.json` の `recommendedAction.id` が
`stop-pilot-exposure-and-start-maturation` のときだけ実行する。

1. 2 variant の `isActive` を `false` にし、registry を `status: "maturing"`、
   `exposureEndedAt: YYYY-MM-DD` に更新する。通常在庫へフォールバックするので広告枠自体は消さない。
2. deploy 後、`maturityDate = exposureEndedAt + outcomeMaturityDays` まで待つ。
3. 成熟日に `moshimo-report.mjs --from <startedAt> --to <maturityDate>` を実行する。
   `from` が開始日より前の report は実験前成果が混ざるため成熟扱いにしない。
4. pilot state が `ready-to-present` になっても勝者は自動反映せず `decide` で人へ提示する。

### decide — ready-to-decide の実験を人間に提示する

1. `experiments.readyToDecide` の variant 別 imp / click / CTR を表で提示。
2. `decisionGuards`、CTR、相対差を添えて **ユーザーに判断を仰ぐ** (自動採用しない)。
   `measurement-gate-blocked` / `confounded` があれば判定不能のままにする。
3. 効果の記録は `.claude/rules/evidence-based-judgment.md` のテンプレで
   `data/improvement/affiliate-improvement/improvement-log.md` (affiliate-improvement) に書き、status 更新は improvement-triage へ。

### close — 実験を終了する

1. ユーザー決定に従い実体を変更する。**kind で手段が違う**:
   - `creative`: SSOT (台帳 `affiliate.ads`) の weight 引き上げ / 敗者 `isActive: false`
   - `code`: **勝ったフォーマットに寄せるコード変更 PR** (割当関数を撤去するか片方に固定する)。
     weight も `isActive` も効かないので、SSOT をいじろうとしないこと
2. registry の該当エントリを `"status": "closed"`, `"winnerVariantId": "<id>"`, `"closedAt": "YYYY-MM-DD"` に更新。
3. `build-affiliate-operations-state.ts` 再実行で `experiments.closed` に移ることを確認。

## 関連ファイル

| ファイル | 役割 |
|---|---|
| `reference/creative-ab-testing.md` | 配分方式 (client 加重ランダム + sticky)・GA4 計測・停止ルールの現行仕様 |
| `data/affiliate/experiments.json` | 実験 registry (SSOT) |
| `.claude/scripts/ads/build-affiliate-operations-state.ts` | 決定的判定 + 集約 state 生成 |
| `packages/ops/src/ads/lib/affiliate-operations-core.mjs` | 判定コア (純粋関数・`node --test` 対象) |
| `packages/ops/src/ads/__tests__/affiliate-operations-core.test.mjs` | 判定コアの fixture テスト (gate/実験 status/state validate) |
| 台帳 `affiliate.ads` | variant 実体 (experimentId/variantId/weight) |
| `apps/web/src/features/ads/components/VariantAdSlot.tsx` | 出し分け実装 (client 加重ランダム + sticky) |
