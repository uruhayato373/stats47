'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  Button,
  buttonVariants,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Input,
  NativeSelect,
  Textarea,
} from '@stats47/components';
import { IMAGE_USES } from '@stats47/ops/media/catalog.mjs';
import {
  CLASSIFICATION_STATES,
  IMAGE_QUEUES,
  IMAGE_ROLES,
  roleForTemplate,
} from '@stats47/ops/media/classification.mjs';
import {
  IMAGE_PURPOSES,
  IMAGE_SELECTIONS,
  selectionAllowed,
} from '@stats47/ops/media/taxonomy.mjs';
import type { ImageView, Template } from '@stats47/ops/media/workspace.mjs';
import { StatusBadge } from '@/components/admin-ui';
import { Section } from '@/components/layout-primitives';
import { candidateUrl, originalUrl } from '@/lib/media-template-examples';
import { ImageAssessment } from './image-assessment';
import { ImageComparison } from './image-comparison';
import { ActualImage } from './media-image';
import { requestJson } from './media-workspace-shared';

/** 画像 1 件の分類・改善方針・候補の確認と採用 */
export function ImageEditor({
  image,
  comparisonImages,
  related,
  onSelect,
  templates,
  onSaved,
  onDirty,
}: {
  image: ImageView;
  comparisonImages: ImageView[];
  related: ImageView[];
  onSelect: (image: ImageView) => void;
  templates: Template[];
  onSaved: () => Promise<void>;
  onDirty: (value: boolean) => void;
}) {
  const [policy, setPolicy] = useState(image.policy),
    [templateId, setTemplateId] = useState(image.templateId),
    [purpose, setPurpose] = useState(image.classification.purpose),
    [selection, setSelection] = useState(image.classification.selection),
    [classificationReason, setClassificationReason] = useState(
      image.record?.classification?.reason ?? ''
    ),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false);
  const [reason, setReason] = useState(''),
    [original, setOriginal] = useState(false),
    [mobile, setMobile] = useState(false),
    [data, setData] = useState(false);
  const [file, setFile] = useState<File | null>(null),
    [evidence, setEvidence] = useState(
      '{"renderer":"","sourceData":"","changes":""}'
    );
  async function perform(fn: () => Promise<unknown>) {
    setBusy(true);
    setMessage('');
    try {
      await fn();
      onDirty(false);
      await onSaved();
      setMessage('保存しました。公開画像は採用だけでは変わりません。');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const old = originalUrl(image),
    candidate = candidateUrl(image);
  const template = templates.find((t) => t.id === templateId);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold">{image.title}</h2>
        <p className="break-all text-sm text-muted-foreground">
          {image.id} · {image.file}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <StatusBadge tone={image.original?.key ? 'good' : 'warn'}>
            {image.original?.key
              ? 'R2参照'
              : image.original?.provider === 'git'
                ? 'Git素材'
                : image.original?.provider === 'site'
                  ? 'サイト配信'
                  : 'R2移行・回収待ち'}
          </StatusBadge>
          <StatusBadge tone="neutral">
            {IMAGE_USES[image.usage] ?? image.usage} ·{' '}
            {image.format || '形式未照合'}
          </StatusBadge>
          <StatusBadge tone={image.original?.sha256 ? 'info' : 'warn'}>
            {image.inventoryStatus === 'verified'
              ? '取得・SHA記録済み'
              : image.original?.sha256
                ? '保存記録あり'
                : '実体未照合'}
          </StatusBadge>
          <StatusBadge tone={image.approved ? 'good' : 'neutral'}>
            {image.approved
              ? '候補を採用済み'
              : image.candidate
                ? '候補あり'
                : '候補未登録'}
          </StatusBadge>
        </div>
      </div>
      <Section title="分類と次の作業">
        <div className="flex flex-wrap gap-2">
          <StatusBadge
            tone={
              ['confirmed', 'recorded'].includes(image.classification.status)
                ? 'info'
                : 'warn'
            }
          >
            {CLASSIFICATION_STATES[image.classification.status]}
          </StatusBadge>
          <StatusBadge tone="neutral">
            役割: {IMAGE_ROLES[image.classification.role]}
          </StatusBadge>
          <StatusBadge tone="neutral">
            型: {templates.find((t) => t.id === image.templateId)?.label}
          </StatusBadge>
          <StatusBadge tone="neutral">
            目的: {IMAGE_PURPOSES[image.classification.purpose]}
          </StatusBadge>
          <StatusBadge tone="neutral">
            構成: {IMAGE_SELECTIONS[image.classification.selection]}
          </StatusBadge>
          {image.tasks.map((task) => (
            <StatusBadge key={task} tone="neutral">
              {IMAGE_QUEUES[task]}
            </StatusBadge>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {image.classification.reason}
        </p>
        {image.classification.updatedAt && (
          <p className="text-xs text-muted-foreground">
            分類の確認日: {image.classification.updatedAt}
          </p>
        )}
        {!!image.record?.classificationHistory?.length && (
          <Collapsible className="text-sm">
            <CollapsibleTrigger className="cursor-pointer text-left">
              過去の分類 {image.record.classificationHistory.length}件
            </CollapsibleTrigger>
<CollapsibleContent>
            {image.record.classificationHistory.map((entry, index) => (
              <p key={index}>
                {entry.updatedAt} · {entry.templateId} · {entry.reason}
              </p>
            ))}
          </CollapsibleContent>
</Collapsible>
        )}
        {image.coverWorkflow && (
          <p className="mt-2 text-sm">
            制作ID: {image.coverWorkflow.id} · 方針:{' '}
            {image.coverWorkflow.policyId ?? '要確認'}
            。候補・採用・公開状態はカバー制作台帳で確認できます。
          </p>
        )}
      </Section>
      <Section title="使用先・元データ・生成元">
        <div className="space-y-3 text-sm">
          {image.pageUrl && (
            <a
              className="text-primary underline"
              href={image.pageUrl}
              target="_blank"
              rel="noreferrer"
            >
              使用ページ・投稿を開く
            </a>
          )}
          <p className="break-all text-xs text-muted-foreground">
            原本:{' '}
            {image.original?.key ??
              image.original?.path ??
              image.original?.url ??
              '所在未確認'}
          </p>
          {image.missingReason && (
            <p className="text-muted-foreground">{image.missingReason}</p>
          )}
          {image.occurrences?.map((use, index) => (
            <p key={index}>
              本文 {use.line}行目 · {use.heading || '導入'} ·{' '}
              {use.alt || '説明なし'}
            </p>
          ))}
          {!!related.length && (
            <div>
              <p>同じ原本の使用先（{related.length}件）</p>
              <ul className="space-y-1">
                {related.map((row) => (
                  <li key={row.id}>
                    <button
                      className="text-left text-primary underline"
                      onClick={() => onSelect(row)}
                    >
                      {row.title} · {IMAGE_USES[row.usage] ?? row.usage}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {image.generation && (
            <div className="break-all text-xs text-muted-foreground">
              <p>生成方式: {image.generation.generator}</p>
              <p>生成コード: {image.generation.renderer ?? '未記録'}</p>
              {image.generation.rendererHash && (
                <p>コードの記録SHA: {image.generation.rendererHash}</p>
              )}
              {image.generation.inputHash && (
                <p>入力の記録SHA: {image.generation.inputHash}</p>
              )}
            </div>
          )}
          {image.sourceLinks?.map((source, index) => (
            <div key={index}>
              <p>{source.relationship}</p>
              {source.url ? (
                <a
                  className="break-all text-primary underline"
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {source.label}
                </a>
              ) : (
                <p className="break-all">{source.label}</p>
              )}
            </div>
          ))}
          {!!image.missingInputs?.length && (
            <p className="break-all text-muted-foreground">
              未取得の入力: {image.missingInputs.join('、')}
            </p>
          )}
        </div>
      </Section>
      <div className="grid gap-4 sm:grid-cols-2">
        <Section title="現在の画像">
          <ActualImage key={old} src={old} alt="現在の画像" />
          {old && (
            <div className="flex flex-wrap gap-3">
              <a
                href={old}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-primary underline"
              >
                原寸を開く
              </a>
              {image.kind !== 'cover' &&
                image.original?.provider !== 'external' && (
                  <a
                    className="text-xs text-primary underline"
                    href={'/api/media-library/' + image.id + '/file?download=1'}
                  >
                    原本ファイルを保存
                  </a>
                )}
            </div>
          )}
        </Section>
        <Section title="改善候補">
          <ActualImage key={candidate} src={candidate} alt="改善候補" />
          {candidate && (
            <a
              href={candidate}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-primary underline"
            >
              原寸を開く
            </a>
          )}
        </Section>
      </div>
      <Section title="スマホ幅320pxで比較">
        <div className="flex flex-wrap gap-4">
          <div className="w-[320px] max-w-full shrink-0">
            <ActualImage key={old} src={old} alt="現在の画像・320px" />
          </div>
          <div className="w-[320px] max-w-full shrink-0">
            <ActualImage
              key={candidate}
              src={candidate}
              alt="候補画像・320px"
            />
          </div>
        </div>
      </Section>
      {image.kind === 'cover' ? (
        <Link href={image.coverManagement ?? '/channel/note/covers'} className={buttonVariants()}>
            カバーの制作・採用画面を開く
          </Link>
      ) : (
        <>
          <label className="block space-y-2 text-sm">
            <span>図・画像の型（確認して割り当てる）</span>
            <NativeSelect
              value={templateId}
              aria-label="図・画像の型（確認して割り当てる）"
              onChange={(e) => {
                setTemplateId(e.target.value);
                onDirty(true);
              }}
            >
              <option value="unclassified" disabled>
                型を選択してください
              </option>
              {templates
                .filter((t) => !['unclassified', 'note-cover'].includes(t.id))
                .map((t) => (
                  <option value={t.id} key={t.id}>
                    {t.label} · v{t.version}
                  </option>
                ))}
            </NativeSelect>
          </label>
          <p className="text-sm">
            選択した型の役割: {IMAGE_ROLES[roleForTemplate(templateId)]}
          </p>
          <p className="text-sm text-muted-foreground">
            棒の長さで比較する画像は棒グラフ、行と列で数値を読む画像はテーブルです。ランキングは目的として記録します。
          </p>
          <label className="block space-y-2 text-sm">
            <span>伝える目的</span>
            <NativeSelect
              aria-label="伝える目的"
              value={purpose}
              onChange={(e) => {
                setPurpose(e.target.value);
                if (!selectionAllowed(e.target.value, selection))
                  setSelection('undecided');
                onDirty(true);
              }}
            >
              {Object.entries(IMAGE_PURPOSES).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </label>
          <label className="block space-y-2 text-sm">
            <span>掲載範囲・構成</span>
            <NativeSelect
              aria-label="掲載範囲・構成"
              value={selection}
              onChange={(e) => {
                setSelection(e.target.value);
                onDirty(true);
              }}
            >
              {Object.entries(IMAGE_SELECTIONS)
                .filter(([id]) => selectionAllowed(purpose, id))
                .map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
            </NativeSelect>
          </label>
          <label className="block space-y-2 text-sm">
            <span>分類を確認した根拠</span>
            <Textarea
              rows={2}
              value={classificationReason}
              placeholder="実画像で確認した内容、または一致を確認した生成記録を記入"
              onChange={(e) => {
                setClassificationReason(e.target.value);
                onDirty(true);
              }}
            />
          </label>
          <p className="text-sm text-muted-foreground">{template?.policy}</p>
          <label className="block space-y-2 text-sm">
            <span>この画像の改善方針</span>
            <Textarea
              rows={4}
              value={policy}
              onChange={(e) => {
                setPolicy(e.target.value);
                onDirty(true);
              }}
            />
          </label>
          <Button
            disabled={busy}
            onClick={() =>
              perform(() =>
                requestJson('/api/media-library/' + image.id, 'PATCH', {
                  action: 'plan',
                  revision: image.revision,
                  templateId,
                  policy,
                  role: roleForTemplate(templateId),
                  reason: classificationReason,
                  purpose,
                  selection,
                })
              )
            }
          >
            分類と改善方針を確認して保存
          </Button>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() =>
              perform(() =>
                requestJson('/api/media-library/' + image.id, 'PATCH', {
                  action: 'policy',
                  revision: image.revision,
                  policy,
                })
              )
            }
          >
            改善方針だけ保存（分類は変更しない）
          </Button>
          {!image.previewOnly && (
            <ImageComparison
              image={image}
              images={comparisonImages}
              busy={busy}
              onDirty={() => onDirty(true)}
              onSave={(comparison) =>
                perform(() =>
                  requestJson('/api/media-library/' + image.id, 'PATCH', {
                    action: 'comparison',
                    revision: image.revision,
                    comparison,
                  })
                )
              }
            />
          )}
          <ImageAssessment
            image={image}
            busy={busy}
            onDirty={() => onDirty(true)}
            onSave={(review) =>
              perform(() =>
                requestJson('/api/media-library/' + image.id, 'PATCH', {
                  action: 'assess',
                  revision: image.revision,
                  review,
                })
              )
            }
          />
          <Section title="元データ・生成条件">
            <p className="text-sm">
              {image.inputFiles.length
                ? '保存一覧に入力候補があります。値・単位の妥当性と再生成の成功は別途確認します。'
                : '固定入力の保全は未確認です。完成画像だけでは再生成を保証できません。'}
            </p>
            <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
              {image.inputFiles.map((f) => (
                <li key={f.name} className="break-all">
                  <a
                    className="text-primary underline"
                    href={
                      '/api/media-library/' +
                      image.id +
                      '/inputs?name=' +
                      encodeURIComponent(f.name)
                    }
                  >
                    {f.name}
                  </a>{' '}
                  · {f.sha256.slice(0, 12)}
                  {' · '}
                  {f.role ?? '入力候補'}
                  {f.state === 'observed-current'
                    ? '（今回取得。生成当時との一致は未照合）'
                    : ''}
                </li>
              ))}
            </ul>
            <a href={'/api/media-library/' + image.id + '/request'} className={buttonVariants({ variant: "outline" })}>
                制作仕様をダウンロード
              </a>
          </Section>
          <Section title="改善候補をR2へ保存">
            <p className="text-sm text-muted-foreground">
              PNG・JPEG・WebP・SVGと、使用したrenderer・元データ・変更点を登録します。SVGは安全なプレビューへ変換して表示します。
            </p>
            <Input
              aria-label="改善候補の画像"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <Textarea
              aria-label="生成根拠JSON"
              rows={4}
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
            />
            <Button
              disabled={busy || !file}
              onClick={() =>
                perform(async () => {
                  const form = new FormData();
                  form.set('file', file!);
                  form.set('revision', image.revision);
                  form.set('evidence', evidence);
                  const res = await fetch(
                    '/api/media-library/' + image.id + '/candidate',
                    { method: 'POST', body: form }
                  );
                  const result = await res.json();
                  if (!res.ok) throw new Error(result.error);
                })
              }
            >
              候補画像を保存
            </Button>
          </Section>
          {image.candidate && (
            <Section title="候補の確認・採用">
              {!image.candidateMatches && (
                <p className="text-sm text-muted-foreground">
                  入力・方針が変更されたため、この候補は採用できません。現在の制作仕様で新しい候補を登録してください。
                </p>
              )}
              <div className="flex flex-wrap gap-4 text-sm">
                <label>
                  <input
                    type="checkbox"
                    checked={original}
                    onChange={(e) => setOriginal(e.target.checked)}
                  />{' '}
                  原寸を確認
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={mobile}
                    onChange={(e) => setMobile(e.target.checked)}
                  />{' '}
                  320pxで読める
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={data}
                    onChange={(e) => setData(e.target.checked)}
                  />{' '}
                  数値・年・単位を照合
                </label>
              </div>
              <Textarea
                aria-label="画像の確認理由"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="確認した点・修正が必要な点"
              />
              <div className="flex flex-wrap gap-2">
                {(['pass', 'needs-revision'] as const).map((status) => (
                  <Button
                    key={status}
                    variant={status === 'pass' ? 'default' : 'outline'}
                    disabled={
                      busy ||
                      !reason.trim() ||
                      !image.candidateMatches ||
                      (status === 'pass' && !(original && mobile && data))
                    }
                    onClick={() =>
                      perform(() =>
                        requestJson('/api/media-library/' + image.id, 'PATCH', {
                          action: 'review',
                          revision: image.revision,
                          candidateId: image.candidate!.id,
                          review: { status, reason, original, mobile, data },
                        })
                      )
                    }
                  >
                    {status === 'pass' ? 'この候補を採用' : '修正を依頼'}
                  </Button>
                ))}
                <a href={
                      '/api/media-library/' +
                      image.id +
                      '/file?revision=' +
                      image.candidate.id +
                      '&input=1'
                    } className={buttonVariants({ variant: "outline" })}>
                    保存した生成根拠
                  </a>
              </div>
            </Section>
          )}
          {!!image.record?.revisions.length && (
            <Collapsible>
              <CollapsibleTrigger className="cursor-pointer text-sm text-left">
                候補の履歴（{image.record.revisions.length}版）
              </CollapsibleTrigger>
<CollapsibleContent>
              <ul className="space-y-2 py-3 text-sm">
                {image.record.revisions.map((r) => (
                  <li key={r.id}>
                    <a
                      className="text-primary underline"
                      target="_blank"
                      rel="noreferrer"
                      href={
                        '/api/media-library/' +
                        image.id +
                        '/file?revision=' +
                        r.id
                      }
                    >
                      {r.createdAt} · {r.width}×{r.height}
                    </a>{' '}
                    · {r.review?.reason ?? '未確認'}
                  </li>
                ))}
              </ul>
            </CollapsibleContent>
</Collapsible>
          )}
        </>
      )}
      <p role="status" className="text-sm">
        {message}
      </p>
    </div>
  );
}
