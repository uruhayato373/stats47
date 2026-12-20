import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { z } from 'zod';
import { workspaceError, workspaceJson } from '@/lib/server/workspace-request';
import { getById } from '@/lib/server/posts-store';
import { projectRoot } from '@/lib/server/project-root';
import { jsonResponse, errorResponse } from '@/lib/server/http';
import { authorize } from '../../../../../packages/ops/src/sns/lib/next-week.cjs';
export const runtime = 'nodejs';
const schema = z
  .object({
    id: z.number().int().positive().safe(),
    revision: z.string().regex(/^[a-f0-9]{64}$/),
    action: z.enum(['book', 'reject']),
    confirmed: z.literal(true),
  })
  .strict();
export async function POST(req: Request) {
  try {
    const { id, revision, action } = schema.parse(await workspaceJson(req));
    const p = getById(id);
    if (!p?.next_week) return errorResponse('次週案が見つかりません。', 404);
    try {
      authorize([p], id, revision, Date.now());
    } catch {
      return errorResponse(
        '日時・版・承認状態が変わりました。再読込してください。',
        409
      );
    }
    try {
      await promisify(execFile)(
        process.execPath,
        [
          '--env-file-if-exists=.env.local',
          'packages/ops/src/sns/book-next-week.mjs',
          String(id),
          revision,
          action,
        ],
        { cwd: projectRoot(), timeout: 480000 }
      );
    } catch {
      const approved = getById(id)?.approval?.state === 'approved';
      return errorResponse(
        approved
          ? '予約結果の照合が必要です。再送せず予約先を確認してください。'
          : '未予約。並行作業・公開PR・重複・素材・認証と計測の記録を確認してください。',
        409
      );
    }
    const after = getById(id);
    if (
      action === 'book'
        ? after?.status !== 'scheduled'
        : after?.approval?.state !== 'rejected'
    )
      return errorResponse('台帳で結果を確認してください。', 409);
    return jsonResponse({ id, action });
  } catch (error) {
    return workspaceError(error);
  }
}
