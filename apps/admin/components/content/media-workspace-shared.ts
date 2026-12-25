import type {
  ImageView,
  ItemView,
  Template,
} from '@stats47/ops/media/workspace.mjs';

export interface WorkspaceData {
  items: ItemView[];
  images: ImageView[];
  templates: (Template & { revision: string })[];
  inventoryUpdatedAt: string | null;
  classificationSummary?: {
    version: number;
    total: number;
    states: Record<string, number>;
    tasks: Record<string, number>;
  };
  inventoryGaps?: { owner: string; reason: string }[];
  webInventoryUpdatedAt?: string | null;
  coverage?: {
    collection: string;
    images: number;
    verified: number;
    missing: number;
    unverified: number;
  }[];
  migration?: { observedAt: string; counts: Record<string, number> } | null;
}
export const STATE_LABELS: Record<string, string> = {
  unchecked: '未確認',
  partial: '確認途中',
  issue: '要改善',
  checked: '確認済み',
  stale: '変更あり・再確認',
};
export const CHANNELS: Record<string, string> = {
  web: 'Web・ブログ',
  note: 'note',
  x: 'X',
  instagram: 'Instagram',
  threads: 'Threads',
  youtube: 'YouTube',
  tiktok: 'TikTok',
};
export async function requestJson(url: string, method: string, body: unknown) {
  const res = await fetch(url, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const value = await res.json();
  if (!res.ok) throw new Error(value.error ?? '保存できませんでした。');
  return value;
}
