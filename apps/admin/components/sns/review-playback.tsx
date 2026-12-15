'use client';
import { useRef, type ReactNode } from 'react';
import { Button } from '@stats47/components';

const stops = [
  { label: '冒頭', seconds: 0 },
  { label: '1.3秒', seconds: 1.3 },
  { label: '5秒', seconds: 5 },
  { label: '結末', seconds: 9.5 },
];

export function ReviewPlayback({
  children,
  count,
}: {
  children: ReactNode;
  count: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  function seek(seconds: number) {
    for (const video of container.current?.querySelectorAll('video') ?? []) {
      video.pause();
      video.currentTime = seconds;
    }
  }
  return (
    <div ref={container} className="min-w-0">
      {count > 0 && (
        <div
          role="group"
          aria-label="動画の比較位置"
          className="mb-3 flex flex-wrap items-center gap-2 text-sm"
        >
          <span>{count > 1 ? '動画をまとめて一時停止' : '動画を一時停止'}</span>
          {stops.map((s) => (
            <Button
              key={s.seconds}
              variant="outline"
              size="sm"
              type="button"
              onClick={() => seek(s.seconds)}
            >
              {s.label}
            </Button>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
