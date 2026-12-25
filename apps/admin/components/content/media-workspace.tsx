'use client';
import {
  IMAGE_PURPOSES,
  IMAGE_SELECTIONS,
  selectionAllowed,
} from '@stats47/ops/media/taxonomy.mjs';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArticleEditor } from './article-editor';
import { ImageEditor } from './image-editor';
import { MediaWorkspaceNav } from './media-workspace-nav';
import {
  CHANNELS,
  STATE_LABELS,
  type WorkspaceData,
} from './media-workspace-shared';
import { WorkspaceList } from './workspace-list';
import { IMAGE_USES } from '@stats47/ops/media/catalog.mjs';
import { IMAGE_ROLES, IMAGE_QUEUES } from '@stats47/ops/media/classification.mjs';
import { PanelCard, StatCard } from '@/components/admin-ui';
import { Section } from '@/components/layout-primitives';
import { Button, Input, NativeSelect, Collapsible, CollapsibleContent, CollapsibleTrigger } from '@stats47/components';
import type { ImageView } from '@stats47/ops/media/workspace.mjs';

/** 一覧・絞り込み・未保存の確認をまとめる。編集の中身は article-editor と image-editor が持つ */
export function MediaWorkspace({
  initial,
  mode,
  initialOwner = '',
  initialImage = '',
  initialChannel = '',
  initialUsage = '',
  initialFormat = '',
  initialCollection = '',
  initialQuery = '',
  initialTemplate = '',
  initialQueue = '',
  initialRole = '',
  initialPurpose = '',
  initialSelection = '',
}: {
  initial: WorkspaceData;
  mode: 'articles' | 'images';
  initialOwner?: string;
  initialImage?: string;
  initialChannel?: string;
  initialUsage?: string;
  initialFormat?: string;
  initialCollection?: string;
  initialQuery?: string;
  initialTemplate?: string;
  initialQueue?: string;
  initialRole?: string;
  initialPurpose?: string;
  initialSelection?: string;
}) {
  const [data, setData] = useState(initial),
    [q, setQ] = useState(initialQuery),
    [channel, setChannel] = useState(initialChannel),
    [storage, setStorage] = useState(''),
    [state, setState] = useState(''),
    [template, setTemplate] = useState(
      initialTemplate === 'unclassified' ? '' : initialTemplate
    ),
    [queue, setQueue] = useState(
      initialTemplate === 'unclassified' ? 'classification' : initialQueue
    ),
    [role, setRole] = useState(initialRole),
    [purpose, setPurpose] = useState(initialPurpose),
    [selection, setSelection] = useState(initialSelection),
    [usage, setUsage] = useState(initialUsage),
    [format, setFormat] = useState(initialFormat),
    [collection, setCollection] = useState(initialCollection),
    [ownerFilter, setOwnerFilter] = useState(initialOwner),
    [page, setPage] = useState(0);
  const [owner, setOwner] = useState(
      initialOwner ||
        initial.images.find((i) => i.id === initialImage)?.owner ||
        ''
    ),
    [imageId, setImageId] = useState(initialImage),
    [dirty, setDirty] = useState(false),
    [error, setError] = useState('');
  const [detail, setDetail] = useState<ImageView | null>(null);
  useEffect(() => {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries({
      channel,
      usage,
      format,
      collection,
      owner: ownerFilter,
      template,
      queue,
      role,
      purpose,
      selection,
      q,
    })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, '', url);
  }, [
    channel,
    usage,
    format,
    collection,
    ownerFilter,
    template,
    queue,
    role,
    purpose,
    selection,
    q,
  ]);
  useEffect(() => {
    const controller = new AbortController();
    setDetail(null);
    if (imageId)
      fetch('/api/media-library/' + encodeURIComponent(imageId), {
        signal: controller.signal,
      })
        .then(async (res) => {
          const value = await res.json();
          if (!res.ok) throw Error(value.error);
          return value;
        })
        .then(setDetail)
        .catch((e) => {
          if (e.name !== 'AbortError') setError(e.message);
        });
    return () => controller.abort();
  }, [imageId, data]);
  useEffect(() => {
    const listener = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', listener);
    return () => window.removeEventListener('beforeunload', listener);
  }, [dirty]);
  const reload = async () => {
    const res = await fetch('/api/content-quality');
    const value = await res.json();
    if (!res.ok) throw new Error(value.error);
    setData(value);
  };
  const choose = (nextOwner: string, nextImage = '') => {
    if (dirty && !window.confirm('未保存の変更を破棄して移動しますか？'))
      return;
    setDirty(false);
    setOwner(nextOwner);
    setImageId(nextImage);
    const url = new URL(window.location.href);
    if (nextImage) url.searchParams.set('image', nextImage);
    else url.searchParams.delete('image');
    window.history.replaceState(null, '', url);
  };
  const filtered = useMemo(
    () =>
      data.items.filter(
        (i) =>
          (!channel || i.channel === channel) &&
          (!state || i.reviewState === state) &&
          (mode === 'images' ||
            !q ||
            (i.title + ' ' + i.id + ' ' + i.category + ' ' + i.review.policy)
              .toLowerCase()
              .includes(q.toLowerCase()))
      ),
    [data.items, channel, state, q, mode]
  );
  const filteredIds = new Set(filtered.map((i) => i.id));
  const images = data.images.filter(
    (i) =>
      filteredIds.has(i.owner) &&
      (!q ||
        [i.id, i.file, i.title, i.owner, i.category, i.policy]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase())) &&
      (!template || i.templateId === template) &&
      (!queue || i.tasks.includes(queue)) &&
      (!role || i.classification.role === role) &&
      (!purpose || i.classification.purpose === purpose) &&
      (!selection || i.classification.selection === selection) &&
      (!usage || i.usage === usage) &&
      (!format || i.format === format) &&
      (!collection || i.collection === collection) &&
      (!storage ||
        (storage === 'r2'
          ? !!i.original?.key
          : storage === 'candidate'
            ? !!i.candidate
            : !i.original?.key)) &&
      (!ownerFilter || mode !== 'images' || i.owner === ownerFilter)
  );
  const selected = data.items.find((i) => i.id === owner),
    image = detail?.id === imageId ? detail : undefined;
  const rows = mode === 'images' ? images : filtered;
  return (
    <div className="space-y-6">
      <MediaWorkspaceNav
        active={mode}
        template={template || image?.templateId}
        owner={owner}
        dirty={dirty}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="記事・投稿・使用先" value={data.items.length} />
        <StatCard label="画像の使用箇所" value={data.images.length} />
        <StatCard
          label="要改善・再確認"
          value={
            data.items.filter((i) => ['issue', 'stale'].includes(i.reviewState))
              .length
          }
        />
      </div>
      <Collapsible className="text-sm text-muted-foreground">
        <CollapsibleTrigger className="cursor-pointer text-left">
          棚卸し範囲・不足を確認する（Web索引:{' '}
          {data.webInventoryUpdatedAt ?? '未取得'}）
        </CollapsibleTrigger>
<CollapsibleContent>
        <p>
          画像の使用箇所を一覧化しています。生成記録の存在は再生成成功を意味しません。未取得・外部参照・素材登録だけの画像も区別して残します。
        </p>
        <ul className="mt-2 space-y-1">
          {data.coverage?.map((row) => (
            <li key={row.collection}>
              {row.collection}: {row.images}件 / SHA記録あり {row.verified}件 /
              未照合 {row.unverified}件 / 取得不可 {row.missing}件
            </li>
          ))}
        </ul>
      </CollapsibleContent>
</Collapsible>
      {mode === 'images' && (
        <Section title="画像の改善キュー">
          <p className="mb-2 text-sm text-muted-foreground">
            全使用箇所から自動集計します。複数の作業がある画像は各キューに含まれます。分類済みは品質確認済みを意味しません。
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={queue ? 'outline' : 'default'}
              onClick={() => {
                setQueue('');
                setPage(0);
              }}
            >
              全画像
            </Button>
            {Object.entries(IMAGE_QUEUES).map(([key, label]) => (
              <Button
                key={key}
                size="sm"
                variant={queue === key ? 'default' : 'outline'}
                onClick={() => {
                  setQueue(key);
                  setPage(0);
                }}
              >
                {label} · {data.classificationSummary?.tasks[key] ?? 0}
              </Button>
            ))}
          </div>
        </Section>
      )}
      {!!data.inventoryGaps?.length && (
        <Collapsible className="text-sm">
          <CollapsibleTrigger className="cursor-pointer font-medium text-left">
            棚卸し待ちの使用先 ·{' '}
            {new Set(data.inventoryGaps.map((g) => g.owner)).size}件
          </CollapsibleTrigger>
<CollapsibleContent className="flex flex-col gap-2">
          <p>
            一覧未取得を「画像なし」と判定しません。本文・素材台帳を回収して索引を更新すると、同じ画像IDの改善キューへ入ります。
          </p>
          <ul className="max-h-64 space-y-2 overflow-y-auto">
            {data.inventoryGaps.map((gap, index) => (
              <li key={gap.owner + index}>
                <Link
                  className="text-primary underline"
                  href={
                    '/channel/quality?owner=' +
                    encodeURIComponent(gap.owner)
                  }
                >
                  {data.items.find((i) => i.id === gap.owner)?.title ??
                    gap.owner}
                </Link>{' '}
                · {gap.reason}
              </li>
            ))}
          </ul>
        </CollapsibleContent>
</Collapsible>
      )}
      {data.migration && (
        <p className="text-sm text-muted-foreground">
          旧SNS画像の移行確認: {data.migration.observedAt} · R2照合済み{' '}
          {data.migration.counts.migrated ?? 0}件 · 元画像未取得{' '}
          {data.migration.counts['source-unavailable'] ?? 0}件 · 内容不一致{' '}
          {data.migration.counts['source-mismatch'] ?? 0}件 · 照合未完了{' '}
          {data.migration.counts.unverified ?? 0}件
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {ownerFilter && (
          <Button
            variant="outline"
            onClick={() => {
              setOwnerFilter('');
              setPage(0);
              const url = new URL(window.location.href);
              url.searchParams.delete('owner');
              window.history.replaceState(null, '', url);
            }}
          >
            この記事への絞り込みを解除
          </Button>
        )}
        <Input
          className="max-w-md"
          aria-label="記事・画像を検索"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          placeholder="タイトル・ID・分類・改善方針で検索"
        />
        <NativeSelect
          aria-label="媒体"
          value={channel}
          onChange={(e) => {
            setChannel(e.target.value);
            setPage(0);
          }}
        >
          <option value="">全媒体</option>
          {Object.entries(CHANNELS).map(([key, label]) => (
            <option value={key} key={key}>
              {label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="確認状況"
          value={state}
          onChange={(e) => {
            setState(e.target.value);
            setPage(0);
          }}
        >
          <option value="">全確認状況</option>
          {Object.entries(STATE_LABELS).map(([key, label]) => (
            <option value={key} key={key}>
              {label}
            </option>
          ))}
        </NativeSelect>
        {mode === 'images' && (
          <>
            <NativeSelect
              aria-label="画像の目的"
              value={purpose}
              onChange={(e) => {
                setPurpose(e.target.value);
                if (
                  e.target.value &&
                  !selectionAllowed(e.target.value, selection)
                )
                  setSelection('');
                setPage(0);
              }}
            >
              <option value="">すべての目的</option>
              {Object.entries(IMAGE_PURPOSES).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              aria-label="画像の構成"
              value={selection}
              onChange={(e) => {
                setSelection(e.target.value);
                if (e.target.value === 'top-bottom') setPurpose('ranking');
                setPage(0);
              }}
            >
              <option value="">すべての構成</option>
              {Object.entries(IMAGE_SELECTIONS)
                .filter(([id]) => !purpose || selectionAllowed(purpose, id))
                .map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
            </NativeSelect>
            <NativeSelect
              aria-label="画像の役割"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(0);
              }}
            >
              <option value="">すべての役割</option>
              {Object.entries(IMAGE_ROLES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              aria-label="画像の用途"
              value={usage}
              onChange={(e) => {
                setUsage(e.target.value);
                setPage(0);
              }}
            >
              <option value="">すべての用途</option>
              {Object.entries(IMAGE_USES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              aria-label="画像形式"
              value={format}
              onChange={(e) => {
                setFormat(e.target.value);
                setPage(0);
              }}
            >
              <option value="">すべての形式</option>
              {/* URL で指定した形式は、該当画像が 0 件 (在庫索引の未取得など) でも選択肢に残して条件を保つ */}
              {[...new Set([...data.images.map((i) => i.format), format].filter(Boolean))]
                .sort()
                .map((f) => (
                  <option key={f} value={f}>
                    {f.toUpperCase()}
                  </option>
                ))}
            </NativeSelect>
            <NativeSelect
              aria-label="既存カタログ"
              value={collection}
              onChange={(e) => {
                setCollection(e.target.value);
                setPage(0);
              }}
            >
              <option value="">すべてのカタログ</option>
              {[
                ...new Set(
                  data.images
                    .map((i) => i.collection)
                    .filter((v): v is string => !!v)
                ),
              ]
                .sort()
                .map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
            </NativeSelect>
          </>
        )}
        {mode === 'images' && (
          <NativeSelect
            aria-label="図の型"
            value={template}
            onChange={(e) => {
              setTemplate(e.target.value);
              setPage(0);
            }}
          >
            <option value="">すべての型</option>
            {data.templates
              .filter((t) => t.id !== 'unclassified')
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
          </NativeSelect>
        )}
        {mode === 'images' && (
          <NativeSelect
            aria-label="画像の保存状況"
            value={storage}
            onChange={(e) => {
              setStorage(e.target.value);
              setPage(0);
            }}
          >
            <option value="">全保存状況</option>
            <option value="r2">R2保存</option>
            <option value="pending">移行・回収待ち</option>
            <option value="candidate">改善候補あり</option>
          </NativeSelect>
        )}
        <Button
          variant="outline"
          onClick={() => reload().catch((e) => setError(e.message))}
        >
          再読込
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
      <p className="text-xs text-muted-foreground">
        画像一覧の取得: {data.inventoryUpdatedAt ?? '未実施'} ·
        R2保存の記録と再生成の成功は別々に確認します。
      </p>
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(260px,2fr)_minmax(340px,3fr)]">
        <WorkspaceList
          mode={mode}
          rows={rows}
          page={page}
          onPage={setPage}
          onChoose={choose}
        />
        <PanelCard
          key={imageId || owner}
          title={image ? '画像の確認・改善' : '記事の確認・改善'}
          className="order-first min-w-0 lg:order-none lg:max-h-[75vh] lg:overflow-y-auto"
        >
          {image ? (
            <div className="space-y-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => choose(image.owner)}
              >
                記事・投稿の方針へ戻る
              </Button>
              <ImageEditor
                key={image.id + ':' + image.revision}
                image={image}
                comparisonImages={data.images}
                related={data.images.filter(
                  (row) =>
                    image.relatedImageIds.includes(row.id) &&
                    row.id !== image.id
                )}
                onSelect={(row) => choose(row.owner, row.id)}
                templates={data.templates}
                onSaved={reload}
                onDirty={setDirty}
              />
            </div>
          ) : imageId ? (
            <p role="status">画像の詳細を読み込んでいます。</p>
          ) : selected ? (
            <ArticleEditor
              key={selected.id + ':' + selected.revision}
              item={selected}
              images={data.images.filter((i) => i.owner === selected.id)}
              onSaved={setData}
              onImage={(id) => choose(selected.id, id)}
              onDirty={setDirty}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              左の項目を選ぶと、実際の画像と改善方針をここで確認・編集できます。
            </p>
          )}
        </PanelCard>
      </div>
    </div>
  );
}
