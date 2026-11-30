import { createHash } from 'node:crypto';
import sharp from 'sharp';

export const sha256 = (value) =>
  createHash('sha256').update(value).digest('hex');
export const assetPath = (url) =>
  url ? new URL(url).origin + new URL(url).pathname : null;

/** Accept note's PNG optimization while rejecting large or concentrated changes. */
export function assertPublicCoverPixels(actual, expected) {
  if (actual.length !== expected.length) throw Error('image channels');
  let delta = 0, largeDelta = 0;
  for (let i = 0; i < actual.length; i++) {
    const difference = Math.abs(actual[i] - expected[i]);
    delta += difference;
    if (difference >= 30) largeDelta++;
  }
  const meanPixelError = delta / actual.length;
  const largeDeltaFraction = largeDelta / actual.length;
  if (meanPixelError > 5 || largeDeltaFraction > 0.01)
    throw Error(`public image differs: MAE=${meanPixelError}, largeDelta=${largeDeltaFraction}`);
  return { meanPixelError, largeDeltaFraction };
}

/**
 * note's palette quantisation spreads a small error over the whole image; a sibling article of the same template
 * differs only in a few small text areas, which a whole-image mean hides (2026-11-04: b-ref-prc-a48/a50 passed).
 * Reject when any block's own mean error is far above anything quantisation produces.
 * Measured on the real pairs (2026-11-30): the worst block of a correct delivery was 21.3 across 439 current covers
 * (26.2 among the 6 that already fail the whole-image gate) and 12.0 across the 86 reference-style covers;
 * the two sibling mix-ups that pass the whole-image gate scored 116.6 and 118.0.
 */
const BLOCK = 32, BLOCK_MAE_LIMIT = 30;
export function assertNoLocalizedChange(actual, expected, width, height, channels = 3) {
  for (let top = 0; top < height; top += BLOCK) for (let left = 0; left < width; left += BLOCK) {
    let delta = 0, count = 0;
    for (let y = top; y < Math.min(top + BLOCK, height); y++) for (let x = left; x < Math.min(left + BLOCK, width); x++)
      for (let c = 0; c < channels; c++, count++) delta += Math.abs(actual[(y * width + x) * channels + c] - expected[(y * width + x) * channels + c]);
    if (delta / count > BLOCK_MAE_LIMIT)
      throw Error(`public image differs: block MAE=${delta / count} at ${left},${top}`);
  }
}

/** Compare a note delivery with the adopted original. A mismatch is a result, not a crash: archive keeps the observed copy. */
export async function comparePublicCover(publicBytes, approvedBytes) {
  const pixels = (bytes) => sharp(bytes).resize(1280, 670).removeAlpha().raw().toBuffer();
  try {
    const [actual, expected] = [await pixels(publicBytes), await pixels(approvedBytes)];
    const whole = assertPublicCoverPixels(actual, expected);
    assertNoLocalizedChange(actual, expected, 1280, 670);
    return { matched: true, ...whole };
  }
  catch (error) {
    if (!error.message.startsWith('public image differs')) throw error;
    return { matched: false, reason: error.message };
  }
}

/** A visual review covers one exact set: the adopted original, the delivered bytes and the public URL. */
export const coverReviewToken = ({ adoptedSha256, deliveredSha256, publicUrl }) =>
  sha256([adoptedSha256, deliveredSha256, assetPath(publicUrl)].join('\n')).slice(0, 16);

/**
 * The review record that applies to what was just observed, or null. A token given now must name exactly these
 * images (a stale one stops); an earlier record applies only while all three are unchanged.
 */
export function resolveCoverReview({ observed, previous = null, token = null, reviewedAt }) {
  if (token) {
    if (token !== coverReviewToken(observed))
      throw Error('cover review token does not match the current images; compare them again');
    return { ...observed, reviewedAt };
  }
  return previous && coverReviewToken(previous) === coverReviewToken(observed) ? previous : null;
}

/** The public copy is an archive of the adopted revision only when the pixels agree or this exact pair was reviewed by eye. */
export const publishedRevisionAfterArchive = (archivedId, approvedId, comparison, reviewedMatch = false) =>
  approvedId && (comparison?.matched || reviewedMatch) ? approvedId : archivedId;

