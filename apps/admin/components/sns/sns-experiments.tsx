import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@stats47/components';
import { SnsPilot } from './sns-pilot';
import { judgments } from '@/lib/sns-assessment';
import { ReviewPlayback, ComparisonGrid } from './review-playback';
import { AssessmentForm } from './assessment-form';
import Link from 'next/link';
import { PanelCard } from '@/components/admin-ui';
import { Stack } from '@/components/layout-primitives';
import { ErrorNote } from '@/components/ops/primitives';
import { snsExperiments } from '@/lib/server/sns-experiments';
import { hasError } from '@/lib/server/state-io';

const decision = {
  pending: '型の採用は未決定',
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
      className="scroll-mt-14"
      title="Xの地図・Instagramの順位動画と見出し比較"
      description="内部見本。型の採用と投稿の承認は別です。配信操作はありません。"
    >
      <Stack gap="lg">
        <p className="text-sm">
          最初の４題は原案と改善版を比較できます。新旧では図と見出しを変更しました。見出しの違いだけを見るには「同じ版でA・B比較」を選んでください。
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
          <Link href="/channel#impact" className="underline">
            投稿ごとの反応・流入・広告収益
          </Link>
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
        <SnsPilot trials={trials} />
        {trials.map((t) => (
          <section
            id={'trial-' + t.ideaId + '-' + t.inputHash.slice(0, 12)}
            key={t.ideaId + t.inputHash}
            className="min-w-0 scroll-mt-14 border-t pt-4"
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
              {t.guide && (
                <div className="grid min-w-0 gap-2 text-sm">
                  <p>
                    <strong>
                      {t.channel === 'x'
                        ? 'Xの画像に添えるリンク'
                        : 'Instagramのプロフィールから'}
                      　
                    </strong>
                    {t.guide}
                  </p>
                  <Collapsible>
                    <CollapsibleTrigger className="cursor-pointer py-3 underline">
                      誘導と計測の確認（国内28日）
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <p>
                        {t.channel === 'x'
                          ? '案別のリンク。共有・再利用を含むリンク全体の数字です。'
                          : '題材別に共用するリンク。各リールへの配分はしません。'}{' '}
                        計測URLは設計の確認用です。実際のページは下の「着地先」で確認できます。
                      </p>
                      {t.links.map((link) => (
                        <div key={link.url} className="mt-3">
                          <p>
                            <strong>{link.label}</strong>　{link.status}
                          </p>
                          <code className="block whitespace-normal break-all text-xs">
                            {link.url}
                          </code>
                          {link.metrics && (
                            <p>
                              訪問 {link.metrics.sessions}　うち関与あり{' '}
                              {link.metrics.engaged}　PV {link.metrics.views}
                            </p>
                          )}
                        </div>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                </div>
              )}
              <ReviewPlayback
                count={
                  t.variants.filter((v) => v.format === 'video' && v.sample)
                    .length
                }
              >
                <ComparisonGrid
                  pairs={t.variants.flatMap((v, i) => {
                    const next = t.variants.findIndex(
                      (other) => other.revisionOf === v.id
                    );
                    return next < 0 ? [] : [[i, next]];
                  })}
                >
                  {t.variants.map((v) => (
                    <Stack key={v.id} gap="sm">
                      <p className="text-sm font-medium">
                        {v.revisionOf
                          ? '改善版　'
                          : t.variants.some(
                                (other) => other.revisionOf === v.id
                              )
                            ? '原案　'
                            : ''}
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
                      {v.critique && (
                        <p className="max-w-xs text-sm leading-relaxed">
                          <strong>講評と変更点　</strong>
                          {v.critique}
                        </p>
                      )}
                      {v.assessment && !v.stale && (
                        <p className="max-w-xs text-sm leading-relaxed">
                          <strong>
                            審査　{judgments[v.assessment.result]}　
                          </strong>
                          {v.assessment.reason}
                        </p>
                      )}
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
                </ComparisonGrid>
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
