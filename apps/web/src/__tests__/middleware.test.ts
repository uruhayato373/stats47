import { NextRequest, NextResponse } from 'next/server';

import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import { KNOWN_THEME_SLUGS } from '../config/known-theme-slugs';
import { AREA_CATEGORY_TO_THEME, LEGACY_THEME_PATH_REDIRECTS } from '../config/legacy-theme-redirects';
import middleware, { isValidPrefCode } from '../middleware';

describe('isValidPrefCode', () => {
  test('01000 から 47000 までの有効な都道府県コードを true と判定する', () => {
    expect(isValidPrefCode('01000')).toBe(true);
    expect(isValidPrefCode('13000')).toBe(true);
    expect(isValidPrefCode('27000')).toBe(true);
    expect(isValidPrefCode('47000')).toBe(true);
  });

  test('prefNum が範囲外のコードを false と判定する', () => {
    expect(isValidPrefCode('00000')).toBe(false);
    expect(isValidPrefCode('48000')).toBe(false);
    expect(isValidPrefCode('99000')).toBe(false);
  });

  test('末尾が 000 でないコードを false と判定する（市区町村コードなど）', () => {
    expect(isValidPrefCode('14100')).toBe(false);
    expect(isValidPrefCode('13101')).toBe(false);
    expect(isValidPrefCode('01001')).toBe(false);
  });

  test('5 桁数字でないコードを false と判定する', () => {
    expect(isValidPrefCode('')).toBe(false);
    expect(isValidPrefCode('1000')).toBe(false);
    expect(isValidPrefCode('100000')).toBe(false);
    expect(isValidPrefCode('abcde')).toBe(false);
    expect(isValidPrefCode('01a00')).toBe(false);
  });
});

describe('廃止された県OGP URL', () => {
  test.each(['19000', '13000', '99000'])(
    '%s は県テーマの200エラー画面へ流さず410/noindexを返す', (code) => {
      const req = new NextRequest(`https://stats47.jp/areas/${code}/opengraph-image?old=1`);
      Object.defineProperty(req, 'nextUrl', { value: new URL(req.url) });
      const response = middleware(req);
      expect(response.status).toBe(410);
      expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
    }
  );
});

describe('middleware Workers Cache headers', () => {
  const originalNext = NextResponse.next;

  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });

  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(headers?: HeadersInit): NextRequest {
    const nextRequest = new NextRequest('https://stats47.jp/', { headers });
    Object.defineProperty(nextRequest, 'nextUrl', {
      value: new URL(nextRequest.url),
    });
    return nextRequest;
  }

  test('通常HTMLには共有cache tagを付ける', () => {
    const response = middleware(request());

    expect(response.headers.get('Cache-Control')).toBe(
      'public, max-age=0, must-revalidate'
    );
    expect(response.headers.get('Cloudflare-CDN-Cache-Control')).toContain(
      'max-age=86400'
    );
    expect(response.headers.get('Cache-Tag')).toBe(
      'stats47-html,stats47-path:%2F'
    );
  });

  test('RSC requestはno-storeかつcache tag無しにする', () => {
    const response = middleware(
      request({ RSC: '1', 'Next-Router-State-Tree': '[]' })
    );

    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    expect(response.headers.get('Cloudflare-CDN-Cache-Control')).toBeNull();
    expect(response.headers.get('Cache-Tag')).toBeNull();
    expect(response.headers.get('Vary')).toContain('Next-Router-State-Tree');
  });
});

