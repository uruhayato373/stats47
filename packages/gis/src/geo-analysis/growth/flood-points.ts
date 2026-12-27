/** 点が洪水浸水想定区域 (A31b-25・想定最大規模、河川区分 10・20 の承認済み全 ZIP) のどの深さに入るかを包含で決める。 */
import { spawn } from 'node:child_process';

import { FLOOD_ARCHIVES } from '../flood-inputs';
import { readFloodFeatures } from '../flood-source-reader';
import { ensure, type Run } from './common';

function inRing(x: number, y: number, ring: number[][]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i]!;
    const [bx, by] = ring[j]!;
    if (ay! > y !== by! > y && x < ((bx! - ax!) * (y - ay!)) / (by! - ay!) + ax!) inside = !inside;
  }
  return inside;
}

/** points の depth を書き換える。0 = 区域の外、1〜6 = 浸水深の区分 (重なるときは深いほう)。 */
export async function assignFloodDepth<T extends { x: number; y: number; depth: number }>(run: Run, points: readonly T[]) {
  const D = 0.02;
  const grid = new Map<string, T[]>();
  for (const f of points) {
    const key = `${Math.floor(f.x / D)}:${Math.floor(f.y / D)}`;
    grid.set(key, [...(grid.get(key) ?? []), f]);
  }

  // 原典 ZIP は 8 本ずつ先に取り、判定は 1 本ずつ読む。
  for (let i = 0; i < FLOOD_ARCHIVES.length; i += 8) await Promise.all(FLOOD_ARCHIVES.slice(i, i + 8).map((a) => run.fetchInput(a.url)));
  let features = 0;
  const perArchive: (string | number)[][] = [];
  for (const [index, archive] of FLOOD_ARCHIVES.entries()) {
    const unzip = spawn('unzip', ['-p', run.cachePath(archive.url), `*${archive.entrySuffix}`], { stdio: ['ignore', 'pipe', 'inherit'] });
    const closed = new Promise<number | null>((resolve) => unzip.on('close', resolve));
    const count = await readFloodFeatures(unzip.stdout, (feature) => {
      const depth = Number(feature.properties.A31b_201);
      ensure(Number.isInteger(depth) && depth >= 1 && depth <= 6, `${archive.url}: 浸水深コード ${depth}`);
      const polygons = (feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates) as number[][][][];
      for (const rings of polygons) {
        let [west, south, east, north] = [Infinity, Infinity, -Infinity, -Infinity];
        for (const [x, y] of rings[0]!) {
          west = Math.min(west, x!);
          east = Math.max(east, x!);
          south = Math.min(south, y!);
          north = Math.max(north, y!);
        }
        for (let i = Math.floor(west / D); i <= Math.floor(east / D); i += 1)
          for (let j = Math.floor(south / D); j <= Math.floor(north / D); j += 1)
            for (const f of grid.get(`${i}:${j}`) ?? []) {
              if (f.depth >= depth || f.x < west || f.x > east || f.y < south || f.y > north) continue;
              if (rings.reduce((inside, ring) => inside !== inRing(f.x, f.y, ring), false)) f.depth = depth;
            }
      }
    });
    ensure((await closed) === 0, `${archive.url}: unzip 失敗`);
    features += count;
    perArchive.push([archive.riverClass, archive.meshCode, count]);
    if (index % 20 === 0) console.log(index, FLOOD_ARCHIVES.length);
  }
  return { features, perArchive };
}
