/** 同じMac上の共用2口座だけを扱う。片方で利用中なら新たなパスワード送信を止める。 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';

export function sharedAspPlan(source, root, local, { home = homedir(), now = Date.now() } = {}) {
  if (!['a8','moshimo'].includes(source) || resolve(root) !== join(home, 'stats47')) return null;
  const base = join(home, 'Library/Application Support/doboku-note/playwright-auth');
  const path = join(base, 'states', 'playwright-' + source + '-state.json');
  const record = join(base, 'metadata', source + '.last-status.json');
  const locked = join(base, 'locks', source + '.lock');
  const failed = join(base, 'metadata', source + '.autologin-failed');
  if (!existsSync(base)) return null;
  const hold = { path: null, hold: true };
  if (existsSync(locked) || existsSync(failed)) return hold;
  try {
    const { status, checkedAt } = JSON.parse(readFileSync(record, 'utf8'));
    const checked = Date.parse(checkedAt);
    if (!(checked <= now && now - checked < 86400000)) return hold;
    if (status === 'expired') return { path: null, hold: false };
    if (status !== 'authenticated') return hold;
    const saved = statSync(path);
    if (saved.mtimeMs > checked || (existsSync(local) && statSync(local).mtimeMs >= saved.mtimeMs)) return hold;
    return { path, hold: true };
  } catch { return hold; }
}
