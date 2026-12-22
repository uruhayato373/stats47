import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import JSZip from "jszip";
import { buildComparisonWorkbook, type ComparisonSpec } from "../src/generators/comparison-workbook";
import { verifyDeliveryCandidate, type CandidateFile, type DeliveryCandidate } from "../src/build/delivery-candidate";

// 販売中の版に追加物を足した改訂候補を、壊し方ごとに検査が止めるかを確かめる (DATA-PACK-ROLLOUT-01 PHASE 14)
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const spec: ComparisonSpec = {
  title: "テスト", subjectId: "TEST-DELIVERY", areaUnit: "prefecture",
  areas: [{ code: "01000", name: "北海道" }, { code: "13000", name: "東京都" }, { code: "47000", name: "沖縄県" }],
  metrics: [{ key: "a", label: "指標A", unit: "人", year: "2024", source: "テスト", mode: "real", values: { "01000": 1, "13000": 0, "47000": null } }],
  selection: ["01000", "13000", "47000"], notes: [], usage: ["選ぶ"],
};

async function zipOf(files: Record<string, Buffer>): Promise<Buffer> {
  const z = new JSZip();
  for (const [p, b] of Object.entries(files)) z.file(p, b, { date: new Date("2026-12-21T00:00:00Z") });
  return z.generateAsync({ type: "nodebuffer" });
}

async function fixture(override: { base?: Record<string, Buffer>; added?: Record<string, Buffer>; recordBase?: Record<string, Buffer> } = {}) {
  const base = override.base ?? { "data.csv": Buffer.from("\uFEFF地域コード,値\n01000,1\n"), "LICENSE-ja.txt": Buffer.from("利用条件") };
  const wb = (await buildComparisonWorkbook(spec)).buffer;
  const added = override.added ?? { "templates/comparison-template.xlsx": wb, "README-ja.md": Buffer.from("# 使い方"), "FILES.csv": Buffer.from("ファイル\n") };
  const baseZip = await zipOf(base);
  const inZip = { ...(override.recordBase ?? base), ...added };
  const zip = await zipOf(inZip);
  const files: CandidateFile[] = [
    ...Object.entries(override.recordBase ?? base).map(([p, b]) => ({ path: p, bytes: b.length, sha256: sha(b), origin: "base" as const })),
    ...Object.entries(added).map(([p, b]) => ({ path: p, bytes: b.length, sha256: sha(b), origin: "added" as const })),
  ];
  const c: DeliveryCandidate = {
    subjectId: "TEST", candidateVersion: "candidate-20261221T0000Z", baseVersion: "v1",
    zip: { path: "x.zip", sha256: sha(zip), bytes: zip.length }, files,
    required: ["data.csv", "LICENSE-ja.txt", "README-ja.md", "FILES.csv"], workbooks: { "templates/comparison-template.xlsx": 1 },
  };
  return { zip, c, baseZip, wb };
}

describe("納品候補 ZIP の検査", () => {
  it("販売中の版をバイト同一で含み、追加物が揃った候補は合格する", async () => {
    const { zip, c, baseZip } = await fixture();
    const r = await verifyDeliveryCandidate(zip, c, baseZip);
    expect(r.failures).toEqual([]);
    expect(r.checks).toBeGreaterThan(20);
  });

  it("ZIP を差し替えると SHA の不一致で止まる", async () => {
    const { c, baseZip } = await fixture();
    const other = await zipOf({ "data.csv": Buffer.from("x") });
    expect((await verifyDeliveryCandidate(other, c, baseZip)).failures.join("/")).toContain("SHA-256");
  });

  it("壊れた ZIP は開けないとして止まる", async () => {
    const { c } = await fixture();
    const broken = Buffer.from("PK\u0003\u0004 broken");
    expect((await verifyDeliveryCandidate(broken, { ...c, zip: { ...c.zip, sha256: sha(broken), bytes: broken.length } })).failures.join("/")).toContain("破損");
  });

  it("旧版の data.csv が混ざると、販売中の版とバイトが違うとして止まる", async () => {
    const old = { "data.csv": Buffer.from("\uFEFF地域コード,値\n01000,999\n"), "LICENSE-ja.txt": Buffer.from("利用条件") };
    const { zip, c, baseZip } = await fixture({ recordBase: old });
    expect((await verifyDeliveryCandidate(zip, c, baseZip)).failures.join("/")).toContain("旧版");
  });

  it("販売中の版のファイルを落とすと欠品として止まる", async () => {
    const base = { "data.csv": Buffer.from("a"), "LICENSE-ja.txt": Buffer.from("利用条件") };
    const { zip, c, baseZip } = await fixture({ base, recordBase: { "data.csv": Buffer.from("a") } });
    const f = (await verifyDeliveryCandidate(zip, c, baseZip)).failures.join("/");
    expect(f).toContain("販売中の版のファイルが欠けている: LICENSE-ja.txt");
    expect(f).toContain("必須のファイルが無い: LICENSE-ja.txt");
  });

  it("追加物の架空の印・文字化け・空ファイル・許可していない形式を止める", async () => {
    const { wb } = await fixture();
    const { zip, c, baseZip } = await fixture({ added: {
      "templates/comparison-template.xlsx": wb, "README-ja.md": Buffer.from("架空 (動作確認用) の値"), "FILES.csv": Buffer.from([0xe3, 0x81]),
      "empty.txt": Buffer.alloc(0), "run.exe": Buffer.from("MZ"),
    } });
    const f = (await verifyDeliveryCandidate(zip, c, baseZip)).failures.join("/");
    expect(f).toContain("架空の値の印がある: README-ja.md");
    expect(f).toContain("文字化け");
    expect(f).toContain("空のファイル: empty.txt");
    expect(f).toContain("許可していない形式: run.exe");
  });

  it("試作用の架空の Excel を入れると、Excel の中の架空の印で止まる", async () => {
    const fake = (await buildComparisonWorkbook({ ...spec, metrics: spec.metrics.map((m) => ({ ...m, mode: "fictitious" as const })) })).buffer;
    const { zip, c, baseZip } = await fixture({ added: { "templates/comparison-template.xlsx": fake, "README-ja.md": Buffer.from("# 使い方"), "FILES.csv": Buffer.from("ファイル\n") } });
    expect((await verifyDeliveryCandidate(zip, c, baseZip)).failures.join("/")).toContain("comparison-template.xlsx に架空の値の印がある");
  });

  it("記録に無いファイルと、記録にあって ZIP に無いファイルを止める", async () => {
    const { zip, c, baseZip } = await fixture();
    const extra: DeliveryCandidate = { ...c, files: [...c.files.filter((f) => f.path !== "README-ja.md"), { path: "ghost.md", bytes: 1, sha256: "0".repeat(64), origin: "added" }] };
    const f = (await verifyDeliveryCandidate(zip, extra, baseZip)).failures.join("/");
    expect(f).toContain("記録に無いファイル: README-ja.md");
    expect(f).toContain("記録にあるが ZIP に無い: ghost.md");
  });
});
