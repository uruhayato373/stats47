import { expect, test, type Page } from '@playwright/test';

// Browser tests use fixture responses; persistence and guards use the real store in unit tests.
const pixel =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="#e8eff5"/><text x="80" y="170" font-size="64">SNS preview</text></svg>'
  );
async function fixture(page: Page) {
  const posts = Array.from({ length: 30 }, (_, i) => ({
    id: 1100 + i,
    platform: 'x',
    status: i === 29 ? 'draft' : 'scheduled',
    domain: ['household-receipt', 'area-atlas', 'rank-routes'][i % 3],
    content_key: `sample-${i}`,
    caption: `サンプル本文 ${i}`,
    scheduled_at: i === 29 ? null : '2026-10-12T03:10:00Z',
    approval: { state: 'approved' },
    revision: 'a'.repeat(64),
    media_candidates: [{ url: pixel, source: 'fixture' }],
  }));
  await page.route('**/api/inventory', (r) =>
    r.fulfill({ json: { posts, extras: [] } })
  );
  await page.route('**/api/limits', (r) => r.fulfill({ json: { limits: {} } }));
  await page.route('**/api/ig-consistency', (r) =>
    r.fulfill({ json: { onlyInJson: [], onlyInPosts: [] } })
  );
  return posts;
}

test.describe('/channel 投稿ID台帳', () => {
  test('送客の期間とSNS計測状況を表示し、投稿単位の成果と混同しない', async ({ page }) => {
    await fixture(page);
    await page.goto('/channel');
    const panel = page.locator('#referrals');
    await expect(panel.getByRole('heading', { name: 'SNSからサイトへの訪問' })).toBeVisible();
    await expect(panel).toContainText(/国内の訪問\s+\d{4}-\d{2}-\d{2}/);
    await expect(panel).toContainText('SNS指標の最終保存日');
    await expect(panel).toContainText('第三者の共有');
    await expect(panel.getByRole('row')).toHaveCount(5);
    expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  });

  test('画像と型・ページ送り・ID検索・台帳切替・再読込後の条件維持', async ({
    page,
  }) => {
    await fixture(page);
    await page.goto('/channel');
    await expect(page.getByTestId('sns-count')).toHaveText('30 件');
    await expect(
      page.getByRole('link', { name: '#1129', exact: true })
    ).toBeVisible();
    await page.getByRole('button', { name: '次へ', exact: true }).click();
    await expect(page.getByText('2 / 2 ページ', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('link', { name: '#1100', exact: true })
    ).toBeVisible();
    await page.getByRole('textbox', { name: '投稿を検索' }).fill('#1109');
    await expect(page.getByTestId('sns-count')).toHaveText('1 件');
    await expect(
      page.getByRole('link', { name: '#1109', exact: true })
    ).toBeVisible();
    await page.getByRole('button', { name: '台帳表示', exact: true }).click();
    await expect(
      page.getByRole('columnheader', { name: 'ID / 画像' })
    ).toBeVisible();
    await page.reload();
    await expect(page.getByRole('textbox', { name: '投稿を検索' })).toHaveValue(
      '#1109'
    );
    await expect(
      page.getByRole('button', { name: '台帳表示', exact: true })
    ).toHaveAttribute('aria-pressed', 'true');
    // 再読込の直後は画面の準備 (hydration) 前で、押しても効かないことがある (2026-10-27 に件数の要約チャートを足して
    // 準備が遅くなった)。全件 (30 件) に戻るまで押し直す
    await expect(async () => {
      await page.getByRole('button', { name: '絞り込みを解除' }).click();
      await expect(page.getByTestId('sns-count')).toHaveText('30 件', { timeout: 1_000 });
    }).toPass();
    await page
      .getByRole('combobox', { name: '画像の型' })
      .selectOption('area-atlas');
    await expect(page.getByTestId('sns-count')).toHaveText('10 件');
    await page
      .getByRole('combobox', { name: '媒体', exact: true })
      .selectOption('instagram');
    await expect(
      page.getByText('該当する投稿がありません。検索条件を変更してください。')
    ).toBeVisible();
  });

  test('画像を確認しながら下書き編集。失敗時も本文を保持、保存成功を一覧へ反映', async ({
    page,
  }) => {
    const posts = await fixture(page);
    let attempts = 0;
    await page.route('**/api/posts/1129/caption', async (r) => {
      const body = r.request().postDataJSON();
      expect(r.request().method()).toBe('PATCH');
      expect(body.revision).toBe('a'.repeat(64));
      expect(body.caption).toBe('編集した本文\n2行目');
      if (attempts++ === 0)
        return r.fulfill({
          status: 409,
          json: { error: '別の操作で更新されています。' },
        });
      posts[29] = {
        ...posts[29],
        caption: body.caption,
        approval: { state: 'pending' },
        revision: 'b'.repeat(64),
      };
      return r.fulfill({ json: { post: posts[29] } });
    });
    await page.goto('/channel?status=draft');
    await page
      .getByRole('button', {
        name: '投稿 #1129 の画像と本文を開く',
        exact: true,
      })
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('img')).toBeVisible();
    await page
      .getByLabel('下書き本文', { exact: true })
      .fill('編集した本文\n2行目');
    await page
      .getByRole('button', { name: '下書きを保存', exact: true })
      .click();
    await expect(dialog.getByRole('alert')).toHaveText(
      '別の操作で更新されています。'
    );
    await expect(page.getByLabel('下書き本文', { exact: true })).toHaveValue(
      '編集した本文\n2行目'
    );
    await page
      .getByRole('button', { name: '下書きを保存', exact: true })
      .click();
    await expect(dialog.getByRole('status')).toContainText(
      '下書きを保存しました'
    );
    await expect(
      page.getByRole('button', { name: '下書きを保存', exact: true })
    ).toBeDisabled();
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(
      page.getByText('編集した本文 2行目', { exact: true })
    ).toBeVisible();
    await expect(page.getByText('承認待ち', { exact: true })).toBeVisible();
  });

  test('予約済みは本文を閲覧、JSTを表示し編集・投稿ボタンを出さない', async ({
    page,
  }) => {
    await fixture(page);
    await page.goto('/channel?q=1109');
    await page
      .getByRole('button', {
        name: '投稿 #1109 の画像と本文を開く',
        exact: true,
      })
      .click();
    const dialog = page.getByRole('dialog');
    await expect(
      dialog.getByText('予約日時: 2026/10/12 12:10 JST')
    ).toBeVisible();
    await expect(dialog.locator('textarea')).toHaveCount(0);
    await expect(
      page.getByRole('button', {
        name: /下書きを保存|予約投稿|即時投稿|dry-run/,
      })
    ).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);
  });
});

