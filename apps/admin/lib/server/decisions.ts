import 'server-only';
import { readReviewQueue } from '@stats47/ops/metrics/decision-records.mjs';
import { projectRoot } from './project-root';
import { decisionReport } from '@stats47/ops/metrics/decision-report.mjs';
import { readText, wrap } from './state-io';
import { todoBoard } from './todo';

export function readDecisions() {
  return wrap(() => {
    const board = todoBoard();
    if (board.error) throw Error(board.error);
    const cards = board.items.filter(
      (c) => c.layer === 'annual' || c.layer === 'backlog'
    );
    return decisionReport(readText, cards);
  });
}

export function readEffects(week: string) {
  return wrap(() => readReviewQueue(projectRoot(), week));
}
