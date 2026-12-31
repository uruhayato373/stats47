// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const WEB_ROOT = resolve(import.meta.dirname, "../..");
const PROJECT_ROOT = resolve(WEB_ROOT, "../..");

function readProjectFile(relativePath: string): string {
  return readFileSync(resolve(PROJECT_ROOT, relativePath), "utf8");
}

function findRouteFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return findRouteFiles(path);
    return entry.name === "route.ts" ? [path] : [];
  });
}

describe("Cloudflare Workers Cache configuration", () => {
  const wrangler = readFileSync(resolve(WEB_ROOT, "wrangler.toml"), "utf8");

  it("gatewayは常時実行し、安全な内部entrypointだけproductionで有効にする", () => {
    expect(wrangler).toContain('main = "src/worker-cache-gateway.ts"');
    expect(wrangler).toMatch(/\[cache\]\s+enabled = false/);
    expect(wrangler).toMatch(/\[env\.production\.cache\][\s\S]*?enabled = false/);
    expect(wrangler).toMatch(
      /\[env\.production\.exports\.CachedApp\.cache\][\s\S]*?enabled = true/,
    );
    // 既定のversion分離を維持し、deployで旧HTMLを自動無効化する。
    expect(wrangler).not.toContain("cross_version_cache = true");
  });

  it("gatewayがRSC・認証系をOpenNextへ直送し、安全なrequestだけCachedAppへ渡す", () => {
    const gateway = readFileSync(resolve(WEB_ROOT, "src/worker-cache-gateway.ts"), "utf8");
    const openNextProxy = readFileSync(
      resolve(WEB_ROOT, "src/open-next-worker-proxy.js"),
      "utf8",
    );
    expect(gateway).toContain("shouldBypassPageCache(request, new URL(request.url).pathname)");
    expect(gateway).toContain("openNextWorker.fetch(request, env, ctx)");
    expect(gateway).toContain("ctx.exports.CachedApp");
    // middleware は Next.js に flight ヘッダーを剥がされるため、
    // RSC 応答の共有キャッシュ指示は raw request を持つ gateway でしか取り消せない。
    expect(gateway).toContain("enforcePageCacheBypass(request, response)");
    expect(gateway).toContain('from "./open-next-worker-proxy.js"');
    expect(gateway).toContain("fetchCompletePageResponse(request, () => openNextWorker.fetch(request, this.env, this.ctx))");
    expect(openNextProxy).toContain('from "../.open-next/worker.js"');
  });

  it("Workers Cache対応版のWranglerとworkers typesを固定する", () => {
    const packageJson = JSON.parse(readFileSync(resolve(WEB_ROOT, "package.json"), "utf8")) as {
      devDependencies: Record<string, string>;
    };
    expect(packageJson.devDependencies.wrangler).toBe("^4.152.0");
    expect(packageJson.devDependencies["@cloudflare/workers-types"]).toBe("^5.20260825.1");
  });
});

