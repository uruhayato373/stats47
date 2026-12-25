import { describe, expect, it } from "vitest";
import { findRegionClaimErrors } from "../region-claim-audit";

// 値は 2026-12-24 に公開前の突き合わせで誤りが見つかった 2 指標 (訪日外国人の消費額・冷凍冷蔵工場の数)
const tohoku = [
  ["北海道", 2, 14.99], ["宮城県", 7, 8.67], ["青森県", 14, 6.22], ["山形県", 15, 5.8505],
  ["岩手県", 19, 5.42], ["福島県", 22, 5.1], ["秋田県", 43, 3.27],
].map(([areaName, rank, value]) => ({ areaName, rank, value }) as { areaName: string; rank: number; value: number });
const chugoku = [
  ["山口県", 23, 77], ["広島県", 27, 65], ["島根県", 28, 63], ["岡山県", 34, 46], ["鳥取県", 36, 36],
].map(([areaName, rank, value]) => ({ areaName, rank, value }) as { areaName: string; rank: number; value: number });
const inTohoku = (text: string) => findRegionClaimErrors(`## 北海道・東北\n${text}`, tohoku, 5.8476);
const inChugoku = (text: string) => findRegionClaimErrors(`## 中国\n${text}`, chugoku, 86.1);

describe("findRegionClaimErrors", () => {
  it("少数側なのに「下回る県が目立つ」と書いた文を止める", () => {
    expect(inTohoku("秋田県は最下位で、平均を下回る県が目立ちます。")).toHaveLength(1);
    expect(inTohoku("平均を上回る道県が多い地方です。")).toHaveLength(0);
  });

  it("全部が下回る地方を「多い」と書いた文を止め、「すべて」は通す", () => {
    expect(inChugoku("地方全体として47都道府県の単純平均を下回る県が多く、差は小さい傾向です。")).toHaveLength(1);
    expect(inChugoku("すべての県が47都道府県の単純平均を下回ります。")).toHaveLength(0);
    expect(inTohoku("すべての道県が47都道府県の単純平均を上回ります。")).toHaveLength(1);
  });

  it("県名を並べた文は 1 県ずつ確かめる", () => {
    expect(inTohoku("宮城県、青森県、山形県は平均を上回ります。")).toHaveLength(0);
    expect(inTohoku("宮城県と岩手県はいずれも平均を上回ります。")).toHaveLength(1);
    expect(inTohoku("平均を下回るのは秋田県だけです。")).toHaveLength(1);
  });

  it("全国の順位と、地方内の最上位・最下位を確かめる", () => {
    expect(inChugoku("山口県は全国23位で、鳥取県は地方内の最下位です。")).toHaveLength(0);
    expect(inChugoku("山口県は全国で20位台にとどまります。")).toHaveLength(0);
    expect(inChugoku("山口県は全国20位で、岡山県は地方内の最下位です。")).toHaveLength(2);
  });

  it("地方の一部だけを指す「いずれも」は判定しない", () => {
    expect(findRegionClaimErrors("## 北海道・東北\n東北の6県はいずれも平均を下回ります。", tohoku, 10)).toHaveLength(0);
  });

  it("否定の文と、見出しがこのサイトの地方区分でない節は判定しない", () => {
    expect(inChugoku("山口県は平均を上回っていません。")).toHaveLength(0);
    expect(findRegionClaimErrors("## 北陸\nすべての県が平均を上回ります。", chugoku, 86.1)).toHaveLength(0);
  });

  it("地方内で最も高い / 低い県を値で確かめる", () => {
    expect(inChugoku("地方内で最も高い山口県でも平均には届きません。")).toHaveLength(0);
    expect(inChugoku("広島県は77で地方内で最も高い位置にあります。")).toHaveLength(1);
    expect(inChugoku("鳥取県は全国36位で、地方内で最も低い値です。")).toHaveLength(0);
    expect(inChugoku("広島県は平均を下回り、山口県が地方内で最も高くなっています。")).toHaveLength(0);
  });

  it("全県の数を挙げた「すべて」も確かめ、一部の県だけの文は判定しない", () => {
    expect(inChugoku("5県すべてが47都道府県の単純平均以下です。")).toHaveLength(0);
    expect(inTohoku("7道県すべてが47都道府県の単純平均を下回ります。")).toHaveLength(1);
    expect(inTohoku("東北の6県すべてが47都道府県の単純平均を下回ります。")).toHaveLength(0);
  });

  it("別の県を指す「地方内で最も低い B県」と、転出超過の幅は判定しない", () => {
    expect(inChugoku("山口県は上位に入り、地方内で最も低い鳥取県は36位です。")).toHaveLength(0);
    expect(inChugoku("広島県は転出超過の幅が地方内で最も大きくなっています。")).toHaveLength(0);
  });
});
