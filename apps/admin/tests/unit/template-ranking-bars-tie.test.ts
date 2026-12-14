import { describe, expect, it } from 'vitest';
import { boundaryTieNote } from '@/lib/template-ranking-bars';

const ranks = (list: number[]) => list.map((rank) => ({ rank }));

describe('boundaryTieNote', () => {
  it('names a tie that the lower five cut (national treasures 2024: four areas share 42nd, three shown)', () => {
    const rows = ranks([...Array.from({ length: 41 }, (_, i) => i + 1), 42, 42, 42, 42, 46, 46]);
    expect(boundaryTieNote(rows, 5, '県')).toBe('42位は4県が同点（図は3県）');
  });

  it('names a tie that the upper five cut', () => {
    const rows = ranks([1, 2, 3, 4, 5, 5, 7, ...Array.from({ length: 40 }, (_, i) => i + 8)]);
    expect(boundaryTieNote(rows, 5, '県')).toBe('5位は2県が同点（図は1県）');
  });

  it('stays silent when every tied area is shown or the groups cover all rows', () => {
    expect(boundaryTieNote(ranks([...Array.from({ length: 46 }, (_, i) => i + 1), 47]), 5, '県')).toBe('');
    expect(boundaryTieNote(ranks([1, 1, 3, 3]), 2, '県')).toBe('');
  });
});
