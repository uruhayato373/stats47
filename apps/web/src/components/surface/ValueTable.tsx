import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@stats47/components';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@stats47/components/atoms/ui/table';

import { ValueTableFold } from './ValueTableFold';

export interface ValueTableColumn {
  key: string;
  header: ReactNode;
  /** 1 列目以外は右寄せ・桁そろえの数値の列。文字の列だけ 'left' を指定する */
  align?: 'left';
  /** 行の見出しの列 (セルを th scope="row" で描く)。1 表に 1 列まで */
  rowHeader?: boolean;
  /** 列に足す class (幅の指定など) */
  className?: string;
}

interface ValueTableCellObject {
  content: ReactNode;
  attrs?: HTMLAttributes<HTMLTableCellElement> & Record<`data-${string}`, unknown>;
}

/** セルの中身。data-* などの属性が要るときは { content, attrs } で渡す */
export type ValueTableCell = ReactNode | ValueTableCellObject;

export interface ValueTableRow {
  key: string;
  /** columns と同じ数・同じ順のセル */
  cells: readonly ValueTableCell[];
  /** 行に付ける属性 (data-* など) */
  attrs?: Record<`data-${string}`, unknown>;
  /** 合計などの締めの行 (上に線・太字) */
  total?: boolean;
}

/** 畳む表の見せ方。合計の行 (total) は数えず、いつも見せる */
export interface ValueTableFoldOptions {
  /** 上から見せる行数 (既定 3) */
  head?: number;
  /** 下から見せる行数 (既定 3) */
  tail?: number;
  /** 開くボタンの文言。表が全件ではなく上位だけのときに渡す (既定は「全件を見る（残り N 件）」) */
  expandLabel?: string;
}

const FOLD_HEAD = 3;
const FOLD_TAIL = 3;
/** 畳んで隠れる行がこれより少ない表は畳まない (開閉の操作のほうが行より重い) */
const FOLD_MIN_HIDDEN = 3;

/** 畳む行の key の集合。畳む必要が無い (隠れる行が少ない) 表は null */
function planFold(rows: readonly ValueTableRow[], fold: boolean | ValueTableFoldOptions | undefined): Set<string> | null {
  if (!fold) return null;
  const { head = FOLD_HEAD, tail = FOLD_TAIL } = fold === true ? {} : fold;
  const body = rows.filter((row) => !row.total);
  const hidden = body.slice(head, Math.max(head, body.length - tail));
  return hidden.length >= FOLD_MIN_HIDDEN ? new Set(hidden.map((row) => row.key)) : null;
}

interface ValueTableProps {
  columns: readonly ValueTableColumn[];
  rows: readonly ValueTableRow[];
  /** 表の名前 (読み上げ・横スクロールの領域名) */
  ariaLabel?: string;
  /** 表の下の注記 */
  caption?: ReactNode;
  /** 幅を絞って横スクロールさせる表 (キーボードでスクロールできる領域にする) */
  scrollRegion?: boolean;
  /** 項目と値の対だけの表で、見出しの行を画面に出さない (読み上げには残す) */
  hideHeader?: boolean;
  /** 横・縦スクロールを担う外側の箱に足す class (長い一覧の高さを抑える max-h-96 など) */
  containerClassName?: string;
  className?: string;
  /** 上位・下位の数行だけ見せ、残りは「全件を見る」で開く (全行は HTML に残す。テーマのページの長い表向け) */
  fold?: boolean | ValueTableFoldOptions;
}

/**
 * 行の多いページの重さのため、行ごとの class を繰り返さず表に 1 回だけ書く
 * (市区町村ページは 200 行を超え、HTML と RSC の両方に class が載る。2026-10-22 に札幌市のページが予算 900KB を超えた)。
 * `<small>` は補足 (年・割合など)、行の見出しのリンクは指標名・地域名。
 */
const VALUE_TABLE_CLASS =
  '[&_td:not(:first-child)]:text-right [&_td:not(:first-child)]:tabular-nums ' +
  '[&_thead_th:not(:first-child)]:text-right ' +
  '[&_small]:text-[11px] [&_small]:text-muted-foreground ' +
  '[&_th_a]:font-medium [&_th_a]:text-foreground [&_th_a:hover]:text-primary [&_th_a:hover]:underline ' +
  '[&_td_a]:text-foreground [&_td_a:hover]:text-primary [&_td_a:hover]:underline';

function isCellObject(cell: ValueTableCell): cell is ValueTableCellObject {
  return typeof cell === 'object' && cell !== null && !Array.isArray(cell) && 'content' in (cell as object);
}

/**
 * サイトの静的な表 (2026-11-03)。並べ替え・絞り込みの要らない表はすべてこの部品で描く
 * (要る表は DataTable)。見出しの行は表の部品の既定のまま (背景や文字の大きさをページで上書きしない)、
 * 1 列目以外は右寄せ・桁そろえ (文字の列だけ align: 'left')、行の見出しは th scope="row"。枠は持たず、置く場所 (章の格子・ChartPanel など) が決める。
 * 正典: 部品の台帳 data/design/components.json の value-table。
 */
export function ValueTable({ columns, rows, ariaLabel, caption, scrollRegion = false, hideHeader = false, containerClassName, className, fold }: ValueTableProps) {
  if (rows.length === 0) return null;
  const folded = planFold(rows, fold);
  const table = (
    <Table
      aria-label={ariaLabel}
      scrollRegion={scrollRegion}
      containerClassName={containerClassName}
      className={cn(VALUE_TABLE_CLASS, className)}
    >
      {caption && <TableCaption>{caption}</TableCaption>}
      <TableHeader className={cn(hideHeader && 'sr-only')}>
        <TableRow>
          {columns.map((column) => (
            <TableHead
              key={column.key}
              scope="col"
              className={cn(column.align === 'left' && 'text-left!', column.className)}
            >
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow
            key={row.key}
            className={cn(row.total && 'border-t-2 font-medium')}
            {...(folded?.has(row.key) ? { 'data-fold': true } : undefined)}
            {...row.attrs}
          >
            {columns.map((column, index) => {
              const cell = row.cells[index];
              const content: ReactNode = isCellObject(cell) ? cell.content : (cell as ReactNode);
              const attrs = isCellObject(cell) ? cell.attrs : undefined;
              const className = cn(column.align === 'left' && 'text-left!', column.className);
              return column.rowHeader ? (
                // 行の見出しは折り返せるが、幅は 6 文字ぶんを下限にする。数値の列 (折り返さない) が多い表をスマホ幅に置くと、
                // 下限が無い見出しの列だけが 40px ほどに潰れて 2〜3 文字ごとに折り返す (2026-11-14 の計測)。
                // 収まらない分は表の外枠の横スクロールが受ける。列の className で上書きできる
                <TableHead key={column.key} scope="row" className={cn('min-w-24 whitespace-normal!', className)} {...attrs}>
                  {content}
                </TableHead>
              ) : (
                <TableCell key={column.key} className={className} {...attrs}>
                  {content}
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
  return folded ? <ValueTableFold hiddenCount={folded.size} expandLabel={typeof fold === 'object' ? fold.expandLabel : undefined}>{table}</ValueTableFold> : table;
}
