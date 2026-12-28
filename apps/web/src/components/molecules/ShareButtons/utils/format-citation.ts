/** 引用に要る項目。無い項目は書かない (推測で埋めない) */
export interface ShareCitation {
  /** 統計名 (「年間日照時間」) */
  title: string;
  /** 対象の地域 (「47都道府県」「愛知県の54市町村」) */
  scope?: string;
  /** 値の年 (「2024年」) */
  yearName?: string | null;
  unit?: string | null;
  /** 元の統計の名前 */
  sourceNames?: readonly string[];
}

/** 統計名・対象・年・単位・出典・URL・閲覧日を、資料へ貼れる文にする */
export function formatCitation({ title, scope, yearName, unit, sourceNames = [] }: ShareCitation, url: string, accessedAt: Date): string {
  const detail = [scope, yearName, unit && `単位: ${unit}`].filter(Boolean).join("・");
  const accessed = `${accessedAt.getFullYear()}年${accessedAt.getMonth() + 1}月${accessedAt.getDate()}日`;
  return [
    detail ? `${title}（${detail}）` : title,
    ...(sourceNames.length > 0 ? [`出典: ${[...new Set(sourceNames)].join("、")}`] : []),
    `統計で見る都道府県 (stats47) ${url}（${accessed}閲覧）`,
  ].join("\n");
}
