"use client";

import { useState } from "react";

/**
 * クリップボード操作を管理するカスタムフック
 *
 * @param getText - コピーする文字列を押したときに返す関数 (開いた後に年・地域を変えた URL もそのまま写す)
 * @returns コピー関数とコピー状態
 */
export function useClipboard(getText: () => string) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may not be available in some browsers
    }
  };

  return { copied, copy };
}
