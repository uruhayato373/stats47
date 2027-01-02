# Memory Index

## 働き方・オーナーの好み
- [reply in japanese](feedback_reply_in_japanese.md)・[periodic progress reports](feedback_periodic_progress_reports.md) — 返答は常に日本語 / 長い作業は約5分おきに実測で進捗を伝える
- [bypass permissions](feedback_bypass_permissions.md)・[autonomous execution](feedback_autonomous_execution.md) — Agent は確認なしで最後まで処理 / スキル実行は確認不要で自動処理
- [agent output contract](feedback_agent_output_contract.md)・[codex delegation](feedback_codex_delegation_token_saving.md) — Agent prompt 冒頭に Task Capsule と OUTPUT FORMAT。読み取りの確認・調査は Codex に分担
- [commit in batches](feedback_commit_in_batches.md)・[no deploy per iteration](feedback_no_deploy_per_iteration.md) — 修正を重ねる間は毎回コミットせず、まとまりで 1 回 / 指示なしに main へ出さない。本番は 1 日 1 回
- [release squash skip token](feedback_release_squash_skip_token.md)・[batch production builds](feedback_batch_production_builds.md) — squash 本文の skip-ci 印で本番デプロイが起動しない。マージ後に run を確認 / 本番ビルドは修正ごとに回さず節目に 1 回
- [expand first publish once](feedback_expand_first_publish_once.md) — 今は展開をすべて作る時期。公開は最後に1回。段階公開や計測での絞り込みを勧めない (2026-12-27)
- [old year is not exclusion reason](feedback_old_year_is_not_exclusion_reason.md) — e-Stat の値は県も市区町村もすべて展開。外してよいのは定義違い・値の誤り・値が無いの3つだけ。基準を自分で足さず、未展開は pending と書く (2027-01-02)
- [file backlog as you go](feedback_file_backlog_as_you_go.md)・[portfolio keep decision](feedback_portfolio_keep_decision_2026_10.md) — 範囲外の課題は見つけた時点で backlog へ / 2026-10-11 は SNS・テーマ・Geo・商品を継続と決めたが、2026-12-03 に YouTube・TikTok・KDP は撤退。簡素化は系統内の是正で
- [business vs content issues](feedback_business_vs_content_issues.md)・[content four types](feedback_content_four_types.md) — 事業イシューと問いの台帳を混ぜない / 全コンテンツは 4 型のどれか。未分類で作らない
- [reference ui measure live](feedback_reference_ui_measure_live.md)・[kindle check by agent](feedback_kindle_check_by_agent.md) — 見本 UI は実物の computed style を測ってから / Kindle の表示確認はオーナーに頼まず自分で撮る
- [permission grant owner only](feedback_permission_grant_owner_only.md)・[brand problem not career](feedback_brand_problem_not_career.md) — GA4/GCP の権限付与は最後をオーナーへ / 訴求は経歴「元県庁職員」でなく課題解決で。bio に絵文字も使わない

## 事業・収益化
- [monetization contract](project_monetization_contract.md) — AdSense の現行と口座。収益の主は AdSense・データ商品は付加 (2026-12-03 に KDP を外し、2026-12-04 にノウハウ商品を e-Stat × Claude Code キット 1 本に集約)。アフィリエイト広告は 2026-11-12 に停止
- [business plan adaptation](project_business_plan_adaptation_contract.md)・[product ledger](project_product_ledger.md) — 外部事業計画は 25 章の適合差分で取り込む / 商品の判断・価格実験の台帳。12-30 判定まで価格固定
- [coconala withdrawal](project_coconala_withdrawal.md)・[product catalog contract](project_coconala_product_factory.md) — 2026-10-19 撤退、11-08 に台帳と自動化を削除 / 商品定義・公開記録・納品版・販売準備を分ける
- [note product rollout](project_note_product_rollout.md)・[kindle publishing factory](project_kindle_publishing_factory.md) — note 商品は固定 SHA の納品版から作る / EPUB3 生成・30% 書き下ろし必須・KDP は人手 (2026-12-03 から新規投資なし)
- [kdp bookshelf archived view](reference_kdp_bookshelf_archived_view.md) — 本棚の既定表示はアーカイブ済みを出さない (KDP は 2026-12-03 に事業から外れ、既刊の保守のみ)
- [asp site attribution](project_asp_site_attribution.md) — 共用 ASP 口座のサイト帰属を assert (stats47 のアフィリエイトは 2026-11-12 に停止。再開時と doboku-note 用)
- [competitor indicator benchmark](project_competitor_indicator_benchmark.md)・[competitor riskmap jp](project_competitor_riskmap_jp.md) — 指標数は競合超え。課題は需要と CTR / SNS 直接競合 @riskmap.jp

