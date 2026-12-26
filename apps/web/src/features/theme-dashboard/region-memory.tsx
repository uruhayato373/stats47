'use client';

/**
 * 見ている県を覚え、県の条件を URL に持たないページで使う (GROWTH-QUEUE B3・2026-12-26)。
 *
 * 県のページ (`/areas/県/...` と県内の市区町村ランキング) を開くと、そのタブの間だけ覚える (sessionStorage)。
 * ランキング・全国の市区町村ランキングは描画の後に読み、その県の順位と県内ランキングへの入口を出す。
 * テーマで選んだ県の Cookie (1 年残り、テーマのページを県のページへ転送する) には書かない。見ただけの県を書くと、
 * 後日に検索から全国のテーマへ来た人まで県のページへ移り、自分で選んだ県も上書きされる。
 * 条件をリンクのクエリに載せないのは、クローラーがクエリ違いを総なめにするため。
 * 県・市区町村のページの初期 JS にテーマの詳細の部品を載せないよう、barrel (`index.ts`) とは別の入口にする。
 */
import { useEffect, useSyncExternalStore } from 'react';

import {
  readThemePrefecturePreference,
  readViewedPrefecture,
  resolveThemePrefectureCode,
  writeViewedPrefecture,
} from './lib/theme-prefecture-preference';

/** 県のページに置く。何も描かない */
export function RememberViewedPrefecture({ areaCode }: { areaCode: string }) {
  useEffect(() => {
    const selection = resolveThemePrefectureCode(areaCode);
    if (selection) writeViewedPrefecture(selection.areaCode);
  }, [areaCode]);
  return null;
}

const subscribe = () => () => {};
const readCode = () => (readViewedPrefecture() ?? readThemePrefecturePreference(document.cookie))?.areaCode ?? null;
const serverCode = () => null;

/** 覚えている県のコード (5 桁)。このタブで見た県、無ければテーマで選んだ県。サーバーの HTML と hydration の初回は null */
export function useRememberedPrefectureCode(): string | null {
  return useSyncExternalStore(subscribe, readCode, serverCode);
}
