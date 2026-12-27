#!/usr/bin/env node
/**
 * PR の E2E 用の R2 読み取り中継。
 *
 * テーマ・地域ページは図の定義 (page-components) を実行時に R2 から読む。PR の E2E がアプリを
 * 本番 R2 に向けて起動すると、図の定義は本番 (= main の内容) になり、PR で変えた図の種類を検査できない
 * (2026-10-08、consumer-prices の cpi-heatmap。E2E-THEME-PR-PAGECOMPONENTS-01)。
 *
 * page-components は PR の生成物 apps/web/scripts/data/page-components/ から返す。
 * 指標metadataは同じPRで再生成・検証した .local/r2/ から返す。
 * 観測値など、それ以外の key はすべて本番 R2 の公開 URL へそのまま取り次ぐ。アプリ側は `R2_PUBLIC_FETCH_URL` を
 * この中継に向けるだけで、本番のコードと読み取り経路は変えない。
 *
 *   node .github/scripts/r2-overlay-server.mjs [port]   # 既定 4790
 *   R2_OVERLAY_UPSTREAM=<転送先> (既定は packages/types/src/site.json の r2PublicBaseUrl)
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { OVERLAY_PATH_PATTERN } from "./metric-release-paths.mjs";

import { R2_PUBLIC_BASE_URL } from "../../packages/types/mirror/site-config.cjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const LOCAL_DIR = path.join(ROOT, "apps/web/scripts/data/page-components");
const LOCAL_SNAPSHOT_DIR = path.join(ROOT, ".local/r2");
const PREFIX = "/app/page-components/";

/** URL の path が PR の page-components の生成物に当たれば、そのファイルの絶対 path を返す。 */
export function localPageComponentsFile(urlPath, localDir = LOCAL_DIR) {
  if (!urlPath.startsWith(PREFIX)) return null;
  const parts = urlPath.slice(PREFIX.length).split("/");
  if (parts.length !== 2) return null;
  let type;
  let file;
  try {
    [type, file] = parts.map(decodeURIComponent);
  } catch {
    return null;
  }
  if (!/^[a-z0-9-]+$/.test(type) || !file.endsWith(".json") || file.includes("/") || file.startsWith(".")) return null;
  const target = path.resolve(localDir, type, file);
  if (!target.startsWith(`${path.resolve(localDir)}${path.sep}`)) return null;
  return fs.existsSync(target) ? target : null;
}

/** Only generated metric metadata (and the city databooks built from it) is overlaid; observation data still comes from R2. */
/**
 * 指標の公開の定義 (OVERLAY_PATH_PATTERN) とは別に、手元で生成したときだけ重ねる snapshot。
 * 広告の台帳 (export-affiliate-ads-snapshot.ts の出力) を、本番の R2 へ書く前に localhost の画面で確かめるため (2026-11-03)。
 * 指標の公開 (deploy の exact manifest) には入れない。
 */
const LOCAL_ONLY_SNAPSHOT_PATHS = new Set(["/app/affiliate-ads/all.json"]);
/**
 * 公開前の Geo 分析の bundle (`app/geo/<slug>/item.json`・`manifest.json`・`pref/<NN>.json` など。生成器が `.local/r2/` へ書く)。
 * 本番の R2 にまだ無い slug を localhost の /geo/<slug> で確かめるため (GEO-DEV-LOCAL-R2-01)。
 * JSON だけを返す (中継は content-type を JSON 固定で返すので、画像の thumbnails は本番へ取り次ぐ)。手元に無い key は本番へ取り次ぐ。
 * 指標の公開 (deploy の exact manifest) には入れない。
 */
const LOCAL_ONLY_SNAPSHOT_PATTERNS = [
  /^\/app\/geo\/(?:[a-z0-9-]+\/)+[A-Za-z0-9_-]+\.json$/,
  // 市区町村ページの「駅・病院・空港までの距離」(build-city-access.ts の出力)
  /^\/app\/city-access\/\d{5}\.json$/,
];