describe('Geo X旧ハブURLのlanding移行', () => {
  const originalNext = NextResponse.next;

  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });

  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(query: string): NextRequest {
    const nextRequest = new NextRequest(`https://stats47.jp/geo?${query}`);
    Object.defineProperty(nextRequest, 'nextUrl', {
      value: new URL(nextRequest.url),
    });
    return nextRequest;
  }

  test('意思決定投稿を1県4問比較へUTM付きで移す', () => {
    const response = middleware(
      request(
        'utm_source=x&utm_medium=social&utm_campaign=geo-001&utm_content=angle-experience'
      )
    );

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://stats47.jp/geo/compare?utm_source=x&utm_medium=social&utm_campaign=geo-001&utm_content=angle-experience'
    );
  });

  test('方法投稿を方法・限界ページへ移す', () => {
    const response = middleware(
      request(
        'utm_source=x&utm_medium=social&utm_campaign=geo-016&utm_content=angle-howto'
      )
    );

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toContain('/geo/method?');
  });

  test('通常のGeoハブ閲覧はリダイレクトしない', () => {
    expect(middleware(request('utm_source=internal')).status).not.toBe(301);
  });

  test('単一指標だった旧Geo URLをランキングへUTM付きで統合する', () => {
    const nextRequest = new NextRequest(
      'https://stats47.jp/geo/2050-population?utm_source=x&utm_medium=social&utm_campaign=geo-001&utm_content=angle-howto'
    );
    Object.defineProperty(nextRequest, 'nextUrl', {
      value: new URL(nextRequest.url),
    });

    const response = middleware(nextRequest);

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://stats47.jp/ranking/future-population-change-rate-2050?utm_source=x&utm_medium=social&utm_campaign=geo-001&utm_content=angle-howto'
    );
  });
});

describe('旧 ranking slug の現行ページ移行', () => {
  const originalNext = NextResponse.next;

  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });

  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(pathname: string): NextRequest {
    const nextRequest = new NextRequest('https://stats47.jp' + pathname);
    Object.defineProperty(nextRequest, 'nextUrl', {
      value: new URL(nextRequest.url),
    });
    return nextRequest;
  }

  test.each([
    ['ssdse-c-lb021101', 'tuna-consumption-expenditure'],
    ['ssdse-c-lb061001', 'apple-consumption-expenditure'],
    ['ssdse-c-lb092007', 'gyoza-frozen-consumption-expenditure'],
    ['ssdse-c-lb101001', 'green-tea-consumption-expenditure'],
    ['ssdse-c-lb121101', 'soba-udon-dining-consumption-expenditure'],
    ['ssdse-d-md22', 'hobby-participation-rate-diy'],
    ['per-capita-kenmin-shotoku-h27', 'per-capita-prefectural-income-h27'],
  ])('%s を %s へ一段で301する', (source, destination) => {
    const response = middleware(
      request('/ranking/' + source + '?utm_source=x&utm_medium=social')
    );

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://stats47.jp/ranking/' +
        destination +
        '?utm_source=x&utm_medium=social'
    );
  });

  // 2026-11-25: 同じ指標の見方違いのページを、親のページの計算方法 (?norm=) へ統合した
  test.each([
    ['manufacturing-shipment-amount-per-employee', 'manufacturing-shipment-amount', 'manufacturing-shipment-amount-per-employee'],
    ['kidney-failure-death-rate', 'kidney-failure-death-count', 'per_population'],
  ])('見方違いのページ %s を親 %s の見方 %s へ一段で301する', (source, destination, norm) => {
    const response = middleware(request('/ranking/' + source + '?utm_source=x'));

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://stats47.jp/ranking/' + destination + '?utm_source=x&norm=' + norm
    );
  });
});

describe('同じ調査の別ハブの統合', () => {
  const originalNext = NextResponse.next;

  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });

  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(path: string): NextRequest {
    const nextRequest = new NextRequest('https://stats47.jp' + path);
    Object.defineProperty(nextRequest, 'nextUrl', { value: new URL(nextRequest.url) });
    return nextRequest;
  }

  test('家計調査の収入・支出割合のハブを品目別ハブへ 301 し、ほかの調査は通す', () => {
    const response = middleware(request('/survey/household-survey'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://stats47.jp/survey/kakei-chousa');

    expect(middleware(request('/survey/census')).status).not.toBe(301);
  });
});

describe('県別テーマURLの正規化', () => {
  const originalNext = NextResponse.next;

  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });

  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(pathname: string): NextRequest {
    const nextRequest = new NextRequest(`https://stats47.jp${pathname}`);
    Object.defineProperty(nextRequest, 'nextUrl', {
      value: new URL(nextRequest.url),
    });
    return nextRequest;
  }

  test('categoryKey と themeSlug が同じ tourism は自己リダイレクトしない', () => {
    expect(middleware(request('/areas/01000/tourism')).status).not.toBe(301);
  });
});