test('展開候補は予約前だけを表示し、出どころと準備状況を保持する', async ({ page }) => {
  await fixture(page);
  await page.route('**/api/inventory', r => r.fulfill({ json: { posts: [
    { id: 1200, platform: 'x', status: 'draft', domain: 'area-atlas', caption: '本文', planning: { origin: 'new-format', batch: '2026-10-11', title: '沖縄県図鑑', preview_only: false, note: '対象年を確認' }, media_candidates: [{url:pixel, source:'local'}] },
    { id: 1201, platform: 'instagram', status: 'draft', domain: 'ranking', caption: '', planning: { origin: 'material-import', batch: '2026-10-11', title: '確認用の素材', preview_only: true, note: '表紙だけ' }, media_candidates: [{url:pixel, source:'local'}] },
    { id: 1202, platform: 'x', status: 'scheduled', scheduled_at: '2026-10-12', domain: 'area-atlas' },
  ], extras: [] } }));
  await page.goto('/channel?scope=candidates');
  await expect(page.getByTestId('sns-count')).toHaveText('2 件');
  await expect(page.getByRole('link', {name:'#1202',exact:true})).toHaveCount(0);
  await page.getByRole('combobox', {name:'候補の出どころ'}).selectOption('new-format');
  await expect(page.getByTestId('sns-count')).toHaveText('1 件');
  await expect(page.getByRole('heading', {name:'沖縄県図鑑'})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('combobox', {name:'候補の出どころ'})).toHaveValue('new-format');
  // 再読込の直後は画面の準備 (hydration) 前で、選択が効かないことがある。目的の候補が出るまで選び直す
  await expect(async () => {
    await page.getByRole('combobox', {name:'候補の出どころ'}).selectOption('');
    await page.getByRole('combobox', {name:'準備状況'}).selectOption('preview');
    await expect(page.getByRole('heading', {name:'確認用の素材'})).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await expect(page.getByTestId('sns-count')).toHaveText('1 件');
});

test('内部比較で同じ問いの画像・動画・着地先を確認できる', async ({ page, request }) => {
  await page.goto('/channel/image-templates/review#experiments');
  const panel = page.locator('#experiments');
  await expect(panel).toContainText('型の採用と投稿の承認は別');
  await expect(panel.getByRole('heading', { level: 3 })).toHaveCount(10);
  await expect(panel.getByRole('link', { name: /着地先/ })).toHaveCount(10);
  await expect(page.locator('#shared-assets')).toContainText('素材欠損');
  await expect(panel.getByRole('button',{name:/配信|投稿|予約/})).toHaveCount(0);
  const mediaCount = await panel.locator('img, video').count() - await panel.locator('#ig-food video').count();
  if(process.env.SNS_REVIEW_REQUIRED==='1')expect(mediaCount).toBe(30);
  await expect(panel.getByText('講評と変更点',{exact:true})).toHaveCount(8);
  await expect(panel.getByRole('group',{name:'比較の並べ方'})).toHaveCount(4);
  const pilot = panel.locator('#pilot');
  await expect(pilot.locator('article')).toHaveCount(9);
  const food=pilot.locator('#ig-food');
  expect(await food.locator('video').count()+await food.getByText('動画は素材を保全したDriveを接続して確認できます。').count()).toBe(5);
  await expect(food.locator('article')).toHaveCount(5);
  await expect(food).toContainText('utm_campaign=kakei-dec26');
  for(const id of [1213,1214,1215,1216,1217]) await expect(food.locator('article').filter({hasText:'#'+id})).toHaveCount(1);
  const reels = pilot.locator('article').filter({hasText:'共用プロフィール経由の国内流入'});
  await expect(reels).toHaveCount(2);
  await expect(reels.first()).toContainText('国内7日');
  await expect(reels.last()).toContainText('国内28日');
  for(const detail of await pilot.getByRole('button',{name:'本文と計測リンク'}).all())await detail.click();
  await expect(pilot.locator('article').filter({hasText:'utm_source=x'})).toHaveCount(2);
  await expect(pilot.locator('article').filter({hasText:'utm_content=profile'})).toHaveCount(2);
  await expect(pilot).not.toContainText('{{url}}');
  await expect(pilot.locator('article a[href^="/channel/"]')).toHaveCount(4);
  const additional = pilot.locator('ul').filter({has:page.locator('a[href="/channel/1201"]')});
  await pilot.getByRole('button',{name:/X地図の効果検証/}).click();
  await expect(additional.locator('a[href^="/channel/"]')).toHaveCount(14);
  await expect(additional.locator('a[href="/channel/1197"]')).toContainText('千代田区');
  await expect(additional).toContainText('国内7日');
  await expect(additional).toContainText('国内28日');
  await expect(additional.locator('a[href="/channel/1201"]')).toContainText('人口密度');
  await expect(pilot.getByRole('button',{name:/のURLをコピー/})).toHaveCount(3);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async (url:string)=>{document.body.dataset.pilotUrl=url}}}));
  for(const label of ['銭湯の数','簡易宿所の数']){
    const card=pilot.locator('article').filter({hasText:label});
    await card.getByRole('button',{name:label+'のURLをコピー'}).click();
    await expect(card.getByRole('status')).toHaveText('計測用URLをコピーしました');
    const copied = new URL((await page.locator('body').getAttribute('data-pilot-url'))!);
    expect(copied.searchParams.get('utm_content')).toBe('profile');
    expect(copied.searchParams.get('utm_source')).toBe('instagram');
    expect(copied.pathname).toBe('/ranking/'+(label==='銭湯の数'?'public-bath-count':'number-of-simple-lodging-facilities'));
  }
  expect(await pilot.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  const plans=panel.getByText('誘導と計測の確認（国内28日）',{exact:true});
  await expect(plans).toHaveCount(4);
  for(const plan of await plans.all())await plan.click();
  await expect(panel.locator('code').filter({hasText:'utm_source=x'})).toHaveCount(4);
  await expect(panel.locator('code').filter({hasText:'utm_source=instagram'})).toHaveCount(2);
  await expect(panel.locator('a[href*="utm_"]')).toHaveCount(0);
  expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  if (mediaCount === 30) {
    const first=panel.locator('section').filter({hasText:'夜より昼の人口が多い街'}).first();
    const sources=()=>first.locator('img').evaluateAll(list=>list.map(el=>el.getAttribute('src')?.match(/(hook|edit)-[ab]/)?.[0]));
    expect(await sources()).toEqual(['hook-a','edit-a','hook-b','edit-b']);
    await first.getByRole('button',{name:'同じ版でA・B比較'}).click();
    await expect.poll(sources).toEqual(['hook-a','hook-b','edit-a','edit-b']);
    await first.getByRole('button',{name:'同じ案で新旧比較'}).click();
    await expect.poll(sources).toEqual(['hook-a','edit-a','hook-b','edit-b']);
    await first.getByRole('button',{name:'改善版を先に表示'}).click();
    await expect.poll(sources).toEqual(['edit-a','hook-a','edit-b','hook-b']);
    await first.getByRole('button',{name:'原案を先に表示'}).click();
    const race = panel.locator('section').filter({hasText:'一般公衆浴場数の首位争い'}).first();
    const videos=race.locator('video');
    await expect(videos).toHaveCount(4);
    await race.getByRole('button',{name:'一緒に再生'}).click();
    await expect.poll(()=>videos.evaluateAll(els=>els.every(el=>!(el as HTMLVideoElement).paused && (el as HTMLVideoElement).currentTime>0))).toBe(true);
    await race.getByRole('button',{name:'2.4秒',exact:true}).click();
    await expect.poll(()=>videos.evaluateAll(els=>els.every(el=>(el as HTMLVideoElement).paused && Math.abs((el as HTMLVideoElement).currentTime-2.4)<0.05))).toBe(true);
    await expect(panel.getByRole('img',{name:/全国55のうち/})).toHaveCount(1);
    await expect(panel.getByLabel(/東京と大阪、差は１か所/)).toHaveCount(1);
    const maps = panel
      .locator('section')
      .filter({ hasText: 'TIMELINE' })
      .last();
    const clips = maps.locator('video');
    await expect(clips).toHaveCount(2);
    await expect
      .poll(() =>
        clips.evaluateAll((list) =>
          list.every((el) => (el as HTMLVideoElement).readyState >= 1)
        )
      )
      .toBe(true);
    for (const [label, target] of [
      ['結末', 9.5],
      ['1.3秒', 1.3],
      ['冒頭', 0],
    ] as const) {
      await maps.getByRole('button', { name: label, exact: true }).click();
      await expect
        .poll(() =>
          clips.evaluateAll(
            (list, seconds) =>
              list.every((el) => {
                const video = el as HTMLVideoElement;
                return (
                  video.paused &&
                  !video.seeking &&
                  Math.abs(video.currentTime - seconds) < 0.05
                );
              }),
            target
          )
        )
        .toBe(true);
    }
  }
  expect(mediaCount+await panel.getByText('この版の見本は未生成です。').count()).toBe(30);
  if (mediaCount) {
    await panel.getByRole('button',{name:/評価を記録|評価を編集|見本変更・再審査/}).first().click();
    await expect(panel.getByLabel('統計・年・地域と着地先が一致').first()).toBeVisible();
    await expect(panel.getByRole('button',{name:'評価を保存'})).toBeVisible();
  }
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  for (const media of await panel.locator('img, video').all()) {
    const src = await media.getAttribute('src');
    const response = await request.get(src!, { headers: { Range: 'bytes=0-63' } });
    if (src!.split('?')[0].endsWith('.png')) {
      expect(response.headers()['content-type']).toBe('image/png');
      await media.scrollIntoViewIfNeeded();
      await expect.poll(() => media.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(1080);
    } else {
      expect(response.status()).toBe(206);
      expect(response.headers()['content-type']).toBe('video/mp4');
      expect((await response.body()).length).toBe(64);
    }
  }
});

