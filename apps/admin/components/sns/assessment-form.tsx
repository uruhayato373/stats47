'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@stats47/components';
import { checks, judgments, type Assessment } from '@/lib/sns-assessment';

export function AssessmentForm({
  revision,
  id,
  sha256,
  minutes,
  hold,
  previous,
}: {
  revision: string;
  id: string;
  sha256: string;
  minutes: number | null;
  hold: boolean;
  previous?: Assessment;
}) {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const current = previous?.sha256 === sha256 ? previous : undefined;
  return (
    <Collapsible className="max-w-xs text-sm">
      <CollapsibleTrigger className="min-h-11 cursor-pointer underline">
        {current
          ? judgments[current.result] + '・評価を編集'
          : previous
            ? '見本変更・再審査'
            : '評価を記録'}
      </CollapsibleTrigger>
      {/* 閉じても書きかけの入力を残す */}
      <CollapsibleContent keepMounted>
      {previous && (
        <p className="my-2 break-words">
          {current ? '前回' : '旧版'}　{previous.reviewedAt.slice(0, 10)}　
          {judgments[previous.result]}　{previous.reason}
        </p>
      )}
      <form
        className="grid gap-2 pt-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setBusy(true);
          setStatus('');
          try {
            const res = await fetch('/api/sns-experiments', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                revision,
                id,
                sha256,
                result: form.get('result'),
                reason: form.get('reason'),
                minutes: form.get('minutes')
                  ? Number(form.get('minutes'))
                  : null,
                checks: form.getAll('checks'),
              }),
            });
            if (!res.ok) {
              setStatus((await res.json()).error);
              return;
            }
            setStatus('保存しました');
            router.refresh();
          } catch {
            setStatus('通信に失敗しました。再読込して確認してください。');
          } finally {
            setBusy(false);
          }
        }}
      >
        {Object.entries(checks).map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              name="checks"
              value={key}
              defaultChecked={current?.checks.some((c) => c === key)}
            />{' '}
            {label}
          </label>
        ))}
        <label>
          評価　
          <select
            name="result"
            className="rounded border p-1"
            defaultValue={current?.result ?? ''}
            required
          >
            <option value="">選択</option>
            {Object.entries(judgments).map(([key, label]) => (
              <option key={key} value={key} disabled={key === 'keep' && hold}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          理由
          <textarea
            className="block w-full rounded border p-2"
            name="reason"
            maxLength={500}
            required
            defaultValue={current?.reason}
          />
        </label>
        <label>
          人の作業分（未計測は空欄）
          <input
            className="w-full rounded border p-1"
            type="number"
            step="any"
            min="0"
            name="minutes"
            defaultValue={minutes ?? ''}
          />
        </label>
        <button className="rounded border p-2 font-medium" disabled={busy}>
          評価を保存
        </button>
        <span role="status">{status}</span>
      </form>
      </CollapsibleContent>
    </Collapsible>
  );
}
