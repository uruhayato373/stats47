import 'server-only';
import fs from 'node:fs';
import { sha } from '@stats47/ops/media/workspace.mjs';
import type { Assessment } from '../sns-assessment';
import { recordedSnsMetrics } from './post-trace';
import { experimentResults } from '@stats47/ops/sns/lib/experiments.mjs';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import {
  inPilot,
  periods,
  sampleFor,
} from '../../../../packages/ops/src/sns/lib/x-pilot.mjs';
import { inspectReel } from '../../../../packages/ops/src/sns/lib/ig-review.mjs';
import { history } from '../../../../packages/ops/src/sns/lib/x-pilot-history.mjs';
import { loadAll, type Post } from './posts-store';
import { SITE } from './project-root';
import { buildUtmForDomain } from '@stats47/ops/sns/sns-utm.cjs';
import { snsReferrals, taggedAt } from './sns-referrals';
import { fileExists, hasError, readJson, statePath, wrap } from './state-io';

export type Trial = {
  series: 'map' | 'race' | 'timeline' | 'life' | 'quiz';
  channel?: 'x' | 'instagram';
  ideaId: string;
  question: string;
  year: number;
  inputHash: string;
  metricKeys: string[];
  review: 'pending' | 'hold' | 'still' | 'video' | 'both' | 'retired';
  note: string;
  guide?: string;
  variants: {
    pilot?: {
      proposedAt: string;
      text: string;
      profileLabel?: string;
      profileCheckedAt?: string;
    };
    headline?: string;
    revisionOf?: string;
    critique?: string;
    id: string;
    label: string;
    assessment?: Assessment;
    format: 'still' | 'video';
    minutes: number | null;
    postIds: number[];
  }[];
};
interface Manifest {
  generatedAt: string;
  items: {
    ideaId: string;
    inputHash: string;
    question: string;
    headline?: string;
    id: string;
    sha256: string;
    file: string;
    seconds: number;
  }[];
}
const dir = '.local/video-review';

export function reviewSample(trial: Trial, variant: Trial['variants'][number]) {
  if (!fileExists(dir + '/trials.json')) return null;
  const manifest = readJson<Manifest>(dir + '/trials.json');
  const name = `trial-${trial.series}-${trial.inputHash.slice(0, 12)}-${variant.id}.${variant.format === 'video' ? 'mp4' : 'png'}`;
  const item = manifest.items.find(
    (item) =>
      item.ideaId === trial.ideaId &&
      item.inputHash === trial.inputHash &&
      item.question === trial.question &&
      item.headline === variant.headline &&
      item.id === variant.id &&
      item.file === name
  );
  if (
    !item ||
    !/^[a-z0-9.-]+$/.test(name) ||
    !fileExists(dir + '/' + name) ||
    sha(fs.readFileSync(statePath(dir, name))) !== item.sha256
  )
    return null;
  return {
    src: '/api/video-review/' + name + '?v=' + item.sha256,
    sha256: item.sha256,
    seconds: item.seconds,
    generatedAt: manifest.generatedAt,
  };
}

export function destination(key: string, series: Trial['series']) {
  return SITE + (series === 'map' ? '/municipalities' : '') + '/ranking/' + key;
}

