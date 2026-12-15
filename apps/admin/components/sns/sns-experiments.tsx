import { ReviewPlayback } from './review-playback';
import { AssessmentForm } from './assessment-form';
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
  const variants = trials.flatMap((t) => t.variants);
  const assessed = variants.filter((v) => v.assessment && !v.stale);
  return (
    <PanelCard
      id="experiments"
      title="Xの地図・Instagramの順位動画と見出し比較"
      description="内部見本。型の採用と投稿の承認は別です。配信操作はありません。"
    >
      <Stack gap="lg">
        <p className="text-sm">
          最初の４題は見出しだけを変えた２案です。動画は冒頭1.6秒を無音で比べ、実際のページで同じ数値を確認してください。
        </p>
        <nav aria-label="比較する表現" className="flex flex-wrap gap-3 text-sm">
          {trials.map((t) => (
            <a
              key={t.revision}
              href={'#trial-' + t.ideaId + '-' + t.inputHash.slice(0, 12)}
              className="underline"
            >
              {t.channel
                ? t.question
                : t.series === 'quiz'
                  ? '補助・クイズ'
                  : t.series.toUpperCase()}
            </a>
          ))}
          <a className="underline" href="#shared-assets">
            過去の共有素材
          </a>
          <Link href="/channel#referrals" className="underline">
            訪問とPV
          </Link>
        </nav>
        <p className="text-sm">
          見本 {variants.filter((v) => v.sample).length} / {variants.length}{' '}
          点　評価済み {assessed.length} 点　採用候補{' '}
          {assessed.filter((v) => v.assessment?.result === 'keep').length}{' '}
          点　人の作業時間を記録済み{' '}
          {variants.filter((v) => v.minutes != null).length} 点
        </p>
        {trials.map((t) => (
          <section
            id={'trial-' + t.ideaId + '-' + t.inputHash.slice(0, 12)}
            key={t.ideaId + t.inputHash}
            className="min-w-0 border-t pt-4"
          >
            <Stack gap="sm">
              <h3 className="font-semibold">
                {t.channel === 'x'
                  ? 'X 地図'
                  : t.channel === 'instagram'
                    ? 'Instagram 順位動画'
                    : t.series === 'quiz'
                      ? '補助案・クイズ'
                      : t.series.toUpperCase()}
                　{t.question}　{decision[t.review]}
              </h3>
              <p className="text-sm">{t.note}</p>
              <ReviewPlayback
                count={
                  t.variants.filter((v) => v.format === 'video' && v.sample)
                    .length
                }
              >
                <Grid min="md" lines={false}>
                  {t.variants.map((v) => (
                    <Stack key={v.id} gap="sm">
                      <p className="text-sm font-medium">
                        {v.label}　
                        {v.format === 'still' ? '静止画' : '縦動画・無音'}　
                        {v.sample && '描画 ' + v.sample.seconds + ' 秒'}
                      </p>
                      {v.headline && (
                        <p className="font-semibold">{v.headline}</p>
                      )}
                      {!v.sample ? (
                        <p className="text-sm">この版の見本は未生成です。</p>
                      ) : v.format === 'video' ? (
                        <video
                          aria-label={(v.headline ?? t.question) + v.label}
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
                          alt={(v.headline ?? t.question) + v.label}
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
                      {v.stale && (
                        <p className="text-sm">
                          以前の評価は旧版のため無効です。
                        </p>
                      )}
                      {v.sample && t.review !== 'retired' && (
                        <AssessmentForm
                          key={v.sample.sha256 + v.assessment?.reviewedAt}
                          revision={t.revision}
                          id={v.id}
                          sha256={v.sample.sha256}
                          hold={t.review === 'hold'}
                          previous={v.assessment}
                          minutes={v.minutes}
                        />
                      )}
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
              </ReviewPlayback>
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
