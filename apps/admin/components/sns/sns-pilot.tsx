import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@stats47/components';
import Link from 'next/link';
import { PilotProfileLink } from './pilot-profile-link';
import { jstDateOf } from '@stats47/ops/metrics/periods.mjs';
import { reelGate } from '../../../../packages/ops/src/sns/lib/pilot.cjs';
import { ShoppingReels } from './shopping-reels';
import { XPilot } from './x-pilot';
import { snsContext } from '@/lib/server/sns-referrals';
import { hasError } from '@/lib/server/state-io';
import type { snsExperiments } from '@/lib/server/sns-experiments';

type Trials = Extract<ReturnType<typeof snsExperiments>, unknown[]>;
function rate(count: number | null, views: number | null) {
  return count != null && views
    ? ((100 * count) / views).toFixed(1) + '%'
    : '—';
}
const date = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function SnsPilot({ trials }: { trials: Trials }) {
  const plans = trials
    .flatMap((t) =>
      t.variants.flatMap((v) => (v.plan ? [{ t, v, plan: v.plan }] : []))
    )
    .sort((a, b) => a.plan.proposedAt.localeCompare(b.plan.proposedAt));
  if (!plans.length) return null;
  const context = snsContext();
  const instagram = hasError(context)
    ? null
    : context.measurements.find((row) => row.name === 'Instagram');
  const lastMeasurement = [
    instagram?.date,
    ...plans.map(({ plan }) =>
      plan.reel?.proof ? jstDateOf(plan.reel.proof.checkedAt) : null
    ),
  ]
    .filter(Boolean)
    .sort()
    .at(-1);
  const link = plans[0].t.links[0];
  // 予約の条件は予約の命令 (npm run sns:pilot:reels) と同じ判定で出す。画面からは何も変えない
  const now = Date.now();
  const gate = reelGate({
    slots: plans
      .filter(({ t }) => t.channel !== 'x')
      .map(({ plan: p }) => ({
        entry: true,
        post: { id: p.postId },
        profileLabel: p.profileLabel,
        profileCheckedAt: p.profileCheckedAt ?? null,
        proposedAt: p.proposedAt,
      })),
    account: hasError(context) ? null : context.instagramAccount,
    inboundEnd: /^\d{4}-\d\d-\d\d/.exec(link.reportStatus)?.[0] ?? null,
    now,
  });
  const account = hasError(context) ? null : context.instagramAccount;
  return (
    <section
      id="pilot"
      aria-label="小規模配信実験"
      className="min-w-0 scroll-mt-14 border-t pt-4"
    >
      <h2 className="font-semibold">小規模配信実験　第一候補{plans.length}案</h2>
      <p className="my-2 text-sm leading-relaxed">
        日時は日本時間です。Xの14件には第一候補の2件を含みます。Instagramの訪問は共用プロフィールのリンク別に表示します。
      </p>
      <XPilot />
      <ShoppingReels />
      <p className="mb-3 text-sm leading-relaxed">
        事前確認　国内GA4のリンク別集計　{link.reportStatus}　
        Instagramの投稿別の最終保存　
        {lastMeasurement ?? '未確認'}　
        <Link href="/channel#referrals" className="underline">
          計測状況を見る
        </Link>
      </p>
      <div className="mb-3 rounded-lg border p-3 text-sm leading-relaxed">
        <p className="font-medium">
          Instagramの第一候補２本の予約条件　
          {gate.ok ? '揃っています' : '未確認の項目があります'}
        </p>
        <ul>
          {gate.items.map((i) => (
            <li key={i.label}>
              {i.ok ? '済' : '未'}　{i.label}　{i.detail}
            </li>
          ))}
        </ul>
        <p>
          フォロワー {account?.followers_count ?? '—'}　公開中の投稿{' '}
          {account?.media_count ?? '—'}　
          <Link href="/ops/auth" className="underline">
            認証の状態を見る
          </Link>
        </p>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
        {plans.map(({ t, v, plan: p }) => {
          const x = t.channel === 'x';
          const { social: s, traffic: m, reel } = p;
          const posted = 'postedAt' in p && p.postedAt;
          const views = (x ? s?.impressions : s?.views) ?? null;
          return (
            <article
              key={t.revision + v.id}
              className="grid min-w-0 grid-cols-1 content-start gap-2 rounded-lg border p-3 text-sm"
            >
              <p className="font-medium">
                {x ? 'X 地図' : 'Instagram リール'}　
                {posted
                  ? '公開'
                  : p.scheduled
                    ? '予約'
                    : reel
                      ? '照合中'
                      : '候補'}{' '}
                {date.format(new Date(posted || p.proposedAt))}
              </p>
              <a
                className="font-semibold underline"
                href={'#trial-' + t.ideaId + '-' + t.inputHash.slice(0, 12)}
              >
                {v.headline}　{v.label}
              </a>
              <p>
                {p.postId && (
                  <Link href={'/channel/' + p.postId} className="underline">
                    投稿 #{p.postId}
                  </Link>
                )}
                　{p.status}
                {reel?.proof && (
                  <a
                    className="underline"
                    target="_blank"
                    rel="noreferrer"
                    href={reel.proof.post_url}
                  >
                    　公開リールを見る
                  </a>
                )}
                {!posted &&
                  !reel &&
                  !p.scheduled &&
                  Date.parse(p.proposedAt) <= Date.now() &&
                  '　候補日を再選定'}
                {p.scheduled &&
                  Date.parse(p.proposedAt) <= Date.now() &&
                  '　公開結果を照合'}
                {!posted &&
                  (v.stale ||
                    v.assessment?.result !== 'keep' ||
                    t.review === 'hold' ||
                    t.review === 'retired') &&
                  '　要再審査'}
              </p>
              <Collapsible className="min-w-0">
                <CollapsibleTrigger className="cursor-pointer py-3 underline">
                  本文と計測リンク
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <p className="whitespace-pre-line break-all leading-relaxed">
                    {p.text}
                  </p>
                  {p.profileLabel && (
                    <PilotProfileLink label={p.profileLabel} url={p.url} />
                  )}
                </CollapsibleContent>
              </Collapsible>
              <p>
                累積値の確認　{date.format(p.checkAt)} から{' '}
                {date.format(p.checkAt + 86400000)} 未満
                <br />
                {x ? 'Xの詳細画面から自動取得' : '金曜朝の自動取得を照合'}
              </p>
              {posted && (
                <p>
                  {s ? (
                    <>
                      {x ? '表示' : '再生'} {views ?? '—'}　共有{' '}
                      {s.shares ?? '—'}（{rate(s.shares, views)}）
                      {!x && (
                        <>
                          　保存 {s.saves ?? '—'}（{rate(s.saves, views)}）
                        </>
                      )}
                      　取得 {jstDateOf(s.fetched)}
                    </>
                  ) : Date.now() < p.checkAt ? (
                    '公開７日後に確認'
                  ) : Date.now() < p.checkAt + 86400000 ? (
                    '確認期間内・累積値の記録待ち'
                  ) : (
                    '確認期間終了・欠測（後日の値は使用しません）'
                  )}
                </p>
              )}
              {reel ? (
                <div className="grid gap-1 leading-relaxed">
                  {reel.social && (
                    <p>
                      リーチ {reel.social.reach ?? '—'}　いいね{' '}
                      {reel.social.likes ?? '—'}　コメント{' '}
                      {reel.social.comments ?? '—'}
                      <br />
                      平均視聴{' '}
                      {reel.social.avgWatchMs == null
                        ? '—'
                        : (reel.social.avgWatchMs / 1000).toFixed(1) + '秒'}
                      　スキップ率（API値） {reel.social.skipRate ?? '—'}
                    </p>
                  )}
                  <p className="font-medium">共用プロフィール経由の国内流入</p>
                  {reel.windows.map((w) => (
                    <p key={w.days}>
                      国内{w.days}日　{w.periodStart} 〜 {w.periodEnd}
                      <br />
                      {w.traffic
                        ? `訪問 ${w.traffic.sessions}　関与あり ${w.traffic.engaged}　PV ${w.traffic.views}`
                        : w.state}
                      　{w.at ? '取得 ' + jstDateOf(w.at) : '取得予定 ' + w.due}
                      　{w.verdict}
                    </p>
                  ))}
                  {reel.errors.map((msg) => (
                    <p key={msg} role="alert">
                      {msg}
                    </p>
                  ))}
                  <p>
                    {reel.last
                      ? '記録更新 ' + date.format(new Date(reel.last))
                      : '初回の照合待ち'}
                    　
                    <Link className="underline" href="/ops/mac-schedule">
                      実行履歴
                    </Link>
                  </p>
                </div>
              ) : (
                <p>
                  判定日目安　{p.reviewDay}
                  <br />
                  国内28日　{p.periodStart} 〜 {p.periodEnd}
                </p>
              )}
              {m && (
                <p>
                  {x ? '案別' : '共用'}リンク　訪問 {m.sessions}　関与あり{' '}
                  {m.engaged}　PV {m.views}
                  {x && (
                    <>
                      　PV/作業１時間{' '}
                      {v.minutes
                        ? ((60 * m.views) / v.minutes).toFixed(1)
                        : '—'}
                    </>
                  )}
                </p>
              )}
            </article>
          );
        })}
      </div>
      <p className="mt-3 text-sm leading-relaxed">
        公開７日後の累積を使います。共有率・保存率の分母はXの表示数、Instagramの再生数です。未取得は「—」です。
        <br />
        国内28日は公開前を含み、期間同士が重なるため合算しません。共用リンクはリール別に配分せず、リンク経由で関与のある訪問があれば再検証します。４本で増量は決めません。
      </p>
    </section>
  );
}
