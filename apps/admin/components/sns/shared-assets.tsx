import Link from 'next/link';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@stats47/components';
import { PanelCard } from '@/components/admin-ui';
import { ErrorNote } from '@/components/ops/primitives';
import { assetUrl } from '@/lib/server/post-trace';
import { loadAll } from '@/lib/server/posts-store';
import { wrap, hasError } from '@/lib/server/state-io';

function inventory() {
  const groups = new Map<
    string,
    { id: number; platform: string; role: string; url: string | null }[]
  >();
  let missing = 0,
    archived = 0,
    unknown = 0;
  for (const p of loadAll()) {
    for (const asset of p.assets ?? []) {
      if (asset.state !== 'archived') {
        missing++;
        continue;
      }
      archived++;
      if (!asset.sha256) {
        unknown++;
        continue;
      }
      const uses = groups.get(asset.sha256) ?? [];
      uses.push({
        id: p.id,
        platform: p.platform,
        role: asset.role,
        url: assetUrl(p.id, asset),
      });
      groups.set(asset.sha256, uses);
    }
  }
  return {
    archived,
    missing,
    unknown,
    unique: groups.size,
    shared: [...groups]
      .filter(([, uses]) => uses.length > 1)
      .sort((a, b) => b[1].length - a[1].length),
  };
}

export function SharedAssets() {
  const data = wrap(inventory);
  if (hasError(data)) return <ErrorNote error={data.error} />;
  return (
    <PanelCard
      id="shared-assets"
      title="過去の投稿で共有する素材"
      description={`保全済みの参照 ${data.archived} 件 ／ 内容別 ${data.unique} 点 ／ ハッシュ未記録 ${data.unknown} 件 ／ 素材欠損 ${data.missing} 件`}
    >
      <Collapsible className="text-sm">
        <CollapsibleTrigger className="cursor-pointer underline">
          同じ内容の素材 {data.shared.length} 組と使用先を確認
        </CollapsibleTrigger>
        <CollapsibleContent>
        <p className="my-3">
          SHA-256
          が同じものをまとめて表示しています。投稿ごとの記録は維持します。
        </p>
        {data.shared.map(([hash, uses]) => {
          const url = uses.find((u) => u.url)?.url;
          return (
            <div key={hash} className="flex flex-wrap gap-3 border-t py-2">
              {url ? (
                <a className="underline" href={url}>
                  素材 {hash.slice(0, 10)}
                </a>
              ) : (
                hash.slice(0, 10)
              )}
              {uses.map((u, i) => (
                <Link key={i} href={`/channel/${u.id}`} className="underline">
                  {u.platform} #{u.id} {u.role}
                </Link>
              ))}
            </div>
          );
        })}
        </CollapsibleContent>
      </Collapsible>
    </PanelCard>
  );
}
