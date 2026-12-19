import {
  Button,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from '@stats47/components';
import { Cell, DataTable, Row, StatusBadge } from '@/components/admin-ui';
import { Section } from '@/components/layout-primitives';
import { ErrorNote } from '@/components/ops/primitives';
import { adReview } from '@/lib/server/adsense';
import { hasError } from '@/lib/server/state-io';

function fmt(n?: number | null, digits = 0) {
  return n == null
    ? '—'
    : n.toLocaleString('ja-JP', { maximumFractionDigits: digits });
}
const amount = (v?: number, unit = '円') =>
  v == null ? '—' : fmt(v, 1) + unit;
const yes = (v: boolean) => (v ? 'オン' : 'オフ');
const pct = (v?: number | null) => (v == null ? '—' : fmt(v * 100, 1) + '%');
export function AdReview({ latest }: { latest?: string }) {
  const data = adReview(latest);
  if (hasError(data)) return <ErrorNote error={data.error} />;
  const { trial: t, observation: o } = data;
  const running = t.status === 'running';
  return (
    <Section
      title="AdSense の設定とテスト"
      note={
        o.site + ' ・ ' + o.date + ' に管理画面で確認。記録時点の状態です。'
      }
    >
      <div className="space-y-3" id="ad-experiments">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={running ? 'good' : 'neutral'}>
            {
              {
                planned: '開始予定',
                running: '実施中',
                blocked: '保留',
                ended: '終了',
              }[t.status]
            }
          </StatusBadge>
          <strong>{t.name}</strong>
          {t.status === 'planned' && data.today >= t.plannedStart && (
            <StatusBadge tone="warn">開始の確認待ち</StatusBadge>
          )}
          {running && data.today >= t.review && (
            <StatusBadge tone="warn">結果を確認</StatusBadge>
          )}
        </div>
        <p className="text-sm">{t.hypothesis}</p>
        <div className="space-y-1 rounded-md border p-3 text-sm">
          <strong>自動判定の状況</strong>
          {data.evaluation.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <DataTable columns={['比較条件', '内容']}>
          <Row>
            <Cell nowrap>元の設定</Cell>
            <Cell>{t.control}</Cell>
          </Row>
          <Row>
            <Cell nowrap>変更案</Cell>
            <Cell>{t.variant}</Cell>
          </Row>
          <Row>
            <Cell nowrap>テスト設定</Cell>
            <Cell>
              {!running && t.status === 'planned' && '予定 ・ '}自動適用{' '}
              {yes(t.autoApply)}　
              {t.trafficPct != null && '対象 ' + t.trafficPct + '%　'}
              {t.id && 'ID ' + t.id}
            </Cell>
          </Row>
          <Row>
            <Cell nowrap>日程</Cell>
            <Cell>
              {t.start ? '開始 ' + t.start : '開始予定 ' + t.plannedStart}
              　中間確認 {t.review}　判定目安 {t.decision}
            </Cell>
          </Row>
          <Row>
            <Cell nowrap>判断基準</Cell>
            <Cell>{t.rules}</Cell>
          </Row>
        </DataTable>
        <h3 className="text-sm font-semibold">PCの収益と閲覧状況</h3>
        {data.desktop.map((line) => (
          <p className="text-sm" key={line}>
            {line}
          </p>
        ))}
        <DataTable
          columns={[
            '対象週',
            'PCのPV',
            'PC収益（円）',
            'PCのRPM',
            'スマホのRPM',
            '表示／PCのPV',
            'PCの表示単価¹',
            'PCの一致率',
          ]}
        >
          {data.weeks.map(({ week, data: w }) => (
            <Row key={week}>
              <Cell nowrap>
                {week}
                {week === t.baselineWeek && '（PC基準）'}
              </Cell>
              <Cell>{fmt(w?.pc?.pv)}</Cell>
              <Cell>{fmt(w?.pc?.yen)}</Cell>
              <Cell>{fmt(w?.pc?.rpm, 1)}</Cell>
              <Cell>{fmt(w?.phone?.rpm, 1)}</Cell>
              <Cell>{fmt(w?.pc?.density, 2)}</Cell>
              <Cell>{fmt(w?.pc?.impRpm, 1)}</Cell>
              <Cell>{pct(w?.pc?.coverage)}</Cell>
            </Row>
          ))}
        </DataTable>
        <DataTable
          columns={[
            '対象週',
            '国内PCのPV',
            '国内PC収益（円）',
            '国内PCのRPM',
            '国内表示／PV',
            '海外PCのPV',
          ]}
        >
          {data.weeks.map(({ week, data: w, manual }) => {
            const domestic = w?.jp?.pv ?? manual?.pv;
            return (
              <Row key={week}>
                <Cell nowrap>{week}</Cell>
                <Cell>{fmt(w?.jp?.pv ?? manual?.pv)}</Cell>
                <Cell>{fmt(w?.jp?.yen ?? manual?.yen)}</Cell>
                <Cell>
                  {fmt(w?.jp?.rpm ?? manual?.rpm, 1)}
                  {manual && '※'}
                </Cell>
                <Cell>
                  {fmt(
                    w?.jp?.density ??
                      (manual?.pv ? manual.imp / manual.pv : null),
                    2
                  )}
                </Cell>
                <Cell>
                  {fmt(
                    w?.pc && domestic != null && w.pc.pv >= domestic
                      ? w.pc.pv - domestic
                      : null
                  )}
                </Cell>
              </Row>
            );
          })}
        </DataTable>
        <p className="text-xs text-muted-foreground">
          RPM は1,000 PVあたり、¹
          は広告1,000表示あたりの推定収益（円）。上段は全地域。海外PCのPVは全地域と国内との差です。欠測や未取得は
          — で示します。※ は AdSense
          の国別フィルタで確認した国内PCの記録です。週次APIの国内データがあればそちらを優先します。
        </p>
        <DataTable
          columns={[
            '集計期間',
            'PC手動（円）',
            'PC自動（円）',
            '自動の一致率',
            '自動表示／PCのPV',
            '全画面・PC（円）',
            '全画面・全端末（円）',
            '国内PV／セッション',
            '国内エンゲージメント率',
          ]}
        >
          {data.weeks.map(({ week, data: w }) => (
            <Row key={week}>
              <Cell nowrap>{w ? w.start + ' 〜 ' + w.end : week}</Cell>
              <Cell>{fmt(w?.manual)}</Cell>
              <Cell>{fmt(w?.auto)}</Cell>
              <Cell>{pct(w?.autoCoverage)}</Cell>
              <Cell>{fmt(w?.autoPerPage, 3)}</Cell>
              <Cell>{fmt(w?.pcVignette)}</Cell>
              <Cell>{fmt(w?.vignette)}</Cell>
              <Cell>{fmt(w?.pages, 2)}</Cell>
              <Cell>{pct(w?.engagement)}</Cell>
            </Row>
          ))}
        </DataTable>
        <p className="text-xs text-muted-foreground">
          全画面の収益は自動広告に含まれます。週次の推移はテスト両群を含みます。国内の行動指標は
          GA4 の全端末集計です。優劣は AdSense のテスト結果で確認してください。
        </p>
        <Collapsible className="flex flex-col gap-2">
          <CollapsibleTrigger
            render={
              <Button variant="outline" size="sm" className="self-start" />
            }
          >
            配信設定とブロックの記録
          </CollapsibleTrigger>
          <CollapsibleContent keepMounted>
            <DataTable columns={['項目', '確認内容']}>
              <Row>
                <Cell>自動広告</Cell>
                <Cell>{yes(o.autoAds)}</Cell>
              </Row>
              <Row>
                <Cell>自動最適化</Cell>
                <Cell>
                  {yes(o.autoOptimize)}　自動適用 {yes(o.autoApply)}　対象{' '}
                  {o.autoTrafficPct}%　テスト制限 {o.blockedTests}件　最適化案{' '}
                  {o.recommendations}件
                </Cell>
              </Row>
              {Object.entries({ ...o.formats, ...o.blocking }).map(
                ([name, setting]) => (
                  <Row key={name}>
                    <Cell nowrap>{name}</Cell>
                    <Cell>{setting}</Cell>
                  </Row>
                )
              )}
            </DataTable>
          </CollapsibleContent>
        </Collapsible>
        <Collapsible className="flex flex-col gap-2">
          <CollapsibleTrigger
            render={
              <Button variant="outline" size="sm" className="self-start" />
            }
          >
            終了したテスト（{data.tests.length}件）
          </CollapsibleTrigger>
          <CollapsibleContent keepMounted>
            <DataTable
              columns={[
                '名前',
                '期間',
                '元の収益',
                '変更案の収益',
                '採用',
                '優位の確率',
                '推定月差',
              ]}
            >
              {data.tests.map((e) => (
                <Row key={e.id}>
                  <Cell>
                    {e.name}
                    {e.note && (
                      <p className="text-xs text-muted-foreground">{e.note}</p>
                    )}
                  </Cell>
                  <Cell nowrap>
                    {e.start} 〜 {e.end}
                  </Cell>
                  <Cell>{amount(e.originalYen)}</Cell>
                  <Cell>{amount(e.variantYen)}</Cell>
                  <Cell>
                    {
                      {
                        variant: '変更案',
                        original: '元の設定',
                        inconclusive: '判定なし',
                      }[e.status]
                    }
                  </Cell>
                  <Cell>{amount(e.probabilityPct, '%')}</Cell>
                  <Cell>{amount(e.monthlyDeltaYen)}</Cell>
                </Row>
              ))}
            </DataTable>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </Section>
  );
}
