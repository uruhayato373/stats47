import { expect, it, vi } from 'vitest';
import { POST } from '@/app/api/sns-next-week/route';
vi.mock('@/lib/server/posts-store', () => ({ getById: () => null }));
const input = {
  id: 1250,
  revision: 'e'.repeat(64),
  confirmed: true,
  action: 'book',
};
const request = (data: unknown, origin = 'http://localhost:4747') =>
  POST(
    new Request('http://localhost:4747/api/sns-next-week', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(data),
    })
  );
it('同一接続元で確認した個別IDと版だけを照合し、本文・任意のコマンド・一括操作を受けない', async () => {
  expect((await request(input, 'https://example.com')).status).toBe(403);
  for (const extra of [
    { confirmed: false },
    { revision: 'old' },
    { id: [1, 2] },
    { action: 'publish' },
    { caption: '別の本文' },
    { command: 'run' },
  ]) {
    expect((await request({ ...input, ...extra })).status).toBe(400);
  }
  expect((await request(input)).status).toBe(404);
});
