---
name: release-squash-skip-token
description: develop→main を squash でマージすると、取り込んだ CI 記録コミットの skip-ci 印が本文に入り、本番デプロイが起動しない
metadata:
  type: feedback
---

develop→main の PR を squash (auto-merge の既定) でマージすると、GitHub が作るコミット本文に取り込んだコミットの件名が並ぶ。
CI の書き戻しコミット (キーワード観測の記録など) の skip-ci 印がそこに入ると、main への push の workflow が 1 本も作られず、`deploy-workers.yml` も動かない。

**Why:** 2026-11-13 の PR #1257 で起きた。マージは成功表示なので気づきにくい。`.husky/commit-msg` の検査はローカルのコミットしか見ない。

**How to apply (2026-11-20 追記):** 見張りの workflow がデプロイを自動で起動するようになった (PR #1289 で観測)。ただし、そのデプロイのあとは Post-Deploy Smoke が走らないので、デプロイの成功を確かめたら `gh workflow run post-deploy-smoke.yml --ref main` を手で起動する (カード RELEASE-SQUASH-SKIP-TOKEN-01)。2026-11-20 に `deploy-workers.yml` へ自動で起動する job を足し、2026-11-21 の PR #1290 で効いたことを確かめた (デプロイ 44868373784 → smoke 44869553869)。今は、見張りの起動したデプロイのあとに Post-Deploy Smoke の run ができたことを確かめるだけでよい。smoke は最初の死活の確認で落ちると画面の確認を飛ばすので、死活だけの失敗でも画面の確認が走ったかを見る。

**How to apply (元の手順):** release のマージ後は `gh run list --workflow deploy-workers.yml --branch main --limit 1` で run ができたかを必ず確かめる。無ければ `gh workflow run deploy-workers.yml --ref main` で手動起動する (2026-12-28 から、オーナー本人の「緊急 本番反映OK」が要る) (手動は常にデプロイする)。恒久対策はカード RELEASE-SQUASH-SKIP-TOKEN-01。関連: [[feedback_no_deploy_per_iteration]]

**How to apply (2026-12-03 追記):** GitHub が公開リポジトリの pull_request_target を既定で止めたので、見張りのデプロイ起動と、そのあとの Post-Deploy Smoke の起動の job を外した。代わりにリポジトリの squash の本文を PR の説明にしたので、PR の題名と説明に skip 指定を書かなければ main への push でデプロイが走る。マージ後にデプロイの run ができたかは引き続き確かめる (カード CI-PR-TARGET-BLOCKED-01)。
