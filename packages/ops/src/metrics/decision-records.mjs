import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { selectReassessment } from '../effect-verdict/reassessment.mjs';
import { parseImprovementRows } from '../management/improvement-markers.mjs';
import { reviewQueue } from './decision-report.mjs';

export function readReviewQueue(root, week, today) {
  const original = join(
    root,
    datasetDir('effect.verdicts'),
    'verdicts-' + week + '.json'
  );
  const path = selectReassessment(original, week);
  let verdicts = null;
  try {
    verdicts = JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  const rows = parseImprovementRows(
    readFileSync(join(root, datasetPath('agent.todo-improvements')), 'utf8')
  );
  return {
    week,
    recorded: verdicts?.week === week,
    reassessed: path !== original,
    rows: reviewQueue(rows, verdicts, week, today),
  };
}