// A shared profile link is measured once per ranking. Never attach it to an individual reel.
export function trialLinks(
  trial: Trial,
  report: ReturnType<typeof snsReferrals>
) {
  const platform = trial.channel;
  if (!platform) return [];
  const key = trial.metricKeys[0];
  const map = platform === 'x';
  const targets = map
    ? trial.variants
        .filter((v) => v.revisionOf)
        .map((v) => ({
          design: v.id,
          label: v.label,
          content: v.id + '-' + trial.inputHash.slice(0, 12),
        }))
    : [{ design: null, label: 'プロフィール共用', content: 'profile' }];
  const reportStatus = hasError(report)
    ? '未確認'
    : !report.tagged
      ? '未取得'
      : hasError(report.tagged)
        ? '不備あり'
        : report.current.periodEnd + ' まで保存済み';
  return targets.map(({ design, label, content }) => {
    const url = buildUtmForDomain({
      platform,
      canonicalUrl: destination(key, trial.series),
      domain: map ? 'buzz-map' : 'ranking',
      domainParams: map ? { ideaId: trial.ideaId } : { rankingKey: key },
      variant: content,
      pinned: false,
    });
    const campaign = new URL(url).searchParams.get('utm_campaign');
    const link = { design, label, url, reportStatus };
    if (hasError(report))
      return { ...link, status: '国内集計を確認できません', metrics: null };
    const { tagged, current } = report;
    const period = current.periodStart + ' 〜 ' + current.periodEnd;
    if (hasError(tagged))
      return {
        ...link,
        status: period + '　リンク別集計に不備',
        metrics: null,
      };
    if (!tagged)
      return {
        ...link,
        status: period + '　リンク別集計は未取得',
        metrics: null,
      };
    const metrics =
      tagged.find(
        (row) =>
          row.source === platform &&
          row.campaign === campaign &&
          row.content === content
      ) ?? null;
    return {
      ...link,
      status: period + (metrics ? '' : '　該当行なし'),
      metrics,
    };
  });
}

export function snsExperiments() {
  return wrap(() => {
    const { trials } = readJson<{ trials: Trial[] }>(
      datasetPath('sns.experiments')
    );
    const linked = trials.some((t) => t.variants.some((v) => v.postIds.length));
    const posts = linked ? loadAll() : [];
    const results = experimentResults(
      trials,
      posts,
      linked ? recordedSnsMetrics() : []
    );
    const referrals = trials.some((t) => t.channel) ? snsReferrals() : null;
    return trials.map((trial) => {
      const links = referrals ? trialLinks(trial, referrals) : [];
      return {
        links,
        ...trial,
        revision: sha(trial),
        destinations: trial.metricKeys.map((key) => ({
          key,
          url: destination(key, trial.series),
        })),
        variants: trial.variants.map((variant) => {
          const sample = reviewSample(trial, variant);
          return {
            ...variant,
            plan: variant.pilot
              ? pilotPlan(trial, variant, links, posts, results)
              : null,
            sample,
            stale:
              !!variant.assessment &&
              variant.assessment.sha256 !== sample?.sha256,
            results: results.filter((row) => variant.postIds.includes(row.id)),
          };
        }),
      };
    });
  });
}

// 日次のGraph API確認とMacの集計を表示。予約や送信APIの応答だけで公開扱いにしない。
export function reelEvidence(
  post: Post,
  proposedAt: string,
  url: string,
  pagePath?: string
) {
  const dir = datasetDir('sns.metric-snapshots');
  const day = fs
    .readdirSync(statePath(dir))
    .sort()
    .reverse()
    .find((d) => fileExists(dir + '/' + d + '/ig-review.json'));
  const saved = day
    ? readJson<{
        observations: unknown[];
        records: unknown[];
        at: string;
        errors: string[];
      }>(dir + '/' + day + '/ig-review.json')
    : null;
  const slot = {
    post,
    proposedAt,
    url,
    pagePath,
    entry: { date: proposedAt.slice(0, 10) },
  };
  return {
    ...inspectReel(
      slot,
      saved?.observations ?? [],
      saved?.records ?? [],
      Date.now()
    ),
    last: saved?.at,
    errors: saved?.errors ?? [],
  };
}

