import { ColumnDef, SortingState, VisibilityState } from "@tanstack/react-table";

export interface DataTableProps<TData> {
  columns: ColumnDef<TData, any>[];
  data: TData[];
  emptyMessage?: string;
  maxRows?: number;
  enableFiltering?: boolean;
  enableSorting?: boolean;
  showIndex?: boolean;
  showBorder?: boolean;
  /** 行選択を有効にする */
  enableRowSelection?: boolean;
  /** 行の一意ID（enableRowSelection 時は推奨） */
  getRowId?: (row: TData) => string;
  /** 選択行が変わったときのコールバック */
  onSelectionChange?: (selectedRows: TData[]) => void;
  /** デフォルトのソート順 */
  defaultSorting?: SortingState;
  /** デフォルトの列の表示状態 */
  initialColumnVisibility?: VisibilityState;
  /** テーブルのメタデータ（リフレッシュコールバックなど） */
  meta?: Record<string, unknown>;
  /** 行クリック時コールバック */
  onRowClick?: (row: TData) => void;
  /** 行ごとの動的 className */
  rowClassName?: (row: TData) => string | undefined;
  /** ページネーションの総件数ラベルを非表示にする */
  showRowCount?: boolean;
  /** ページ送りを出すか (既定 true)。全行を 1 ページに描いて枠の中でスクロールさせる表は false にする */
  showPagination?: boolean;
  /** 最初に開くページ (0 始まり)。一覧へ戻ったときに同じページから見せる */
  initialPageIndex?: number;
  /** ページ送りで開いたページ (0 始まり) を知らせる */
  onPageIndexChange?: (pageIndex: number) => void;
  /** ページ送りのボタンを 1 回押すごとに 1 回呼ぶ (計測用)。絞り込みや履歴の復元でページが変わっても呼ばない */
  onPageButtonClick?: () => void;
  /** テーブルのアクセシブル名 (aria-label) — スクリーンリーダー向け */
  ariaLabel?: string;
  /** テーブルの caption (sr-only で SEO + a11y、視覚的には非表示) */
  caption?: string;
}

export interface DataTableColumnMeta {
  filterable?: boolean;
  filterType?: "text" | "select";
  filterPlaceholder?: string;
  /** セレクトフィルターの選択肢（値とラベルのマッピング） */
  filterOptions?: Array<{ value: string; label: string }>;
  width?: string;
  minWidth?: string;
  /** 長い文字の列を折り返す (既定は 1 行。題名の長い列が隣の列に重ならないようにする) */
  wrap?: boolean;
}

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> extends DataTableColumnMeta {}
}
