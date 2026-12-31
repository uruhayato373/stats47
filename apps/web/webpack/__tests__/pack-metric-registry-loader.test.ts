// @vitest-environment node
import { createRequire } from "node:module";
import path from "node:path";

import * as registry from "@stats47/data-configs/registry";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const loader = require("../pack-metric-registry-loader.cjs");
const REGISTRY_PATH = path.resolve(__dirname, "../../../../packages/data-configs/src/registry.ts");

describe("pack-metric-registry-loader", () => {
  const source: string = loader.call({ resourcePath: REGISTRY_PATH });

  it("本番の Worker が読む定義は、元の定義と全件同じ", async () => {
    const packed = await import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
    expect(packed.METRICS_REGISTRY).toEqual(registry.METRICS_REGISTRY);
    expect(packed.getMetricConfig("total-population")).toEqual(registry.getMetricConfig("total-population"));
    expect(packed.listAllMetrics()).toHaveLength(registry.listAllMetrics().length);
  });

  it("registry.ts が公開する名前を 1 つも落とさない (増えたら loader にも足す)", () => {
    for (const name of Object.keys(registry)) expect(source).toMatch(new RegExp(`export (const|function) ${name}\\b`));
  });
});