## 計測・分析
- [measurement weekly recorded first](feedback_measurement_weekly_recorded_first.md)・[measurement cycle ci](project_measurement_cycle_ci.md) — ログイン計測は土曜の記録から読む / 土曜 CI 計測→Mac 認証計測→レビュー
- [review cadence wiring](project_review_cadence_wiring.md)・[ga4 setup](project_ga4_setup.md) — 週次・月次レビューの配線と判定 / GA4 のイベント・Consent Mode
- [ga4 double pageview](feedback_ga4_double_pageview.md)・[ga4 history unreliable wow](feedback_ga4_history_unreliable_wow.md) — SPA の手動 page_view と拡張計測の二重計測 / WoW は GA4 でなく GSC clicks で
- [ga4 journey referrer](feedback_ga4_journey_referrer_over_navclick.md)・[gsc export false positive](feedback_gsc_export_false_positive.md) — 回遊は nav_click でなく referrer で読む / GSC の ZIP は内容・件数・帰属まで照合
- [gsc coverage remediation loop](project_gsc_coverage_remediation_loop.md)・[gsc coverage drilldown](project_gsc_coverage_drilldown.md) — カバレッジ是正。入力週の鮮度を fail-closed で / 6 種別の drilldown CSV を週次集約
- [lcp optimization](feedback_lcp_optimization.md)・[scan pending improvements](reference_scan_pending_improvements.md) — LCP は要素の特定が先 / 改善ログから pending を抽出するスクリプト
- [model usage cycle](project_model_usage_cycle.md)・[weekly plan content over sns](feedback_weekly_plan_content_over_sns.md) — モデル/effort 最適化と canary / 週次 Must は記事と SEO、SNS は下げる
- [analysis question drift](feedback_analysis_question_drift.md)・[analysis refute mandatory tests](feedback_analysis_refute_mandatory_tests.md) — 分析は台帳の問いの語で答える / 反証は計算手順つきの必須試験に

