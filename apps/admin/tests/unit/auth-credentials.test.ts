import { describe, expect, it } from "vitest";

import { credentialAction } from "@/lib/server/auth-credentials";

/**
 * ★2026-12-18: A8 はメールアドレスでのログインに変わったのに、画面は台帳の古い ID で登録し直すコマンドを勧めていた。
 *   実行すると、オーナーが登録し直した正しい ID を古い ID で上書きする。
 */
describe("登録の要対応", () => {
  const row = { id: "kdp", loginId: "a@example.com", autoLogin: true, stored: true, user: "a@example.com" };

  it("台帳の ID が使えない形なら、登録ではなく台帳を直させる", () => {
    expect(credentialAction({ ...row, id: "a8", loginId: "old-id" })).toBe("台帳の ID が古い");
    expect(credentialAction({ ...row, id: "a8" })).toBeNull();
  });

  it("未登録と ID 違いを分け、自動で入り直さないサービスには何も求めない", () => {
    expect(credentialAction({ ...row, stored: false, user: null })).toBe("未登録");
    expect(credentialAction({ ...row, user: "b@example.com" })).toBe("ID 不一致");
    expect(credentialAction({ ...row, autoLogin: false, user: "b@example.com" })).toBeNull();
    expect(credentialAction({ ...row, stored: null, user: null })).toBeNull();
  });
});
