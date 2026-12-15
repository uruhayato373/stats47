import { z } from 'zod';
import {
  atomicUpdate,
  WorkspaceError,
  sha,
} from '@stats47/ops/media/workspace.mjs';
import { datasetPath } from '../../../../../config/datasets.mjs';
import { projectRoot } from '@/lib/server/project-root';
import { jsonResponse } from '@/lib/server/http';
import { workspaceJson, workspaceError } from '@/lib/server/workspace-request';
import { reviewSample, type Trial } from '@/lib/server/sns-experiments';
import { checks, judgments } from '@/lib/sns-assessment';

function keys<T extends Record<string, string>>(values: T) {
  return Object.keys(values) as [keyof T & string, ...(keyof T & string)[]];
}
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const schema = z
  .object({
    revision: hash,
    sha256: hash,
    id: z.string().min(1),
    result: z.enum(keys(judgments)),
    reason: z.string().trim().min(1).max(500),
    minutes: z.number().finite().positive().nullable(),
    checks: z
      .array(z.enum(keys(checks)))
      .refine((a) => a.length === new Set(a).size),
  })
  .strict();

export async function PATCH(req: Request) {
  try {
    const { revision, id, minutes, ...assessment } = schema.parse(
      await workspaceJson(req)
    );
    atomicUpdate(
      projectRoot(),
      datasetPath('sns.experiments'),
      ({ trials }: { trials: Trial[] }) => {
        const trial = trials.find((t) => sha(t) === revision);
        const variant = trial?.variants.find((v) => v.id === id);
        if (
          !trial ||
          !variant ||
          trial.review === 'retired' ||
          reviewSample(trial, variant)?.sha256 !== assessment.sha256
        )
          throw new WorkspaceError(
            '企画または見本が更新されました。再読込してください。',
            409
          );
        if (
          assessment.result === 'keep' &&
          (trial.review === 'hold' ||
            assessment.checks.length !== Object.keys(checks).length)
        )
          throw new WorkspaceError('保留中または確認が未完了です。');
        variant.minutes = minutes;
        variant.assessment = {
          ...assessment,
          reviewedAt: new Date().toISOString(),
        };
      }
    );
    return jsonResponse({ saved: true });
  } catch (e) {
    return workspaceError(e);
  }
}