## データ・e-Stat・R2
- [authored ledgers in data](feedback_authored_ledgers_in_data.md)・[r2 writes ci only](project_r2_writes_ci_only.md) — 判断して書く台帳は data/ に JSON+Schema / remote R2 が唯一の正本。ローカルミラーなし
- [r2-write pending replaced](feedback_r2_write_pending_replaced.md)・[data refresh cancel mismatch](feedback_data_refresh_cancel_mismatch.md) — r2-write の待機は 1 本だけ / 同期中に止めると画面が空。監査と再実行
- [check ci job scope](feedback_check_ci_job_scope_before_launch.md)・[sync snapshots checks out main](feedback_sync_snapshots_checks_out_main.md) — 長い CI は起動前に範囲と所要を確認 / sync-snapshots は main を checkout する
- [sync-snapshots task names](feedback_sync_snapshots_task_names.md)・[snapshot gap audit first](feedback_snapshot_gap_audit_first.md) — カテゴリ一覧は only=master / 欠落に見えたら生成側の関数で 1 件確かめる
- [local r2 overlay](feedback_local_r2_overlay_for_generated_snapshots.md)・[estat expansion pipeline](project_estat_expansion_pipeline_2026_07.md) — 手元生成 snapshot は r2-overlay-server で見る / 2026-07 時点の実数と SSDS の列挙
- [estat old tables expansion](project_estat_old_tables_expansion_2026_12.md) — 古い表まで全採否し約 1.9 万件へ (2026-12-31)。429・登録年の誤り・束の上限・名前で県を読む軸
- [estat backfill lessons](project_estat_backfill_lessons.md)・[estat wage survey](reference_estat_wage_survey.md) — backfill は UPSERT（他ソース年度を消さない） / 賃金構造基本統計の表構造と登録キー
- [kakei expansion gotchas](project_kakei_expansion_pipeline_gotchas.md)・[kakei marketing book](project_kakei_marketing_book_pipeline.md) — 家計調査の地域コード写像・export の罠・市別の長い系列の比べ方 / 家計調査の本を全ページ解決・企画台帳
- [lens belongs to survey](feedback_lens_belongs_to_survey.md)・[survey linkage ssot](project_survey_linkage_ssot.md) — 切り口は本でなく調査の持ち物 / ranking↔調査の紐付けの正本
- [ssds denominator evidence](feedback_ssds_denominator_evidence.md) — SSDS の分母は公式算式で確定
- [metric display state](feedback_metric_display_state.md)・[metric text edit](feedback_metric_text_edit_changes_semantics.md) — 計算方法・年・地域は表示状態を一括確定 / 指標の文言を変えたら分母・期間の判定を前後で比べ ranking のテストも流す
- [ranking publish pipeline gap](project_ranking_publish_pipeline_gap.md)・[ranking download onthefly](project_ranking_download_onthefly.md) — 公開は isActive 以外に KNOWN・R2・OGP が要る / ダウンロードは route でその場生成
- [backlog ranking key audit](feedback_backlog_ranking_key_audit.md)・[theme selection backfill](project_theme_selection_backfill_pipeline.md) — backlog の ranking_key は実在確認してから / テーマ選定の夜間 backfill と決定的 gate
- [theme indicator research](feedback_theme_indicator_research_pattern.md)・[source vault layout](project_source_vault_expanded_layout.md) — テーマ指標は一次資料と e-Stat ID を同時に解決 / 参考文献は Drive の版フォルダへ展開配置
- [open data skip local portals](feedback_open_data_skip_local_portals.md)・[listmodels not proof](feedback_listmodels_is_not_proof_of_usable.md) — 特定の市・県だけのオープンデータは取得・展開しない / API の一覧は使える証拠でない。1 回叩く

## サイト (Next.js・UI)
- [generatestaticparams r2 notfound](feedback_generatestaticparams_r2_notfound_stuck.md)・[nextjs ssg cookies](feedback_nextjs_ssg_cookies.md) — R2 依存 route の gSP は空配列だけ (キー列は notFound 固着・関数なしは毎回描画) / layout 配下で cookies() を呼ぶと SSG 崩れ
- [home pure ssg r2 empty](feedback_home_pure_ssg_r2_empty.md)・[workers env r2 skip](feedback_cloudflare_workers_env_r2_skip.md) — トップは force-dynamic / 本番で空なら CLOUDFLARE_WORKERS の R2 skip を疑う
- [workers self fetch](feedback_workers_self_fetch_unbundle.md)・[sticky aside max h](feedback_sticky_aside_max_h.md) — 自ドメイン fetch は ASSETS binding で / grid 内 sticky aside は max-h と overflow 必須
- [page semantic dedup](feedback_page_semantic_dedup_contract.md)・[no feature specific components](feedback_no_feature_specific_components.md) — 同じ意味の UI の描画担当を 1 つに / 専用部品を作らず既存部品 1 つ
- [hand synced duplication](feedback_hand_synced_duplication.md)・[client barrel heavy deps](feedback_client_barrel_heavy_deps.md) — 手で同期する二重管理は必ずずれる / dev が遅いときは barrel 経由の重い依存
- [dev server web only](feedback_dev_server_web_only.md)・[dev streaming hidden dom](feedback_dev_streaming_hidden_dom_copies.md) — dev は npm run dev:web / localhost の DOM は hidden の写しで 2 倍に見える
- [geo question first](feedback_geo_question_first.md)・[geo source initial display](feedback_geo_source_initial_display.md) — 地域分析は問い→型→見せ方で設計 / GIS は操作前の初期表示も検証
- [geo mesh evidence](feedback_geo_mesh_evidence_integrity.md)・[geo publication boundary](feedback_geo_publication_boundary.md) — 途中地図はメッシュ境界と丸め前で検証 / Geo は全入力集合と途中 artifact を必須
- [recurrence guard scripts](project_recurrence_guard_scripts.md)・[page quality ui review](project_page_quality_ui_review.md) — 過去事故由来の guard 一覧 / 週次ページ品質とスクショ確認
- [city choropleth design](project_city_choropleth_design.md)・[sankey landing views](project_sankey_landing_views.md) — 市区町村コロプレスの設計結論 / Sankey 着地ビュー
- [theme dashboard enhancement](project_theme_dashboard_enhancement.md)・[careerdata expansion](project_careerdata_expansion.md) — テーマページ強化計画 / CareerData.jp 展開
- [bundled CJS dataset paths](feedback_bundled_cjs_dataset_paths.md) — 管理画面の CJS は __dirname が /ROOT

