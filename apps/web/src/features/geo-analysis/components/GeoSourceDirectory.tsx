'use client';
import { useId, useState } from 'react';

import { Input } from '@stats47/components/atoms/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@stats47/components/atoms/ui/select';

import { ExternalAnchor } from "@/components/atoms/ExternalAnchor";
import { PanelGrid } from '@/components/layout/PageShell';

import { GeoSourceLinkCard } from './GeoSourceLinkCard';
type Entry = {
  dataId: string;
  name: string;
  category: string;
  geometryType: string;
  latestVersion?: string;
  sourcePageUrl?: string;
  href?: string;
  assetCount?: number;
  thumbnailLabel?: string;
};
const categories: Record<string, string> = {
  land: '土地・自然',
  policy: '区域・防災',
  facility: '施設',
  transport: '交通',
  statistics: '統計',
};
const geometry: Record<string, string> = {
  point: '地点',
  line: '線',
  polygon: '区域',
  mesh: 'メッシュ',
  mixed: '複合',
};
export function GeoSourceDirectory({ entries }: { entries: Entry[] }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const filtered = entries.filter(
    (d) =>
      (category === 'all' || d.category === category) &&
      `${d.name} ${d.dataId}`
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase())
  );
  return (
    <PanelGrid>
      {/* 検索欄と件数はカードと別のセルに置く。同じ段に直に並べると入力欄の線が外枠・右レールの線と 2 重に見える */}
      <div>
        <div className="flex flex-wrap gap-3">
          <div className="min-w-0 flex-1">
            <label htmlFor={`${id}-query`} className="mb-1 block text-sm">
              データ名で検索
            </label>
            <Input
              id={`${id}-query`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="例：河川、学校"
              className="min-h-11"
            />
          </div>
          <div>
            <label htmlFor={`${id}-category`} className="mb-1 block text-sm">
              分野
            </label>
            <Select
              value={category}
              items={[
                { value: 'all', label: 'すべて' },
                ...Object.entries(categories).map(([id, label]) => ({ value: id, label })),
              ]}
              onValueChange={(value) => {
                if (value !== null) setCategory(value);
              }}
            >
              <SelectTrigger
                id={`${id}-category`}
                className="min-h-11 w-28 sm:w-40"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                {Object.entries(categories).map(([id, label]) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <p role="status" className="mt-3 text-sm">
          {filtered.length}件
        </p>
      </div>
      {filtered.length > 0 && (
        <PanelGrid role="list" className="sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((d) =>
            d.href ? (
              <div role="listitem" key={d.dataId}>
                <GeoSourceLinkCard
                  dataId={d.dataId}
                  name={d.name}
                  version={d.latestVersion ?? ''}
                  label={d.thumbnailLabel}
                  description={`${geometry[d.geometryType]} · ${d.dataId} · 登録版 ${d.latestVersion}`}
                />
              </div>
            ) : (
              <div role="listitem" key={d.dataId} className="text-sm">
                <span className="font-semibold">{d.name}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {categories[d.category]}・{geometry[d.geometryType]}／{d.dataId}
                  ・登録版 {d.latestVersion ?? '未記録'}
                </span>
                {d.sourcePageUrl && (
                  <ExternalAnchor
                    href={d.sourcePageUrl}
                    className="inline-flex min-h-11 items-center text-primary underline"
                  >
                    原典・利用条件
                  </ExternalAnchor>
                )}
              </div>
            )
          )}
        </PanelGrid>
      )}
      {filtered.length === 0 && (
        <p className="text-sm">
          一致するデータがありません。検索語や分野を変えてください。
        </p>
      )}
    </PanelGrid>
  );
}
