import { describe, expect, it } from "vitest";

import { rewriteCommentaryUnits } from "./commentary-display-unit";

const OKU = { unit: "億円", factor: 0.00001, precision: 0 };
const MAN = { unit: "万人", factor: 0.0001, precision: 0 };

describe("rewriteCommentaryUnits", () => {
  it("表の値と平均を、表と同じ表示単位に書き直す", () => {
    expect(rewriteCommentaryUnits("東京都で1,544,976,077千円です。単純平均117,028,009千円を上回る。", "千円", OKU, [1544976077]))
      .toBe("東京都で15,450億円です。単純平均1,170億円を上回る。");
  });

  it("FAQ の JSON の文字列を壊さない", () => {
    const faq = JSON.stringify({ items: [{ question: "最下位は？", answer: "鳥取県で14,040,236千円です。" }] });
    expect(JSON.parse(rewriteCommentaryUnits(faq, "千円", OKU, [14040236])).items[0].answer).toBe("鳥取県で140億円です。");
  });

  it("表に無い小さい差は、丸めて別の大きさにしない", () => {
    expect(rewriteCommentaryUnits("差は150,000千円", "千円", OKU, [900000])).toBe("差は1.5億円");
  });

  it("別の単位・分母・既に万で書いた数・表示単位で1に届かない数は触らない", () => {
    for (const text of ["50,000人泊", "10,000人あたり", "人口10万人", "12万6,000人", "2人以上の世帯"]) {
      expect(rewriteCommentaryUnits(text, "人", MAN, [500000])).toBe(text);
    }
  });

  it("下位の県の値も、表が書くとおりに書く。0に丸まる値は元の単位を残す", () => {
    const display = { unit: "万人", factor: 0.0001, precision: 1 };
    expect(rewriteCommentaryUnits("最下位は3,370人", "人", display, [3370])).toBe("最下位は0.3万人");
    expect(rewriteCommentaryUnits("最下位は12人", "人", display, [12])).toBe("最下位は12人");
  });

  it("表示単位に寄せない指標はそのまま", () => {
    expect(rewriteCommentaryUnits("5.5%です", "%", null, [5.5])).toBe("5.5%です");
  });
});
