/**
 * 販売用の納品候補 ZIP の検査 (DATA-PACK-ROLLOUT-01 PHASE 14・21)。
 * ZIP を展開して読み直し、記録 (台帳の行) と実物が一致するかを判定する。記録だけでは合格にしない。
 *
 * 不合格にするもの: 空のファイル・壊れた ZIP・文字化け (U+FFFD)・架空の値・販売中の版と違うバイトの元ファイル (旧版の混入)・
 * 欠品 (必須ファイル)・記録に無いファイル・許可していない形式・パスの外への展開・Excel の値以外の不備。
 */
import { createHash } from "node:crypto";
import JSZip from "jszip";
import { auditWorkbook } from "../generators/workbook-audit";

export interface CandidateFile {
  readonly path: string;
  readonly bytes: number;
  readonly sha256: string;
  /** base = 販売中の版のファイルをそのまま収録 / added = この候補で追加 */
  readonly origin: "base" | "added";
}
export interface DeliveryCandidate {
  readonly subjectId: string;
  readonly candidateVersion: string;
  readonly baseVersion: string | null;
  readonly zip: { readonly path: string; readonly sha256: string; readonly bytes: number };
  readonly files: readonly CandidateFile[];
  /** 必須のファイル (data・出典・利用条件・使い方・収録一覧・変更履歴など) */
  readonly required: readonly string[];
  /** Excel を何個のグラフ部品で検査するか (path → 期待のグラフ数) */
  readonly workbooks: Readonly<Record<string, number>>;
}

const ALLOWED = /\.(csv|xlsx|pptx|pdf|png|svg|md|txt|geojson|json)$/i;
const TEXT = /\.(csv|md|txt|svg|json|geojson)$/i;
const sha = (b: Buffer | Uint8Array) => createHash("sha256").update(b).digest("hex");

/** 架空の値の印。生成物の注記で使う語だけを見る (公的統計の説明に「架空」は出てこない) */
const FICTITIOUS_MARKS = ["架空", "fictitious", "ダミー"];

export async function verifyDeliveryCandidate(zipBytes: Buffer, c: DeliveryCandidate, baseZip?: Buffer): Promise<{ checks: number; failures: string[] }> {
  const failures: string[] = [];
  let checks = 0;
  const ok = (cond: boolean, msg: string) => { checks += 1; if (!cond) failures.push(msg); };
  ok(sha(zipBytes) === c.zip.sha256 && zipBytes.length === c.zip.bytes, "ZIP の SHA-256 か容量が記録と違う");
  let zip: JSZip;
  try { zip = await JSZip.loadAsync(zipBytes); } catch { return { checks: checks + 1, failures: [...failures, "ZIP を開けない (破損)"] }; }
  const entries = Object.values(zip.files).filter((f) => !f.dir);
  const recorded = new Map(c.files.map((f) => [f.path, f]));
  ok(entries.length === c.files.length, `ZIP のファイル数 ${entries.length} が記録 ${c.files.length} と違う`);
  for (const r of c.required) ok(recorded.has(r) && Boolean(zip.file(r)), `必須のファイルが無い: ${r}`);
  let base: JSZip | null = null;
  if (baseZip) base = await JSZip.loadAsync(baseZip);
  for (const e of entries) {
    ok(!e.name.split("/").includes("..") && !e.name.startsWith("/"), `パスが ZIP の外を指す: ${e.name}`);
    ok(ALLOWED.test(e.name), `許可していない形式: ${e.name}`);
    const bytes = await e.async("nodebuffer");
    const rec = recorded.get(e.name);
    ok(Boolean(rec), `記録に無いファイル: ${e.name}`);
    ok(bytes.length > 0, `空のファイル: ${e.name}`);
    if (rec) ok(sha(bytes) === rec.sha256 && bytes.length === rec.bytes, `中身が記録と違う: ${e.name}`);
    if (rec?.origin === "base") {
      const b = base?.file(e.name);
      ok(Boolean(b), `販売中の版に無いファイルを base としている: ${e.name}`);
      if (b) ok(sha(await b.async("nodebuffer")) === sha(bytes), `販売中の版とバイトが違う (旧版・別版の混入): ${e.name}`);
    }
    if (TEXT.test(e.name)) {
      const text = bytes.toString("utf8");
      ok(!text.includes("\uFFFD"), `文字化け (UTF-8 として読めない): ${e.name}`);
      if (rec?.origin === "added" && !/CHANGELOG/i.test(e.name)) ok(!FICTITIOUS_MARKS.some((m) => text.includes(m)), `架空の値の印がある: ${e.name}`);
    }
    if (/\.xlsx$/i.test(e.name) && rec?.origin === "added") {
      const expectCharts = c.workbooks[e.name];
      ok(expectCharts !== undefined, `検査するグラフ数が決まっていない Excel: ${e.name}`);
      if (expectCharts !== undefined) {
        const a = await auditWorkbook(bytes, expectCharts);
        checks += a.checks;
        failures.push(...a.failures.map((f) => `${e.name}: ${f}`));
        const wbText = (await (await JSZip.loadAsync(bytes)).file("xl/sharedStrings.xml")?.async("string")) ?? "";
        ok(!FICTITIOUS_MARKS.some((m) => wbText.includes(m)), `${e.name} に架空の値の印がある`);
      }
    }
  }
  for (const r of c.files) ok(Boolean(zip.file(r.path)), `記録にあるが ZIP に無い: ${r.path}`);
  if (base && c.baseVersion) {
    const baseNames = Object.values(base.files).filter((f) => !f.dir).map((f) => f.name);
    for (const n of baseNames) ok(recorded.get(n)?.origin === "base", `販売中の版のファイルが欠けている: ${n}`);
  }
  return { checks, failures };
}
