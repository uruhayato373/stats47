import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";

import { getById } from "@/lib/server/posts-store";
import { mimeFor, parseRange } from "@/lib/server/safe-local-file";
import { driveAbsolutePath, resolveDriveRoot } from "@stats47/ops/sns/sns-drive-assets.mjs";
import { readVerified } from "@stats47/ops/media/storage.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID = /^[0-9]+$/;
const FILE = /^[A-Za-z0-9._-]+$/;

/**
 * 投稿台帳 (posts.json) の assets[] に記録した素材だけを Google Drive のローカルマウントから配信する。
 * 台帳に無いファイル名・SNS素材/ の外を指すパスは配信しない (読み取り専用)。
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params;
  const name = decodeURIComponent(file);
  if (!ID.test(id) || !FILE.test(name)) return Response.json({ error: "not found" }, { status: 404 });
  const post = getById(Number(id));
  const asset = (post?.assets ?? []).find(
    (a) => a.state === "archived" && (a.drive_path ? path.posix.basename(a.drive_path) : `${a.role}-${a.order}.${a.mime?.split('/')[1] ?? 'png'}`) === name,
  );
  if (!asset) return Response.json({ error: "台帳に無い素材" }, { status: 404 });
  if (asset.r2) {
    if (!asset.r2.key.startsWith(`sns-assets/${post!.platform}/${id}/${asset.role}-${asset.order}/`)) return Response.json({error:"素材の参照が不正です。"},{status:400});
    try {
      const bytes=await readVerified({...asset.r2,sha256:asset.sha256,bytes:asset.bytes});
      return new Response(new Uint8Array(bytes),{headers:{"content-type":asset.mime??"application/octet-stream","cache-control":"no-store","x-content-type-options":"nosniff"}});
    } catch { return Response.json({error:"R2画像を照合できません。"},{status:502}); }
  }
  if (!asset.drive_path) return Response.json({error:"移行元がありません。"},{status:404});

  let abs: string;
  try {
    abs = driveAbsolutePath(await resolveDriveRoot(), asset.drive_path);
  } catch (e) {
    return Response.json({ error: `Google Drive を解決できません: ${(e as Error).message}` }, { status: 503 });
  }
  if (!fs.existsSync(abs)) return Response.json({ error: `Drive に素材がありません: ${asset.drive_path}` }, { status: 404 });

  const size = fs.statSync(abs).size;
  const range = parseRange(_request.headers.get("range"), size);
  if (range === "unsatisfiable" || (range && range.end < range.start)) {
    return new Response(null, { status: 416, headers: { "content-range": "bytes */" + size } });
  }
  const source = fs.createReadStream(abs, range ?? {});
  _request.signal.addEventListener("abort", () => source.destroy(), { once: true });
  const stream = Readable.toWeb(source) as ReadableStream<Uint8Array>;
  return new Response(stream, {
    status: range ? 206 : 200,
    headers: {
      "accept-ranges": "bytes",
      ...(range ? { "content-range": `bytes ${range.start}-${range.end}/${size}` } : {}),
      "content-type": asset.mime ?? mimeFor(abs),
      "content-length": String(range ? range.end - range.start + 1 : size),
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
