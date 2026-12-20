import Link from 'next/link';
import { TodoBoardView, type TodoQuery } from '@/components/todo/todo-board';
import { Section } from '@/components/layout-primitives';
import { Cell, DataTable, Row } from '@/components/admin-ui';
import { ErrorNote } from '@/components/ops/primitives';
import { readEffects } from '@/lib/server/decisions';
import { readKpiSummary } from '@/lib/server/kpi';
import { hasError } from '@/lib/server/state-io';

export const dynamic = 'force-dynamic';
export const metadata = { title: '効果の判定待ち — stats47 admin' };

function EffectReview({ id }: { id?: string }) {
  const summary = readKpiSummary();
  if (hasError(summary)) return <ErrorNote error={summary.error} />;
  const result = readEffects(summary.week);
  if (hasError(result)) return <ErrorNote error={result.error} />;
  const rows = result.rows.filter((r) => (id ? r.id === id : r.ready));
  return (
    <Section
      title={id ? '選んだ施策の判定記録' : '判定日を迎えた施策'}
      count={rows.length + ' 件'}
      note={
        result.week +
        ' · ' +
        (result.recorded
          ? result.reassessed
            ? '再評価の記録'
            : '週次の判定記録'
          : '判定記録の週が未確認') +
        '。下の台帳にある現在の状態と、取得時点の判定を区別します。'
      }
    >
      {rows.length > 0 && (
        <DataTable
          columns={['施策', '判定日', '現在', '週次の判定', '確認内容']}
        >
          {rows.map((r) => (
            <Row key={r.id}>
              <Cell>
                <Link
                  className="underline"
                  href={'/strategy/effects?id=' + encodeURIComponent(r.id)}
                >
                  {r.id}
                </Link>
              </Cell>
              <Cell nowrap>{r.due ?? '未設定'}</Cell>
              <Cell>{r.status}</Cell>
              <Cell>{r.label ?? r.check}</Cell>
              <Cell>
                {r.reason ?? '下の台帳で目標・観測期間・判定方法を確認'}
              </Cell>
            </Row>
          ))}
        </DataTable>
      )}
    </Section>
  );
}

export default async function EffectsPage({
  searchParams,
}: {
  searchParams: Promise<TodoQuery>;
}) {
  const q = await searchParams;
  return (
    <TodoBoardView
      layer="improvements"
      q={q}
      review={<EffectReview id={q.id} />}
    />
  );
}