describe("Workers Cache invalidation wiring", () => {
  it("purgeはHTMLを保存したCachedApp内のRPCで実行する", () => {
    const gateway = readProjectFile("apps/web/src/worker-cache-gateway.ts");
    const route = readProjectFile("apps/web/src/app/api/internal/worker-cache/purge/route.ts");
    expect(gateway).toMatch(/class CachedApp[\s\S]*?purgeCache\([\s\S]*?this\.ctx\.cache\.purge\(options\)/);
    expect(route).toContain("ctx.exports?.CachedApp");
    expect(route).toContain("cachedApp.purgeCache(");
    expect(route).not.toContain("ctx.cache.purge(");
  });

  const publisherWorkflows = [
    ".github/workflows/blog-auto-publish.yml",
    ".github/workflows/commute-flow-ingest.yml",
    ".github/workflows/data-refresh.yml",
    ".github/workflows/publish-affiliate-ads.yml",
    ".github/workflows/publish-ai-content.yml",
    ".github/workflows/publish-blog.yml",
    ".github/workflows/purge-cdn.yml",
    ".github/workflows/regenerate-blog-svgs.yml",
    ".github/workflows/sync-snapshots.yml",
  ];

  it.each(publisherWorkflows)("%s がWorker cache purgeを実行する", (workflowPath) => {
    const workflow = readProjectFile(workflowPath);
    expect(workflow).toContain("WORKER_CACHE_PURGE_SECRET");
    expect(workflow).toContain("purge-worker-cache.ts");
  });

  // 2026-12-16: 公開直後の消去だけだと、データセンターの控え (regional cache・最大 30 分) の旧版を Workers Cache が取り込み、
  // 24 時間残った。控えの寿命より後にもう一度消すことを、記事と解説を公開する 3 つの workflow に求める。
  it.each([
    ".github/workflows/blog-auto-publish.yml",
    ".github/workflows/publish-blog.yml",
    ".github/workflows/publish-ai-content.yml",
  ])(
    "%s は控えの寿命 (30 分) の後に 2 回目の消去を起動する",
    (workflowPath) => {
      const workflow = readProjectFile(workflowPath);
      const second = workflow.match(/gh workflow run purge-cdn\.yml .*-f urls=.* -f delay_minutes=(\d+)/);
      expect(Number(second?.[1])).toBeGreaterThan(30);
      expect(workflow.indexOf("gh workflow run purge-cdn.yml")).toBeGreaterThan(workflow.indexOf("purge-worker-cache.ts"));
      expect(workflow).toMatch(/permissions:[\s\S]*?actions: write/);
    },
  );

  // 2026-12-30: 保存版を消したままにすると、控えは入れ替える相手が無く旧版を返し続けた (23 ページ中 12 ページに解説が出ない)。
  // 消去の後にページを開いて新しい保存版を作り、その後で 2 回目の消去を起動する順を求める。
  it("解説の公開は、保存版の消去・ページの作り直し・2 回目の消去の順に行う", () => {
    const workflow = readProjectFile(".github/workflows/publish-ai-content.yml");
    const order = ["purge-isr-routes.ts --routes", "purge-worker-cache.ts --urls", '"$URL?z=$GITHUB_RUN_ID"', "gh workflow run purge-cdn.yml"]
      .map((step) => workflow.indexOf(step));
    expect(order.every((position) => position >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("deploy workflowがpurge secretをWorkerへ設定する", () => {
    const workflow = readProjectFile(".github/workflows/deploy-workers.yml");
    expect(workflow).toContain('set_secret "WORKER_CACHE_PURGE_SECRET"');
    expect(workflow).toContain('if [ -z "$WORKER_CACHE_PURGE_SECRET" ]');
    expect(workflow).toContain('main = "src/worker-cache-gateway.ts"');
    expect(workflow).toContain('from "../.open-next/worker.js"');
    expect(workflow).not.toContain('main = ".open-next/worker.js"');
  });

  // 2026-10-06 (Issue #1089): デプロイ後に / の HTML が消えた CSS (404) を参照したまま Workers Cache に残り、
  // ホームが CSS なしで表示された。ウォームより前に消さないと、ウォーム自身が古い HTML を入れ直しうる。
  it("deploy workflowは本番デプロイの後・ウォームの前にWorkers Cacheを全パージする", () => {
    const workflow = readProjectFile(".github/workflows/deploy-workers.yml");
    const script = readProjectFile(".github/scripts/reset-worker-cache-after-deploy.sh");
    const deployAt = workflow.indexOf("name: Deploy to Production");
    const resetAt = workflow.indexOf("bash .github/scripts/reset-worker-cache-after-deploy.sh");
    const warmAt = workflow.indexOf("bash .github/scripts/warm-cache.sh");
    expect(deployAt).toBeGreaterThan(-1);
    expect(resetAt).toBeGreaterThan(deployAt);
    expect(warmAt).toBeGreaterThan(resetAt);
    expect(workflow.slice(resetAt - 300, resetAt)).toContain("WORKER_CACHE_PURGE_SECRET");
    expect(script).toContain("purge-worker-cache.ts --all");
    expect(script).toContain("__deploy_probe");
  });

  it("route smokeはHTMLが参照する/_next/staticの資産が200を返すかを検査する", () => {
    const smoke = readProjectFile(".github/scripts/smoke-test-routes.sh");
    expect(smoke).toMatch(/grep -oE '\/_next\/static\/\[\^"\?\]\+\\\.\(css\|js\)'/);
    expect(smoke).toContain("[stale asset]");
  });

  it("deploy prebuildが検索index専用processでCloudflare資格情報を変換する", () => {
    const workflow = readProjectFile(".github/workflows/deploy-workers.yml");
    const generator = readProjectFile("apps/web/scripts/generate-search-index.ts");
    expect(workflow).toContain(
      "CLOUDFLARE_R2_ACCESS_KEY_ID: ${{ secrets.CLOUDFLARE_R2_ACCESS_KEY_ID }}",
    );
    expect(workflow).toContain(
      "CLOUDFLARE_R2_SECRET_ACCESS_KEY: ${{ secrets.CLOUDFLARE_R2_SECRET_ACCESS_KEY }}",
    );
    expect(generator).toContain("configureSearchIndexR2Environment(process.env)");
    const buildStep = workflow.match(/^\s+- name: Build\r?\n([\s\S]*?)(?=^\s+- name: )/m)?.[1];
    expect(buildStep).toBeDefined();
    expect(buildStep).not.toMatch(/^\s+R2_ACCESS_KEY_ID:/m);
  });
});

describe("API cache safety contract", () => {
  const apiRoutes = findRouteFiles(resolve(WEB_ROOT, "src/app/api"));

  it.each(apiRoutes)("%s が失敗応答を明示的にno-storeへできる", (routePath) => {
    const source = readFileSync(routePath, "utf8");
    expect(source).toMatch(/NO_STORE_CACHE_HEADERS|private, no-store/);
  });
});
