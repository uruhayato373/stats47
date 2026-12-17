import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanupFixtureRoot, makeFixtureRoot } from "../helpers/fixture-root";

/**
 * /ops/auth の状態。毎朝の確認が書いた latest.json の auth を読むだけ。
 * ★まだ書かれていない・古い形のときは「未実行」で、すべて有効に見せない。
 * ★知らない状態は「確認できない」にし、有効にしない。
 */
const FILE = ".local/session-preflight/latest.json";
const service = (over: object) => ({
  id: "a8", label: "A8.net", status: "active", state: "autologin_failed", stateLabel: "x", who: "owner", reason: "r",
  lastCheckedAt: "2026-12-11T22:36:00.000Z", lastSuccessAt: null, expiresAt: null, markedAt: null, ...over,
});
const file = (services: unknown) => JSON.stringify({ generatedAt: "2026-12-17T00:00:00.000Z", sources: [], auth: { generatedAt: "2026-12-17T00:00:00.000Z", services, metrics: {}, lists: {} } });

async function load(root: string) {
  process.env.STATS47_PROJECT_ROOT = root;
  vi.resetModules();
  return (await import("@/lib/server/auth-status")).authStatus();
}

describe("auth status (admin)", () => {
  let root: string;
  afterEach(() => {
    delete process.env.STATS47_PROJECT_ROOT;
    if (root) cleanupFixtureRoot(root);
  });

  it("結果が無い・古い形なら未実行を返す", async () => {
    root = makeFixtureRoot();
    expect(await load(root)).toEqual({ ran: false });
    cleanupFixtureRoot(root);
    root = makeFixtureRoot({ stateFiles: { [FILE]: JSON.stringify({ sources: [] }) } });
    expect(await load(root)).toEqual({ ran: false });
  });

  it("状態の色と日本時間・通知した時刻を付け、知らない状態を有効にしない", async () => {
    root = makeFixtureRoot({
      stateFiles: {
        [FILE]: file([service({}), service({ id: "kdp", state: "valid", who: "none" }), service({ id: "new", state: "something_new", who: "none" })]),
        ".local/session-preflight/notified.json": JSON.stringify({ a8: { at: "2026-12-17T00:05:00.000Z" } }),
      },
    });
    const view = await load(root);
    if (!("ran" in view) || !view.ran) throw new Error("not ran");
    expect(view.rows.map((r) => [r.id, r.tone, r.stateLabel])).toEqual([
      ["a8", "bad", "自動ログイン失敗の印あり"], ["kdp", "good", "有効"], ["new", "neutral", "確認できない"],
    ]);
    expect(view.rows[0]).toMatchObject({ lastCheckedJst: "2026-12-12 07:36", notifiedJst: "2026-12-17 09:05", lastSuccessJst: null });
  });

  it("形の壊れた結果は error に畳む", async () => {
    root = makeFixtureRoot({ stateFiles: { [FILE]: file("broken") } });
    expect(await load(root)).toHaveProperty("error");
  });
});
