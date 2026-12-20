import 'server-only';
import fs from 'node:fs';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import {
  approved,
  evaluate,
} from '../../../../packages/ops/src/sns/lib/x-pilot.mjs';
import { history } from '../../../../packages/ops/src/sns/lib/x-pilot-history.mjs';
import { reelSlots } from '../../../../packages/ops/src/sns/lib/shopping-reels.cjs';
import type { ImpactRow } from '../sns-impact';
import { recordedSnsMetrics } from './post-trace';
import { loadAll, type Post } from './posts-store';
import { reelEvidence } from './sns-experiments';
import { hasError, readJson, statePath, wrap } from './state-io';
import { gscPages } from './gsc-pages';
import { SITE } from './project-root';

type Idea = { id: number; pageId: string; question: string };
type Page = { id: string; href: string; title: string; published: boolean };
const count = (v: unknown) =>
  v != null &&
  /^(0|[1-9]\d*)$/.test(String(v)) &&
  Number.isSafeInteger(Number(v))
    ? Number(v)
    : null;

export function snsImpact() {
  return wrap(() => {
    const ledger = readJson<{ followUps: Idea[] }>(
      datasetPath('sns.experiments')
    );
    const posts = loadAll();
    const search = gscPages();
    const index = wrap(() => {
      const dir = datasetDir('content.pages');
      const pages = fs
        .readdirSync(statePath(dir))
        .filter((f) => /^(ranking-[a-z]|municipality-ranking)\.json$/.test(f))
        .flatMap((f) => readJson<{ pages: Page[] }>(dir + '/' + f).pages)
        .filter((p) => p.published);
      return {
        byId: new Map(pages.map((p) => [p.id, p])),
        byPath: new Map(pages.map((p) => [p.href, p])),
      };
    });
    const ideas = new Map((ledger.followUps ?? []).map((t) => [t.id, t]));
    const meta = (p: Post, path: string) => {
      const idea = ideas.get(p.id);
      const next =
        idea && !hasError(index) ? index.byId.get(idea.pageId) : null;
      const demand =
        next && !hasError(search) ? search.byPath.get(next.href) : null;
      const caption = p.caption?.split('\n')[0] ?? '';
      return {
        id: p.id,
        caption,
        landing: SITE + path,
        title: (!hasError(index) && index.byPath.get(path)?.title) || caption,
        next:
          idea && next
            ? {
                question: idea.question,
                href: SITE + next.href,
                clicks: demand?.clicks ?? null,
                impressions: demand?.impressions ?? null,
              }
            : null,
      };
    };
    const errors = new Set<string>();
    if (hasError(index)) errors.add('ページ索引の読み込みに失敗しました。');
    if (hasError(search)) errors.add('検索実績を確認できません。');
    const x = wrap(() => {
      const { last, records } = history(
        statePath(datasetDir('sns.metric-snapshots'))
      );
      const metrics = recordedSnsMetrics();
      for (const e of last?.errors ?? []) errors.add(e);
      return approved(posts).map((p): ImpactRow => {
        const r = evaluate(p, metrics, records, Date.now());
        const m = r.social;
        return {
          ...meta(p, new URL(p.utm_url!).pathname),
          scope: 'x',
          status: r.status,
          time: (r.posted ? p.posted_at : p.scheduled_at)!,
          url: r.posted ? p.post_url : null,
          windows: r.windows,
          social: m
            ? {
                at: m.fetched_at,
                exposure: Number(m.impressions),
                shares: Number(m.shares),
                saves: count(m.saves),
                likes: count(m.likes),
                comments: count(m.comments),
              }
            : null,
        };
      });
    });
    const ig = wrap(() => {
      const slots: {
        post: Post;
        pagePath?: string;
        url: string;
        proposedAt: string;
      }[] = reelSlots(ledger, posts);
      return slots.map(({ post: p, pagePath, url, proposedAt }): ImpactRow => {
        const r = reelEvidence(p, proposedAt, url, pagePath);
        for (const e of r.errors) errors.add(e);
        const m = r.social;
        return {
          ...meta(p, pagePath ?? new URL(url).pathname),
          scope: pagePath ? 'food' : 'profile',
          status: r.status,
          time: r.proof?.posted_at ?? proposedAt,
          url: r.proof?.post_url ?? null,
          windows: r.windows,
          social:
            m && m.views != null && m.shares != null
              ? {
                  at: m.fetched,
                  exposure: m.views,
                  shares: m.shares,
                  saves: m.saves,
                  likes: m.likes,
                  comments: m.comments,
                }
              : null,
        };
      });
    });
    if (hasError(x)) errors.add('X　' + x.error);
    if (hasError(ig)) errors.add('Instagram　' + ig.error);
    const rows = [...(hasError(x) ? [] : x), ...(hasError(ig) ? [] : ig)].sort(
      (a, b) => Date.parse(a.time) - Date.parse(b.time)
    );
    if (rows.length !== 21)
      errors.add('公開・予約台帳の対象が21本に揃っていません。');
    if (ideas.size !== 21 || rows.some((r) => !r.next))
      errors.add('次の題材と公開ページの対応を確認してください。');
    return {
      rows,
      errors: [...errors],
      week: hasError(search) ? null : search.weeks.at(-1),
    };
  });
}