/** Include already delivered revisions so a partial batch keeps the same journal. */
export const coverOperationVersion = (articles) =>
  `ledger-${sha256(articles.map((a) => `${a.key}:${a.sha256}`).sort().join('\n')).slice(0, 16)}`;

/** Changing a CLI selection must not conceal an earlier uncertain image POST. */
export function findCoverOperation(journals, article) {
  const operations = journals.flatMap((journal) => {
    if (journal.account !== 'stats47') throw Error('journal account mismatch');
    // 'superseded' closes an operation only after inspection is recorded (supersededBy + inspection).
    return journal.articles.filter((a) => a.key === article.key
      && !(a.status === 'superseded' && a.supersededBy && a.inspection)
      && (a.sourceSha256 === article.sha256 || a.status !== 'verified'));
  });
  if (operations.length > 1) throw Error('multiple cover operations require inspection ' + article.key);
  return operations[0] ?? null;
}
const preservedFields = [
  'id',
  'key',
  'user_id',
  'status',
  'type',
  'name',
  'body',
  'separator',
  'price',
  'hashtag_notes',
  'belonging_magazine_keys',
  'publish_at',
  'is_pinned',
  'is_profiled',
  'is_r18',
  'disable_comment',
  'is_refund',
  'is_limited',
];

/** note returns tags created in the same second in no fixed order; compare the tag names as a set. */
const fingerprintValue = (key, value) => key === 'hashtag_notes' && Array.isArray(value)
  ? [...new Set(value.map((tag) => tag?.hashtag?.name))].sort()
  : value ?? null;

/** Public content hashes only: never persist paid text or send article updates. */
export function contentFingerprint(detail) {
  return Object.fromEntries(
    preservedFields.map((key) => [
      key,
      sha256(JSON.stringify(fingerprintValue(key, detail[key]))),
    ])
  );
}

export function assertPreserved(before, after) {
  const a = contentFingerprint(before),
    b = contentFingerprint(after);
  const changed = preservedFields.filter((key) => a[key] !== b[key]);
  if (changed.length)
    throw Error(`article_content_changed:${changed.join(',')}`);
  return a;
}

export function assertTarget(detail, article) {
  if (
    detail?.key !== article.noteId ||
    detail?.user?.urlname !== 'stats47' ||
    detail?.status !== 'published' ||
    !Number.isSafeInteger(detail?.id) ||
    detail.id <= 0 ||
    article.noteUrl !== `https://note.com/stats47/n/${detail.key}`
  )
    throw Error('target_identity_mismatch');
}

export function assertProduction(article, bytes, dimensions) {
  if (!['create', 'improve'].includes(article.action))
    throw Error('not_a_change');
  if (article.sha256 !== sha256(bytes))
    throw Error('cover_file_changed_after_review');
  if (dimensions.width !== 1280 || dimensions.height !== 670)
    throw Error('cover_dimensions');
  for (const gate of ['textBounds', 'textOverlap', 'visualReview']) {
    if (article.quality?.[gate] !== 'pass') throw Error(`cover_gate:${gate}`);
  }
}

/** Transport contract observed from the actual cover upload UI (2026-09-12). */
export function uploadInBrowser({ noteId, width, height }) {
  return `(async()=>{try{
    if(location.origin!=='https://note.com')throw Error('wrong_origin');
    const bytes=Uint8Array.from(atob(window.__noteCoverBytes),c=>c.charCodeAt(0));
    delete window.__noteCoverBytes;
    const form=new FormData();
    form.append('note_id',${JSON.stringify(String(noteId))});
    form.append('file',new File([bytes],'blob',{type:'image/png'}));
    form.append('width',${JSON.stringify(String(width))});
    form.append('height',${JSON.stringify(String(height))});
    const r=await fetch('https://note.com/api/v1/image_upload/note_eyecatch',{method:'POST',credentials:'include',headers:{'X-Requested-With':'XMLHttpRequest'},body:form});
    window.__noteCoverResult={status:r.status,body:await r.json()};
  }catch(e){window.__noteCoverResult={error:e.message};}})(); true`;
}