describe('/japan の未登録スラッグは 410 (GEO-SCOPE-SEPARATION-01 WP5)', () => {
  const originalNext = NextResponse.next;

  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });

  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(pathname: string): NextRequest {
    const nextRequest = new NextRequest(`https://stats47.jp${pathname}`);
    Object.defineProperty(nextRequest, 'nextUrl', {
      value: new URL(nextRequest.url),
    });
    return nextRequest;
  }

  test('known な /japan/education-culture は 410 を返さない', () => {
    const response = middleware(request('/japan/education-culture'));
    expect(response.status).not.toBe(410);
  });

  test.each(['no1', 'food', 'databook'])('県の子ページ /areas/28000/%s は通し、実在しない県・市区町村コードは 410 にする', (slug) => {
    expect(middleware(request(`/areas/28000/${slug}`)).status).toBe(200);
    expect(middleware(request(`/areas/99000/${slug}`)).status).toBe(410);
    expect(middleware(request(`/areas/28100/${slug}`)).status).toBe(410);
  });

  test.each([...KNOWN_THEME_SLUGS].filter((key) => !['ports', 'railway', 'roads'].includes(key)))('新規テーマの県別導線 /areas/28000/%s を受理する', (theme) => {
    expect(middleware(request(`/areas/28000/${theme}`)).status).toBe(200);
  });

  test('未登録スラッグ /japan/not-a-real-theme は 410 を返す (/themes と同型)', () => {
    const response = middleware(request('/japan/not-a-real-theme'));
    expect(response.status).toBe(410);
  });

  test('/japan (トップ、スラッグ無し) は 410 を返さない', () => {
    const response = middleware(request('/japan'));
    expect(response.status).not.toBe(410);
  });
});

