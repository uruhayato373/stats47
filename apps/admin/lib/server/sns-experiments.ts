import 'server-only';
import fs from 'node:fs';
import { sha } from '@stats47/ops/media/workspace.mjs';
import type { Assessment } from '../sns-assessment';
import { recordedSnsMetrics } from './post-trace';
import { experimentResults } from '@stats47/ops/sns/lib/experiments.mjs';
import { datasetPath } from '../../../../config/datasets.mjs';
import { loadAll } from './posts-store';
import { SITE } from './project-root';
import { fileExists, readJson, statePath, wrap } from './state-io';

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
  variants: {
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

export function snsExperiments() {
  return wrap(() => {
    const { trials } = readJson<{ trials: Trial[] }>(
      datasetPath('sns.experiments')
    );
    const linked = trials.some((t) => t.variants.some((v) => v.postIds.length));
    const results = experimentResults(
      trials,
      linked ? loadAll() : [],
      linked ? recordedSnsMetrics() : []
    );
    return trials.map((trial) => ({
      ...trial,
      revision: sha(trial),
      destinations: trial.metricKeys.map((key) => ({
        key,
        url:
          SITE +
          (trial.series === 'map' ? '/municipalities' : '') +
          '/ranking/' +
          key,
      })),
      variants: trial.variants.map((variant) => {
        const sample = reviewSample(trial, variant);
        return {
          ...variant,
          sample,
          stale:
            !!variant.assessment &&
            variant.assessment.sha256 !== sample?.sha256,
          results: results.filter((row) => variant.postIds.includes(row.id)),
        };
      }),
    }));
  });
}
