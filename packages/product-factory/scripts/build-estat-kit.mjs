// e-Stat × Claude Code キットの配布用フォルダと ZIP を組み立てる (KNOWHOW-PRODUCT-PILOT-01)。
//   node packages/product-factory/scripts/build-estat-kit.mjs [--version v1]
// 原本 packages/product-factory/kits/estat-claude-code/ は、リポジトリの中で Claude Code の設定として
// 読まれないように小文字の名前で置いている。ここで買った人向けの名前に置き換える:
//   kit-rules.md → CLAUDE.md / guide.md → GUIDE.md / prompts.md → PROMPTS.md / env.example → .env.example (ルートの .gitignore の .env* を避ける) / skills/<名前>.md → .claude/skills/<名前>/SKILL.md / settings.json → .claude/settings.json
// 出力: .local/note-products/estat-claude-code-kit/<version>/ (フォルダと ZIP)。.env と output/ の中身は入れない。
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SRC = path.join(ROOT, "packages/product-factory/kits/estat-claude-code");
const FOLDER = "estat-claude-code-kit";
const versionIndex = process.argv.indexOf("--version");
const version = versionIndex > 0 ? process.argv[versionIndex + 1] : "v1";
const outRoot = path.join(ROOT, ".local/note-products", FOLDER, version);
const dest = path.join(outRoot, FOLDER);

if (fs.existsSync(outRoot)) {
  console.error(`既にあります: ${path.relative(ROOT, outRoot)}。別の --version を指定してください。`);
  process.exit(1);
}

const copy = (from, to) => {
  fs.mkdirSync(path.dirname(path.join(dest, to)), { recursive: true });
  fs.copyFileSync(path.join(SRC, from), path.join(dest, to));
};

copy("kit-rules.md", "CLAUDE.md");
copy("settings.json", ".claude/settings.json");
for (const f of fs.readdirSync(path.join(SRC, "skills"))) {
  copy(path.join("skills", f), path.join(".claude/skills", f.replace(/\.md$/, ""), "SKILL.md"));
}
for (const f of fs.readdirSync(path.join(SRC, "tools"))) copy(path.join("tools", f), path.join("tools", f));
copy("README.md", "README.md");
copy("guide.md", "GUIDE.md");
copy("prompts.md", "PROMPTS.md");
copy("env.example", ".env.example");
copy(".gitignore", ".gitignore");
copy("input/README.md", "input/README.md");
copy("output/.gitkeep", "output/.gitkeep");

const zip = path.join(outRoot, `${FOLDER}-${version}.zip`);
const r = spawnSync("zip", ["-r", "-X", "-q", zip, FOLDER], { cwd: outRoot, stdio: "inherit" });
if (r.status !== 0) { console.error("zip に失敗しました (zip コマンドが要る)"); process.exit(1); }

const files = spawnSync("zipinfo", ["-1", zip], { encoding: "utf8" }).stdout.trim().split("\n");
if (files.some((f) => f.endsWith("/.env") || /\/output\/(?!\.gitkeep$)./.test(f))) {
  console.error("ZIP に .env か output/ の取得物が入っています。中止します。");
  fs.rmSync(zip);
  process.exit(1);
}
const MAX_BYTES = 50 * 1024 * 1024; // note の添付の上限 (1 ファイル 50MB)
const size = fs.statSync(zip).size;
console.log(`${files.length} 項目・${(size / 1024).toFixed(1)} KB (note の上限 50MB ${size < MAX_BYTES ? "以内" : "超過"}): ${path.relative(ROOT, zip)}`);
