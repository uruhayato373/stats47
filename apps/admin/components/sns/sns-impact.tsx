'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChartNoAxesCombined } from 'lucide-react';
import {
  Button,
  NativeSelect,
  NativeSelectOption,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@stats47/components';
import { PanelCard } from '@/components/admin-ui/panel-card';
import { StatusBadge } from '@/components/admin-ui/status-badge';
import {
  compare,
  advice,
  scopes,
  shortlist,
  type ImpactRow,
  type Comparison,
} from '@/lib/sns-impact';

const stamp = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const fmt = (n?: number | null) =>
  n == null ? '—' : n.toLocaleString('ja-JP');
const money = (v: number | null) =>
  v == null ? '—' : v > 0 && v < 0.001 ? '¥0.001未満' : '¥' + fmt(v);
const sorts = {
  time: '配信日時順',
  shares: '共有率が高い順',
  sessions: '訪問が多い順',
  engaged: '関与が多い順',
  views: 'PVが多い順',
  yen: '広告収益が高い順',
  rpm: '千PVあたり収益順',
};
const percent = (n: number | null) => (n == null ? '—' : n.toFixed(2) + '%');

function NextTopic({ row }: { row: ImpactRow }) {
  const next = row.next;
  if (!next) return <span>候補ページを確認中</span>;
  return (
    <span>
      <a
        href={next.href}
        target="_blank"
        rel="noreferrer"
        className="font-medium underline underline-offset-2"
      >
        {next.question}
      </a>
      <span className="ml-2 text-xs text-muted-foreground">
        {next.clicks == null
          ? '検索記録なし'
          : '検索表示 ' +
            fmt(next.impressions) +
            '・クリック ' +
            fmt(next.clicks)}
      </span>
    </span>
  );
}
function Item({ item }: { item: Comparison }) {
  const { row, w, action } = item;
  const x = row.scope === 'x',
    s = row.social;
  const measures = [
    [x ? '表示' : '再生', fmt(s?.exposure)],
    [x ? 'リポスト' : 'シェア', fmt(s?.shares)],
    ['共有率', percent(item.shares)],
    ['保存', fmt(s?.saves)],
    ['訪問', fmt(item.sessions)],
    ['関与あり', fmt(item.engaged)],
    ['PV', fmt(item.views)],
    [x ? '広告収益' : 'リンク収益', money(item.yen)],
  ];
  return (
    <li className="py-2">
      <Collapsible>
        <CollapsibleTrigger
          className="group grid w-full min-w-0 cursor-pointer gap-2 text-left lg:grid-cols-[minmax(0,1.35fr)_minmax(0,3fr)_8rem] lg:items-center"
          aria-label={'#' + row.id + ' ' + row.title + ' の比較詳細'}
        >
          <span className="min-w-0">
            <span className="text-xs text-muted-foreground">
              {x ? 'X' : 'Instagram'}　#{row.id}　
              {stamp.format(new Date(row.time))} {row.url ? '公開' : '予定'}
            </span>
            <span className="block font-medium">{row.title}</span>
          </span>
          <span className="grid min-w-0 grid-cols-4 gap-x-1 gap-y-2 text-right tabular-nums lg:grid-cols-8">
            {measures.map(([label, value]) => (
              <span key={label} className="min-w-0 break-all">
                <span className="block text-xs text-muted-foreground">
                  {label}
                </span>
                {value}
              </span>
            ))}
          </span>
          <span className="flex items-center justify-between gap-1 text-xs">
            <span
              className={
                action === '関連題材を試す'
                  ? 'font-medium text-positive'
                  : 'text-muted-foreground'
              }
            >
              {action}
            </span>
            <ChevronDown
              className="size-4 shrink-0 group-aria-expanded:rotate-180"
              aria-hidden
            />
          </span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="mt-3 grid gap-3 rounded-md bg-muted/50 p-3 leading-relaxed lg:grid-cols-2">
            <div>
              <p className="font-medium">{row.caption}</p>
              <p>
                {row.status}　
                <Link className="underline" href={'/channel/' + row.id}>
                  投稿台帳
                </Link>
                　
                <a className="underline" href={row.landing}>
                  対象の統計表
                </a>
                {row.url && (
                  <>
                    　
                    <a className="underline" href={row.url}>
                      公開した投稿
                    </a>
                  </>
                )}
              </p>
              <p>
                7日後の反応　
                {s
                  ? stamp.format(new Date(s.at)) + ' 取得'
                  : '未取得'}　共有率 {percent(item.shares)}　いいね{' '}
                {fmt(s?.likes)}　コメント {fmt(s?.comments)}
              </p>
              <p>
                国内 {w.periodStart} 〜 {w.periodEnd}　{w.state}　
                {w.at
                  ? stamp.format(new Date(w.at)) + ' 取得'
                  : w.due + ' 集計予定'}
              </p>
              <p>
                {scopes[row.scope]}　広告表示 {fmt(w.ads?.impressions)}
                　千PVあたり {money(item.rpm)}
              </p>
              <p className="text-xs text-muted-foreground">
                {w.ads
                  ? 'GA4連携のAdSense広告収益（円）'
                  : w.adsFailed
                    ? '広告取得失敗'
                    : w.traffic?.sessions || w.traffic?.views
                      ? '広告の該当行なし'
                      : '広告未集計'}
              </p>
            </div>
            <div>
              <p className="font-medium">{action}</p>
              <p>{advice[action]}</p>
              <p className="mt-2 text-xs text-muted-foreground">次の問いの案</p>
              <NextTopic row={row} />
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

export function SnsImpact({
  rows,
  errors,
  week,
}: {
  rows: ImpactRow[];
  errors: string[];
  week?: string | null;
}) {
  const [period, setPeriod] = useState(7);
  const [scope, setScope] = useState('all');
  const [sort, setSort] = useState<keyof typeof sorts>('time');
  const [more, setMore] = useState(false);
  const items = rows
    .filter(
      (r) =>
        scope === 'all' ||
        scope === r.scope ||
        (scope === 'ig' && r.scope !== 'x')
    )
    .map((r) => compare(r, period));
  if (sort !== 'time') {
    const k = sort;
    items.sort((a, b) => (b[k] ?? -1) - (a[k] ?? -1));
  }
  const next = shortlist(items);
  const hasAds = items.filter((t) => t.yen != null);
  const waiting = items
    .filter((t) => !t.w.traffic && t.row.url && t.w.state === '集計待ち')
    .map((t) => t.w.due)
    .sort()[0];
  const summary = [
    ['公開確認', items.filter((t) => t.row.url).length],
    ['7日後の反応', items.filter((t) => t.row.social).length],
    ['国内の流入記録', items.filter((t) => t.w.traffic).length],
    ['AdSenseの記録', hasAds.length],
  ] as const;
  return (
    <PanelCard
      id="impact"
      title="XとInstagramの投稿比較"
      icon={<ChartNoAxesCombined className="size-5" />}
      action={
        <Link
          className="text-xs underline"
          href="/channel/image-templates/review#pilot"
        >
          素材と計測状況
        </Link>
      }
      description="12月20〜26日の配信実験。国内の計測用リンク経由で発生したAdSense広告収益をGA4で集計します。確定額や投稿による増収額とは異なります。"
    >
      {errors.length > 0 && (
        <p role="alert" className="text-sm text-negative">
          {errors.join(' ／ ')}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <NativeSelect
          aria-label="比較する導線"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
        >
          <NativeSelectOption value="all">すべての投稿</NativeSelectOption>
          <NativeSelectOption value="ig">Instagram 全体</NativeSelectOption>
          {Object.entries(scopes).map(([id, label]) => (
            <NativeSelectOption key={id} value={id}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="流入と収益の期間"
          value={period}
          onChange={(e) => setPeriod(Number(e.target.value))}
        >
          <NativeSelectOption value={7}>初週 7日</NativeSelectOption>
          <NativeSelectOption value={28}>参考 28日</NativeSelectOption>
        </NativeSelect>
        <NativeSelect
          aria-label="投稿比較の並び順"
          value={sort}
          onChange={(e) => setSort(e.target.value as keyof typeof sorts)}
        >
          {Object.entries(sorts).map(([id, label]) => (
            <NativeSelectOption value={id} key={id}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <div className="grid grid-cols-2 gap-3 bg-muted/40 p-3 tabular-nums sm:grid-cols-4">
        {summary.map(([label, n]) => (
          <div key={label}>
            <div className="text-xs text-muted-foreground">{label}</div>
            <span className="text-xl font-semibold">{n}</span>
            <span className="text-sm text-muted-foreground">
              {' '}
              / {items.length} 本
            </span>
          </div>
        ))}
      </div>
      <div className="space-y-1 text-sm">
        <p className="font-medium">
          {period === 7 ? '次に試す題材' : '公開前を含む28日間の参考値'}
          <Link href="/channel#next-week" className="ml-3 text-xs underline">次の7日間を確認・承認</Link>
        </p>
        {period === 28 ? (
          <p>
            初週との合算や候補の採否には使いません。投稿ごとの期間は各行で確認できます。
          </p>
        ) : next.length ? (
          next.map((t) => (
            <p key={t.row.id}>
              <StatusBadge tone="good">
                {scopes[t.row.scope]} #{t.row.id} {money(t.yen)}・関与{' '}
                {t.engaged}
              </StatusBadge>{' '}
              <NextTopic row={t.row} />
            </p>
          ))
        ) : (
          <p>
            候補の絞り込みは保留中です。
            {waiting && '次の国内集計は' + waiting + 'の予定です。'}
            各行から次の問いと改善点を確認できます。
          </p>
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">
          初週に反応を取得し、関与あり3訪問以上で広告表示と収益があるものから、導線別に収益上位1件を再検証します。検索実績は
          {week ? week + '時点の直近28日' : '未取得'}。自動投稿はしません。
        </p>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Xは投稿ごとのリンク、Instagramの「リンク収益」はプロフィールの共用リンク経由で、各動画への帰属は判別できません。「食費」は各統計表でのPV・広告とその訪問に限定します。複数表を開いた人が重なるため合算しません。共有率の分母はXが表示、Instagramが再生です。「—」は未取得または該当行なしです。
      </p>
      <ul className="divide-y border-y text-sm">
        {items.slice(0, more ? items.length : 5).map((item) => (
          <Item item={item} key={item.row.id} />
        ))}
      </ul>
      {items.length > 5 && (
        <Button
          variant="outline"
          size="sm"
          className="self-center"
          onClick={() => setMore(!more)}
        >
          {more ? '先頭5本だけ表示' : '全' + items.length + '本を表示'}
        </Button>
      )}
    </PanelCard>
  );
}
