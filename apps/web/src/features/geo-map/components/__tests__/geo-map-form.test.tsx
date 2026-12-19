import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

import { resolveGeoMapSelection } from '../../lib/geo-map-selection';
import { GeoMapPage } from '../GeoMapPage';

vi.mock('../../lib/load-geo-map', () => ({
  loadGeoMapLayers: async () => ({ layers: [], unavailable: [], sources: [] }),
}));
vi.mock('../GeoSubjectMap', () => ({ GeoSubjectMap: () => null }));
vi.mock('@/components/layout', () => ({
  PageShell: ({ children }: { children: React.ReactNode }) => children,
  Breadcrumbs: () => null,
  PageHeader: () => null,
}));

it('地図の操作は組み合わせへのリンクを出さず、GETで背景・範囲・主題の解除を復元できる', async () => {
  const selection = resolveGeoMapSelection({ scope: 'kanto', base: 'none', subjects: 'airports' });
  const markup = renderToStaticMarkup(await GeoMapPage({ selection }));
  const doc = new DOMParser().parseFromString(markup, 'text/html');
  expect(markup).not.toContain('/geo/map?');
  const forms = Array.from(doc.querySelectorAll('form'));
  expect(forms.length).toBeGreaterThan(10);
  for (const form of forms) {
    expect(form.getAttribute('action')).toBe('/geo/map');
    expect(form.method).toBe('get');
    expect(form.querySelector('button[type=submit][aria-pressed]')).not.toBeNull();
    expect([...new FormData(form).keys()]).toEqual(['base', 'subjects', 'scope']);
  }
  const toggle = doc.querySelector('nav[aria-label="重ねるもの"] button[aria-pressed=true]')?.closest('form');
  expect(toggle).toBeTruthy();
  const values = Object.fromEntries(new FormData(toggle!));
  expect(values).toEqual({ base: 'none', subjects: '', scope: 'kanto' });
  expect(resolveGeoMapSelection(values).overlays).toHaveLength(0);
});