test('投稿比較で21本から経路別に絞り、次の問いと期間を確認する', async ({
  page,
}) => {
  await fixture(page);
  await page.goto('/channel#impact');
  const panel = page.locator('#impact');
  const rows = panel.getByRole('button', { name: /の比較詳細/ });
  await expect(rows).toHaveCount(5);
  await panel.getByRole('button', { name: '全21本を表示' }).click();
  await expect(rows).toHaveCount(21);
  const scope = panel.getByLabel('比較する導線');
  for (const [value, n] of [
    ['x', 14],
    ['ig', 7],
    ['profile', 2],
    ['food', 5],
  ] as const) {
    await scope.selectOption(value);
    await expect(rows).toHaveCount(n);
  }
  await panel.getByLabel('投稿比較の並び順').selectOption('yen');
  await panel.getByRole('button', { name: /#1213 / }).click();
  await expect(
    panel.getByRole('link', { name: /いかを多く買う街/ })
  ).toHaveAttribute('href', /\/ranking\/squid-consumption-expenditure$/);
  await panel.getByLabel('流入と収益の期間').selectOption('28');
  await expect(panel.getByText('公開前を含む28日間の参考値')).toBeVisible();
  await expect(panel.getByText('次に試す題材')).toHaveCount(0);
  expect(
    await panel.evaluate((el) => el.scrollWidth - el.clientWidth)
  ).toBeLessThanOrEqual(1);
});

test('次週の制作と承認は投稿比較から参照し、初回表示だけでは予約しない',async({page})=>{
 await fixture(page);
 let writes=0;
 await page.route('**/api/sns-next-week',r=>{writes++;return r.abort()});
 await page.goto('/channel#impact');
 await page.getByRole('link',{name:'次の7日間を確認・承認'}).click();
 await expect(page.locator('#next-week')).toBeVisible();
 await expect(page.locator('#next-week')).toContainText('初週の計測後に1回だけ制作');
 expect(writes).toBe(0);
});
