import { ListObjectsV2Command } from '@aws-sdk/client-s3';

import { getS3Client } from '../../lib/clients/get-s3-client';
import inventory from '../../../../../data/geo/ksj/license-retention-20260905.json';
import blogPublicPrivateFiles from '../../../../../data/blog/public-private-files-retention-20261116.json';
import supersededGeoFiles from '../../../../../data/geo/ksj/superseded-v24-retention-20261229.json';
import { SITE } from '@stats47/types';

export interface RetentionObject {
  key: string;
  bytes: number;
  etag: string;
}

/**
 * Immutable approved objects, not a user-supplied prefix or manifest.
 * 先頭は KSJ の利用条件の撤去 (r2-retention.ts が [0] を KSJ として読む)。後ろはキー単位で消すほかの承認済みの一覧:
 * blog-public-private-files-20261116 = 公開 R2 に残った記事の審査記録・prompt (2026-11-16 オーナー承認。控えは Google Drive の stats47/ブログ/公開R2から外した審査記録とprompt/2026-11-16)。
 * superseded-ksj-a51-a53-v24-20261229 = 版 25 へ替えた A51・A53 の旧版 24 (2026-12-22 オーナー承認。2026-12-29 (JST) より前は消せない)。
 */
export const LICENSE_RETENTION_TARGETS: {
  id: string;
  prefixes: string[];
  objects: RetentionObject[];
  /** 承認された削除日 (JST)。これより前の --apply は止める */
  notBefore?: string;
}[] = [...inventory, ...blogPublicPrivateFiles, ...supersededGeoFiles];

export function assertRetentionDateReached(notBefore: string | undefined, now = new Date()): void {
  const today = new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (notBefore && today < notBefore) throw new Error(`Retention approved for ${notBefore} (JST) or later; today is ${today}`);
}

export function assertUnchangedRetentionInventory(
  expected: readonly RetentionObject[],
  actual: readonly RetentionObject[],
): void {
  const current = new Map(actual.map((object) => [object.key, object]));
  if (current.size !== actual.length || new Set(expected.map((object) => object.key)).size !== expected.length) {
    throw new Error('License retention inventory contains duplicate keys');
  }
  if (expected.length !== actual.length || expected.some((object) => {
    const found = current.get(object.key);
    return !found || found.bytes !== object.bytes || found.etag !== object.etag;
  })) {
    throw new Error('License retention inventory changed; no objects may be deleted');
  }
}

/** S3 only: never silently compare against a local staging directory. */
export async function listLicenseRetentionObjects(prefixes: readonly string[]): Promise<RetentionObject[]> {
  const client = getS3Client();
  const objects: RetentionObject[] = [];
  for (const prefix of prefixes) {
    let cursor: string | undefined;
    do {
      const response = await client.send(new ListObjectsV2Command({
        Bucket: SITE.r2Bucket, Prefix: prefix, ContinuationToken: cursor,
      }));
      for (const object of response.Contents ?? []) {
        if (!object.Key || object.Size === undefined || !object.ETag) {
          throw new Error('Incomplete S3 inventory; refusing deletion');
        }
        // A file-prefix must not accidentally include similarly named siblings.
        if (!prefix.endsWith('/') && object.Key !== prefix) continue;
        objects.push({ key: object.Key, bytes: object.Size, etag: object.ETag });
      }
      if (response.IsTruncated && !response.NextContinuationToken) {
        throw new Error('Truncated S3 inventory without continuation token');
      }
      cursor = response.IsTruncated ? response.NextContinuationToken : undefined;
    } while (cursor);
  }
  return objects;
}