describe('市区町村URLのknown集合と旧query移行', () => {
  const originalNext = NextResponse.next;

  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });

  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(pathname: string): NextRequest {
    const nextRequest = new NextRequest(`https://stats47.jp${pathname}`);
    Object.defineProperty(nextRequest, 'nextUrl', {
      value: new URL(nextRequest.url),
    });
    return nextRequest;
  }

  test('公開記事に無い slug は 410 で、確認中の下書きの slug だけ開発サーバーで通す', () => {
    expect(middleware(request('/blog/not-real-draft')).status).toBe(410);
    process.env.BLOG_PREVIEW_SLUG = 'not-real-draft';
    try {
      expect(middleware(request('/blog/not-real-draft')).status).not.toBe(410);
      expect(middleware(request('/blog/another-unknown-draft')).status).toBe(410);
    } finally {
      delete process.env.BLOG_PREVIEW_SLUG;
    }
  });

  test('known theme/rankingは通し、unknownは410にする', () => {
    expect(
      middleware(request('/municipalities/themes/aging-society')).status
    ).not.toBe(410);
    expect(
      middleware(request('/municipalities/ranking/elderly-population-ratio'))
        .status
    ).not.toBe(410);
    expect(middleware(request('/municipalities/themes/not-real')).status).toBe(
      410
    );
    expect(middleware(request('/municipalities/ranking/not-real')).status).toBe(
      410
    );
  });

  test('公開済みcity queryは専用canonicalへ一段で301する', () => {
    const response = middleware(
      request('/ranking/elderly-population-ratio?areaType=city')
    );
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://stats47.jp/municipalities/ranking/elderly-population-ratio'
    );
  });

  test('県名×市区町村ランキングを持つ指標の県だけの絞り込みは県別ページへ301し、UTMは残す', () => {
    const response = middleware(
      request('/municipalities/ranking/manufacturing-shipment-amount?pref=23000&utm_source=x')
    );
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://stats47.jp/municipalities/ranking/manufacturing-shipment-amount/23000?utm_source=x'
    );
  });

  test('値のある自治体が少ない県だけページが無い指標は、ある県は通し、無い県の絞り込みは全国版へ301する', () => {
    expect(middleware(request('/municipalities/ranking/care-home-yogo-count/01000')).status).toBe(200);
    const response = middleware(request('/municipalities/ranking/care-home-yogo-count?pref=02000'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://stats47.jp/municipalities/ranking/care-home-yogo-count');
  });

  test('県名×市区町村ランキングのページ自体は通す (410 にしない)', () => {
    const response = middleware(
      request('/municipalities/ranking/manufacturing-shipment-amount/23000')
    );
    expect(response.status).not.toBe(410);
    expect(response.status).not.toBe(301);
  });

  test.each([
    '/municipalities/ranking/crime-rate-per-1k/23000', // 県別ページを作らない指標
    '/municipalities/ranking/care-home-yogo-count/02000', // 同じ指標でも、値のある自治体が少ない県
    '/municipalities/ranking/manufacturing-shipment-amount/99000', // 不正な県コード
    '/municipalities/ranking/manufacturing-shipment-amount/23000/extra',
  ])('%s は 410 (soft-404 にしない)', (pathname) => {
    expect(middleware(request(pathname)).status).toBe(410);
  });

  describe('公開をやめた重複の市区町村ランキングは、同じ値の公開中の key へ 301 (2026-11-16 MUNI-DATA-DEDUP-01)', () => {
    test.each([
      ['/municipalities/ranking/manufacturing-shipment', '/municipalities/ranking/manufacturing-shipment-amount'],
      ['/municipalities/ranking/per-taxpayer-income', '/municipalities/ranking/per-taxpayer-taxable-income'],
      ['/municipalities/ranking/population-density-habitable', '/municipalities/ranking/population-density-per-km2-inhabitable-area'],
      // 転送先に県別ページがあり県コードが正しいときは、県別ページへ一段で送る
      ['/municipalities/ranking/manufacturing-shipment/23000', '/municipalities/ranking/manufacturing-shipment-amount/23000'],
    ])('%s → %s', (from, to) => {
      const response = middleware(request(from));
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe(`https://stats47.jp${to}`);
    });

    test.each([
      '/municipalities/ranking/manufacturing-shipment/99000', // 不正な県コード
      '/municipalities/ranking/manufacturing-shipment/23000/extra',
    ])('%s は 410 (転送しない)', (pathname) => {
      expect(middleware(request(pathname)).status).toBe(410);
    });

    test('転送元の都道府県ページは公開中なら転送しない (市区町村の転送は都道府県ランキングに効かせない)', () => {
      const response = middleware(request('/ranking/ratio-65-plus'));
      expect(response.status).not.toBe(301);
      expect(response.status).not.toBe(410);
    });
  });

  describe('旧クエリ (pref / q / page) は必ず 301 で畳む (2026-11-13 URL 原則)', () => {
    const base = 'https://stats47.jp/municipalities/ranking';
    // 県別ページあり: manufacturing-shipment-amount / 県別ページなし: crime-rate-per-1k
    test.each([
      ['県別ページあり + pref → 県別パス', '/manufacturing-shipment-amount?pref=23000', '/manufacturing-shipment-amount/23000'],
      ['県別ページなし + pref → 全国版', '/crime-rate-per-1k?pref=23000', '/crime-rate-per-1k'],
      ['page だけ → 全国版', '/manufacturing-shipment-amount?page=2', '/manufacturing-shipment-amount'],
      ['q だけ → 全国版', '/manufacturing-shipment-amount?q=%E8%B1%8A%E7%94%B0', '/manufacturing-shipment-amount'],
      ['pref + q → 県別パス (q は落とす)', '/manufacturing-shipment-amount?pref=23000&q=%E8%B1%8A%E7%94%B0', '/manufacturing-shipment-amount/23000'],
      ['pref + page + utm_source → 県別パス (utm は残る)', '/manufacturing-shipment-amount?pref=23000&page=2&utm_source=x', '/manufacturing-shipment-amount/23000?utm_source=x'],
      ['無効な pref → 全国版 (県別パスにしない)', '/manufacturing-shipment-amount?pref=99000', '/manufacturing-shipment-amount'],
      ['空の pref → 全国版', '/manufacturing-shipment-amount?pref=', '/manufacturing-shipment-amount'],
      ['県別パス + page → 県別パス', '/manufacturing-shipment-amount/23000?page=3', '/manufacturing-shipment-amount/23000'],
      ['県別パス + q + page + utm → 県別パス (utm は残る)', '/manufacturing-shipment-amount/23000?q=a&page=2&utm_medium=m', '/manufacturing-shipment-amount/23000?utm_medium=m'],
      ['県別パス + pref → 県別パス', '/manufacturing-shipment-amount/23000?pref=13000', '/manufacturing-shipment-amount/23000'],
    ])('%s', (_name, source, expected) => {
      const response = middleware(request(`/municipalities/ranking${source}`));
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe(`${base}${expected}`);
    });

    test('転送先を再度投げても転送しない (ループしない)', () => {
      const sources = [
        '/manufacturing-shipment-amount?pref=23000&page=2&utm_source=x',
        '/crime-rate-per-1k?pref=23000&q=a',
        '/manufacturing-shipment-amount/23000?q=a&page=2&pref=1',
        '/manufacturing-shipment-amount?pref=99000&page=9',
      ];
      for (const source of sources) {
        const first = middleware(request(`/municipalities/ranking${source}`));
        expect(first.status).toBe(301);
        const location = new URL(first.headers.get('location') as string);
        const second = middleware(request(`${location.pathname}${location.search}`));
        expect(second.status).not.toBe(301);
      }
    });

    test.each([
      '/municipalities/ranking/manufacturing-shipment-amount',
      '/municipalities/ranking/manufacturing-shipment-amount?utm_source=x',
      '/municipalities/ranking/manufacturing-shipment-amount/23000',
      '/municipalities/ranking/manufacturing-shipment-amount/23000?utm_source=x',
    ])('%s は転送しない', (pathname) => {
      expect(middleware(request(pathname)).status).not.toBe(301);
    });

    test('未登録の指標・県別ページの無い指標の県別パスは、クエリが付いても 301 でなく 410', () => {
      expect(middleware(request('/municipalities/ranking/not-real?page=2')).status).toBe(410);
      expect(middleware(request('/municipalities/ranking/crime-rate-per-1k/23000?page=2')).status).toBe(410);
      expect(middleware(request('/municipalities/ranking/manufacturing-shipment-amount/99000?page=2')).status).toBe(410);
    });
  });

  test('旧市区町村テーマは市区町村ハブへ恒久転送する', () => {
    const response = middleware(request('/themes/local-finance-city'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://stats47.jp/municipalities'
    );
  });
});

describe('動的コンテンツの soft-404 防止', () => {
  const originalNext = NextResponse.next;

  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });

  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(pathname: string): NextRequest {
    const nextRequest = new NextRequest(`https://stats47.jp${pathname}`);
    Object.defineProperty(nextRequest, 'nextUrl', {
      value: new URL(nextRequest.url),
    });
    return nextRequest;
  }

  // 県コードの正しい旧ダッシュボードは県ページへ。/dashboard の一括 410 が先に走ると転送に届かない
  test.each(['/dashboard/13000', '/dashboard/13000/population', '/administrativefinancial/expenditure/dashboard/13000'])(
    '旧ダッシュボード %s は県ページへ 301', (pathname) => {
      const response = middleware(request(pathname));
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('https://stats47.jp/areas/13000');
    }
  );

  test.each(['/dashboard', '/dashboard/99000', '/dashboard/tokyo', '/unknown/x/dashboard/13000'])(
    '転送先の決まらない旧ダッシュボード %s は 410', (pathname) => {
      expect(middleware(request(pathname)).status).toBe(410);
    }
  );

  test.each(['/tag/%E3%81', '/tag/%'])('復号できないタグ URL %s は 500 にせず 410', (pathname) => {
    expect(middleware(request(pathname)).status).toBe(410);
  });

  test('未登録 ranking key は page の notFound に委譲せず 410', () => {
    expect(
      middleware(request('/ranking/food-consumption-expenditure')).status
    ).toBe(410);
  });

  test('既知 ranking key は通過', () => {
    expect(
      middleware(request('/ranking/frozen-food-consumption-expenditure')).status
    ).not.toBe(410);
  });

  test('実在する政令指定都市の区は親県 URL で通過', () => {
    expect(middleware(request('/areas/04000/cities/04103')).status).not.toBe(
      410
    );
  });

  // 県内の市区町村を比べるページ (2026-10-31 IA-REGION-THEME-01)。市区町村の対応があるテーマだけ通す
  test('県内の市区町村を比べるページは、市区町村の対応があるテーマだけ通過', () => {
    expect(middleware(request('/areas/28000/labor-wages/cities')).status).not.toBe(410);
    // 対応の無いテーマ (カテゴリ名と同じ tourism を含む) と、無効な県は 410
    expect(middleware(request('/areas/28000/tourism/cities')).status).toBe(410);
    expect(middleware(request('/areas/28000/not-a-theme/cities')).status).toBe(410);
    expect(middleware(request('/areas/99000/labor-wages/cities')).status).toBe(410);
  });

  // 2026-10-31 (IA-REGION-THEME-01 の 4 段目): 全国の市区町村を比べるページの slug を都道府県のテーマ名にそろえた
  test('市区町村テーマは都道府県のテーマ名の URL が正、旧 slug は 301、知らない slug は 410', () => {
    expect(middleware(request('/municipalities/themes/labor-wages')).status).not.toBe(410);
    const old = middleware(request('/municipalities/themes/households'));
    expect(old.status).toBe(301);
    expect(old.headers.get('location')).toBe('https://stats47.jp/municipalities/themes/population-dynamics');
    expect(middleware(request('/municipalities/themes/not-a-theme')).status).toBe(410);
  });

  test('市区町村と親県が不一致なら 410', () => {
    expect(middleware(request('/areas/05000/cities/04103')).status).toBe(410);
  });

  test('存在しない市区町村とカテゴリは 410', () => {
    expect(middleware(request('/areas/04000/cities/04999')).status).toBe(410);
    expect(
      middleware(request('/areas/04000/cities/04100/not-a-category')).status
    ).toBe(410);
  });

  // 2026-10-31 (IA-REGION-THEME-01): 旧 市区町村×分野は、対応するテーマに市区町村のページがあればそこへ 301
  test('旧市区町村カテゴリは対応するテーマの市区町村ページへ301 (無ければ市区町村プロフィールへ)', () => {
    const toTheme = middleware(request('/areas/05000/cities/05212/population'));
    expect(toTheme.status).toBe(301);
    expect(toTheme.headers.get('location')).toBe(
      'https://stats47.jp/areas/05000/cities/05212/population-dynamics'
    );
    // energy は対応するテーマが無い (AREA_CATEGORY_TO_THEME が空)
    const toCity = middleware(request('/areas/05000/cities/05212/energy'));
    expect(toCity.status).toBe(301);
    expect(toCity.headers.get('location')).toBe('https://stats47.jp/areas/05000/cities/05212');
  });

  test('市区町村×テーマは市区町村の対応があるテーマだけ通過', () => {
    expect(middleware(request('/areas/28000/cities/28202/labor-wages')).status).not.toBe(410);
    // テーマでも旧分野でもない名前は 410 (tourism は旧分野の名前なので市区町村のページへ 301 する)
    expect(middleware(request('/areas/28000/cities/28202/not-a-theme')).status).toBe(410);
  });

  test('公開記事カタログに無い blog slug は 410、既知記事と tag ハブは通過', () => {
    expect(middleware(request('/blog/BarChartRace')).status).toBe(410);
    expect(
      middleware(request('/blog/yogurt-spending-prefecture-gap')).status
    ).not.toBe(410);
    expect(middleware(request('/blog/tags')).status).not.toBe(410);
  });

  test.each([
    'airport-count-vs-wind-power-plant-count-facility',
    'dam-count-prefecture-gap',
    'dam-count-vs-road-expressway-length',
  ])('公開終了ブログ %s は旧R2本文の有無にかかわらず410', (slug) => {
    expect(middleware(request(`/blog/${slug}`)).status).toBe(410);
    expect(middleware(request(`/blog/${slug}?utm_source=old-link`)).status).toBe(410);
  });

  test('既にR2公開済みの記事は古いallowlist由来の410にしない', () => {
    expect(middleware(request('/blog/beer-peak-month-july-to-december')).status).not.toBe(410);
  });
});

