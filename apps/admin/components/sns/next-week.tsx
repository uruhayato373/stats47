'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@stats47/components';
import { PanelCard } from '@/components/admin-ui/panel-card';

export type WeekCard = {
  id: number;
  revision: string;
  title: string;
  time: string;
  ig: boolean;
  caption: string;
  note: string;
  parent: number;
  url: string;
  asset: string;
  status: string;
  opening?: string;
};
function Proposal({
  item,
  busy,
  onAction,
}: {
  item: WeekCard;
  busy: boolean;
  onAction: (item: WeekCard, book: boolean) => void;
}) {
  const [opened, setOpened] = useState(false);
  const [visible, setVisible] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const { ig, id, time, caption, title, asset, status } = item;
  return (
    <Collapsible
      className="py-3 text-sm"
      onOpenChange={(open) => {
        if (open) setOpened(true);
      }}
    >
      <CollapsibleTrigger className="w-full cursor-pointer break-words text-left font-medium">
        {time}　{ig ? 'Instagram' : 'X'}　#{id}　{title}　
        <span className="text-muted-foreground">{status}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-3 grid gap-4 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
        {!opened ? null : ig ? (
          <video
            className="w-full rounded-md"
            controls
            preload="metadata"
            src={asset}
            onLoadedMetadata={() => setVisible(true)}
            onError={() => setVisible(false)}
            aria-label={title}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- 台帳の原寸画像を変換せず照合する
          <img
            className="w-full rounded-md"
            alt={title}
            src={asset}
            onLoad={() => setVisible(true)}
            onError={() => setVisible(false)}
          />
        )}
        <div className="min-w-0 space-y-3">
          <p className="text-xs text-muted-foreground">
            {item.opening && `冒頭の比較：${item.opening}　`}
            {item.note}
          </p>
          <p className="whitespace-pre-line break-words [overflow-wrap:anywhere]">
            {caption}
          </p>
          <p className="flex flex-wrap gap-4">
            <Link className="underline" href={'/channel/' + id}>
              投稿台帳
            </Link>
            <Link className="underline" href={'/channel/' + item.parent}>
              元の投稿
            </Link>
            <a
              href={item.url}
              className="underline"
              target="_blank"
              rel="noreferrer"
            >
              掲載する統計表
            </a>
          </p>
          <p>
            自動審査済み　出典・47地域・
            {ig ? '首位交代・動画10秒' : '上位の数値・地図'}
            ・文字の重なり・リンク・保存内容
          </p>
          {status === '承認待ち' && (
            <>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                {ig
                  ? '動画・本文・日時と、プロフィールの「食費」リンクを確認しました'
                  : '地図・本文・日時とリンクを確認しました'}
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={busy || !visible || !confirmed}
                  onClick={() => onAction(item, true)}
                >
                  この1本を承認して予約
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => onAction(item, false)}
                >
                  見送る
                </Button>
              </div>
            </>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
export function NextWeek({
  items,
  count,
  total,
  error,
}: {
  items: WeekCard[];
  count: number;
  total: number;
  error?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  async function decide(item: WeekCard, book: boolean) {
    const target = item.ig
      ? '動画を公開配信用にアップロードし、この1本の予約をGitHubのdevelopに反映します。'
      : '@stats47jp373 のX予約画面に登録します。';
    if (
      busy ||
      !window.confirm(
        '#' +
          item.id +
          ' ' +
          item.title +
          '　' +
          item.time +
          '（日本時間）\n' +
          (book
            ? target + '\nこの内容で承認して予約しますか？'
            : 'この案を見送りますか？')
      )
    )
      return;
    setBusy(true);
    setMessage('処理中です。画面を閉じずにお待ちください。');
    try {
      const res = await fetch('/api/sns-next-week', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id,
          revision: item.revision,
          action: book ? 'book' : 'reject',
          confirmed: true,
        }),
      });
      const data = await res.json();
      setMessage(
        res.ok
          ? '#' + item.id + (book ? ' を予約しました。' : ' を見送りました。')
          : data.error
      );
    } catch {
      setMessage('応答がありません。再送せず台帳と予約先を確認してください。');
    } finally {
      setBusy(false);
      router.refresh();
    }
  }
  return (
    <PanelCard
      id="next-week"
      title="次の7日間の制作・承認"
      action={
        <Link href="/channel#impact" className="text-xs underline">
          選定元の実績
        </Link>
      }
      description="初週の計測後に1回だけ制作。Xは昼と夜に地図、Instagramは夜に家計調査の順位動画を用意します。日本時間で表示しています。"
    >
      {error ? (
        <p role="alert">{error}</p>
      ) : !items.length ? (
        <div className="space-y-2 text-sm">
          <p className="font-medium">
            初週の集計確認　{count} / 21本　　題材候補　{total}件
          </p>
          <p>
            1月3〜13日の朝に確認し、集計と欠測の再確認が終わった翌日から7日分を組みます。制作前の候補や未承認の案は配信しません。
          </p>
          <Link className="underline" href="/ops/mac-schedule">
            朝の実行記録を確認
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm">
            承認待ち {items.filter((i) => i.status === '承認待ち').length}
            本　予約済み {items.filter((i) => i.status === '予約済み').length}
            本　全{items.length}
            本。各行を開き、内容を確認してから個別に選択してください。
          </p>
          <div role="status" className="text-sm font-medium">
            {message}
          </div>
          <div className="divide-y">
            {items.map((item) => (
              <Proposal
                item={item}
                key={item.revision}
                busy={busy}
                onAction={decide}
              />
            ))}
          </div>
        </>
      )}
    </PanelCard>
  );
}