## ブログ・ランキング解説
- [blog publish cloud first](project_blog_publish_cloud_first.md)・[blog auto publish reconcile](project_blog_auto_publish_reconcile_limits.md) — 公開は publish-blog.yml、直列ディスパッチ / 公開の skip と停止の条件
- [bulk blog publish isr 404](feedback_bulk_blog_publish_isr_404.md)・[blog revise isr stale entry](feedback_blog_revise_isr_stale_entry.md) — 一括公開の ISR 404 / 改稿の公開前に本番ページを取得しない
- [blog remediation loop](project_blog_remediation_loop.md)・[critic same worktree](feedback_critic_same_worktree.md) — 品質是正の順は remediation-queue / blog-critic は記事と同じ worktree で起動。審査役 1 体の PASS を鵜呑みにしない
- [blog mass rewrite lessons](project_blog_mass_rewrite_lessons.md)・[blog brushup risk](project_blog_brushup_risk_2026_05_25.md) — 大量リライトは 15〜20 本ずつ / 自動 brushup は本文数値の突合が要る
- [blog brushup dbless](project_blog_brushup_dbless_scaffold.md)・[blog svg lineage](project_blog_svg_lineage_enforcement.md) — brushup の DB レスの落とし穴 / 1 画像 = 1 設定ファイル
- [blog topic queue](project_blog_topic_queue_seo_expansion.md)・[blog background codex only](feedback_blog_background_codex_only.md) — 次に書く記事は topic-queue.json / 背景は Codex で作り git に置く
- [blog photo reuse](feedback_blog_photo_reuse.md) — 専用の写真が無い記事は、題材の近い写真を台帳で借りてよい (2026-12-27)
- [blog photo thumbnail](project_blog_photo_thumbnail.md)・[chart ledger read first](feedback_chart_ledger_read_first.md) — 新規サムネイルは写真風・旧経路は触らない / 図の欠けを語る前に台帳を読む
- [chart image copy](../rules/chart-image-copy.md)・[stat image type ledger](feedback_stat_image_type_ledger_first.md) — 画像内の説明文を最小にする規約 / 統計画像は描く前に型を引く
- [ai content remediation](project_ai_content_remediation_queue.md)・[ai content headless batch](project_ai_content_headless_claude_batch.md) — ranking AI 解説は全量 done / 個別改善は headless author+critic

