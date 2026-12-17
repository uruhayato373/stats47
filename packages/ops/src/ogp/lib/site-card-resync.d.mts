export interface LiveSitePublication {
  manifestKey: string; fingerprint: string; manifestSha256: string; imageKey: string; sha256: string; url: string;
  source: 'live-manifest'; generatedAt: string;
}
export function compareSitePublication(
  publication: { manifestKey: string; imageKey: string; sha256: string; url: string },
  manifestBytes: Uint8Array,
): { changed: false } | { changed: true; imageKey: string; sha256: string; record: LiveSitePublication };
