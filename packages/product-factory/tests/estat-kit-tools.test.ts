// e-Stat × Claude Code キットの計算の道具 (tools/calc.mjs・tools/rank.mjs) を、通信なしの CSV で確かめる。
// 実データの試運転で見つけた誤り (表によって地域のコードと書き方が違う・全国のコードが 00000 でない) を固定する。
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const TOOLS = path.resolve(__dirname, "../kits/estat-claude-code/tools");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "estat-kit-"));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

function run(tool: string, args: string[]) {
  const r = spawnSync("node", [path.join(TOOLS, tool), ...args], { cwd: dir, encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

function writeCsv(name: string, header: string, rows: string[]) {
  const file = path.join(dir, name);
  fs.writeFileSync(file, "﻿" + [header, ...rows].join("\r\n") + "\r\n");
  return file;
}

// 医療施設調査の形: 地域は cat02、全国は 00100、県名に「県」「府」「都」が付かない、再掲の行がある
const hospitals = writeCsv("hospitals.csv", "地域コード,地域,単位,値,注記", [
  "00100,全国,,100,",
  "00160,東京,,30,",
  "00360,京都,,20,",
  "00420,島根,,10,",
  "01100,（再掲）指定都市（札幌市）,,5,",
]);
// 人口推計の形: 地域は area、全国は 00000、単位は千人
const population = writeCsv("population.csv", "全国・都道府県コード,全国・都道府県,単位,値,注記", [
  "00000,全国,千人,1000,",
  "13000,東京都,千人,300,",
  "26000,京都府,千人,100,",
  "32000,島根県,千人,50,",
]);

// 社会・人口統計体系の形: 先頭の「観測値コード」も 5 桁で、全行 00001
const SSDS_HEADER = "観測値コード,観測値,Ｊ　福祉・社会保障コード,Ｊ　福祉・社会保障,地域コード,地域,調査年コード,調査年,単位,値,注記";
const ssds = (name: string, item: string, unit: string, values: number[]) => writeCsv(name, SSDS_HEADER,
  ["08000,茨城県", "13000,東京都", "32000,島根県"].map((area, i) => `00001,観測値,${item},${area},2023100000,2023年度,${unit},${values[i]},`));
const facilities = ssds("ssds-facilities.csv", "J230127,施設数", "所", [30, 60, 20]);
const people = ssds("ssds-people.csv", "A1101,総人口", "人", [300, 1200, 50]);

describe("社会・人口統計体系の表", () => {
  it("観測値コードを地域と取り違えず、割り算と順位が最後まで動く", () => {
    const out = path.join(dir, "ssds-rate.csv");
    const divided = run("calc.mjs", ["--divide", facilities, people, "--scale", "100", "--out", out]);
    expect(divided.err).toBe("");
    expect(divided.code).toBe(0);
    const rows = fs.readFileSync(out, "utf8").replace(/^﻿/, "").trim().split(/\r?\n/).slice(1).map((l) => l.split(","));
    expect(Object.fromEntries(rows.map((c) => [c[1], c[3]]))).toEqual({ 茨城県: "10", 東京都: "5", 島根県: "40" });
    const ranked = run("rank.mjs", [facilities]);
    expect(ranked.code).toBe(0);
    expect(ranked.out.indexOf("東京都")).toBeLessThan(ranked.out.indexOf("茨城県"));
  });

  it("年を絞っていない表は、地域の重複として止める", () => {
    const twoYears = writeCsv("ssds-two-years.csv", SSDS_HEADER, ["2022", "2023"].map((y) => `00001,観測値,J230127,施設数,08000,茨城県,${y}100000,${y}年度,所,30,`));
    const r = run("rank.mjs", [twoYears]);
    expect(r.code).toBe(1);
    expect(r.err).toContain("地域が重複しています");
  });
});

describe("calc.mjs の式", () => {
  it("浮動小数の端数を消して、式と一緒に出す", () => {
    expect(run("calc.mjs", ["35.2 - 29.3"]).out.trim()).toBe("35.2 - 29.3 = 5.9");
    expect(run("calc.mjs", ["14,047,594 / 553,407"]).out.trim()).toBe("14,047,594 / 553,407 = 25.3838386576");
  });

  it.each(["2 ** 3", "1 / 0", "require('fs')", "(1 + 2"])("使えない式 %s は計算せずに止まる", (expr) => {
    const r = run("calc.mjs", [expr]);
    expect(r.code).toBe(1);
    expect(r.out).toBe("");
  });
});

describe("calc.mjs --divide", () => {
  const out = path.join(dir, "per-100k.csv");
  const r = run("calc.mjs", ["--divide", hospitals, population, "--scale", "100", "--out", out]);
  const rows = fs.readFileSync(out, "utf8").replace(/^﻿/, "").trim().split(/\r?\n/).slice(1).map((l) => l.split(","));

  it("コードが違っても名前で突き合わせ、東京と京都を取り違えない", () => {
    expect(r.code).toBe(0);
    const byName = Object.fromEntries(rows.map((c) => [c[1], c[3]]));
    expect(byName).toEqual({ 全国: "10", 東京都: "10", 京都府: "20", 島根県: "20" });
  });

  it("分母の表に無い再掲の行は CSV に入れず、名前を報告する", () => {
    expect(rows.some((c) => c[1].includes("再掲"))).toBe(false);
    expect(r.out).toContain("分母の表に無いので除いた地域が 1 件");
    const source = JSON.parse(fs.readFileSync(out.replace(/\.csv$/, ".source.json"), "utf8"));
    expect(source.分母の表に無いので除いた地域).toEqual(["（再掲）指定都市（札幌市）"]);
  });
});

describe("rank.mjs", () => {
  it("全国のコードが 00000 でない表でも、全国を順位に入れない", () => {
    const r = run("rank.mjs", [hospitals, "--top", "5"]);
    expect(r.out).not.toMatch(/^\d+\t全国/m);
    expect(r.out).toContain("参考 (順位に含めない): 全国 100");
  });

  it("再掲の行が都道府県と混ざっていると注意を出す", () => {
    expect(run("rank.mjs", [hospitals]).out).toContain("「再掲」の行 (指定都市など) が 1 件");
  });

  it("--focus の地域と全国の差を道具が計算する", () => {
    const out = path.join(dir, "per-100k.csv");
    const r = run("rank.mjs", [out, "--focus", "島根県"]);
    expect(r.out).toContain("島根県: 3 地域中 1 位");
    expect(r.out).toContain("島根県 と全国の差: 10 (20 − 10)");
  });
});
