import { isMunicipalityKind, type MunicipalityKind } from './filter-municipality-ranking';

/**
 * 全国版の絞り込みを「履歴の 1 件」に覚える。市区町村のページから戻ったときと再読み込みで、同じ条件・ページ・位置に戻す。
 *
 * URL には載せない (2026-11-13 オーナー決定: ページ送りと自治体名検索は URL に出さない。クローラーが条件の組を総なめにする)。
 * 端末の保存領域 (localStorage / sessionStorage) も使わない。履歴の 1 件に付くので、新しく開いたページには引き継がれない。
 */
const HISTORY_FIELD = 'municipalityExplorer';

export interface ExplorerHistoryState {
  rankingKey: string;
  query: string;
  prefectureCode: string;
  /** 種別 (市・区・町・村)。空文字は絞り込みなし */
  kind: MunicipalityKind | '';
  showAll: boolean;
  pageIndex: number;
  /** 表から市区町村のページへ進んだときの縦の位置 */
  scrollY: number | null;
}

/** 今の履歴に、この指標の条件が覚えてあれば返す。形が違う・別の指標・条件なしは null */
export function readExplorerHistoryState(rankingKey: string): ExplorerHistoryState | null {
  const saved = (window.history.state as Record<string, unknown> | null)?.[HISTORY_FIELD] as
    | Partial<ExplorerHistoryState>
    | undefined;
  if (!saved || saved.rankingKey !== rankingKey) return null;
  const query = typeof saved.query === 'string' ? saved.query : '';
  const prefectureCode = typeof saved.prefectureCode === 'string' ? saved.prefectureCode : '';
  const kind = isMunicipalityKind(saved.kind) ? saved.kind : '';
  const showAll = saved.showAll === true;
  if (!query.trim() && !prefectureCode && !kind && !showAll) return null;
  return {
    rankingKey,
    query,
    prefectureCode,
    kind,
    showAll,
    pageIndex: Number.isInteger(saved.pageIndex) && (saved.pageIndex as number) > 0 ? (saved.pageIndex as number) : 0,
    scrollY: typeof saved.scrollY === 'number' ? saved.scrollY : null,
  };
}

/** Next.js が履歴に入れている値を残したまま書く。URL は渡さない (変えない) */
export function writeExplorerHistoryState(state: ExplorerHistoryState): void {
  window.history.replaceState({ ...window.history.state, [HISTORY_FIELD]: state }, '');
}
