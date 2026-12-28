'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import dynamic from 'next/dynamic';

import { Button } from '@stats47/components/atoms/ui/button';
import { Input } from '@stats47/components/atoms/ui/input';
import { LazySelect } from '@stats47/components/molecules/lazy-select';
import { hrefFor } from '@stats47/data-configs/content/href';
import { municipalityLeafName, resolveMunicipalityValueDisplay } from '@stats47/ranking';

import Link from '@/components/atoms/SiteLink';

import { useRememberedPrefectureCode } from '@/features/theme-dashboard/region-memory';

import { navSurfaceProps, trackUiInteraction } from '@/lib/analytics/events';

import { readExplorerHistoryState, writeExplorerHistoryState } from '../lib/explorer-history-state';
import {
  isMunicipalityKind,
  matchMunicipalityRanking,
  rankWithinMunicipalityKind,
  type MunicipalityKind,
} from '../lib/filter-municipality-ranking';

import { MunicipalityValueText } from './MunicipalityValueText';

import type { DataTable as DataTableComponent } from '@stats47/components/molecules/data-table/data-table';
import type { MunicipalityRankingValue } from '@stats47/ranking/types';
import type { ColumnDef } from '@tanstack/react-table';

// 全行の表は操作されて全行を出す段になってから読む (初期表示の HTML と JS に含めない)。総称型は dynamic で消えるので型を戻す
const DataTable = dynamic(
  () => import('@stats47/components/molecules/data-table/data-table').then((mod) => mod.DataTable),
  { ssr: false }
) as unknown as typeof DataTableComponent;

const ALL_PREFECTURES = 'all';
const ALL_KINDS = 'all';
/** 市と町村では規模が大きく違うので、同じ種別どうしで比べられるようにする */
const KIND_ITEMS = [
  { value: ALL_KINDS, label: '市区町村' },
  { value: '市', label: '市だけ' },
  { value: '区', label: '東京23区' },
  { value: '町', label: '町だけ' },
  { value: '村', label: '村だけ' },
];
const KIND_LABELS: Record<MunicipalityKind, string> = { 市: '市', 区: '東京23区', 町: '町', 村: '村' };
const PAGE_SIZE = 50;

interface Props {
  rankingKey: string;
  /** サーバーが上位の表に使った年。取得した全行の年がこれと違うときは使わない */
  yearCode: string;
  unit: string;
  /** サーバーがデータセット全体から 1 度だけ決めた小数桁 (上位の表と桁をそろえる) */
  precision: number;
  /** 全自治体の件数 */
  total: number;
  /** サーバーが HTML に出した上位の件数 */
  initialCount: number;
  prefectures: readonly { prefCode: string; prefName: string }[];
  /** 県内ランキングのページがある県。選んだ県がここにあれば、地図と県内順位のページへ案内する */
  prefecturePageCodes: readonly string[];
  /** サーバーが描いた上位の表。操作するまではこれだけを見せる */
  children: ReactNode;
}

type LoadState = 'idle' | 'loading' | 'ready' | 'error';

/**
 * 全国版の市区町村ランキングの 51 位以下と、自治体名・種別・都道府県の絞り込み。
 * 全行は利用者が操作したときに初めて同一オリジンの JSON (指標ごとに 1 URL) から読み、
 * 絞り込みの条件は URL に載せない (?pref= / ?page= をクローラーが総なめにし、そのたびにページを描画していた)。
 * 代わりに履歴の 1 件へ覚え、市区町村のページから戻ったときに同じ条件・ページ・位置へ戻す。
 */
