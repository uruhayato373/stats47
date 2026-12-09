import 'server-only';

import { fetchFromR2AsJson } from '@stats47/r2-storage/server';
import {
  areaThemeCommentaryKeyPath,
  parseAreaThemeCommentary,
  type AreaThemeCommentary,
} from '@stats47/ranking';

/**
 * 都道府県×テーマのページの解説 (AREA-THEME-COMMENTARY-01) を R2 から読む。中身はデプロイ時に配信値で監査を通ったものだけ。
 * 無い・読めない・形が違う・別の県やテーマのものは null にして、ページ本体は出す (解説を出さないだけ)。
 */
export async function readAreaThemeCommentary(
  areaCode: string,
  themeKey: string,
  fetchJson: (key: string) => Promise<unknown> = fetchFromR2AsJson,
): Promise<AreaThemeCommentary | null> {
  try {
    const raw = await fetchJson(areaThemeCommentaryKeyPath(areaCode, themeKey));
    if (raw == null) return null;
    const content = parseAreaThemeCommentary(raw);
    return content.areaCode === areaCode && content.themeKey === themeKey ? content : null;
  } catch {
    return null;
  }
}
