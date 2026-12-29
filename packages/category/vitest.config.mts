import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node", // Add environment to be explicit
    setupFiles: ["./vitest.setup.ts"],
    // このパッケージは現時点でテストを持たない。workspace には登録したままにして
    // (テストを足したら自動で拾われる)、0 件を失敗にしない。
    passWithNoTests: true,
  },
});
