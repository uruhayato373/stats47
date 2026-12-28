// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SidebarProvider } from "@stats47/components";

import { MediaWorkspace } from "@/components/content/media-workspace";
import type { WorkspaceData } from "@/components/content/media-workspace-shared";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));

/**
 * 記事・画像の編集で、書きかけの内容を黙って失わないことを守る (TRAFFIC-ADMIN-01)。
 * 通信は差し替え、実際の台帳には触れない。
 */
const checks = { data: "unchecked", images: "unchecked", placement: "unchecked", intro: "unchecked", sources: "unchecked", links: "unchecked" };
const item = (id: string, title: string) => ({ id, title, channel: "note", category: "c", url: null, reviewState: "unchecked", bodySaved: true, stale: false, revision: `rev-${id}`, basis: "b", assetCount: 1, review: { priority: "normal", policy: "", checks, imageInventory: "unverified", inventoryReason: "" } });
const image = { id: "img-1", file: "fig.png", title: "図1", owner: "note/a", category: "c", policy: "", templateId: "bar", kind: "content", usage: "article", format: "png", revision: "irev", tasks: [], inputFiles: [], relatedImageIds: [], candidate: null, approved: null, classification: { status: "confirmed", role: "chart", purpose: "ranking", selection: "all", reason: "確認済み" }, original: { key: "k", sha256: "s" } };
const data = () => ({ items: [item("note/a", "記事A"), item("note/b", "記事B")], images: [image], templates: [{ id: "bar", label: "棒グラフ", version: 1, policy: "", revision: "r" }], inventoryUpdatedAt: null }) as unknown as WorkspaceData;

const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { "content-type": "application/json" } });
let calls: Array<{ url: string; method: string; body: unknown }>;
let saveStatus: number;

beforeEach(() => {
  calls = [];
  saveStatus = 200;
  window.history.replaceState(null, "", "/channel/quality");
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    calls.push({ url, method, body: typeof init?.body === "string" ? JSON.parse(init.body) : null });
    if (method !== "GET") return saveStatus === 200 ? json(data()) : json({ error: "他の画面で更新されています。" }, saveStatus);
    if (url.startsWith("/api/content-quality/body")) return json({ body: "", verified: true });
    if (url.startsWith("/api/media-library/")) return json(image);
    return json(data());
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const open = async (props: object = {}) => {
  render(createElement(SidebarProvider, null, createElement(MediaWorkspace, { initial: data(), mode: "articles", initialOwner: "note/a", ...props })));
  await act(async () => {});
};
const policy = () => screen.getByPlaceholderText(/どの図を、どのように変えるか/) as HTMLTextAreaElement;
const leaves = () => {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};
const heading = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);

describe("記事の改善方針の編集", () => {
  it("保存すると、開いたときの版と編集内容を送り、未保存の警告を外す", async () => {
    await open();
    expect(leaves()).toBe(false);
    fireEvent.change(policy(), { target: { value: "図2を差し替える" } });
    expect(leaves()).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "改善方針・確認結果を保存" }));
    await screen.findByText("改善方針と確認結果を保存しました。");
    const saved = calls.filter((c) => c.method === "PATCH");
    expect(saved).toEqual([{ url: "/api/content-quality", method: "PATCH", body: { id: "note/a", revision: "rev-note/a", review: expect.objectContaining({ policy: "図2を差し替える" }) } }]);
    // 警告は描画の直後 (useEffect) に外れる。文が出た瞬間に確かめると CI で落ちた (2026-12-25)
    await waitFor(() => expect(leaves()).toBe(false));
  });

  it("保存を断られたら理由を出し、編集内容と未保存の警告を残す", async () => {
    saveStatus = 409;
    await open();
    fireEvent.change(policy(), { target: { value: "消えては困る" } });
    fireEvent.click(screen.getByRole("button", { name: "改善方針・確認結果を保存" }));
    await screen.findByText("他の画面で更新されています。");
    expect(policy().value).toBe("消えては困る");
    expect(leaves()).toBe(true);
  });

  it("未保存のまま別の記事を選んで取り消すと、元の記事と編集内容に留まる", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    await open();
    fireEvent.change(policy(), { target: { value: "書きかけ" } });
    fireEvent.click(screen.getByRole("button", { name: /記事B/ }));
    expect(confirm).toHaveBeenCalledOnce();
    expect(heading()).toContain("記事A");
    expect(policy().value).toBe("書きかけ");
    expect(leaves()).toBe(true);
  });

  it("破棄を選ぶと次の記事へ移り、前の記事の内容を持ち越さない", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await open();
    fireEvent.change(policy(), { target: { value: "書きかけ" } });
    fireEvent.click(screen.getByRole("button", { name: /記事B/ }));
    await act(async () => {});
    expect(heading()).toContain("記事B");
    expect(policy().value).toBe("");
    expect(leaves()).toBe(false);
    expect(calls.some((c) => c.method === "PATCH")).toBe(false);
  });

  it("未保存のまま画像・型の画面へ移るときも確認する", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    await open();
    const stopped = () => !fireEvent.click(screen.getByRole("link", { name: "画像ライブラリ" }));
    fireEvent.change(policy(), { target: { value: "書きかけ" } });
    expect(stopped()).toBe(true);
    expect(confirm).toHaveBeenCalledOnce();
  });

  it("編集していなければ確認を出さずに移る", async () => {
    const confirm = vi.spyOn(window, "confirm");
    await open();
    fireEvent.click(screen.getByRole("button", { name: /記事B/ }));
    await act(async () => {});
    expect(confirm).not.toHaveBeenCalled();
    expect(heading()).toContain("記事B");
  });
});

