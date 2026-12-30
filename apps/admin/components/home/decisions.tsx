import Link from 'next/link';
import { buttonVariants } from '@stats47/components';
import {
  Cell,
  DataTable,
  Row,
  StatCard,
  StatusBadge,
} from '@/components/admin-ui';
import { Grid, Section, Stack } from '@/components/layout-primitives';
import { ErrorNote } from '@/components/ops/primitives';
import { readDecisions, readEffects } from '@/lib/server/decisions';
import { searchDecline, statusLookup } from '@/lib/server/search-decline';
import { hasError } from '@/lib/server/state-io';
import {
  DECLINE_STATUSES,
  STATUS_KEYS,
  declineHref,
  filterDecline,
  nextStep,
  parseDeclineState,
  plainText,
  sortDecline,
  type DeclineState,
  type DeclineStatusKey,
} from '@/lib/search-decline';

const yen = (n: number | null) =>
  n == null ? '—' : '¥' + Math.round(n).toLocaleString('ja-JP');
const change = (n: number) =>
  (n > 0 ? '+' : '') + Math.round(n).toLocaleString('ja-JP') + '円';
const pct = (n: number | null) =>
  n == null ? '—' : (n > 0 ? '+' : '') + n + '%';
const paths: Record<string, string> = {
  ranking: '/site/rankings',
  municipality: '/site/municipality-rankings',
  blog: '/site/blog',
  area: '/site/page-audit?tab=impact&group=area',
  theme: '/site/themes',
};
const link = 'underline underline-offset-4';
const shortcuts = [
  ['収益と施策の進捗', '/strategy/growth'],
  ['検索登録', '/site/index-coverage'],
  ['ページ別実績', '/strategy/revenue?tab=pages'],
  ['回遊と操作', '/site/page-audit?tab=impact'],
  ['AdSense', '/strategy/revenue'],
  ['広告配置', '/ads/layout'],
  ['SNS', '/channel#impact'],
  ['効果判定', '/strategy/effects'],
  ['計測状態', '/strategy/status#kpi'],
];

