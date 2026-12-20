import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@stats47/components';
import Link from 'next/link';
import { datasetDir } from '../../../../config/datasets.mjs';
import { approved, evaluate } from '../../../../packages/ops/src/sns/lib/x-pilot.mjs';
import { history } from '../../../../packages/ops/src/sns/lib/x-pilot-history.mjs';
import { recordedSnsMetrics } from '@/lib/server/post-trace';
import { loadAll } from '@/lib/server/posts-store';
import { hasError, statePath, wrap } from '@/lib/server/state-io';

const date = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const stamp = (s: string) => date.format(new Date(s));

export function XPilot() {
  const data = wrap(() => {
    const { last, records } = history(statePath(datasetDir('sns.metric-snapshots')));
    const metrics = recordedSnsMetrics();
    const rows = approved(loadAll()).map((p) => evaluate(p, metrics, records, Date.now()));
    return { rows, last };
  });
  if (hasError(data)) return <p>判定保留　Xの投稿台帳と計測記録を確認してください。{data.error}</p>;
  const { rows, last } = data;
  const paired = rows.filter((r) => r.windows[0].verdict !== '保留');
  const engaged = paired.filter((r) => r.windows[0].traffic.engaged > 0);
  const sessions = paired.reduce((n, r) => n + r.windows[0].traffic.sessions, 0);
  const involved = paired.reduce((n, r) => n + r.windows[0].traffic.engaged, 0);
  const views = paired.reduce((n, r) => n + r.windows[0].traffic.views, 0);
  return (
    <Collapsible className="mb-3 min-w-0 rounded-lg border p-3 text-sm leading-relaxed">
      <CollapsibleTrigger className="cursor-pointer text-left font-medium">
        X地図の効果検証　{rows.length}件　公開 {rows.filter((r) => r.posted).length}　反応{' '}
        {rows.filter((r) => r.social).length}　国内7日{' '}
        {rows.filter((r) => r.windows[0].traffic).length}
      </CollapsibleTrigger>
      <CollapsibleContent>
      <p className="mt-2">
        {last ? '最終処理 ' + stamp(last.at) : '初回の照合待ち'}　
        <Link href="/ops/mac-schedule" className="underline">
          朝の実行履歴
        </Link>
      </p>
      {last?.errors?.length > 0 && <p role="alert">{last.errors.join(' ／ ')}</p>}
      <p className="my-2">
        初週の反応と流入を比較できるのは{paired.length}件。
        {paired.length
          ? `その合計は訪問${sessions}、関与あり${involved}、${views} PV。関与のある訪問が確認できた投稿は${engaged.length}件です。`
          : '効果判定は保留中です。'}
        題材が違うため、昼夜の優劣や増収は判定しません。
      </p>
      <p>
        毎朝、実公開から168時間以上192時間未満の累積を取得。国内7日は公開日を含む7暦日、国内28日は公開前を含む週次と同じ期間です。
        数字は訪問・関与あり・PVの順で、各期間は合算しません。該当行なしはゼロと区別します。
      </p>
      <ul className="mt-2 divide-y">
        {rows.map(({ p, posted, status, check, social: s, windows }) => (
          <li key={p.id} className="min-w-0 py-3">
            <Link href={'/channel/' + p.id} className="font-medium underline">
              #{p.id} {p.caption.split('\n')[0]}
            </Link>
            <p>
              予約 {stamp(p.scheduled_at)}　{status}　
              {posted && (
                <a className="underline" href={p.post_url} target="_blank" rel="noreferrer">
                  実公開 {stamp(p.posted_at)}
                </a>
              )}
            </p>
            {s ? (
              <p>
                取得 {stamp(s.fetched_at)}　表示 {s.impressions}　リポスト {s.shares}（
                {Number(s.impressions)
                  ? ((100 * Number(s.shares)) / Number(s.impressions)).toFixed(2) + '%'
                  : '—'}
                ） いいね {s.likes || '—'}　返信 {s.comments || '—'}　保存 {s.saves || '—'}
              </p>
            ) : (
              <p>
                反応の確認{posted ? '' : '予定'}　{date.format(check)} 〜{' '}
                {date.format(check + 86400000)} 未満
              </p>
            )}
            {windows.map((w) => (
              <p key={w.days}>
                国内{w.days}日　{w.periodStart} 〜 {w.periodEnd}　
                {w.traffic
                  ? [w.traffic.sessions, w.traffic.engaged, w.traffic.views].join(' / ')
                  : w.state}
                　{w.at ? '取得 ' + stamp(w.at) : '取得予定 ' + w.due}　{w.verdict}
              </p>
            ))}
          </li>
        ))}
      </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