export function localMetricSnapshotFile(urlPath, snapshotDir = LOCAL_SNAPSHOT_DIR) {
  if (!OVERLAY_PATH_PATTERN.test(urlPath) && !LOCAL_ONLY_SNAPSHOT_PATHS.has(urlPath) && !LOCAL_ONLY_SNAPSHOT_PATTERNS.some((re) => re.test(urlPath))) return null;
  const target = path.resolve(snapshotDir, ...urlPath.slice(1).split('/'));
  if (!target.startsWith(path.resolve(snapshotDir) + path.sep)) return null;
  return fs.existsSync(target) ? target : null;
}

/** 本番に取り次ぐときに返すヘッダー。fetch が展開した本文を返すので content-encoding / length は返さない。 */
const PASS_HEADERS = ["content-type", "etag", "last-modified", "cache-control"];

/** 本番 R2 の一時的な不調 (接続失敗・5xx) で PR のビルドと E2E を落とさないための再試行の待ち時間 (CI-LIVE-R2-TEST-FLAKE-01) */
const RETRY_DELAYS_MS = [500, 2000];

/** 読み取りだけを再試行する。404 などの 4xx は本番の答えなので、そのまま返す。最後の失敗は隠さず呼び手へ渡す */
async function fetchUpstream(url, method, { retryDelays, log }) {
  const delays = method === "GET" || method === "HEAD" ? retryDelays : [];
  for (let attempt = 0; ; attempt++) {
    const last = attempt >= delays.length;
    try {
      const res = await fetch(url, { method, redirect: "manual" });
      const body = method === "HEAD" ? undefined : Buffer.from(await res.arrayBuffer());
      if (res.status < 500 || last) return { res, body };
      log(`retry ${attempt + 1} upstream ${res.status} ${new URL(url).pathname}`);
    } catch (error) {
      if (last) throw error;
      log(`retry ${attempt + 1} upstream error ${new URL(url).pathname}: ${String(error)}`);
    }
    await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
  }
}

export function createOverlayServer({ upstream, localDir = LOCAL_DIR, snapshotDir = LOCAL_SNAPSHOT_DIR, log = () => {}, retryDelays = RETRY_DELAYS_MS }) {
  const base = upstream.replace(/\/+$/, "");
  return http.createServer(async (req, res) => {
    const urlPath = new URL(req.url ?? "/", "http://overlay").pathname;
    const local = req.method === "GET" || req.method === "HEAD" ? (localPageComponentsFile(urlPath, localDir) ?? localMetricSnapshotFile(urlPath, snapshotDir)) : null;
    if (local) {
      log(`local ${urlPath}`);
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(req.method === "HEAD" ? undefined : fs.readFileSync(local));
      return;
    }
    try {
      const { res: upstreamRes, body } = await fetchUpstream(base + (req.url ?? "/"), req.method, { retryDelays, log });
      const headers = {};
      for (const name of PASS_HEADERS) {
        const value = upstreamRes.headers.get(name);
        if (value) headers[name] = value;
      }
      // 接続失敗 (下の catch) だけでなく、R2 が 5xx を返した取り次ぎも残す。E2E が落ちた原因の調査で読む (E2E-FAILURE-EVIDENCE-01)
      if (upstreamRes.status >= 500) log(`upstream ${upstreamRes.status} ${urlPath}`);
      res.writeHead(upstreamRes.status, headers);
      res.end(body);
    } catch (error) {
      log(`upstream error ${urlPath}: ${String(error)}`);
      res.writeHead(502);
      res.end();
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4790);
  const upstream = process.env.R2_OVERLAY_UPSTREAM || R2_PUBLIC_BASE_URL;
  createOverlayServer({ upstream, log: (line) => console.log(`[r2-overlay] ${line}`) }).listen(port, "127.0.0.1", () => {
    console.log(`[r2-overlay] http://127.0.0.1:${port} → page-components はローカル、それ以外は ${upstream}`);
  });
}
