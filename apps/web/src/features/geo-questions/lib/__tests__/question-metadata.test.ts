import { describe, expect, it } from 'vitest';

import { geoQuestionMetadata } from '../question-metadata';

describe('問いのページの metadata', () => {
  it('公開 (first) の ic-population だけ index できる: robots を付けず canonical は自分の URL', () => {
    const metadata = geoQuestionMetadata('ic-population');
    expect(metadata.robots).toBeUndefined();
    expect(metadata.alternates?.canonical).toBe('/geo/ic-population');
  });

  it.each(['ic-manufacturing', 'shinkansen-population', 'airport-tourism'])('%s は試作なので noindex のまま', (slug) => {
    expect(geoQuestionMetadata(slug).robots).toBe('noindex, follow');
    expect(geoQuestionMetadata(slug).alternates?.canonical).toBe(`/geo/${slug}`);
  });
});
