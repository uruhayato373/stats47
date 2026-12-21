'use client';
import { useState, useSyncExternalStore } from 'react';

import dynamic from 'next/dynamic';

import { Button } from '@stats47/components/atoms/ui/button';
import { Input } from '@stats47/components/atoms/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@stats47/components/atoms/ui/select';

import { ContentDisclosure } from '@/components/content';
import { SurfaceCard } from '@/components/surface';

import {
  findGeoSourceCombinedView,
  findGeoSourceInitialAsset,
} from '../lib/geo-source-initial-asset';

import type { GeoSourceItem } from '../lib/geo-source-catalog';
import type { PointExport } from '../lib/geo-source-publication';
import type { GeoSourceField } from '@stats47/data-configs/geo';
import type { KsjAttributeClassification } from '@stats47/gis/mlit-ksj/classifications';
const SourceMap = dynamic(
  () => import('./GeoSourceMap').then((m) => m.GeoSourceMap),
  {
    ssr: false,
    loading: () => (
      <p role="status" className="p-6">
        地図を準備しています…
      </p>
    ),
  }
);
/** 全ファイルをまとめて描く表示の選択値 */
const ALL_ASSETS = 'all';
const subscribe = () => () => {};
export function GeoSourceExplorer({
  item,
  fields = [],
  pointExport,
  classification = null,
}: {
  item: GeoSourceItem;
  pointExport?: PointExport;
  fields?: GeoSourceField[];
  /** 区分の台帳 (サーバーで dataId から引いて渡す)。あれば地図を色分けする */
  classification?: KsjAttributeClassification | null;
}) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const combinedView = findGeoSourceCombinedView(item.dataId);
  const [initialIndex] = useState(() => {
    const asset = findGeoSourceInitialAsset(item.assets);
    return asset ? item.assets.indexOf(asset) : null;
  });
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(
    combinedView ? ALL_ASSETS : String(initialIndex ?? 0)
  );
  const [opened, setOpened] = useState<number | typeof ALL_ASSETS | null>(
    combinedView ? ALL_ASSETS : initialIndex
  );
  const [example, setExample] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(Math.floor((initialIndex ?? 0) / 100));
  const filtered = item.assets
    .map((asset, index) => ({ asset, index }))
    .filter(({ asset }) =>
      // 区画名のほか、配布ファイルの名前 (データと版の置き場を除く) でも探せる
      `${asset.label} ${asset.key.split('/').slice(4).join('/')}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  // まとめて見る選択肢は、絞り込んでいないときだけ先頭に出す
  const showAllOption = combinedView !== null && query.trim() === '';
  const allSelected = showAllOption && selected === ALL_ASSETS;
  const visible = filtered.slice(page * 100, (page + 1) * 100);
  const selection =
    visible.find(({ index }) => String(index) === selected) ?? visible[0];
  const options = [
    ...(showAllOption ? [{ value: ALL_ASSETS, label: combinedView.label }] : []),
    ...visible.map(({ asset, index }) => ({
      value: String(index),
      label: asset.label,
    })),
  ];
  const selectedBytes = allSelected
    ? item.assets.reduce((sum, asset) => sum + asset.bytes, 0)
    : (selection?.asset.bytes ?? 0);
  const openedAssets =
    opened === null
      ? []
      : opened === ALL_ASSETS
        ? item.assets
        : [item.assets[opened]];
  const exportConfig = pointExport?.id === item.dataId && pointExport.version === item.version ? pointExport : undefined;
  const exampleIndex = exportConfig?.cityField
    ? item.assets.findIndex(asset => /\/(?:13|national)\.topojson$/.test(asset.key)) : -1;
  const showSelection = item.assets.length > 1 || initialIndex === null;
  return (
    <SurfaceCard
      className="space-y-2 p-3"
      data-geo-asset={openedAssets[0]?.key}
    >
      {showSelection && (
        <ContentDisclosure
          title="配布区画を選ぶ"
          defaultOpen={initialIndex === null}
          bordered={false}
          contentClassName="space-y-3"
        >
          <p className="text-sm leading-relaxed">
            全国一括・都道府県・メッシュなど、原典の配布単位で収録しています。区画は行政区域と一致するとは限りません。
            {initialIndex === null &&
              'このGISはファイルが大きいため、区画を選んで地図を開いてください。'}
          </p>
          <div>
            <label htmlFor="source-search" className="mb-1 block text-sm">
              配布区画を検索
            </label>
            <Input
              id="source-search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="都道府県名・区画番号・ファイル名"
            />
          </div>
          <div>
            <label htmlFor="source-asset" className="mb-1 block text-sm">
              地図で見る配布区画（{filtered.length}件）
            </label>
            <Select
              value={
                allSelected ? ALL_ASSETS : selection ? String(selection.index) : ''
              }
              items={options}
              onValueChange={(value) => {
                if (value !== null) setSelected(value);
              }}
              disabled={!selection}
            >
              <SelectTrigger
                id="source-asset"
                className="min-h-11 w-full [&>span]:truncate"
              >
                <SelectValue placeholder="一致する配布区画がありません" />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filtered.length > 100 && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  前の100件
                </Button>
                <span className="text-xs">
                  {page * 100 + 1}〜
                  {Math.min((page + 1) * 100, filtered.length)}件
                </span>
                <Button
                  variant="outline"
                  disabled={(page + 1) * 100 >= filtered.length}
                  onClick={() => setPage((p) => p + 1)}
                >
                  次の100件
                </Button>
              </div>
            )}
          </div>
          {selection ? (
            <p className="wrap-break-word text-xs text-muted-foreground">
              選択中：{allSelected ? combinedView.label : selection.asset.label}／約
              {(selectedBytes / 1024 / 1024).toFixed(1)}{' '}
              MB。選んだ区画だけを読み込んで表示します。
            </p>
          ) : (
            <p role="status" className="text-sm">
              一致する配布区画がありません。検索語を変えてください。
            </p>
          )}
          <Button
            disabled={!hydrated || !selection}
            className="min-h-11"
            onClick={() => {
              if (!selection) return;
              setExample(false);
              setOpened(allSelected ? ALL_ASSETS : selection.index);
              setAttempt((n) => n + 1);
            }}
          >
            選んだ区画を地図で見る
          </Button>
        </ContentDisclosure>
      )}
      {exampleIndex >= 0 && (
        <Button variant="outline" className="min-h-11" onClick={() => {
          setExample(!example);
          setOpened(example ? initialIndex : exampleIndex);
          setAttempt(n => n + 1);
        }}>
          {example ? '通常の地図に戻る' : '八王子市だけで試す'}
        </Button>
      )}
      {opened !== null && (
        <SourceMap
          key={`${opened}-${attempt}`}
          urls={openedAssets.map(
            (asset) =>
              `/api/geo/source/${item.dataId}/${item.assets.indexOf(asset)}?file=${encodeURIComponent(asset.key)}`
          )}
          combinedView={opened === ALL_ASSETS ? combinedView : null}
          pointExport={exportConfig}
          cityField={example ? exportConfig?.cityField : undefined}
          label={
            example ? '八王子市（市区町村コード13201）' : opened === ALL_ASSETS && combinedView
              ? combinedView.label
              : openedAssets[0].label
          }
          fields={fields}
          classification={classification}
        />
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        {classification
          ? `地物をタップすると属性を表示します。色は${classification.label}の区分で、値や危険度の大小を表しません。凡例の項目を押すと表示を切り替えられます。「区分のない地物」は原典で区分の属性を持たない地物です。空白は安全・施設の不存在を意味しません。`
          : '青い地物をタップすると属性を表示します。青は位置・形状を示し、値や危険度の大小を表しません。空白は安全・施設の不存在を意味しません。'}
      </p>
    </SurfaceCard>
  );
}
