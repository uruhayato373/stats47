import { createHash } from 'node:crypto';

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * 台帳の 1 件 (sitePublication) を、いま配信している生成記録 (generation.json) と突き合わせる。
 * 画像は取らない。戻り値の image は「この SHA の画像が配信されているかを確かめてから record を書く」という指示。
 * @returns {{changed: false} | {changed: true, imageKey: string, sha256: string, record: object}}
 */
export function compareSitePublication(publication, manifestBytes) {
  const manifest = JSON.parse(Buffer.from(manifestBytes).toString('utf8'));
  if (manifest.kind !== 'stats47-image-generation' || manifest.schemaVersion !== 1 || !Array.isArray(manifest.assets))
    throw Error('Unexpected generation manifest');
  const asset = manifest.assets.find((a) => a.variant === 'ogp');
  if (!asset) throw Error('Manifest has no ogp asset');
  if (asset.key !== publication.imageKey) throw Error(`OGP key changed: ${asset.key}`);
  if (!/^[a-f0-9]{64}$/.test(asset.sha256) || asset.width !== 1200 || asset.height !== 630)
    throw Error('Invalid ogp asset in manifest');
  if (asset.sha256 === publication.sha256) return { changed: false };
  return {
    changed: true,
    imageKey: asset.key,
    sha256: asset.sha256,
    // 配信物から読み直した記録なので、どの run が作ったかは書かない (確かめていないため)
    record: {
      manifestKey: publication.manifestKey,
      fingerprint: manifest.fingerprint,
      manifestSha256: sha256(manifestBytes),
      imageKey: asset.key,
      sha256: asset.sha256,
      url: publication.url,
      source: 'live-manifest',
      generatedAt: manifest.generatedAt,
    },
  };
}
