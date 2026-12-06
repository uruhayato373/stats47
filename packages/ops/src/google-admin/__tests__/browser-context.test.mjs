import test from 'node:test';
import assert from 'node:assert/strict';
import { adminLaunchOptions } from '../browser-context.mjs';

// 意図: Playwright 既定の --use-mock-keychain / --password-store=basic で開くと、素の Chrome がキーチェーンの鍵で
// 暗号化した認証 cookie を復号できずに捨てる (2026-12-02 に 48 → 3 件、12-06 に一時コピーで 7 → 0 件を再現)。
// 専用プロファイルは必ずこの 2 つを外して開く。
test('専用プロファイルはキーチェーンの代用を外して開く (認証 cookie を捨てない)', () => {
  const options = adminLaunchOptions();
  for (const arg of ['--use-mock-keychain', '--password-store=basic', '--enable-automation']) {
    assert.ok(options.ignoreDefaultArgs.includes(arg), arg);
  }
  assert.equal(options.channel, 'chrome');
  assert.equal(options.headless, false);
  assert.equal(adminLaunchOptions({ headless: true }).headless, true);
  assert.equal(options.acceptDownloads, false);
});
