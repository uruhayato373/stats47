import { createRequire } from "node:module";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanupFixtureRoot, makeFixtureRoot } from "../helpers/fixture-root";

const REPO = path.resolve(__dirname, "../../../..");
const TODAY = "2026-12-15";

describe("作業の流れの状況 (/plan/status)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("CLI・検査と同じ集計をそのまま出し、復元できない値は未測定と表示する", async () => {
    const { backlogStatus } = await import("@/lib/server/backlog-status");
    const { readStatus } = createRequire(import.meta.url)(path.join(REPO, "packages/ops/src/management/backlog-kpi.cjs"));
    const view = backlogStatus(TODAY);
    expect(view.status).toEqual(readStatus(REPO, TODAY));
    expect(view.status && view.kpiValues.ownerMinutes).toBe("未測定");
  });

  it("台帳や集計の部品が読めなくても画面を落とさず、理由を返す", async () => {
    const root = makeFixtureRoot();
    vi.stubEnv("STATS47_PROJECT_ROOT", root);
    const { backlogStatus } = await import("@/lib/server/backlog-status");
    const view = backlogStatus(TODAY);
    expect(view.status).toBeNull();
    expect(view.error).toBeTruthy();
    cleanupFixtureRoot(root);
  });
});
