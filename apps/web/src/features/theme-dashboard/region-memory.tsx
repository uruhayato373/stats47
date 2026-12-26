'use client';

/**
 * 見ている県を覚え、県の条件を URL に持たないページで使う (GROWTH-QUEUE B3・2026-12-26)。
 *
 * 保存先はテーマの県選択と同じ Cookie 1 つ (`theme-prefecture-preference`)。県のページ (`/areas/県/...` と県内の
 * 市区町村ランキング) を開くと覚え、ランキング・全国の市区町村ランキングは描画の後に読んで、その県の順位と
 * 県内ランキングへの入口を出す。条件をリンクのクエリに載せないのは、クローラーがクエリ違いを総なめにするため。
 * 県・市区町村のページの初期 JS にテーマの詳細の部品を載せないよう、barrel (`index.ts`) とは別の入口にする。
 */
import { useEffect, useSyncExternalStore } from 'react';

import {
  readThemePrefecturePreference,
  resolveThemePrefectureCode,
  writeThemePrefecturePreference,
} from './lib/theme-prefecture-preference';

/** 県のページに置く。何も描かない */
export function RememberViewedPrefecture({ areaCode }: { areaCode: string }) {
  useEffect(() => {
    const selection = resolveThemePrefectureCode(areaCode);
    if (selection) writeThemePrefecturePreference(selection.areaCode);
  }, [areaCode]);
  return null;
}

const subscribe = () => () => {};
const readCode = () => readThemePrefecturePreference(document.cookie)?.areaCode ?? null;
const serverCode = () => null;

/** 覚えている県のコード (5 桁)。サーバーの HTML と hydration の初回は null */
export function useRememberedPrefectureCode(): string | null {
  return useSyncExternalStore(subscribe, readCode, serverCode);
}
