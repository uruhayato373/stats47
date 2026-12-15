import Link from 'next/link';
import { PanelCard } from '@/components/admin-ui';
import { Grid, Stack } from '@/components/layout-primitives';
import { ErrorNote } from '@/components/ops/primitives';
import { snsExperiments } from '@/lib/server/sns-experiments';
import { hasError } from '@/lib/server/state-io';

const decision = {
  pending: '審査待ち',
  hold: '保留',
  still: '静止画を採用',
  video: '動画を採用',
  both: '両方を採用',
  retired: '終了',
};

export function SnsExperiments() {
  const trials = snsExperiments();
  if (hasError(trials)) return <ErrorNote error={trials.error} />;
  return (
    <PanelCard
      id="experiments"
      title="同じ問いで静止画と動画を比較"
      description="内部見本。型の採用と投稿の承認は別です。配信操作はありません。"
    >
      <Stack gap="lg">
        <p className="text-sm">
          スマホ幅で答え、単位、出典を確認し、実際のページでも同じ数字を探してください。動画だけで伝わる発見があるか、無音で見比べます。
        </p>
        {trials.map((t) => (
          <section
            key={t.ideaId + t.inputHash}
            className="min-w-0 border-t pt-4"
          >
            <Stack gap="sm">
              <h3 className="font-semibold">
                {t.series.toUpperCase()}　{t.question}　{decision[t.review]}
              </h3>
              <p className="text-sm">{t.note}</p>
              <Grid min="lg" lines={false} className="max-w-3xl">
                {t.variants.map((v) => (
                  <Stack key={v.format} gap="sm">
                    <p className="text-sm font-medium">
                      {v.format === 'still' ? '静止画' : '縦動画・無音'}　
                      {v.sample && '描画 ' + v.sample.seconds + ' 秒'}
                    </p>
                    {!v.sample ? (
                      <p className="text-sm">この版の見本は未生成です。</p>
                    ) : v.format === 'video' ? (
                      <video
                        aria-label={t.question}
                        className="w-full max-w-xs rounded-md"
                        muted
                        controls
                        playsInline
                        preload="metadata"
                        src={v.sample.src}
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.sample.src}
                        className="w-full max-w-xs rounded-md"
                        alt={t.question}
                        width={1080}
                        height={1350}
                        loading="lazy"
                      />
                    )}
                    <p className="text-sm">
                      人の作業{' '}
                      {v.minutes == null ? '未記録' : v.minutes + ' 分'}　
                      {v.results.length === 0 && '投稿の紐付けなし'}
                    </p>
                    {v.results.map((r) => (
                      <p className="text-sm" key={r.id}>
                        <Link href={`/channel/${r.id}`} className="underline">
                          #{r.id}
                        </Link>{' '}
                        {r.platform}（{r.status}）{' '}
                        {r.age == null
                          ? '対象の計測なし'
                          : `公開後 ${r.age} 日経過　再生 ${r.views ?? '—'}　表示 ${r.impressions ?? '—'}　保存 ${r.saves ?? '—'}　共有 ${r.shares ?? '—'}　${r.paired ? '比較候補あり' : '比較保留'}`}
                      </p>
                    ))}
                  </Stack>
                ))}
              </Grid>
              <div className="flex flex-wrap gap-3 text-sm">
                {t.destinations.map((d) => (
                  <a key={d.key} className="underline break-all" href={d.url}>
                    着地先　{d.key}
                  </a>
                ))}
              </div>
              <p className="break-all text-xs text-muted-foreground">
                {t.ideaId}　{t.year}　入力版 {t.inputHash.slice(0, 12)}
              </p>
            </Stack>
          </section>
        ))}
        <p className="text-sm">
          比較候補は同じ媒体・入力版・経過満日数の最新累積です。欠測は「—」。国内の訪問は{' '}
          <Link href="/channel#referrals" className="underline">
            送客の集計
          </Link>{' '}
          で別に確認します。
        </p>
        <p className="break-all text-sm">
          見本の再生成　
          <code>npm run review-sns --workspace stats47-remotion</code>
        </p>
      </Stack>
    </PanelCard>
  );
}
