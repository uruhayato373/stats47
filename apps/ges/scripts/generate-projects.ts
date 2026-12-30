#!/usr/bin/env tsx
/**
 * 都道府県庁を旋回する Google Earth Studio のプロジェクトを、県ごとのテンプレートから作る。
 * 縦長 (1080-1920) は 12 秒。クラウド描画の上限 (1日 18,000 フレーム) に 47 本が収まる長さにしている。
 *   npm run generate --workspace ges -- [--aspect 1080-1920|1920-1080] [--limit N]
 */
import * as fs from "fs";
import * as path from "path";

const APP_ROOT = path.join(__dirname, "..");
const TEMPLATES_DIR = path.join(APP_ROOT, "templates", "1920-1080");
const OUTPUT_BASE_DIR = path.join(APP_ROOT, "..", "..", ".local", "r2", "ges");
const VERTICAL_FRAMES = 360;

interface Project {
  settings: { name: string; duration: number; dimensions: { width: number; height: number } };
  scenes: { duration: number }[];
  playbackManager: { range: { start: number; end: number } };
}

function argument(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

function main(): void {
  const aspect = argument("--aspect") ?? "1080-1920";
  if (aspect !== "1080-1920" && aspect !== "1920-1080") throw new Error(`--aspect が不正です: ${aspect}`);
  const [width, height] = aspect.split("-").map(Number);
  const files = fs.readdirSync(TEMPLATES_DIR).filter((f) => f.endsWith(".esp")).sort();
  const targets = files.slice(0, Number(argument("--limit") ?? files.length));
  const outputDir = path.join(OUTPUT_BASE_DIR, aspect);
  fs.mkdirSync(outputDir, { recursive: true });

  for (const file of targets) {
    const project = JSON.parse(fs.readFileSync(path.join(TEMPLATES_DIR, file), "utf8")) as Project;
    // カメラの動きは割合で書かれているので、長さを変えても 1 周のまま。
    const duration = aspect === "1080-1920" ? VERTICAL_FRAMES : project.settings.duration;
    project.settings = { ...project.settings, name: `${path.basename(file, ".esp")}-${aspect}`, duration, dimensions: { width, height } };
    project.scenes = project.scenes.map((scene) => ({ ...scene, duration }));
    project.playbackManager = { ...project.playbackManager, range: { start: 0, end: duration } };
    fs.writeFileSync(path.join(outputDir, file), JSON.stringify(project), "utf8");
  }
  console.log(`${targets.length} 件を作りました: ${path.resolve(outputDir)}`);
}

main();
