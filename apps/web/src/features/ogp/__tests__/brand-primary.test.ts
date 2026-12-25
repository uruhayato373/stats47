// @vitest-environment node
import { BRAND_PRIMARY } from "@stats47/types";
import { expect, it } from "vitest";

import { BRAND } from "../brand";

// brand.ts は OGP 画像の生成元で、中身が変わると全画像を作り直す。import で共有せず、値の一致だけをここで守る
it("サイトの OGP と動画・静止画のブランドの主色が同じ", () => {
  expect(BRAND.primary).toBe(BRAND_PRIMARY);
});
