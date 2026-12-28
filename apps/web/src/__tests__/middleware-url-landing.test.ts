import { NextRequest, NextResponse } from 'next/server';

import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import middleware from '../middleware';

/** 旧 URL は 1 回の 301 で着地させ、行き先の無い値は 301 を挟まず 410 にする (url-policy.ts の規約) */
describe('旧 URL の着地 (301 は 1 回・行き先が無ければ直接 410)', () => {
  const originalNext = NextResponse.next;
  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });
  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function run(path: string): Response {
    const request = new NextRequest(`https://stats47.jp${path}`);
    Object.defineProperty(request, 'nextUrl', { value: new URL(request.url) });
    return middleware(request) as Response;
  }

  test.each(['/areas/13', '/areas/tokyo', '/areas/130000', '/areas/tokyo/population-dynamics', '/areas/99000'])(
    '都道府県コードでない %s は page の notFound (200 になりうる) へ渡さず 410',
    (path) => {
      expect(run(path).status).toBe(410);
    }
  );

  test.each(['/areas', '/areas/13000', '/areas/13000/population-dynamics', '/areas/13000/cities/13101'])(
    '実在する %s は通す',
    (path) => {
      expect(run(path).status).toBe(200);
    }
  );

  test.each([
    ['/ranking/fishing-port-count/?utm_source=x', '/ranking/fishing-port-count-ksj?utm_source=x'],
    ['/ranking/prefecture/fishing-port-count/', '/ranking/fishing-port-count-ksj'],
    ['/ranking/total-population/', '/ranking/total-population'],
    ['/areas/13000/', '/areas/13000'],
  ])('末尾スラッシュ付きの %s は %s へ 1 回で着地する', (from, to) => {
    const response = run(from);
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(`https://stats47.jp${to}`);
  });

  test.each([
    ['economy', '/areas/13000/local-economy'],
    ['energy', '/areas/13000'],
    ['tourism', '/areas/13000/tourism'],
    ['administrativefinancial', '/areas/13000/local-finance'],
    ['population-dynamics', '/areas/13000/population-dynamics'],
  ])('?category=%s は %s へ 1 回で着地し、着地先は転送も 410 もしない', (category, to) => {
    const response = run(`/areas/13000?category=${category}`);
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(`https://stats47.jp${to}`);
    expect(run(to).status).toBe(200);
  });

  test('?category= の転送は ranking クエリを保つ', () => {
    expect(run('/areas/13000?category=economy&ranking=total-population').headers.get('location')).toBe(
      'https://stats47.jp/areas/13000/local-economy?ranking=total-population'
    );
  });

  test.each(['/areas/13000?category=unknown', '/areas/13000?category=toString', '/compare/not-a-category'])(
    '行き先の無い %s は直接 410',
    (path) => {
      expect(run(path).status).toBe(410);
    }
  );

  test.each([
    ['/compare', '/category/population/compare'],
    ['/compare/economy?areas=13000,27000', '/category/economy/compare?areas=13000,27000'],
  ])('%s は %s へ 301', (from, to) => {
    const response = run(from);
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(`https://stats47.jp${to}`);
  });
});
