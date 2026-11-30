/**
 * 表の 1 ページの件数。サーバーの HTML に出る表の行はこの先頭だけなので、呼び元が「表に出ない分」を数えるのに使う。
 * 'use client' の表のモジュールからは値を export できない (Server Component からは参照になる) ので別ファイルに置く。
 */
export const CATEGORY_RANKING_TABLE_PAGE_SIZE = 20;
