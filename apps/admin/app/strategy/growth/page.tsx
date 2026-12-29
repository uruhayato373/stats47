import Link from 'next/link';
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Input, NativeSelect } from '@stats47/components';
import { SITE } from '@stats47/types';
import { labels, readGrowthBoard, TARGET, type Entry } from '@stats47/ops/metrics/growth-track.mjs';
import { Cell, DataTable, Row, StatCard, StatusBadge } from '@/components/admin-ui';
import { Grid, Section } from '@/components/layout-primitives';
import { ErrorNote, PageHeading } from '@/components/ops/primitives';
import { projectRoot } from '@/lib/server/project-root';
import { hasError, wrap } from '@/lib/server/state-io';
import { todoBoard } from '@/lib/server/todo';

export const dynamic = 'force-dynamic';
export const metadata = { title: '収益と施策の進捗 — stats47 admin' };
const base = '/strategy/growth';
const fmt = (v: number | null) => (v == null ? '未計測' : v.toLocaleString('ja-JP'));
const link = 'underline underline-offset-4';
const views = {
  first: '次の10件',
  due: '期限超過・7日以内',
  actions: '全施策',
  urls: '全URL',
  blocked: '保留',
  completed: '検証済・見送り',
};

function Detail({ row, original }: { row: Entry; original?: string }) {
  return (
    <Collapsible className="min-w-0 border-b py-3 text-sm">
      <CollapsibleTrigger className="flex w-full cursor-pointer flex-wrap items-center gap-2 text-left">
        <StatusBadge tone={row.overdue ? 'bad' : row.upcoming ? 'warn' : row.state === 'verified' ? 'good' : 'neutral'}>
          {labels[row.state]}
        </StatusBadge>
        <span>{row.id}</span>
        <span className="min-w-0 flex-1 break-all font-medium">
          {'title' in row ? row.title : row.url.replace(SITE.origin, '')}
        </span>
        <span className="text-muted-foreground">
          {row.overdue && '期限超過 '}
          {row.due}　詳細
        </span>
      </CollapsibleTrigger>
      {row.next && <p className="mt-1">{row.next}</p>}
      <CollapsibleContent className="space-y-2 pt-3">
        <p className="break-all">
          担当 {row.owner} ・{' '}
          {original ? (
            <Link className={link} href={original}>
              {row.task}
            </Link>
          ) : (
            row.task + '（原票の所在を確認）'
          )}
        </p>
        {'title' in row ? (
          <>
            <p>
              {row.priority} ・ {row.category}
            </p>
            <p>{row.plan}</p>
            <p>評価　{row.kpi}</p>
            <p>注意・停止条件　{row.stop}</p>
          </>
        ) : (
          <>
            <p>
              {row.groups} ・ {row.surface} ・{' '}
              <a href={row.url} className={link} target="_blank" rel="noreferrer">
                対象ページ
              </a>
            </p>
            <p>
              検索クリック　前期 {row.previousClicks || '不明'} → 基準 {row.clicks || '不明'} → 最新保存分 {fmt(row.current)}
            </p>
            {row.loss && (
              <p>
                クリック差の内訳　表示回数の変化 {row.loss.exposure.toFixed(1)} ・ CTRの変化 {row.loss.ctr.toFixed(1)}
                。原因は要調査。
              </p>
            )}
            <p>
              基準　{row.impressions || '不明'} 表示 ・ CTR {row.ctr || '不明'}% ・ 国内 {row.pv || '不明'} PV ・ 入口別{' '}
              {row.depth || '不明'} PV/訪問
            </p>
          </>
        )}
        {row.milestone && <p>公開日起算の次の検証日　{row.milestone}</p>}
        {row.entries.map((e, i) => (
          <div className="break-words border-l pl-3" key={i}>
            <p>
              {e.date}　{labels[e.state]}　{e.decision}
            </p>
            <p className="break-all text-muted-foreground">根拠　{e.evidence}</p>
            {e.next && (
              <p>
                {e.due}　{e.next}
              </p>
            )}
          </div>
        ))}
        <code className="break-all text-xs">Claude Code 用の依頼文　npm run -s growth:track -- prompt --id {row.id}</code>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = String(params.q ?? '')
    .trim()
    .toLowerCase();
  const phase = String(params.phase ?? '');
  const view = String(params.view ?? 'first');
  const board = wrap(() => readGrowthBoard(projectRoot()));
  if (hasError(board)) return <ErrorNote error={board.error} />;
  const { items, targets, phases, snapshot: s, history } = board;
  const cards = todoBoard();
  const originals = new Map(
    cards.items
      .filter((x) => x.layer === 'annual' || x.layer === 'backlog')
      .map((x) => [x.id, (x.layer === 'annual' ? '/plan/year' : '/plan/backlog') + '?id=' + x.id])
  );
  const all: Entry[] = [...items, ...targets];
  const rows = all
    .filter((r) => {
      if (phase && r.phase !== phase) return false;
      if (
        q &&
        ![...Object.values(r), ...r.entries.flatMap((e) => [e.decision, e.evidence, e.next])].some(
          (v) => typeof v === 'string' && v.toLowerCase().includes(q)
        )
      )
        return false;
      if (view === 'actions') return 'title' in r;
      if (view === 'urls') return 'url' in r;
      if (view === 'due') return r.upcoming;
      if (view === 'blocked') return r.state === 'blocked';
      if (view === 'completed') return r.done;
      return q || phase || !r.done;
    })
    .sort((a, b) => (a.due ?? 'Z').localeCompare(b.due ?? 'Z') || a.id.localeCompare(b.id));
  const visible = view === 'first' && !phase && !q ? rows.slice(0, 10) : rows;
  return (
    <>
      <PageHeading title="収益と施策の進捗" source="週次の AdSense・国内 GA4・GSC と年末の判断記録">
        <p>12月23日から7日間で集中実行 ・ 最終期限 {phases.at(-1)?.due} ・ 推定収益の目標は28日で {fmt(TARGET)}円</p>
        <nav className="flex flex-wrap gap-3 text-sm">
          <Link className={link} href="/plan/reviews/analyses?f=2026-12-23-adsense-tenfold.md">
            分析と根拠
          </Link>
          <Link className={link} href={base + '?q=教育'}>
            教育とGIS
          </Link>
          <Link className={link} href="/strategy/effects">
            効果判定
          </Link>
          <Link className={link} href="/plan/week">
            今週の計画
          </Link>
        </nav>
      </PageHeading>
      {s.warnings.length > 0 && (
        <p role="status" className="text-sm text-warning">
          {s.warnings.join(' ・ ')}
        </p>
      )}
      <Grid min="sm">
        <StatCard
          label="28日間の推定収益"
          value={s.earnings == null ? '未計測' : fmt(s.earnings) + '円'}
          sub={
            s.earnings == null ? s.end + 'まで' : s.end + 'まで ・ 目標の' + ((100 * s.earnings) / TARGET).toFixed(1) + '%'
          }
        />
        <StatCard label="国内PV" value={fmt(s.pv)} sub={fmt(s.sessions) + ' 訪問'} />
        <StatCard
          label="国内千PV当たりの全収益"
          value={s.adYield == null ? '未計測' : fmt(s.adYield) + '円'}
          sub="AdSense 全体 ÷ 国内PV × 1,000"
        />
        <StatCard label="検索クリック" value={fmt(s.clicks)} sub={s.searchEnd + 'までの28日間'} />
      </Grid>
      <Section
        title="次に確認すること"
        note="未照合はこの台帳での未確認。元の案件の進捗は原票を参照。公開後は14日で到達性、28日で流入と回遊、56日で収益と費用を確認。"
      >
        <div className="flex flex-wrap gap-4 text-sm">
          <Link className={link} href={base + '?view=due'}>
            期限超過 {s.overdue.length} ・ 7日以内を含む {all.filter((x) => x.upcoming).length}
          </Link>
          <Link className={link} href={base + '?view=actions'}>
            施策 {items.length} ・ 検証済 {s.reviewed} ・ 見送り {s.stopped}
          </Link>
          <Link className={link} href={base + '?view=urls'}>
            URL 判定済 {targets.filter((t) => t.done).length} / {targets.length}
          </Link>
        </div>
        <form action={base} className="flex flex-wrap items-center gap-2">
          <Input
            name="q"
            aria-label="施策とURLの検索"
            className="w-52 max-w-full"
            placeholder="番号・原票・語句・URL"
            defaultValue={q}
          />
          <NativeSelect name="view" aria-label="表示対象" defaultValue={view}>
            {Object.entries(views).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect name="phase" aria-label="工程" defaultValue={phase}>
            <option value="">全工程</option>
            {phases.map((p, i) => (
              <option value={i + 1} key={p.due}>
                {i + 1}　{p.title}
              </option>
            ))}
          </NativeSelect>
          <Button type="submit" size="sm">
            絞り込む
          </Button>
          <Link className={link} href={base}>
            解除
          </Link>
        </form>
        <div>
          {visible.map((r) => (
            <Detail row={r} key={r.id} original={originals.get(r.task)} />
          ))}
          {!visible.length && <p>該当する項目はありません。</p>}
        </div>
      </Section>
      <Section
        title="年末までの工程"
        note="各工程の期限までに実行可能な作業を完了。個別の再確認日は別に管理し、公開後の観測は年明けも続ける。"
      >
        <DataTable columns={['期限', '工程', '検証済 / 施策', '判断条件']}>
          {phases.map((p, i) => {
            const group = items.filter((a) => a.phase === String(i + 1));
            return (
              <Row key={p.due}>
                <Cell nowrap>{p.due}</Cell>
                <Cell>
                  <Link className={link} href={base + '?view=actions&phase=' + (i + 1)}>
                    {p.title}
                  </Link>
                </Cell>
                <Cell>
                  {group.filter((a) => a.state === 'verified').length} / {group.length}
                </Cell>
                <Cell>{p.gate}</Cell>
              </Row>
            );
          })}
        </DataTable>
      </Section>
      <Section
        title="週次の記録"
        note="各行は直近28日。窓が重なる週同士を比較しない。URLの検索基準は2026年11月13日〜12月10日、前期はその直前28日。国内PVの基準は11月15日〜12月12日。"
      >
        <DataTable columns={['記録日', '収益の末日', '推定円', '国内PV', '検索の末日', 'クリック', '期限超過', '注意']}>
          {history
            .slice()
            .reverse()
            .map((r, i) => (
              <Row key={i}>
                <Cell nowrap>{r.date}</Cell>
                <Cell nowrap>{r.end}</Cell>
                <Cell>{fmt(r.earnings)}</Cell>
                <Cell>{fmt(r.pv)}</Cell>
                <Cell nowrap>{r.searchEnd}</Cell>
                <Cell>{fmt(r.clicks)}</Cell>
                <Cell>{r.overdue.length}</Cell>
                <Cell>{r.warnings.join(' ・ ') || 'なし'}</Cell>
              </Row>
            ))}
        </DataTable>
      </Section>
    </>
  );
}
