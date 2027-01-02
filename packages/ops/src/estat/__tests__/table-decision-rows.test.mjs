import assert from "node:assert/strict";
import { test } from "node:test";
import { groupsToRows, rowsToGroups } from "../table-decision-rows.mjs";

const rows = [
  { statsDataId: "0000000003", decision: "pending", reason: "市区町村の名前を読めない" },
  { statsDataId: "0000000001", decision: "pending", reason: "市区町村の名前を読めない" },
  { statsDataId: "0000000002", decision: "excluded", kind: "no-value", reason: "全国の値だけ" },
  { statsDataId: "0000000004", decision: "covered", reason: "公開中の指標に同じ値がある", metricKeys: ["a"] },
  { statsDataId: "0000000005", decision: "covered", reason: "公開中の指標に同じ値がある", metricKeys: ["b"] },
];

test("同じ採否と理由の表を 1 組にまとめ、読み戻すと 1 表 1 行に戻る", () => {
  const groups = rowsToGroups(rows);
  assert.deepEqual(groups.map((g) => g.statsDataIds), [["0000000001", "0000000003"], ["0000000002"], ["0000000004"], ["0000000005"]]);
  assert.deepEqual(groupsToRows(groups), [...rows].sort((a, b) => a.statsDataId.localeCompare(b.statsDataId)));
});

test("指標が違う表は、理由が同じでも別の組にする", () => {
  assert.equal(rowsToGroups(rows).filter((g) => g.decision === "covered").length, 2);
});

test("同じ表が 2 つの組にあれば、どちらの採否か決まらないので止める", () => {
  assert.throws(() => groupsToRows([{ statsDataIds: ["0000000001"], decision: "pending", reason: "a" }, { statsDataIds: ["0000000001"], decision: "covered", reason: "b", metricKeys: ["a"] }]), /2 回/);
});
