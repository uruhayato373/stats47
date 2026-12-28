'use client';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button, NativeSelect, Textarea } from '@stats47/components';
import type {
  CheckName,
  CheckState,
  ImageView,
  ItemView,
  Review,
} from '@stats47/ops/media/workspace.mjs';
import { StatusBadge, TableFrame } from '@/components/admin-ui';
import { Section } from '@/components/layout-primitives';
import { originalUrl } from '@/lib/media-template-examples';
import { ActualImage } from './media-image';
import {
  requestJson,
  STATE_LABELS,
  type WorkspaceData,
} from './media-workspace-shared';

const CHECK_LABELS: Record<CheckName, string> = {
  data: 'データ・出典の一致',
  images: '画像の読みやすさ',
  placement: '画像の配置',
  intro: '導入・読者への説明',
  sources: '出典の表示',
  links: 'リンク・関連記事・マガジン',
};
/** 記事・投稿 1 件の改善方針と確認結果の編集 */
export function ArticleEditor({
  item,
  images,
  onSaved,
  onImage,
  onDirty,
}: {
  item: ItemView;
  images: ImageView[];
  onSaved: (data: WorkspaceData) => void;
  onImage: (id: string) => void;
  onDirty: (value: boolean) => void;
}) {
  const [review, setReview] = useState<Review>({
    priority: item.review.priority,
    policy: item.review.policy,
    checks: { ...item.review.checks },
    imageInventory: item.review.imageInventory ?? 'unverified',
    inventoryReason: item.review.inventoryReason ?? '',
  });
  const [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [body, setBody] = useState<{
      body: string;
      verified: boolean;
      reason?: string;
      error?: string;
    } | null>(null),
    [showBody, setShowBody] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/content-quality/body?owner=' + encodeURIComponent(item.id), {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then(setBody)
      .catch((e) => {
        if (e.name !== 'AbortError')
          setBody({
            body: '',
            verified: false,
            error: '本文を取得できません。',
          });
      });
    return () => controller.abort();
  }, [item.id, item.basis]);
  const change = (next: Review) => {
    setReview(next);
    onDirty(true);
  };
  async function save() {
    setBusy(true);
    setMessage('');
    try {
      const data = await requestJson('/api/content-quality', 'PATCH', {
        id: item.id,
        revision: item.revision,
        review,
      });
      onDirty(false);
      onSaved(data);
      setMessage('改善方針と確認結果を保存しました。');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold">{item.title}</h2>
        <p className="break-all text-xs text-muted-foreground">{item.id}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <StatusBadge tone={item.reviewState === 'checked' ? 'good' : 'warn'}>
            {STATE_LABELS[item.reviewState]}
          </StatusBadge>
          <StatusBadge tone={item.bodySaved ? 'neutral' : 'warn'}>
            {item.bodySaved ? '本文保存記録あり' : '本文未回収'}
          </StatusBadge>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-primary underline"
            >
              公開ページ
            </a>
          )}
        </div>
      </div>
      {item.stale && (
        <p role="status" className="text-sm text-muted-foreground">
          前回確認後に本文・画像などが変わっています。各項目を確認し直して保存してください。
        </p>
      )}
      <label className="block space-y-2">
        <span className="text-sm font-medium">優先度</span>
        <NativeSelect
          value={review.priority}
          onChange={(e) =>
            change({
              ...review,
              priority: e.target.value as Review['priority'],
            })
          }
        >
          <option value="high">高</option>
          <option value="normal">通常</option>
          <option value="low">低</option>
        </NativeSelect>
      </label>
      <label className="block space-y-2">
        <span className="text-sm font-medium">改善方針・具体的な修正内容</span>
        <Textarea
          rows={6}
          value={review.policy}
          placeholder="どの図を、どのように変えるか。配置・導入・出典・導線の修正も記録できます。"
          onChange={(e) => change({ ...review, policy: e.target.value })}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(CHECK_LABELS) as CheckName[]).map((check) => (
          <label key={check} className="space-y-1 text-sm">
            <span>{CHECK_LABELS[check]}</span>
            <NativeSelect
              aria-label={CHECK_LABELS[check]}
              value={review.checks[check]}
              onChange={(e) =>
                change({
                  ...review,
                  checks: {
                    ...review.checks,
                    [check]: e.target.value as CheckState,
                  },
                })
              }
            >
              <option value="unchecked">未確認</option>
              <option value="issue">要改善</option>
              <option value="pass">確認済み</option>
              <option value="na">対象外</option>
            </NativeSelect>
          </label>
        ))}
      </div>
      {item.id.startsWith('sns/') && item.assetCount === 0 && (
        <div className="space-y-2 text-sm">
          <label>
            素材一覧の確認
            <NativeSelect
              value={review.imageInventory}
              onChange={(e) =>
                change({
                  ...review,
                  imageInventory: e.target.value as Review['imageInventory'],
                })
              }
            >
              <option value="unverified">未確認・回収待ち</option>
              <option value="no-assets">画像・動画なしの投稿と確認</option>
            </NativeSelect>
          </label>
          <Textarea
            aria-label="素材なしと判断した根拠"
            value={review.inventoryReason}
            onChange={(e) =>
              change({ ...review, inventoryReason: e.target.value })
            }
            placeholder="公開投稿などで確認した根拠"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={save} disabled={busy}>
          {busy ? '保存中…' : '改善方針・確認結果を保存'}
        </Button>
        <p role="status" className="text-sm">
          {message}
        </p>
      </div>
      <Section title="使用画像" count={images.length}>
        <div className="grid gap-4 sm:grid-cols-2">
          {images.map((image) => (
            <button
              type="button"
              key={image.id}
              className="space-y-2 rounded-md border border-border p-3 text-left hover:border-primary"
              onClick={() => onImage(image.id)}
            >
              <ActualImage
                key={originalUrl(image)}
                src={originalUrl(image)}
                alt={image.file}
                small
              />
              <div className="break-all text-sm">
                {image.kind === 'cover' ? 'カバー' : image.file}
              </div>
              <StatusBadge tone={image.original?.key ? 'good' : 'warn'}>
                {image.original?.key ? 'R2保存' : '未移行・未保全'}
              </StatusBadge>
            </button>
          ))}
        </div>
        {!images.some((i) => i.kind !== 'cover') && (
          <p className="mt-2 text-sm text-muted-foreground">
            本文画像の一覧が未取得、または本文に画像がありません。未取得を「画像なし」と判定しません。
          </p>
        )}
      </Section>
      <Section title="本文・配置を確認する">
        <Button variant="outline" onClick={() => setShowBody(!showBody)}>
          {showBody ? '本文を閉じる' : '本文を表示'}
        </Button>
        {showBody && (
          <div className="mt-4 space-y-4">
            {!body && <p>本文を取得しています…</p>}
            {(body?.error || body?.reason) && (
              <p className="text-sm text-muted-foreground">
                {body.error ?? body.reason}
              </p>
            )}
            {body?.body && (
              <div className="mx-auto max-w-[390px] space-y-4 break-words text-sm leading-7">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  skipHtml
                  components={{
                    img: ({ src, alt }) => {
                      const clean = String(src ?? '').replace(/^\.\//, '');
                      const im = images.find((i) => i.file === clean);
                      return (
                        <ActualImage
                          src={im ? originalUrl(im) : null}
                          alt={alt ?? clean}
                        />
                      );
                    },
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline"
                      >
                        {children}
                      </a>
                    ),
                    h2: ({ children }) => (
                      <h2 className="mt-6 text-lg font-semibold">{children}</h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="mt-4 font-semibold">{children}</h3>
                    ),
                    table: ({ children }) => (
                      <TableFrame>{children}</TableFrame>
                    ),
                  }}
                >
                  {body.body}
                </ReactMarkdown>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              保存原稿のプレビューです。公開後のnoteカード表示・配置は公開ページでも確認します。
            </p>
          </div>
        )}
      </Section>
    </div>
  );
}
