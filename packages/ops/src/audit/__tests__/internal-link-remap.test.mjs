import assert from "node:assert/strict";
import { test } from "node:test";

import { applyLinkRemap, applyTextFixes } from "../internal-link-remap.mjs";

const REMAP = {
  "/correlation": { to: null },
  "/ranking/urban-park-count-per-100km2": { to: "/ranking/urban-parks?norm=urban-park-count-per-100km2" },
  "/ranking/suicides-per-100k": { to: "/ranking/suicide-count?norm=per_population" },
};

test("廃止したページへのリンクは query 付きでも外し、案内だけの行を残さない", () => {
  const body = [
    "前の段落",
    '<source-link href="/correlation?x=a&y=b">a × b の相関を見る</source-link>',
    "中の段落",
    "[a×b をインタラクティブに確認](/correlation?x=a&y=b)",
    "文中の[相関の図](/correlation?x=a&y=b)を参照",
  ].join("\n\n");
  assert.equal(applyLinkRemap(body, REMAP).content, "前の段落\n\n中の段落\n\n文中の相関の図を参照");
});

test("統合した指標は同じ計算方法の親ページを直接指し、文は変えない。2 回かけても変わらない", () => {
  const body = '[公園数](/ranking/urban-park-count-per-100km2)と<source-link href="/ranking/suicides-per-100k">自殺率</source-link>';
  const once = applyLinkRemap(body, REMAP).content;
  assert.equal(once, '[公園数](/ranking/urban-parks?norm=urban-park-count-per-100km2)と<source-link href="/ranking/suicide-count?norm=per_population">自殺率</source-link>');
  assert.equal(applyLinkRemap(once, REMAP).content, once);
});

test("名指しの文の差し替えは 1 か所だけ直し、元の文が無いか重なる記事では止まる", () => {
  const fix = { slug: "a", from: "単身世帯が多いからです。", to: "理由は分かりません。" };
  assert.equal(applyTextFixes("東京は1位。単身世帯が多いからです。", [fix]), "東京は1位。理由は分かりません。");
  assert.equal(applyTextFixes("東京は1位。理由は分かりません。", [fix]), "東京は1位。理由は分かりません。");
  assert.throws(() => applyTextFixes("改稿済みの本文", [fix]), /0 か所/);
  assert.throws(() => applyTextFixes(fix.from + fix.from, [fix]), /2 か所/);
});
