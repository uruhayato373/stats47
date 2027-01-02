#!/usr/bin/env tsx
/**
 * 共通生成manifestを持たないassetを、local bytesのSHA-256を正典としてexact publishする。
 * 対象は `.local/r2` 内の明示key、または十分狭いprefix+extensionだけ。
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { config } from 'dotenv';

import { createS3ImageObjectStoreFromEnv } from '../image-pipeline';
import { assertR2WriteAllowed } from './_assert-ci-write';
import {
  expandKeysFileArgs,
  parseExactAssetArgs,
  publishExactR2Assets,
  resolveExactAssetCandidates,
} from './push-exact-r2-assets-core';

import {
  parseExactManifestArgs,
  publishExactR2Manifest,
  preflightExactR2Manifest,
  readExactR2Manifest,
} from './push-exact-r2-manifest-core';

const PROJECT_ROOT = resolve(__dirname, '..', '..', '..', '..');

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (
    args.some((arg) => arg === '--manifest' || arg.startsWith('--manifest='))
  ) {
    const { manifestPath, manifestSha256, dryRun, verifyOnly, concurrency } =
      parseExactManifestArgs(args);
    const manifest = readExactR2Manifest(
      PROJECT_ROOT,
      manifestPath,
      manifestSha256
    );
    if (verifyOnly) {
      preflightExactR2Manifest(PROJECT_ROOT, manifest);
      console.log(
        JSON.stringify({
          status: 'PASS',
          manifestSha256,
          files: manifest.files.length,
          bytes: manifest.files.reduce((sum, file) => sum + file.bytes, 0),
          verifyOnly: true,
        })
      );
      return;
    }
    config({ path: resolve(PROJECT_ROOT, '.env.local') });
    assertR2WriteAllowed({ op: 'push-exact-r2-manifest', dryRun, targets: manifest.files.map((file) => file.key) });
    const store = createS3ImageObjectStoreFromEnv();
    if (!store) throw new Error('R2 S3 authentication is required');
    const result = await publishExactR2Manifest({
      projectRoot: PROJECT_ROOT,
      manifest,
      store,
      dryRun,
      concurrency,
    });
    console.log(JSON.stringify({ ...result, concurrency }));
    return;
  }
  const { selection, dryRun } = parseExactAssetArgs(
    expandKeysFileArgs(process.argv.slice(2), (path) => readFileSync(path, 'utf8'))
  );
  config({ path: resolve(PROJECT_ROOT, '.env.local') });
  const candidates = resolveExactAssetCandidates(PROJECT_ROOT, selection);
  // ローカルでは Mac で作る prefix (sns/・media/note-backgrounds/ など) の key だけを通す (r2-key-classes.ts)
  assertR2WriteAllowed({ op: 'push-exact-r2-assets', dryRun, targets: candidates.map((candidate) => candidate.key) });
  const store = createS3ImageObjectStoreFromEnv();
  if (!store) {
    throw new Error(
      'R2_S3_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY が必要です'
    );
  }
  const result = await publishExactR2Assets({ candidates, store, dryRun });
  console.log(
    `exact publish: candidates=${result.candidates} changed=${result.changed} uploaded=${result.uploaded} skipped=${result.skipped}` +
      (dryRun ? ' (dry-run)' : '')
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
