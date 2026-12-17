'use client';
import { Grid } from '@/components/layout-primitives';
import { Children, useRef, useState, type ReactNode } from 'react';
import { Button } from '@stats47/components';

// Reorder the same keyed elements to preserve unsaved reviews and playback positions.
export function ComparisonGrid({
  children,
  pairs,
}: {
  children: ReactNode;
  pairs: number[][];
}) {
  const [byVersion, setByVersion] = useState(false);
  const [latestFirst, setLatestFirst] = useState(false);
  if (!pairs.length)
    return (
      <Grid min="md" lines={false}>
        {children}
      </Grid>
    );
  const items = Children.toArray(children);
  const ordered = latestFirst ? pairs.map(([a, b]) => [b, a]) : pairs;
  const order = byVersion
    ? [...ordered.map((p) => p[0]), ...ordered.map((p) => p[1])]
    : ordered.flat();
  return (
    <>
      <div
        role="group"
        aria-label="比較の並べ方"
        className="mb-3 flex flex-wrap gap-2"
      >
        {['同じ案で新旧比較', '同じ版でA・B比較'].map((label, i) => (
          <Button
            key={label}
            type="button"
            size="sm"
            className="min-h-11"
            variant={byVersion === Boolean(i) ? 'default' : 'outline'}
            aria-pressed={byVersion === Boolean(i)}
            onClick={() => setByVersion(Boolean(i))}
          >
            {label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          className="min-h-11"
          variant="outline"
          onClick={() => setLatestFirst(!latestFirst)}
        >
          {latestFirst ? '原案を先に表示' : '改善版を先に表示'}
        </Button>
      </div>
      <Grid min="md" lines={false} className="max-w-2xl gap-y-6">
        {order.map((i) => items[i])}
      </Grid>
    </>
  );
}

const stops = [
  { label: '冒頭', seconds: 0 },
  { label: '1.3秒', seconds: 1.3 },
  { label: '2.4秒', seconds: 2.4 },
  { label: '5秒', seconds: 5 },
  { label: '7.2秒', seconds: 7.2 },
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
  const [failed, setFailed] = useState(false);
  async function replay() {
    setFailed(false);
    const videos = Array.from(
      container.current?.querySelectorAll('video') ?? []
    );
    try {
      await Promise.all(
        videos.map((video) => {
          video.currentTime = 0;
          return video.play();
        })
      );
    } catch {
      for (const video of videos) video.pause();
      setFailed(true);
    }
  }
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
          {count > 1 && (
            <Button
              type="button"
              size="sm"
              className="min-h-11"
              variant="outline"
              onClick={replay}
            >
              一緒に再生
            </Button>
          )}
          {failed && (
            <span role="status">
              一括再生できません。各動画の再生ボタンをお使いください。
            </span>
          )}
          {stops.map((s) => (
            <Button
              key={s.seconds}
              variant="outline"
              size="sm"
              className="min-h-11"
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
