import { describe, expect, it } from "vitest";

import { mdToXhtml } from "../md-to-xhtml";

describe("mdToXhtml の小さな注記 (<book-note>)", () => {
  it("1 行の <book-note> を note クラスの段落にし、前後の段落と混ぜない", () => {
    const xhtml = mdToXhtml("本文です。\n<book-note>出典：総務省「決算カード」から作成</book-note>\n次の段落です。");
    expect(xhtml).toContain('<p class="note">出典：総務省「決算カード」から作成</p>');
    expect(xhtml).toContain("<p>本文です。</p>");
    expect(xhtml).toContain("<p>次の段落です。</p>");
  });

  it("注記の中身もエスケープし、タグ文字列のまま本文に出さない", () => {
    const xhtml = mdToXhtml("<book-note>A & B</book-note>");
    expect(xhtml).toBe('<p class="note">A &amp; B</p>');
    expect(xhtml).not.toContain("&lt;book-note");
  });
});
