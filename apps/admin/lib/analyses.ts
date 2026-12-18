/**
 * 事業の分析記録 (data/reviews/analyses/*.md) の読み取りと、frontmatter `tasks:` の原票 ID の照合。
 * 純関数だけを置く (ファイル読み込みは lib/server/analyses.ts)。進捗は持たず、原票の所在だけを引く。
 */

export interface AnalysisRecord {
  /** ファイル名 (詳細の URL キー。一覧にある名前だけを受け付ける) */
  file: string;
  title: string;
  date: string;
  domain: string;
  author: string;
  tasks: string[];
  /** frontmatter を除いた本文 */
  body: string;
  /** 空なら正常。入っていれば不備として表示する */
  problems: string[];
}

/** 原票のある場所 (台帳の層とファイル内の行) */
export interface TaskPlace {
  layer: string;
  layerLabel: string;
  path: string;
  line: number;
}

export type TaskLookup =
  | { id: string; state: "found"; places: TaskPlace[]; duplicate: boolean }
  | { id: string; state: "not-found" }
  | { id: string; state: "unknown"; reason: string };

export interface PlaceSource {
  /** 台帳が読めたか。読めないときは「見つからない」と言わず判定不可にする */
  error?: string;
  places: { id: string | null; place: TaskPlace }[];
}

export const TASK_ID = /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const FILE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*\.md$/;

/** 一覧にあるファイル名か。本文のリンクや query から任意のパスを組み立てさせない */
export function isSafeFileName(name: string): boolean {
  return FILE_NAME.test(name) && !name.includes("..");
}

function unquote(v: string): string {
  const t = v.trim();
  return /^(["']).*\1$/.test(t) ? t.slice(1, -1) : t;
}

export function parseAnalysis(file: string, text: string): AnalysisRecord {
  const rec: AnalysisRecord = { file, title: "", date: "", domain: "", author: "", tasks: [], body: text, problems: [] };
  const m = text.replace(/^\uFEFF/, "").match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!m) {
    rec.problems.push("frontmatter (先頭の --- で囲んだ部分) が無い、または閉じていない");
    return rec;
  }
  rec.body = text.replace(/^\uFEFF/, "").slice(m[0].length);
  const fields = new Map<string, string>();
  const listItems = new Map<string, string[]>();
  let listKey: string | null = null;
  for (const ln of m[1].split(/\r?\n/)) {
    const kv = ln.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (kv) {
      fields.set(kv[1], kv[2]);
      listKey = kv[2].trim() === "" ? kv[1] : null;
      if (listKey) listItems.set(listKey, []);
      continue;
    }
    const li = ln.match(/^\s*-\s+(.+)$/);
    if (li && listKey) listItems.get(listKey)?.push(unquote(li[1]));
  }
  rec.title = unquote(fields.get("title") ?? "");
  rec.date = unquote(fields.get("date") ?? "");
  rec.domain = unquote(fields.get("domain") ?? "");
  rec.author = unquote(fields.get("author") ?? "");
  if (!rec.title) rec.problems.push("title が無い");
  if (!rec.date) rec.problems.push("date が無い");
  else if (!DATE.test(rec.date)) rec.problems.push(`date が YYYY-MM-DD でない: ${rec.date}`);
  if (!rec.domain) rec.problems.push("domain が無い");

  if (!fields.has("tasks")) {
    rec.problems.push("tasks が無い");
  } else {
    const raw = (fields.get("tasks") ?? "").trim();
    let items: string[] | null = null;
    if (raw === "") items = listItems.get("tasks") ?? [];
    else if (raw.startsWith("[") && raw.endsWith("]")) items = raw.slice(1, -1).split(",").map(unquote).filter(Boolean);
    if (items === null) rec.problems.push(`tasks が配列でない: ${raw}`);
    else {
      for (const id of items) {
        if (!TASK_ID.test(id)) rec.problems.push(`tasks に原票 ID でない値: ${id}`);
        else if (rec.tasks.includes(id)) rec.problems.push(`tasks に同じ ID が重複: ${id}`);
        else rec.tasks.push(id);
      }
    }
  }
  return rec;
}

/** 原票 ID ごとの所在。同名 ID が複数の場所にあれば全て返し duplicate を立てる */
export function lookupTasks(ids: string[], src: PlaceSource): TaskLookup[] {
  return ids.map((id): TaskLookup => {
    if (src.error) return { id, state: "unknown", reason: src.error };
    const places = src.places.filter((p) => p.id === id).map((p) => p.place);
    if (places.length === 0) return { id, state: "not-found" };
    return { id, state: "found", places, duplicate: places.length > 1 };
  });
}

export interface AnalysisQuery {
  q?: string;
  domain?: string;
}

/** 題名・本文・原票 ID の部分一致 (大文字小文字を区別しない・空白区切りは AND) と領域の絞り込み */
export function filterAnalyses(list: AnalysisRecord[], query: AnalysisQuery): AnalysisRecord[] {
  const words = (query.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((r) => {
    if (query.domain && r.domain !== query.domain) return false;
    const hay = `${r.title}\n${r.body}\n${r.tasks.join(" ")}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** 新しい日付が先。日付が不正な記録 (不備) も落とさず末尾に並べる */
export function sortAnalyses(list: AnalysisRecord[]): AnalysisRecord[] {
  return [...list].sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.file.localeCompare(b.file));
}

/** 本文中の他の分析記録への相対リンクを、画面内の詳細 URL に置き換える。それ以外の相対リンクは文字だけ残す */
export function rewriteBodyLinks(body: string, knownFiles: string[], basePath: string): string {
  return body.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (all, text: string, href: string) => {
    if (/^(https?:|mailto:|#)/i.test(href)) return all;
    const name = href.split("#")[0].split("/").pop() ?? "";
    if (knownFiles.includes(name)) return `[${text}](${basePath}?f=${encodeURIComponent(name)})`;
    return text;
  });
}