describe('廃止ページ・旧カテゴリURLからテーマへの301 (表は config/legacy-theme-redirects.ts)', () => {
  // vitest.shims.ts の redirect は第 2 引数に数値しか受けない。本物の Next は { status } も受けるので合わせる。
  const originalRedirect = NextResponse.redirect;
  const originalNext = NextResponse.next;
  beforeAll(() => {
    NextResponse.redirect = ((url: string | URL, init?: number | ResponseInit) =>
      originalRedirect(url, typeof init === 'number' ? init : init?.status)) as typeof NextResponse.redirect;
    // 転送先がそのまま通過する (転送が続かない) ことを見るため、通過応答を作れるようにする
    NextResponse.next = () => new NextResponse();
  });
  afterAll(() => {
    NextResponse.redirect = originalRedirect;
    NextResponse.next = originalNext;
  });

  function legacyRequest(pathWithQuery: string): NextRequest {
    const req = new NextRequest(`https://stats47.jp${pathWithQuery}`);
    Object.defineProperty(req, 'nextUrl', { value: new URL(req.url) });
    return req;
  }

  test.each([
    ['/ports', '/themes/ports'],
    // 末尾スラッシュ付きも正規化と転送を 1 回の 301 で済ませる (/ports/ → /ports → … の 2 段にしない)
    ['/ports/', '/themes/ports'],
    ['/ports/?utm_source=x', '/themes/ports?utm_source=x'],
    ['/station-passengers/13000/', '/themes/railway'],
    ['/fishing-ports?x=1', '/themes/fishery-marine?x=1'],
    ['/station-passengers/13000', '/themes/railway'],
    ['/maps/highway-timeline/2020', '/themes/roads'],
    ['/gis-cross/migration-flow', '/themes/population-dynamics'],
    ['/gis-cross/depopulation-medical/x', '/themes/healthcare'],
    ['/gis-cross/sunshine-map?y=2', '/themes/climate?y=2'],
    ['/gis-cross/unknown', '/themes'],
    ['/gis-cross', '/themes'],
    ['/areas/13000/laborwage', '/areas/13000/labor-wages'],
    // 地方財政も 2026-11-12 から県×テーマの共通のページ (専用ページの特例をやめた)
    ['/areas/13000/administrativefinancial', '/areas/13000/local-finance'],
    ['/areas/13000/energy', '/areas/13000'],
  ])('%s を %s へ301する', (source, destination) => {
    const response = middleware(legacyRequest(source));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(`https://stats47.jp${destination}`);
  });

  /** 301 の転送先をもう一度 middleware に通し、転送が続かない (1 回で着地する) ことを確かめる */
  function expectSingleHop(source: string) {
    const first = middleware(legacyRequest(source));
    expect(first.status, source).toBe(301);
    const location = new URL(first.headers.get('location')!);
    const second = middleware(legacyRequest(`${location.pathname}${location.search}`));
    expect(second.status, `${source} → ${location.pathname}`).not.toBe(301);
  }

  test('廃止ページ表の全行が末尾スラッシュの有無にかかわらず 1 回の 301 で着地する', () => {
    // 日本全体のテーマの行 (2026-11-12) は /japan/<テーマ> を転送表から作る。それ以外の行は手で並べる
    const japanSources = LEGACY_THEME_PATH_REDIRECTS.filter(({ pattern }) => pattern.source.startsWith('^\\/japan\\/') || pattern.source.startsWith('^/japan/'))
      .map(({ pattern }) => pattern.source.replace(/^\^/, '').replace(/\\\//g, '/').replace(/\/\?\$$/, ''));
    const sources = ['/ports', '/fishing-ports', '/station-passengers', '/maps/highway-timeline', '/gis-cross/migration-flow', '/gis-cross/depopulation-medical', '/gis-cross/sunshine-map', '/gis-cross', ...japanSources];
    // 表に行を足したら sources にも足す (行と source の数が食い違うと落ちる)
    expect(japanSources.length).toBe(50);
    expect(sources.length).toBe(LEGACY_THEME_PATH_REDIRECTS.length);
    for (const source of sources) {
      expectSingleHop(source);
      expectSingleHop(`${source}/`);
    }
  });

  test('AREA_CATEGORY_TO_THEME の全行が先の規則に奪われず、表の転送先へ 1 回で着地する (死に行がない)', () => {
    for (const [categoryKey, themeSlug] of Object.entries(AREA_CATEGORY_TO_THEME)) {
      const response = middleware(legacyRequest(`/areas/13000/${categoryKey}`));
      const expected = themeSlug ? `/areas/13000/${themeSlug}` : '/areas/13000';
      expect(response.headers.get('location'), categoryKey).toBe(`https://stats47.jp${expected}`);
      expectSingleHop(`/areas/13000/${categoryKey}`);
    }
  });
});

// 2026-10-30 オーナー決定: 県×テーマの交点は 1 つの URL (/areas/県/テーマ)。テーマの ?pref= は同じ内容の県のページへ恒久転送する
describe('テーマの県の絞り込み (?pref=) は県ごとのページへ', () => {
  // 転送しない場合に middleware が呼ぶ NextResponse.next はテスト環境に無いので、Geo の節と同じく差し替える
  const originalNext = NextResponse.next;
  beforeAll(() => {
    NextResponse.next = () => new NextResponse();
  });
  afterAll(() => {
    NextResponse.next = originalNext;
  });

  function request(path: string): NextRequest {
    const nextRequest = new NextRequest(`https://stats47.jp${path}`);
    Object.defineProperty(nextRequest, 'nextUrl', { value: new URL(nextRequest.url) });
    return nextRequest;
  }

  test('県ごとのページを持つテーマは /areas/県/テーマ へ 301 し、ほかのクエリは残す', () => {
    const response = middleware(request('/themes/living-housing?pref=16000&utm_source=x'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://stats47.jp/areas/16000/living-housing?utm_source=x');
  });

  test('県コードでない値 (47都道府県の all) は転送しない', () => {
    expect(middleware(request('/themes/living-housing?pref=all')).status).not.toBe(301);
  });

  // 2026-11-12 オーナー決定: 日本全体のテーマ (/japan/<テーマ>) をすべて全国のテーマへまとめた (転送表 site.theme-redirects)。
  // 家計だけの品目のテーマは「食卓と家計の支出」(household-food-spending) の章へ
  test('日本全体のテーマは全国のテーマへ 301 し、家計の品目は食卓と家計の支出へ', () => {
    const moved = middleware(request('/japan/aging-society'));
    expect(moved.status).toBe(301);
    expect(moved.headers.get('location')).toMatch(/\/themes\/aging-society$/);
    expect(middleware(request('/japan/household-assets-debt')).headers.get('location')).toMatch(/\/themes\/household-assets-debt$/);
    expect(middleware(request('/japan/household-appliances')).headers.get('location')).toMatch(/\/themes\/household-food-spending$/);
  });

  test('県ごとのページを持たないテーマ (港湾) は転送しない', () => {
    expect(middleware(request('/themes/ports?pref=16000')).status).not.toBe(301);
  });

  // 2026-11-12: 地方財政も他のテーマと同じ (専用ページの特例をやめた)。専用ページが受けていた 2 桁の県コードも全テーマで受ける
  test('地方財政も県×テーマのページへ転送し、2 桁の県コードも受ける', () => {
    const fiveDigit = middleware(request('/themes/local-finance?pref=16000'));
    expect(fiveDigit.status).toBe(301);
    expect(fiveDigit.headers.get('location')).toContain('/areas/16000/local-finance');
    const twoDigit = middleware(request('/themes/living-housing?pref=13'));
    expect(twoDigit.status).toBe(301);
    expect(twoDigit.headers.get('location')).toContain('/areas/13000/living-housing');
  });
});