## SNS・note
- [sns reorg](project_sns_reorg_2026_07.md)・[sns growth emotion themes](feedback_sns_growth_emotion_themes.md) — SNS の正典と投稿台帳。YouTube は 2026-12-03 に撤退 / 伸びは感情喚起。信頼性で差別化
- [sns competitor search](feedback_sns_competitor_search.md)・[sns gallery console](project_sns_gallery_and_ig_cron_fix.md) — 競合検索はテーマ別の名乗りも / 管理コンソール npm run admin
- [sns scheduling limits](project_sns_scheduling_limits.md)・[sns title unicode hydration](feedback_sns_title_unicode_hydration.md) — X 予約の文字数と Threads の予約上限 / 絵文字の分断で hydration 不一致
- [remotion resolved slide props](feedback_remotion_resolved_slide_props.md)・[react to news](project_react_to_news_pipeline.md) — カルーセルは slide ごとに解決 / 時事ネタを即 SNS へ
- [x post url integrity](feedback_x_post_url_integrity.md)・[x scheduled bulk delete](feedback_x_scheduled_bulk_delete.md) — posted 判定は status URL と本文一致で / X 予約の一括削除は残 0 まで繰り返す
- [publish x ui](project_publish_x_ui_2026_04.md)・[instagram paused](project_instagram_paused_2026_10_27.md) — publish-x の UI 対応 / X・IG・Threads の投稿は 2026-12-09 から停止中 (戦略の練り直し待ち)。勝手に enable・投稿しない。[IG 10K 戦略](project_sns_10k_roadmap.md) も停止中は実行しない
- [instagram graph api](project_instagram_graph_api_setup.md)・[note article ledger](project_note_article_ledger.md) — IG Graph API の設定 / note 記事は台帳 + R2
- [note image assets](project_note_image_assets_contract.md)・[note product card ssot](feedback_note_product_card_ssot.md) — note 画像の契約 / 商品カードは実商品の正本から
- [note publish automation](feedback_note_publish_automation.md)・[note publish flow](project_note_publish_flow_2026_06.md) — 本文は 1 回の paste で入れる / エディタの公開手順
- [note profile launch](feedback_note_profile_launch.md)・[note editor autosave](feedback_note_editor_autosave_drafts.md) — note 用 profile は Playwright で起動 / エディタは操作を自動保存する
- [note hashtag api quirks](feedback_note_hashtag_api_quirks.md)・[note paid landing patch](project_note_paid_landing_patch.md) — タグの順不同・書換・削除 / 有料記事の無料部分は PUT で直す
- [note attachment limits](project_note_attachment_upload_limits.md)・[note update mode](project_note_update_mode_learnings.md) — 添付 upload は 1 日 10 回 / カバーと本文の更新の手順
- [note ins img bug](project_note_ins_img_heading_placement_bug.md)・[note internal link breaks](project_note_internal_link_breaks_on_publish.md) — 画像が見出し直後にずれる未解決バグ / 内部リンクは note URL に
- [note cover overlap](project_note_cover_overlap_validator.md)・[voicevox setup](reference_voicevox_setup.md) — カバー SVG の文字重なり検査 / VOICEVOX のローカル起動

