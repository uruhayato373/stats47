import 'server-only';
import { recordedSnsMetrics } from './post-trace';
import { experimentResults } from '@stats47/ops/sns/lib/experiments.mjs';
import { datasetPath } from '../../../../config/datasets.mjs';
import { loadAll } from './posts-store';
import { SITE } from './project-root';
import { fileExists, readJson, wrap } from './state-io';

type Trial = {
  series: 'map' | 'life' | 'quiz';
  ideaId: string;
  question: string;
  year: number;
  inputHash: string;
  metricKeys: string[];
  review: 'pending' | 'hold' | 'still' | 'video' | 'both' | 'retired';
  note: string;
  variants: {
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
    file: string;
    seconds: number;
  }[];
}
const dir = '.local/video-review';

export function snsExperiments() {
  return wrap(() => {
    const { trials } = readJson<{ trials: Trial[] }>(
      datasetPath('sns.experiments')
    );
    const manifest = fileExists(dir + '/trials.json')
      ? readJson<Manifest>(dir + '/trials.json')
      : null;
    const linked = trials.some((t) => t.variants.some((v) => v.postIds.length));
    const results = experimentResults(
      trials,
      linked ? loadAll() : [],
      linked ? recordedSnsMetrics() : []
    );
    return trials.map((trial) => ({
      ...trial,
      destinations: trial.metricKeys.map((key) => ({
        key,
        url:
          SITE +
          (trial.series === 'map' ? '/municipalities' : '') +
          '/ranking/' +
          key,
      })),
      variants: trial.variants.map((variant) => {
        const ext = variant.format === 'video' ? '.mp4' : '.png';
        const name =
          'trial-' + trial.series + '-' + trial.inputHash.slice(0, 12) + ext;
        const sample = manifest?.items.find(
          (item) =>
            item.ideaId === trial.ideaId &&
            item.inputHash === trial.inputHash &&
            item.question === trial.question &&
            item.file === name &&
            fileExists(dir + '/' + name)
        );
        return {
          ...variant,
          sample: sample
            ? {
                src: '/api/video-review/' + name,
                seconds: sample.seconds,
                generatedAt: manifest!.generatedAt,
              }
            : null,
          results: results.filter((row) => variant.postIds.includes(row.id)),
        };
      }),
    }));
  });
}