export function MunicipalityRankingExplorer({
  rankingKey,
  yearCode,
  unit,
  precision,
  total,
  initialCount,
  prefectures,
  prefecturePageCodes,
  children,
}: Props) {
  const [query, setQuery] = useState('');
  const [prefectureCode, setPrefectureCode] = useState('');
  const [kind, setKind] = useState<MunicipalityKind | ''>('');
  const [showAll, setShowAll] = useState(false);
  const [rows, setRows] = useState<MunicipalityRankingValue[] | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [pageIndex, setPageIndex] = useState(0);
  const requested = useRef(false);
  const restoreScrollY = useRef<number | null>(null);
  const touched = useRef(false);
  // 自治体名の入力は 1 文字ごとに変わるので、空欄から打ち始めたときに 1 回だけ数える
  const queryTracked = useRef(false);

  const load = useCallback(() => {
    if (requested.current) return;
    requested.current = true;
    setLoadState('loading');
    fetch(`/api/municipalities/ranking/${encodeURIComponent(rankingKey)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const body = (await response.json()) as { yearCode?: unknown; values?: unknown };
        if (!Array.isArray(body.values)) throw new Error('values が配列ではない');
        // ページ (上位の表) と別の年を混ぜない。年度更新の途中でページと JSON の年が食い違うことがある
        if (body.yearCode !== yearCode) throw new Error('yearCode がページと違う');
        setRows(body.values as MunicipalityRankingValue[]);
        setLoadState('ready');
      })
      .catch(() => {
        // 「再読み込み」と次の操作で読み直せるようにする
        requested.current = false;
        setLoadState('error');
      });
  }, [rankingKey, yearCode]);

  // 戻ってきたときの条件を履歴から戻す。サーバーの HTML と食い違わないよう、描画の後に 1 回だけ読む
  useEffect(() => {
    const saved = readExplorerHistoryState(rankingKey);
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 履歴の値はサーバーに無いので、描画の後に読む
      setQuery(saved.query);
      setPrefectureCode(saved.prefectureCode);
      setKind(saved.kind);
      setShowAll(saved.showAll);
      setPageIndex(saved.pageIndex);
      restoreScrollY.current = saved.scrollY;
      load();
    }
  }, [rankingKey, load]);

  const remember = useCallback(
    (scrollY: number | null) => writeExplorerHistoryState({ rankingKey, query, prefectureCode, kind, showAll, pageIndex, scrollY }),
    [rankingKey, query, prefectureCode, kind, showAll, pageIndex]
  );

  // 条件が変わるたびに今の履歴へ書く。一度も操作していないページの履歴には書かない
  useEffect(() => {
    if (touched.current) remember(null);
  }, [remember]);

  // 全行の表が出てから位置を戻す (表が出る前はページが短く、ブラウザの復元が途中で止まる)
  const restoreScroll = useCallback((node: HTMLDivElement | null) => {
    if (!node || restoreScrollY.current === null) return;
    const y = restoreScrollY.current;
    const observer = new ResizeObserver(() => {
      if (!node.querySelector('table')) return;
      observer.disconnect();
      restoreScrollY.current = null;
      window.scrollTo({ top: y, behavior: 'instant' });
    });
    observer.observe(node);
  }, []);

  const filtering = query.trim() !== '' || prefectureCode !== '' || kind !== '';
  const active = showAll || filtering;
  const failed = active && loadState === 'error';

  const filtered = useMemo(
    () => (rows ? matchMunicipalityRanking(rows, { query, prefectureCode, kind: kind || undefined }) : []),
    [rows, query, prefectureCode, kind]
  );
  const kindRanks = useMemo(() => (rows && kind ? rankWithinMunicipalityKind(rows, kind) : null), [rows, kind]);

  const columns = useMemo<ColumnDef<MunicipalityRankingValue>[]>(() => {
    // 県名はどの行にも小さく添える (上位の表と同じ規則)
    const prefectureNames = new Map(prefectures.map(({ prefCode, prefName }) => [prefCode, prefName]));
    return [
      {
        accessorKey: 'rank',
        header: kind ? `${KIND_LABELS[kind]}の中の順位` : '順位',
        meta: { width: kind ? '8rem' : '5rem' },
        // 種別で絞ったときは種別の中の順位を主に出し、全国順位を小さく添える
        cell: ({ row }) =>
          kindRanks ? (
            <>
              {kindRanks.get(row.original.areaCode)}位{' '}
              <small className="text-[11px] font-normal text-muted-foreground">全国{row.original.rank}位</small>
            </>
          ) : (
            `${row.original.rank}位`
          ),
      },
      {
        accessorKey: 'areaName',
        header: '市区町村',
        meta: { wrap: true },
        cell: ({ row }) => (
          <Link
            href={hrefFor('city', {
              areaCode: row.original.prefectureCode,
              cityCode: row.original.areaCode,
            })}
            className="font-medium hover:text-primary hover:underline"
          >
            {municipalityLeafName(row.original.areaName)}{' '}
            <small className="text-[11px] font-normal text-muted-foreground">{prefectureNames.get(row.original.prefectureCode)}</small>
          </Link>
        ),
      },
      {
        accessorKey: 'value',
        header: () => <div className="text-right">値</div>,
        cell: ({ row }) => (
          <div className="text-right tabular-nums">
            <MunicipalityValueText value={resolveMunicipalityValueDisplay(row.original.value, unit, precision)} />
          </div>
        ),
      },
    ];
  }, [prefectures, unit, precision, kind, kindRanks]);

  const prefectureItems = useMemo(
    () => [
      { value: ALL_PREFECTURES, label: '全都道府県' },
      ...prefectures.map((prefecture) => ({
        value: prefecture.prefCode,
        label: prefecture.prefName,
      })),
    ],
    [prefectures]
  );

  // 表で県を選んでいないときは、県のページで見ていた県 (Cookie) の県内ランキングへ案内する
  const rememberedCode = useRememberedPrefectureCode();
  const guideCode = prefectureCode || (rememberedCode ?? '');
  const prefecturePage = prefecturePageCodes.includes(guideCode)
    ? prefectures.find(({ prefCode }) => prefCode === guideCode)
    : undefined;
  // 県内ランキングのページが無い指標は、この表を見ていた県に 1 回で絞れるようにする (勝手には絞らない)
  const narrowTo = !prefectureCode && !prefecturePage
    ? prefectures.find(({ prefCode }) => prefCode === rememberedCode)
    : undefined;

  const choosePrefecture = (code: string) => {
    touched.current = true;
    setPrefectureCode(code);
    setPageIndex(0);
    if (!code) return;
    trackUiInteraction({ action: 'filter', target: 'table', areaCode: code });
    load();
  };

  // 「すべて表示」「条件を解除」は押すと消えるボタンなので、フォーカスが本文の先頭へ戻らないよう件数の行へ移す
  const statusRef = useRef<HTMLParagraphElement>(null);
  const focusStatus = () => statusRef.current?.focus({ preventScroll: true });

  let status: string;
  if (!active) {
    // 表は 10 件だけ見せて畳んでいるので「上位50件」と書くと見えている行と合わない (#1364)。開くと出る件数はボタンに書く
    status = `全${total.toLocaleString('ja-JP')}市区町村`;
  } else if (loadState === 'error') {
    status = '一覧を読み込めませんでした。時間をおいて再度お試しください。';
  } else if (!rows) {
    status = '読み込み中…';
  } else {
    status = `${filtered.length.toLocaleString('ja-JP')}件`;
  }

  return (
    <section
      aria-label="順位の一覧"
      {...navSurfaceProps('ranking_table')}
      // 市区町村のページへ進む直前の位置を覚える (戻ったときに同じ行から続けて読めるようにする)。履歴から戻した条件のまま進むときも覚え直す
      onClickCapture={(event) => {
        if ((touched.current || active) && (event.target as Element).closest('a')) remember(window.scrollY);
      }}
    >
      {/* 絞り込みは 1 行 (2026-11-26 オーナー判断)。ラベルと入力欄の 2 段・上下の線と余白で 147px を使い、表を下へ押していた。
          名前は欄の中の文字と読み上げ用の名前で示す */}
      <div className="grid grid-cols-[minmax(0,1fr)_5.75rem_6.75rem] gap-2">
        <Input
          id="municipality-query"
          type="search"
          value={query}
          aria-label="自治体名で絞り込む"
          placeholder="自治体名"
          onChange={(event) => {
            const next = event.target.value;
            touched.current = true;
            setQuery(next);
            setPageIndex(0);
            if (!next.trim()) {
              queryTracked.current = false;
              return;
            }
            if (!queryTracked.current) {
              queryTracked.current = true;
              trackUiInteraction({ action: 'filter', target: 'table' });
            }
            load();
          }}
        />
        <LazySelect
          value={kind || ALL_KINDS}
          items={KIND_ITEMS}
          aria-label="市・区・町・村で絞り込む"
          triggerClassName="w-full"
          onValueChange={(next) => {
            const nextKind = isMunicipalityKind(next) ? next : '';
            touched.current = true;
            setKind(nextKind);
            setPageIndex(0);
            if (!nextKind) return;
            trackUiInteraction({ action: 'filter', target: 'table' });
            load();
          }}
        />
        <LazySelect
          value={prefectureCode || ALL_PREFECTURES}
          items={prefectureItems}
          aria-label="都道府県で絞り込む"
          triggerClassName="w-full"
          onValueChange={(next) => choosePrefecture(next === ALL_PREFECTURES ? '' : next)}
        />
      </div>

      <div className="mt-2 flex items-end justify-between gap-4">
        <p ref={statusRef} tabIndex={-1} className="text-sm text-muted-foreground" role="status">
          {status}
        </p>
        <div className="flex items-center gap-2">
          {failed && (
            <Button variant="outline" size="sm" onClick={load}>
              再読み込み
            </Button>
          )}
          {active && (
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                touched.current = true;
                queryTracked.current = false;
                setQuery('');
                setPrefectureCode('');
                setKind('');
                setShowAll(false);
                setPageIndex(0);
                focusStatus();
              }}
            >
              {filtering ? '条件を解除' : '上位だけを表示'}
            </Button>
          )}
        </div>
      </div>

      {narrowTo && (
        <p className="mt-2 text-sm">
          <button type="button" className="min-h-9 text-primary hover:underline" onClick={() => choosePrefecture(narrowTo.prefCode)}>
            {narrowTo.prefName}だけを表示
          </button>
        </p>
      )}
      {/* 県を選んだ人を、地図・県内順位・共有できる URL のあるページへ案内する (この表の条件は URL に載せない) */}
      {prefecturePage && (
        <p className="mt-2 text-sm">
          <Link
            href={hrefFor('municipality-pref-ranking', { rankingKey, prefCode: prefecturePage.prefCode })}
            className="text-primary hover:underline"
            {...navSurfaceProps('municipality_prefecture')}
          >
            {prefecturePage.prefName}の県内順位と地図を見る →
          </Link>
        </p>
      )}

      {active && rows ? (
        filtered.length > 0 ? (
          <div ref={restoreScroll}>
            <DataTable
              // 条件が変わったら 1 ページ目から見せる (DataTable はページ位置を自動で戻さない)
              key={`${query}\u0000${prefectureCode}\u0000${kind}`}
              className="mt-2"
              columns={columns}
              data={filtered}
              maxRows={PAGE_SIZE}
              enableFiltering={false}
              enableSorting={false}
              showIndex={false}
              showBorder
              showRowCount={false}
              getRowId={(row) => row.areaCode}
              ariaLabel="市区町村の順位"
              initialPageIndex={pageIndex}
              onPageButtonClick={() => trackUiInteraction({ action: 'page_change', target: 'table' })}
              onPageIndexChange={(next) => {
                touched.current = true;
                setPageIndex(next);
              }}
            />
          </div>
        ) : (
          <p className="mt-2 border border-border p-6 text-center text-sm text-muted-foreground">
            該当する自治体はありません。
          </p>
        )
      ) : failed && filtering ? null : (
        // 絞り込み中に読めなかったときは、条件と関係ない全国上位を見せない (「すべて表示」の失敗だけ上位の表を残す)
        <div className="mt-2 overflow-x-auto border border-border" aria-busy={active && loadState === 'loading'}>
          {children}
        </div>
      )}

      {!active && total > initialCount && (
        <Button
          variant="outline"
          className="mt-2 w-full"
          onClick={() => {
            touched.current = true;
            setShowAll(true);
            trackUiInteraction({ action: 'expand', target: 'table' });
            load();
            focusStatus();
          }}
        >
          {`すべての自治体を表示（${total.toLocaleString('ja-JP')}件）`}
        </Button>
      )}
    </section>
  );
}