describe("画像の改善方針の編集", () => {
  it("方針だけの保存は分類を送らず、保存後に一覧を取り直す", async () => {
    await open({ mode: "images", initialImage: "img-1" });
    fireEvent.change(await screen.findByLabelText("この画像の改善方針"), { target: { value: "文字を大きく" } });
    expect(leaves()).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "改善方針だけ保存（分類は変更しない）" }));
    await waitFor(() => expect(leaves()).toBe(false));
    expect(calls.find((c) => c.method === "PATCH")).toEqual({ url: "/api/media-library/img-1", method: "PATCH", body: { action: "policy", revision: "irev", policy: "文字を大きく" } });
    await waitFor(() => expect(calls.some((c) => c.method === "GET" && c.url === "/api/content-quality")).toBe(true));
  });

  it("画像から記事へ戻るときも、未保存なら確認する", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    await open({ mode: "images", initialImage: "img-1" });
    fireEvent.change(await screen.findByLabelText("この画像の改善方針"), { target: { value: "書きかけ" } });
    fireEvent.click(screen.getByRole("button", { name: "記事・投稿の方針へ戻る" }));
    expect(confirm).toHaveBeenCalledOnce();
    expect((screen.getByLabelText("この画像の改善方針") as HTMLTextAreaElement).value).toBe("書きかけ");
  });
});

describe("一覧の絞り込み", () => {
  it("検索と媒体を URL に残し、開き直しても同じ一覧になる", async () => {
    await open({ initialOwner: "" });
    fireEvent.change(screen.getByLabelText("記事・画像を検索"), { target: { value: "記事B" } });
    fireEvent.change(screen.getByLabelText("媒体"), { target: { value: "note" } });
    expect(Object.fromEntries(new URL(window.location.href).searchParams)).toEqual({ channel: "note", q: "記事B" });
    expect(screen.queryByRole("button", { name: /記事A/ })).toBeNull();
    cleanup();
    await open({ initialOwner: "", initialQuery: "記事B", initialChannel: "note" });
    expect(screen.queryByRole("button", { name: /記事A/ })).toBeNull();
    expect(screen.getByRole("button", { name: /記事B/ })).toBeTruthy();
  });
});
