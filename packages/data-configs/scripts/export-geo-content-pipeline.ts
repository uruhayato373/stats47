import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PREFECTURE_COUNT } from '@stats47/area';

import {
  GEO_CONTENT_LIFECYCLE,
  GEO_LIFECYCLE_ALL_ANALYSES,
  type GeoAnalysis,
} from '../src/geo';

interface EvidenceManifest {
  schemaVersion: number;
  generatedAt: string;
  quality: {
    detailAreas: number;
    conservationChecks: number;
    sourceRecords: number;
    derivedRecords: number;
    maxDetailBytes: number;
  };
}

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../..'
);
const outputPath = path.join(
  repoRoot,
  '.local/geo-content-pipeline/items.json'
);
const legacyPublicStagingPath = path.join(
  repoRoot,
  '.local/r2/app/geo/content-pipeline/items.json'
);
const analyses = new Map<string, GeoAnalysis>(
  GEO_LIFECYCLE_ALL_ANALYSES.map((analysis) => [analysis.id, analysis])
);

function sha256(filePath: string): string {
  return createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

const items = GEO_CONTENT_LIFECYCLE.map((content) => {
  const analysis = analyses.get(content.analysisId);
  if (!analysis) throw new Error(`analysis not found: ${content.analysisId}`);

  let evidence = null;
  if (analysis.evidenceManifestKey) {
    const manifestPath = path.join(
      repoRoot,
      '.local/r2',
      analysis.evidenceManifestKey
    );
    if (!fs.existsSync(manifestPath)) {
      throw new Error(
        `evidence manifest missing: ${analysis.evidenceManifestKey}`
      );
    }
    const manifest = JSON.parse(
      fs.readFileSync(manifestPath, 'utf8')
    ) as EvidenceManifest;
    if (
      manifest.quality.detailAreas !== PREFECTURE_COUNT ||
      manifest.quality.conservationChecks !== PREFECTURE_COUNT
    ) {
      throw new Error(
        `evidence gate failed: ${analysis.slug} detail=${manifest.quality.detailAreas} conservation=${manifest.quality.conservationChecks}`
      );
    }
    evidence = {
      manifestKey: analysis.evidenceManifestKey,
      sha256: sha256(manifestPath),
      generatedAt: manifest.generatedAt,
      quality: manifest.quality,
    };
  }

  return {
    ...content,
    analysisKind: analysis.analysisKind,
    metricKeys: analysis.metricKeys,
    sourceLayers: analysis.sourceLayers,
    spatialOperations: analysis.spatialOperations,
    aggregateKey: analysis.r2Key ?? null,
    evidence,
    publicationReady:
      content.free.status === 'ready' &&
      (analysis.analysisKind === 'baseline' || evidence !== null),
  };
});

const output = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  source: 'packages/data-configs/src/geo/content-lifecycle.ts',
  summary: {
    contents: items.length,
    publicationReady: items.filter((item) => item.publicationReady).length,
    evidenceComplete: items.filter((item) => item.evidence !== null).length,
    themeConnections: items.reduce(
      (sum, item) => sum + item.themeKeys.length,
      0
    ),
    paidProducts: items.filter((item) => item.paid !== null).length,
  },
  items,
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
if (fs.existsSync(legacyPublicStagingPath)) {
  fs.rmSync(legacyPublicStagingPath);
}
console.log(
  `✅ Geo content pipeline: ${path.relative(repoRoot, outputPath)} (${items.length} contents)`
);