export function DecisionNav() {
  return (
    <nav aria-label="収益改善" className="mt-2 flex flex-wrap gap-2 text-sm">
      {shortcuts.map(([name, href]) => (
        <Link
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
          key={name}
          href={href}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}

function shortTitle(title: string) {
  const subject = title
    .replace(/^\d{4}-\d{2}-\d{2}\s*に(?:公開した|本番へ出した)\s*/, '')
    .split(/[（(。]|が、/)[0]
    .trim();
  return subject.length > 24 ? subject.slice(0, 23) + '…' : subject;
}

/** 検索が減り、まだ手を付けていないページ。更新済みで判定を待つページと、変えないと決めたページは件数だけ出す */
export function SearchDeclines() {
  const data = searchDecline({ before: null, after: null });
  if (hasError(data)) return <Section title="今日やること"><ErrorNote error={data.error} /></Section>;
  const lookup = statusLookup();
  if (hasError(lookup)) return <Section title="今日やること"><ErrorNote error={lookup.error} /></Section>;
  const state: DeclineState = { ...parseDeclineState({}), before: data.before.week, after: data.after.week, flag: 'impressions' };
  const declined = filterDecline(data.rows, state);
  const count = (key: DeclineStatusKey) => declined.filter((r) => lookup(r.path).state === key).length;
  const rows = sortDecline(declined.filter((r) => r.published && lookup(r.path).state === 'todo'), 'impact').slice(0, 5);
  return (
    <Section
      title="今日やること"
      note={'検索が減り、まだ手を付けていないページ。GSC・全世界・28 日で ' + data.before.period.periodStart + '〜' + data.before.period.periodEnd + ' と ' + data.after.period.periodStart + '〜' + data.after.period.periodEnd + ' を比べ、クリックの減りが大きい順。'}
    >
      <nav aria-label="対応の状況" className="flex flex-wrap gap-2">
        {STATUS_KEYS.map((key) => (
          <Link key={key} className={buttonVariants({ variant: 'outline', size: 'sm' })} href={declineHref(state, { status: key })}>
            {DECLINE_STATUSES[key].label} {count(key).toLocaleString('ja-JP')}
          </Link>
        ))}
      </nav>
      <DataTable columns={['ページ', 'クリック', '次にすること']}>
        {rows.map((r) => (
          <Row key={r.path}>
            <Cell><Link className={link} href={declineHref(state, { status: 'todo', url: r.path })}>{r.title}</Link></Cell>
            <Cell nowrap>{r.search.before?.clicks} → {r.search.after?.clicks}</Cell>
            <Cell>{plainText(nextStep(r, lookup(r.path)), 80)}</Cell>
          </Row>
        ))}
      </DataTable>
    </Section>
  );
}

export function Decisions() {
  const d = readDecisions();
  if (hasError(d))
    return (
      <Section title="施策の比較を保留">
        <ErrorNote error={d.error} />
        <Link className={link} href="/ops/workflows">
          週次の取得状況を確認
        </Link>
      </Section>
    );
  const { current, delta, jp, report, trial, period, journey, nav } = d;
  const effects = readEffects(d.week);
  const due = hasError(effects) ? [] : effects.rows.filter((r) => r.ready);
  const watch = report.levers.filter((l) => l.action === '流入減を調査');
  const first = report.levers.find(
    (l) => !l.blocked && l.action !== '流入減を調査'
  );
  const active = trial?.status === 'running' || trial?.status === 'planned';
  return (
    <>
      <Section title="今週の判断">
        <Stack gap="sm" className="text-sm">
          {d.stale && (
            <p role="alert" className="text-warning">
              集計終了から14日を超えています。施策選定を保留し、
              <Link href="/ops/workflows" className={link}>
                週次取得を確認
              </Link>
              してください。
            </p>
          )}
          {!journey?.blogToRanking && (
            <p role="alert" className="text-warning">
              国内28日間の回遊は期間または取得状態を確認できません。
            </p>
          )}
          {d.checks
            .filter((c) => c.status !== 'ok')
            .map((c) => (
              <p className="text-warning" key={c.source}>
                {c.source}　{c.detail ?? c.status}
              </p>
            ))}
          {active && (
            <p>
              <StatusBadge tone="warn">
                {trial.status === 'planned' ? '開始予定' : '実験中'}
              </StatusBadge>
              　
              <Link className={link} href="/strategy/revenue">
                {trial.name.replace(/^[A-Z0-9-]+\s+|\s+\d{8}$/g, '')}
              </Link>
              　
              {trial.status === 'planned'
                ? trial.plannedStart
                : trial.decision + ' 判定予定'}
              。他の広告設定と公開画面を維持。
            </p>
          )}
          {hasError(effects) && <ErrorNote error={effects.error} />}
          {due.length > 0 && (
            <p>
              <Link className={link} href="/strategy/effects">
                判定日を迎えた施策 {due.length} 件
              </Link>
              　
              {due.slice(0, 2).map((r) => (
                <Link
                  className={link + ' mr-3 break-all'}
                  key={r.id}
                  href={'/strategy/effects?id=' + encodeURIComponent(r.id)}
                  title={r.id + '　' + r.title}
                >
                  {shortTitle(r.title) || r.id}（{r.due}）
                </Link>
              ))}
            </p>
          )}
          {!d.stale &&
            watch.map((l) => (
              <p key={l.id}>
                <StatusBadge tone="warn">流入減</StatusBadge>　
                <Link href={paths[l.id]} className={link}>
                  {l.label}
                </Link>
                　PV {pct(l.pvChange)}
                。新規追加の前に検索の表示回数と順位を確認。
                {l.blocked && '実行は' + l.blocked}
              </p>
            ))}
          {!d.stale && first && (
            <p>
              <StatusBadge tone="info">検討候補</StatusBadge>　
              <Link href={paths[first.id]} className={link}>
                {first.label}
              </Link>
              　{first.action}。同じ単価でPVが10%増えた場合の目安は週{' '}
              {yen(first.upliftPer10pctPv)} 増。
            </p>
          )}
          <p>
            <Link className={link} href="/channel#next-week">
              次の7日間の承認状況
            </Link>
            　
            <Link className={link} href="/plan/status">
              作業と承認待ち
            </Link>
          </p>
        </Stack>
      </Section>
      <Section
        title="広告収益の増減"
        count={
          period.periodStart +
          ' 〜 ' +
          period.periodEnd +
          ' · 7日間 · ' +
          d.week
        }
      >
        <Stack gap="sm">
          <Grid min="sm">
            <StatCard
              label="AdSense 推定収益"
              value={yen(current.yen)}
              sub={delta ? '前週比 ' + change(delta.difference) : '比較不可'}
            />
            <StatCard
              label="広告計測のPV"
              value={current.pv.toLocaleString('ja-JP')}
              sub="AdSense・全世界"
            />
            <StatCard
              label="ページRPM"
              value={yen(current.rpm)}
              sub="AdSense・全世界の1,000PV当たり"
            />
            <StatCard
              label="国内の訪問数"
              value={jp.visits.toLocaleString('ja-JP')}
              sub={'GA4・1訪問 ' + (jp.depth?.toFixed(2) ?? '—') + ' PV'}
            />
          </Grid>
          {delta && (
            <p className="text-sm">
              前週の単価で計算したPV増減分{' '}
              <strong>{change(delta.volume)}</strong>　単価・構成の変化分{' '}
              <strong>{change(delta.price)}</strong>。原因の特定には{' '}
              <Link className={link} href="/strategy/revenue">
                端末・広告形式別の実績
              </Link>{' '}
              を確認します。
            </p>
          )}
        </Stack>
      </Section>
      <Section
        id="content"
        title="コンテンツ別の投資判断"
        note={
          'GA4・全世界の広告収益 ' +
          yen(report.site.revenueYen) +
          ' ／ ' +
          report.site.pageViews.toLocaleString('ja-JP') +
          ' PV。掲載面の比較専用です。上のAdSenseと合算しません。'
        }
      >
        <Stack gap="sm">
          <DataTable
            columns={[
              '対象',
              'PV',
              'PV増減（対3週平均）',
              '収益',
              '収益増減（対3週平均）',
              '千PV単価',
              '確認事項',
            ]}
          >
            {report.levers.map((l) => (
              <Row key={l.id}>
                <Cell>
                  <Link className={link} href={paths[l.id]}>
                    {l.label}
                  </Link>
                </Cell>
                <Cell nowrap>{l.pageViews.toLocaleString('ja-JP')}</Cell>
                <Cell nowrap>{pct(l.pvChange)}</Cell>
                <Cell nowrap>{yen(l.revenueYen)}</Cell>
                <Cell nowrap>{pct(l.revenueChange)}</Cell>
                <Cell nowrap>{yen(l.rpm)}</Cell>
                <Cell>
                  {d.stale ? '保留' : l.action}
                  {l.cardStates.map((c) => (
                    <div key={c.id}>
                      <Link
                        className={link}
                        href={'/plan/backlog?id=' + encodeURIComponent(c.id)}
                      >
                        {c.note}
                      </Link>
                    </div>
                  ))}
                </Cell>
              </Row>
            ))}
          </DataTable>
          <p className="text-sm text-muted-foreground">
            <Link className={link} href="/strategy/revenue?tab=pages">
              公開ページ別に比較
            </Link>
            　対象は投資候補の5分類。比較は直前3週の平均。観測待ちを末尾にし、同じ状態では収益の大きい順です。
            <Link className={link} href="/strategy/revenue#surfaces">
              全掲載面の4週合計
            </Link>
          </p>
          {journey?.blogToRanking && (
            <p className="text-sm">
              国内28日間のブログ{' '}
              {journey.blogToRanking.fromPageViews?.toLocaleString('ja-JP')} PV
              からランキングへの遷移は{' '}
              {journey.blogToRanking.pageViews?.toLocaleString('ja-JP')} 件。
              {nav?.unlabeledShare != null &&
                '移動元の部品が不明なクリックは全体の' +
                  (nav.unlabeledShare * 100).toFixed(1) +
                  '%。'}{' '}
              <Link className={link} href="/site/page-audit?tab=impact">
                カード別の表示・クリック・操作を比較
              </Link>
            </p>
          )}
        </Stack>
      </Section>
    </>
  );
}
