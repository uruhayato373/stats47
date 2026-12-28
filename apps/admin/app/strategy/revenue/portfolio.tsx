import Link from 'next/link';
import { Input, Button, NativeSelect } from '@stats47/components';
import { Cell, DataTable, Row, StatusBadge } from '@/components/admin-ui';
import { Stack } from '@/components/layout-primitives';
import { PageHeading, ErrorNote } from '@/components/ops/primitives';
import { pagePortfolio } from '@/lib/server/page-revenue';
import { statusLookup } from '@/lib/server/search-decline';
import { hasError } from '@/lib/server/state-io';
import { DECLINE_STATUSES } from '@/lib/search-decline';
import { pagesForShare } from '@/lib/page-share';
import { SITE } from '@/lib/server/project-root';

const choices = {
  jp: '国内PV',
  clicks: '検索クリック',
  impressions: '検索表示',
  yen: '広告収益',
  rpm: '千PV単価',
};
type Sort = keyof typeof choices;
const value = (n: number | null) =>
  n == null ? '—' : n.toLocaleString('ja-JP', { maximumFractionDigits: 4 });
export async function Portfolio({
  week,
  weeks,
  params,
}: {
  week: string;
  weeks: string[];
  params: Record<string, string>;
}) {
  const data = await pagePortfolio(week);
  if (hasError(data))
    return (
      <>
        <ErrorNote error={data.error} />
        <Link href="/strategy/revenue?tab=pages">
          最新週のページ別実績に戻る
        </Link>
      </>
    );
  const lookup = statusLookup();
  const { views, totalViews, yen, totalYen } = data.coverage;
  const share = (part: number | null, total: number | null) =>
    part == null || total == null || total <= 0
      ? '—'
      : ((100 * part) / total).toFixed(2) + '%';
  const q = String(params.q ?? '')
    .trim()
    .toLowerCase();
  const sort: Sort = Object.hasOwn(choices, params.sort)
    ? (params.sort as Sort)
    : data.hasRevenue
      ? 'yen'
      : 'jp';
  const filtered = data.rows
    .filter(
      (r) =>
        (!params.surface || params.surface === r.surface) &&
        (!q || (r.path + ' ' + r.title).toLowerCase().includes(q))
    )
    .sort(
      (a, b) =>
        (b[sort] ?? -1) - (a[sort] ?? -1) || a.path.localeCompare(b.path)
    );
  const top = sort === 'rpm' ? null : pagesForShare(filtered.map((r) => r[sort]));
  const end = Math.max(1, Math.ceil(filtered.length / 50));
  const page = Math.min(end, Math.max(1, Math.floor(Number(params.p) || 1)));
  const href = (n: number) =>
    '?' +
    new URLSearchParams({
      tab: 'pages',
      week,
      q,
      sort,
      p: String(n),
      surface: params.surface ?? '',
    });
  const span = (p: { periodStart: string; periodEnd: string }) =>
    p.periodStart + '〜' + p.periodEnd;
  return (
    <>
      <PageHeading
        title="公開ページ別の集客と収益"
        source="公開ページ索引・GSC・GA4・掲載面別週次記録"
      >
        <Link className="underline" href="/strategy/revenue#surfaces">
          掲載面別の収益へ戻る
        </Link>
      </PageHeading>
      <Stack>
        <p className="text-sm">
          {week}　検索はGSC・28日 {span(data.searchPeriod)}、国内PVはGA4・28日{' '}
          {span(data.days)}、全世界PVと広告はGA4連携・7日 {span(data.period)}
          。単価の分母は全世界PVです。
        </p>
        {data.missing.length > 0 && (
          <p className="text-warning">
            {data.missing.join('・')}
            の記録が不足しているか、期間・件数が一致しません。該当列を「—」で表示します。
          </p>
        )}
        {data.hasRevenue && (
          <p className="text-sm">
            公開ページとの照合率（絞り込み前）　広告収益 {share(yen, totalYen)}
            （{value(yen)}円 / {value(totalYen)}円）、 閲覧{' '}
            {share(views, totalViews)}（{value(views)} / {value(totalViews)}{' '}
            PV）。
            全体の収益は掲載面ごとに小数第2位まで丸めた概算です。未照合分は配分していません。
          </p>
        )}
        {!data.hasRevenue && (
          <p className="text-warning">
            {data.unavailable
              ? `広告収益を読めません（${data.unavailable}）。ページ別の収益は非公開R2にあり、.env.local のあるフォルダで起動した管理画面だけが読めます。`
              : 'この週は公開ページID別の広告記録がありません。'}
            未取得の値は「—」です。
          </p>
        )}
        <form className="flex flex-wrap items-center gap-2" method="get">
          <input name="tab" type="hidden" value="pages" />
          <NativeSelect name="week" aria-label="集計週" defaultValue={week}>
            {weeks.map((w) => (
              <option key={w}>{w}</option>
            ))}
          </NativeSelect>
          <Input
            name="q"
            className="max-w-xs"
            placeholder="記事名またはパス"
            aria-label="記事名またはパス"
            defaultValue={q}
          />
          <NativeSelect
            name="surface"
            aria-label="掲載面"
            defaultValue={params.surface ?? ''}
          >
            <option value="">全掲載面</option>
            {[...new Set(data.rows.map((r) => r.surface))].sort().map((x) => (
              <option key={x}>{x}</option>
            ))}
          </NativeSelect>
          <NativeSelect name="sort" aria-label="並べ替え" defaultValue={sort}>
            {Object.entries(choices).map(([id, name]) => (
              <option key={id} value={id}>
                {name}順
              </option>
            ))}
          </NativeSelect>
          <Button type="submit">絞り込む</Button>
        </form>
        <p className="text-sm text-muted-foreground">
          絞り込み後の記録あり　検索{' '}
          {value(filtered.filter((r) => r.clicks != null).length)}件　国内PV{' '}
          {value(filtered.filter((r) => r.jp != null).length)}件　広告{' '}
          {value(filtered.filter((r) => r.yen != null).length)}
          件。現在の公開索引と照合しています。掲載なしと未取得は区別できません。
        </p>
        {top && (
          <p className="text-sm">
            {choices[sort]}の80%は、上位 <strong>{value(top)}</strong> ページに集まっています。
          </p>
        )}
        <div className="flex gap-4 text-sm">
          {filtered.length.toLocaleString('ja-JP')}件　{page} / {end}
          {page > 1 && (
            <Link href={href(page - 1)} className="underline">
              前の50件
            </Link>
          )}
          {page < end && (
            <Link href={href(page + 1)} className="underline">
              次の50件
            </Link>
          )}
        </div>
        <DataTable
          columns={[
            'ページ',
            '対応',
            '検索表示',
            'クリック',
            '国内PV',
            ...(data.hasRevenue ? ['全世界PV', '広告収益（円）', '千PV単価（円）'] : []),
          ]}
        >
          {filtered.slice((page - 1) * 50, page * 50).map((r) => {
            const status = hasError(lookup) ? null : lookup(r.path);
            return (
            <Row key={r.id}>
              <Cell>
                <a href={SITE + r.path} className="underline">
                  {r.title || r.path}
                </a>
                <div className="text-xs text-muted-foreground">{r.surface}</div>
              </Cell>
              <Cell nowrap>
                {status?.decision ? (
                  <StatusBadge tone={DECLINE_STATUSES[status.state].tone} title={status.decision.text}>
                    {DECLINE_STATUSES[status.state].label}
                  </StatusBadge>
                ) : '—'}
              </Cell>
              {[r.impressions, r.clicks, r.jp, ...(data.hasRevenue ? [r.pv, r.yen, r.rpm] : [])].map(
                (n, i) => (
                  <Cell key={i}>{value(n)}</Cell>
                )
              )}
            </Row>
            );
          })}
        </DataTable>
      </Stack>
    </>
  );
}
