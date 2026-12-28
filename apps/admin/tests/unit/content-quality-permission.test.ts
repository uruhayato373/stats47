import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => ({ root: "" }));
vi.mock("@/lib/server/project-root", () => ({ projectRoot: () => fixture.root }));
vi.mock("@/lib/server/content-quality", () => ({ qualityOverview: () => ({ ok: true }) }));

import { PATCH } from "@/app/api/content-quality/route";
import { FILES, ROOT, readQuality, workspaceItems } from "@stats47/ops/media/workspace.mjs";
import { COVER_RECORDS_DIR } from "@stats47/ops/note/cover-assets.mjs";

/** 記事の改善方針の保存は、管理画面自身からの、開いたときの版だけを受け付ける。書込みは fixture だけ */
const HOST = "http://127.0.0.1:4748";
const checks = { data: "pass", images: "unchecked", placement: "unchecked", intro: "unchecked", sources: "unchecked", links: "unchecked" };
const patch = (body: unknown, origin: string | null = HOST) =>
  PATCH(new Request(`${HOST}/api/content-quality`, { method: "PATCH", headers: { "content-type": "application/json", ...(origin ? { origin } : {}) }, body: JSON.stringify(body) }));

describe("記事の改善方針の保存の権限", () => {
  beforeEach(() => {
    fixture.root = fs.mkdtempSync(path.join(os.tmpdir(), "stats47-content-quality-"));
    for (const rel of [...Object.values(FILES), "data/note/articles.json", "data/note/magazines.json", "data/note/cover-assets.json", "data/sns/posts.json"]) {
      if (!fs.existsSync(path.join(ROOT, rel))) continue;
      fs.mkdirSync(path.dirname(path.join(fixture.root, rel)), { recursive: true });
      fs.copyFileSync(path.join(ROOT, rel), path.join(fixture.root, rel));
    }
    fs.cpSync(path.join(ROOT, COVER_RECORDS_DIR), path.join(fixture.root, COVER_RECORDS_DIR), { recursive: true });
    fs.writeFileSync(path.join(fixture.root, FILES.quality), JSON.stringify({ schemaVersion: 1, reviews: {}, images: {} }));
  });
  afterEach(() => fs.rmSync(fixture.root, { recursive: true, force: true }));

  it("別の接続元と、接続元の無い要求を断り、台帳を変えない", async () => {
    const item = workspaceItems(fixture.root)[0];
    const body = { id: item.id, revision: item.revision, review: { priority: "high", policy: "直す", checks } };
    expect((await patch(body, "https://example.com")).status).toBe(403);
    expect((await patch(body, null)).status).toBe(403);
    expect(readQuality(fixture.root).reviews).toEqual({});
  });

  it("開いたときの版なら保存し、同じ版での 2 回目は上書きせずに断る", async () => {
    const item = workspaceItems(fixture.root)[0];
    const body = (policy: string) => ({ id: item.id, revision: item.revision, review: { priority: "high", policy, checks } });
    expect((await patch(body("1 回目"))).status).toBe(200);
    expect((await patch(body("2 回目"))).status).toBe(409);
    expect(readQuality(fixture.root).reviews[item.id].policy).toBe("1 回目");
  });
});
