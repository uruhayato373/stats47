import fs from 'node:fs';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@stats47/components';
import {
  driveAbsolutePath,
  resolveDriveRoot,
} from '@stats47/ops/sns/sns-drive-assets.mjs';
import Link from 'next/link';
import { datasetPath } from '../../../../config/datasets.mjs';
import {
  shoppingSlots,
  foodUrl,
} from '../../../../packages/ops/src/sns/lib/shopping-reels.cjs';
import { loadAll, type Post } from '@/lib/server/posts-store';
import { snsReferrals } from '@/lib/server/sns-referrals';
import { reelEvidence } from '@/lib/server/sns-experiments';
import { hasError, readJson, wrap } from '@/lib/server/state-io';
import { PilotProfileLink } from './pilot-profile-link';

export async function ShoppingReels() {
  const root = await resolveDriveRoot().catch(() => null);
  const state = wrap(() => {
    const ledger = readJson(datasetPath('sns.experiments'));
    const slots: {
      post: Post;
      proposedAt: string;
      profileCheckedAt: string | null;
      pagePath: string;
    }[] = shoppingSlots(ledger, loadAll());
    return slots.map((s) => {
      const p = s.post;
      const live =
        p.approval?.state === 'approved' &&
        ['scheduled', 'posted'].includes(p.status) &&
        !p.deleted_at;
      const result = live
        ? reelEvidence(p, s.proposedAt, foodUrl, s.pagePath)
        : null;
      const status =
        result?.status ??
        (p.deleted_at || p.approval?.state === 'rejected'
          ? '見送り'
          : p.approval?.state === 'approved'
            ? '承認済み・未予約'
            : '下書き・承認待ち');
      return { ...s, status, result };
    });
  });
  if (hasError(state))
    return <p>食費のリールの審査記録を確認　{state.error}</p>;
  if (!state.length) return null;
  const report = snsReferrals();
  const query = new URL(foodUrl).searchParams;
  const attribution =
    hasError(report) || !Array.isArray(report.tagged)
      ? null
      : report.tagged.find(
          (r) =>
            r.source === 'instagram' &&
            r.campaign === query.get('utm_campaign') &&
            r.content === query.get('utm_content')
        );
  const linked = state.filter(
    (s) =>
      s.result?.windows[0]?.verdict && s.result.windows[0].verdict !== '保留'
  );
  return (
    <section
      id="ig-food"
      className="mb-4 min-w-0 rounded-lg border p-3 text-sm leading-relaxed"
    >
      <h3 className="font-semibold">
        Instagram 追加リール　{state.length}本　公開確認{' '}
        {state.filter((s) => s.result?.proof).length}本
      </h3>
      <p>
        12月22〜26日、各日19時03分の候補。動画と本文の変更時は再審査し、オーナーの個別承認とリンクの実機確認を経て予約します。
      </p>
      <p>
        「食費」から該当のランキングまで進んだ国内セッションを計測します。動画への直接帰属はできません。同じ人が複数の題材を見るため合算しません。
      </p>
      <p>
        食費リンク全体の国内28日　
        {hasError(report) || !Array.isArray(report.tagged)
          ? '未取得'
          : report.current.periodEnd +
            'まで　' +
            (attribution
              ? '訪問 ' +
                attribution.sessions +
                '・関与 ' +
                attribution.engaged +
                '・PV ' +
                attribution.views
              : '該当行なし')}
      </p>
      <p>
        初週の反応と流入を比較できた題材　{linked.length}件
        {linked.length > 0 &&
          '　うち関与のある訪問を確認 ' +
            linked.filter((s) => s.result?.windows[0].traffic?.engaged > 0)
              .length +
            '件'}
      </p>
      <div className="my-3 grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {state.map(({ post: p, proposedAt, status, result: r }) => (
          <article key={p.id} className="min-w-0 rounded-lg border p-3">
            <h4 className="font-semibold">
              {proposedAt.slice(5, 10)}　#{p.id}　{status}
            </h4>
            <p className="my-2">{p.planning?.title}</p>
            {root &&
            p.assets?.[0]?.drive_path &&
            fs.existsSync(driveAbsolutePath(root, p.assets[0].drive_path)) ? (
              <video
                controls
                playsInline
                preload="metadata"
                aria-label={p.planning?.title}
                className="mx-auto aspect-[9/16] w-full max-w-60 rounded-md"
                src={'/sns-asset/' + p.id + '/video-1.mp4#t=0.01'}
              />
            ) : (
              <p>動画は素材を保全したDriveを接続して確認できます。</p>
            )}
            <Collapsible className="mt-2">
              <CollapsibleTrigger className="cursor-pointer font-medium">
                本文と審査メモ
              </CollapsibleTrigger>
              <CollapsibleContent>
                <p className="my-2 whitespace-pre-line">{p.caption}</p>
                <p>審査　{p.planning?.note}</p>
                <a
                  className="underline"
                  href={'https://stats47.jp/ranking/' + p.content_key}
                >
                  統計表を確認
                </a>
              </CollapsibleContent>
            </Collapsible>
            {r?.proof && (
              <Link className="underline" href={r.proof.post_url}>
                公開した動画を見る
              </Link>
            )}
            {r?.social && (
              <p>
                ７日後　再生 {r.social.views ?? '—'}・リーチ{' '}
                {r.social.reach ?? '—'}
                ・保存 {r.social.saves ?? '—'}（
                {r.social.views && r.social.saves != null
                  ? ((100 * r.social.saves) / r.social.views).toFixed(1) + '%'
                  : '—'}
                ）・共有 {r.social.shares ?? '—'}（
                {r.social.views && r.social.shares != null
                  ? ((100 * r.social.shares) / r.social.views).toFixed(1) + '%'
                  : '—'}
                ）・いいね {r.social.likes ?? '—'}・コメント{' '}
                {r.social.comments ?? '—'}
                ・平均視聴 {r.social.avgWatchMs ?? '—'} ms・スキップ率{' '}
                {r.social.skipRate ?? '—'}%
              </p>
            )}
            {r?.windows.map((w) => (
              <p key={w.days}>
                {w.days}日集計（{w.periodStart}〜{w.periodEnd}）　
                {w.traffic
                  ? '訪問 ' +
                    w.traffic.sessions +
                    '・関与 ' +
                    w.traffic.engaged +
                    '・PV ' +
                    w.traffic.views
                  : w.state + '（' + w.due + '予定）'}
                　{w.verdict}
              </p>
            ))}
          </article>
        ))}
      </div>
      <p>
        共通リンクの実機確認　
        {state[0].profileCheckedAt ?? '未確認・予約停止中'}
      </p>
      <PilotProfileLink label="食費" url={foodUrl} />
    </section>
  );
}
