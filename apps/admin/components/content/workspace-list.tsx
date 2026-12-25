'use client';
import { Button } from '@stats47/components';
import { IMAGE_USES } from '@stats47/ops/media/catalog.mjs';
import {
  CLASSIFICATION_STATES,
  IMAGE_ROLES,
} from '@stats47/ops/media/classification.mjs';
import type { ImageView, ItemView } from '@stats47/ops/media/workspace.mjs';
import { StatusBadge } from '@/components/admin-ui';
import { Section } from '@/components/layout-primitives';
import { originalUrl } from '@/lib/media-template-examples';
import { ActualImage } from './media-image';
import { CHANNELS, STATE_LABELS } from './media-workspace-shared';

const PAGE_SIZE = 36;
/** 絞り込んだ記事・画像の一覧とページ送り。選択の可否 (未保存の確認) は親が決める */
export function WorkspaceList({
  mode,
  rows,
  page,
  onPage,
  onChoose,
}: {
  mode: 'articles' | 'images';
  rows: (ImageView | ItemView)[];
  page: number;
  onPage: (page: number) => void;
  onChoose: (owner: string, image?: string) => void;
}) {
  const pages = Math.ceil(rows.length / PAGE_SIZE),
    slice = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  return (
    <Section
      className="lg:max-h-[75vh] lg:overflow-y-auto"
      title={mode === 'images' ? '画像' : '記事・投稿'}
      count={rows.length}
    >
      <div
        className={
          mode === 'images' ? 'grid gap-3 sm:grid-cols-2' : 'space-y-2'
        }
      >
        {slice.map((row) =>
          mode === 'images' ? (
            <button
              key={row.id}
              className="space-y-2 rounded-md border border-border p-3 text-left hover:border-primary"
              onClick={() => onChoose((row as ImageView).owner, row.id)}
            >
              <ActualImage
                key={originalUrl(row as ImageView)}
                src={originalUrl(row as ImageView)}
                alt={(row as ImageView).file}
                small
              />
              <p className="line-clamp-2 text-sm">
                {(row as ImageView).title}
              </p>
              <p className="break-all text-xs text-muted-foreground">
                {(row as ImageView).file}
              </p>
              <p className="text-xs text-muted-foreground">
                {IMAGE_USES[(row as ImageView).usage]} ·{' '}
                {IMAGE_ROLES[(row as ImageView).classification.role]}
              </p>
              <StatusBadge
                tone={
                  ['recorded', 'confirmed'].includes(
                    (row as ImageView).classification.status
                  )
                    ? 'info'
                    : 'warn'
                }
              >
                {
                  CLASSIFICATION_STATES[
                    (row as ImageView).classification.status
                  ]
                }
              </StatusBadge>
              <StatusBadge
                tone={(row as ImageView).original?.key ? 'good' : 'warn'}
              >
                {(row as ImageView).original?.key
                  ? 'R2参照'
                  : (row as ImageView).original?.provider === 'git'
                    ? 'Git素材'
                    : (row as ImageView).original?.provider === 'inline-svg'
                      ? '本文埋込'
                      : (row as ImageView).original?.url
                        ? 'URL参照'
                        : '未移行・未保全'}
              </StatusBadge>
            </button>
          ) : (
            <button
              key={row.id}
              className="block w-full space-y-2 rounded-md border border-border p-3 text-left hover:border-primary"
              onClick={() => onChoose(row.id)}
            >
              <p className="text-sm font-medium">{row.title}</p>
              <div className="flex flex-wrap gap-2">
                <StatusBadge tone="neutral">
                  {CHANNELS[(row as ItemView).channel] ??
                    (row as ItemView).channel}
                </StatusBadge>
                <StatusBadge
                  tone={
                    (row as ItemView).reviewState === 'checked'
                      ? 'good'
                      : 'warn'
                  }
                >
                  {STATE_LABELS[(row as ItemView).reviewState]}
                </StatusBadge>
              </div>
              <p className="break-all text-xs text-muted-foreground">
                {row.id}
              </p>
            </button>
          )
        )}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          disabled={!page}
          onClick={() => onPage(page - 1)}
        >
          前
        </Button>
        <span className="text-sm">
          {pages ? page + 1 : 0} / {pages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page + 1 >= pages}
          onClick={() => onPage(page + 1)}
        >
          次
        </Button>
      </div>
    </Section>
  );
}