## CI・git・開発環境
- [fetch origin first](feedback_fetch_origin_before_implementing.md)・[shared working copy git race](feedback_shared_working_copy_git_race.md) — 実装前に fetch と origin との差分確認 / 同じ作業ツリーの同時作業は worktree で分ける
- [develop had no ci gate](feedback_develop_had_no_ci_gate.md)・[run full web tests](feedback_run_full_web_tests_before_push.md) — develop の検査ゲートと preflight / 部品・route を変えたら push 前に vitest 全件
- [test and ci wait budget](feedback_test_and_ci_wait_budget.md) — 開発中は related、全件は develop 前に 1 回
- [ci speed is wait time](feedback_ci_speed_wait_time.md)・[ci cancelled looks like failure](feedback_ci_cancelled_looks_like_failure.md) — CI 短縮は人の待ち時間で測る / cancel は失敗に見える
- [ci foreign tree overlay](feedback_ci_foreign_tree_overlay.md)・[typecheck scripts cache](feedback_typecheck_scripts_cache.md) — main で生成して develop へ写すと巻き戻る / 差分キャッシュが型エラーを隠す
- [debt baseline shrink only](feedback_debt_baseline_shrink_only.md)・[gh api rate budget](feedback_gh_api_rate_budget.md) — 負債の baseline は縮小専用 / gh run watch は --interval 60、状態は runs API でまとめて取る
- [exit code not via pipe](feedback_exit_code_not_via_pipe.md)・[mutation test passes wrongly](feedback_mutation_test_passes_wrongly.md) — pipe 越しの exit code は常に 0 / 赤/緑の理由を毎回読む
- [workflow arg vector quoted](feedback_workflow_arg_vector_quoted.md)・[workflow policy comment import](feedback_workflow_policy_comment_import.md) — workflow の引数列は bash 配列で / コメント内の import も依存と数えられる
- [help flag runs script](feedback_help_flag_runs_script.md)・[check why removed](feedback_check_why_removed_before_reviving.md) — 自作スクリプトは --help で本処理が走る / 復活の前に削除理由を確認
- [removed source silent fallback](feedback_removed_source_silent_fallback.md)・[consistency audit](project_consistency_audit_mechanism.md) — 出どころを消すなら読み手も同じ差分で。代わりの文字で埋めない / agent/skill/script のドリフト検査
- [delete branch on merge unsafe](feedback_delete_branch_on_merge_unsafe.md)・[github actions pr creation](feedback_github_actions_pr_creation.md) — 自動削除をオンにすると develop が消える / Actions の PR 作成には権限設定が要る
- [cloud github api mcp only](feedback_cloud_github_api_mcp_only.md)・[cloud workflow dispatch 403](feedback_cloud_session_workflow_dispatch_403.md) — クラウドでは GitHub 操作は MCP だけ / クラウドの dispatch は依頼ファイル経由
- [review agent ran cloud write](feedback_review_agent_ran_cloud_write.md)・[cloudflare token](project_cloudflare_token_consolidated.md) — 検証 agent に外部書込の禁止を書く / Cloudflare token は 1 個に集約
- [env local ci consolidation](project_env_local_ci_consolidation.md)・[backlog card move fence aware](feedback_backlog_card_move_fence_aware.md) — 秘匿値は CI 専任 / カード移動はフェンス対応で分割
- [next eslint unpatched braces](feedback_next_eslint_unpatched_braces.md)・[zsh word splitting](feedback_zsh_word_splitting.md) — braces の脆弱性は限定 override で / Bash ツールは zsh。未クォート変数が分かれない
- [browser use cleanup](feedback_browser_use_cleanup.md)・[native chrome session export](feedback_native_chrome_session_export.md) — browser-use の daemon は pkill で止める / Google 認証の export は専用 profile のコピーで
- [playwright profile dual os](feedback_playwright_profile_dual_os.md) — Playwright profile の root の決め方
- [codex exec stdin](feedback_codex_exec_stdin.md)・[codex mcp model override](feedback_codex_mcp_model_override.md) — codex exec は </dev/null で閉じる / Codex MCP は model を上書きする
- [codex image registered route](feedback_codex_image_registered_route_only.md)・[workflow worktree base and deps](feedback_workflow_worktree_base_and_deps.md) — 画像生成は登録済み経路だけ / Workflow の worktree は古い起点で deps 無し
- [tmp worktree lost on resume](feedback_tmp_worktree_lost_on_resume.md)・[worktree junction deletes target](feedback_worktree_junction_deletes_target.md) — scratchpad の worktree は再開で消える / junction の worktree remove が本体を消す
- [worktree node modules resolve main](feedback_worktree_symlinked_node_modules_resolve_main.md)・[move script staged renames](feedback_move_script_staged_renames.md) — @stats47 だけ worktree へ張る / 移動の道具は改名を index に載せる。移動の commit を最初に作る
- [scheduled task prompt drift](feedback_scheduled_task_prompt_drift.md) — 定例 stats47-daily の指示文は git 外で台本に追従しない / 段の一覧を書かず runs.jsonl の steps を正本に
- [notebooklm mac login](reference_notebooklm_mac_login.md) — Mac の NotebookLM CLI は --browser-cookies chrome でログイン (画面ログインは誤判定)。Gemini のノートブックも同じ

## Windows・会社 PC
- [windows script portability](feedback_windows_script_portability.md)・[windows npm rolldown binding](feedback_windows_npm_install_rolldown_binding.md) — Windows で落ちる書き方 / Rolldown の lock 欠落
- [windows remotion render](feedback_windows_remotion_render.md)・[codex blocked on windows proxy](feedback_codex_blocked_on_windows_proxy.md) — Windows の Remotion 描画の準備 / 会社 PC の Codex は一時 503
- [proxy preload for fetch](proxy-preload-for-fetch-scripts.md)・[two machine local footprint](project_two_machine_local_footprint_2026-09.md) — 会社 PC で fetch を通す node --import / 2 台運用の dotfiles と mirror
