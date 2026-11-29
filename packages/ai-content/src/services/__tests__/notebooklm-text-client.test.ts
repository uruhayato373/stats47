import { describe, expect, it } from "vitest";

import {
  NotebookLmError,
  buildNotebookLmAskArgs,
  parseNotebookLmAnswer,
  pickNotebookId,
  stripCitations,
} from "../notebooklm-text-client";

describe("notebooklm-text-client", () => {
  it("引用番号を公開本文に残さず、年度の括弧は残す", () => {
    expect(stripCitations("全国で最も多いです [1]。差があります[2, 3]。続きます [4-6]。（2024年度）")).toBe(
      "全国で最も多いです。差があります。続きます。（2024年度）",
    );
  });

  it("引用番号を落とした後も生成 JSON の配列は壊れない", () => {
    const answer = '{"faq":{"items":[{"answer":"1位は東京都です [1]。"}]}}';
    const parsed = parseNotebookLmAnswer(JSON.stringify({ answer }));
    expect(JSON.parse(parsed).faq.items[0].answer).toBe("1位は東京都です。");
  });

  it("会話を引き継がせないため呼び出しごとに別の会話 ID を渡す", () => {
    const idOf = (args: string[]) => args[args.indexOf("-c") + 1];
    expect(idOf(buildNotebookLmAskArgs("nb", "p"))).not.toBe(idOf(buildNotebookLmAskArgs("nb", "p")));
  });

  it("exit 0 で返るエラーと空の回答を成功扱いにしない", () => {
    expect(() =>
      parseNotebookLmAnswer(JSON.stringify({ error: true, code: "AUTH", message: "run notebooklm login" })),
    ).toThrow(expect.objectContaining({ kind: "auth" }));
    expect(() => parseNotebookLmAnswer(JSON.stringify({ answer: "" }))).toThrow(NotebookLmError);
    expect(() => parseNotebookLmAnswer("Traceback")).toThrow(NotebookLmError);
  });

  it("題名が一致しないノートブックには質問を送らない", () => {
    const list = JSON.stringify({ notebooks: [{ id: "a", title: "stats47 SEO" }] });
    expect(pickNotebookId(list, "stats47 SEO")).toBe("a");
    expect(() => pickNotebookId(list, "SEO")).toThrow(NotebookLmError);
  });
});