// 公開記録がない間は計画だけを返す。共用リンクの過去実績を今回の結果にしない。
export function pilotPlan(
  trial: Trial,
  variant: Trial['variants'][number],
  links: ReturnType<typeof trialLinks>,
  posts: Post[],
  results: ReturnType<typeof experimentResults>
) {
  const pilot = variant.pilot;
  if (!pilot || !Number.isFinite(Date.parse(pilot.proposedAt)))
    throw Error('配信候補日が不正です ' + trial.ideaId);
  const x = trial.channel === 'x';
  const link = links.find((l) => l.design === (x ? variant.id : null));
  if (
    !link ||
    pilot.text.split('{{url}}').length !== (x ? 2 : 1) ||
    x === Boolean(pilot.profileLabel)
  )
    throw Error('配信案の導線が不正です ' + trial.ideaId);
  const [id] = variant.postIds;
  const p = posts.find((post) => post.id === id);
  const matched =
    variant.postIds.length === 1 &&
    p &&
    !p.deleted_at &&
    p.platform === trial.channel &&
    (x
      ? p.domain === 'buzz-map' &&
        p.content_key === trial.ideaId &&
        p.utm_url === link.url &&
        p.caption?.split(/\s+/).includes(link.url)
      : p.domain === 'ranking' &&
        p.content_key === trial.metricKeys[0] &&
        p.post_type === 'reel');
  const valid =
    matched &&
    p.status === 'posted' &&
    p.posted_at &&
    Number.isFinite(Date.parse(p.posted_at)) &&
    (x || p.external_id);
  const scheduled = Boolean(
    matched &&
    p.status === 'scheduled' &&
    p.scheduled_at &&
    Date.parse(p.scheduled_at) === Date.parse(pilot.proposedAt)
  );
  const approvedDraft =
    matched && p.status === 'draft' && p.approval?.state === 'approved';
  const reel =
    matched &&
    !x &&
    (id === 1198 || id === 1200) &&
    p.approval?.state === 'approved'
      ? reelEvidence(p, pilot.proposedAt, link.url)
      : null;
  const postedAt = reel
    ? ((reel.proof?.posted_at as string | undefined) ?? null)
    : valid
      ? p?.posted_at
      : null;
  const start = Date.parse(postedAt || pilot.proposedAt);
  const [, window] = periods(start);
  const { periodEnd } = window;
  const base = {
    ...pilot,
    reel,
    scheduled: scheduled && !postedAt,
    postId: matched ? p.id : null,
    text: pilot.text.replace('{{url}}', link.url),
    url: link.url,
    checkAt: start + 7 * 86400000,
    periodEnd,
    periodStart: window.periodStart,
    reviewDay: window.due,
  };
  if (!postedAt)
    return {
      ...base,
      social: null,
      traffic: null,
      status:
        reel?.status ??
        (scheduled
          ? '予約済み・公開待ち'
          : approvedDraft
            ? x
              ? '承認済み・未予約'
              : '承認済み・未予約（予約の条件の確認待ち）'
            : variant.postIds.length
              ? '保留・公開記録や対象リンクを確認'
              : '未配信・予約なし'),
    };
  if (reel)
    return {
      ...base,
      postedAt,
      status: reel.status,
      social: reel.social ? { ...reel.social, impressions: null } : null,
      traffic: null,
    };
  const social = results.find((r) => r.id === id)?.day7 ?? null;
  // 14件は限定実験で保存した同一期間の値を優先し、週次表と加算しない。
  const measured =
    x && p && inPilot(p)
      ? sampleFor(
          p,
          history(statePath(datasetDir('sns.metric-snapshots'))).records,
          window
        )
      : null;
  const rows = measured ? [] : taggedAt(periodEnd);
  const query = new URL(link.url).searchParams;
  const traffic = measured
    ? measured.traffic
    : Array.isArray(rows)
      ? (rows.find(
          (row) =>
            row.source === trial.channel &&
            row.campaign === query.get('utm_campaign') &&
            row.content === query.get('utm_content')
        ) ?? null)
      : null;
  const status = hasError(rows)
    ? '保留・集計不備'
    : !rows
      ? '判定用GA4未取得'
      : !traffic
        ? '保留・該当リンクの行なし'
        : traffic.sessions === 0
          ? '訪問ゼロ・導線を再点検'
          : traffic.engaged === 0
            ? '関与なし・着地先を再点検'
            : '関与あり・再現性を確認';
  return { ...base, social, traffic, status, postedAt };
}
