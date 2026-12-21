import { describe, expect, it } from 'vitest';
import { mergeAreaCandidates, type AreaCandidate } from '../area-candidates';

const candidate = (pref: string, hash = pref.repeat(32)): AreaCandidate => ({
  dataId: 'A24', version: '16', archive: `A24/A24-16/A24-16_${pref}_GML.zip`, sha256: 'a'.repeat(64),
  files: [{ file: `${pref}/data.topojson`, hash, bytes: 10, features: 3 }],
});
const repair = ({ archive, sha256, files }: AreaCandidate) => ({
  archive, sha256, files: files.map(({ file, hash, bytes }) => ({ file, hash, bytes })),
});

describe('候補の昇格', () => {
  it('承認済みの区画を残し、新しいZIPだけを順序を固定して足す', () => {
    const merged = mergeAreaCandidates('A24', '16', [repair(candidate('13'))], [candidate('38'), candidate('01')]);
    expect(merged.map(r => r.files[0].file)).toEqual(['01/data.topojson', '13/data.topojson', '38/data.topojson']);
    expect(merged[1]).toEqual(repair(candidate('13')));
    expect(merged[0].files[0]).not.toHaveProperty('features');
  });
  it('版違い、地物の無い区画、承認済みと違う形、区画の重複を台帳へ入れない', () => {
    expect(() => mergeAreaCandidates('A24', '17', [], [candidate('01')])).toThrow('版');
    expect(() => mergeAreaCandidates('A19', '16', [], [candidate('01')])).toThrow('種類');
    expect(() => mergeAreaCandidates('A24', '16', [], [{ ...candidate('01'), files: [] }])).toThrow('地物');
    expect(() => mergeAreaCandidates('A24', '16', [repair(candidate('13'))], [candidate('13', 'f'.repeat(64))])).toThrow('一致');
    expect(() => mergeAreaCandidates('A24', '16', [], [candidate('01'), { ...candidate('01'), archive: 'x.zip' }])).toThrow('複数');
  });
});
