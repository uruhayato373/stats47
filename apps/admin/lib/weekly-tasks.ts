/**
 * 今週の計画 (weekly.md) の「今週のタスク」節を、チェック項目 1 つ = 1 行に読む。React にもファイルにも依存しない純モジュール。
 * weekly.md は /weekly-plan が書く文書で、見出しはカードではない。タスクは `### Must（…）` などの下の `- [ ]` / `- [x]` の項目で、
 * 続く字下げ行が手順と完了条件になる。書き方は変えず、画面の読み方だけをこれに合わせる。
 */

export interface WeeklyTask {
  /** Must / Should / Could など。見出しの全角かっこ以降を落とした名前 */
  group: string;
  done: boolean;
  /** 太字の部分。太字が無ければ項目の 1 行目 */
  title: string;
  /** 1 行目に書かれたカード ID (バッククォートで囲んだもの・重複なし) */
  cardIds: string[];
  /** [S] / [M] などの規模。無ければ null */
  size: string | null;
  /** 1 行目の残りと字下げの続き (手順・完了条件) */
  body: string;
  /** weekly.md の 1 始まりの行番号 */
  line: number;
}

/** タスクを置く節の見出し (`## 今週のタスク`) */
export const TASK_SECTION = "今週のタスク";

const CHECK = /^- \[( |x|X)\]\s+(.*)$/;
const GROUP = /^###\s+(.+)$/;
const BOLD = /\*\*(.+?)\*\*/;
const SIZE = /\[(XS|S|M|L|XL)\]/;
const CARD_ID = /`([A-Z0-9]+(?:-[A-Z0-9]+)+)`/g;

/**
 * text は「今週のタスク」節の本文 (見出しの次の行から)。firstLine はその本文 1 行目の、ファイル上の行番号。
 * チェック項目でない箇条 (定常の予定など) は行にしない。
 */
export function parseWeeklyTasks(text: string, firstLine: number): WeeklyTask[] {
  const out: WeeklyTask[] = [];
  let group = "";
  let cur: WeeklyTask | null = null;
  const flush = () => {
    if (cur) out.push({ ...cur, body: cur.body.trim() });
    cur = null;
  };
  text.split(/\r?\n/).forEach((ln, i) => {
    const g = ln.match(GROUP);
    if (g) {
      flush();
      group = g[1].split(/[（(]/)[0].trim();
      return;
    }
    const c = ln.match(CHECK);
    if (c) {
      flush();
      const rest = c[2];
      const bold = rest.match(BOLD);
      cur = {
        group,
        done: c[1] !== " ",
        // 表のセルは markdown を描かないので、コードの印 (バッククォート) は外して読む
        title: (bold ? bold[1] : rest).replace(/`/g, "").trim(),
        // 同じ ID を 2 回書いた行もある (2026-W49 の CF-CPU-FOLLOWUP-01)。1 回にまとめる
        cardIds: [...new Set([...rest.matchAll(CARD_ID)].map((m) => m[1]))],
        size: rest.match(SIZE)?.[1] ?? null,
        body: bold ? rest.replace(bold[0], "").trim() : "",
        line: firstLine + i,
      };
      return;
    }
    // 字下げの続き行だけを本文に足す。字下げの無い行 (別の箇条・空行) で項目は終わる
    if (cur && /^\s+\S/.test(ln)) {
      cur.body += `\n${ln.trim()}`;
      return;
    }
    flush();
  });
  flush();
  return out;
}
