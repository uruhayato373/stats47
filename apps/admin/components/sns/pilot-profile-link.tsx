'use client';

import { useState } from 'react';
import { Button } from '@stats47/components';

export function PilotProfileLink({
  label,
  url,
}: {
  label: string;
  url: string;
}) {
  const [message, setMessage] = useState('');
  return (
    <div className="mt-2 grid min-w-0 gap-2">
      <p>プロフィールのリンク名「{label}」</p>
      <p className="select-all break-all">{url}</p>
      <Button
        type="button"
        variant="outline"
        className="justify-self-start"
        aria-label={label + 'のURLをコピー'}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setMessage('計測用URLをコピーしました');
          } catch {
            setMessage('上のURL全体を選択してコピーしてください');
          }
        }}
      >
        URLをコピー
      </Button>
      <p role="status">{message}</p>
    </div>
  );
}
