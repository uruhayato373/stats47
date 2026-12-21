'use client';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';

import { ChartLegend } from '@stats47/components';
import { Button } from '@stats47/components/atoms/ui/button';
import {
  KSJ_UNCLASSIFIED_COLOR,
  KSJ_UNCLASSIFIED_KEY,
  classifyKsjFeature,
  type KsjAttributeClassification,
} from '@stats47/gis/mlit-ksj/classifications';
import L from 'leaflet';
import {
  GeoJSON,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';

import {
  GEO_BASEMAP,
  GEO_BASEMAP_SHORELINE_ATTRIBUTION,
} from '@/components/charts/leaflet-basemap';

import { trackGeoSource } from '@/lib/analytics/events';

import { fitGeoSourceBounds } from '../lib/fit-geo-source-bounds';
import { GEO_MAP_COLORS } from '../lib/geo-map.palette';
import { buildPointKml, pointExportIssue } from '../lib/geo-point-kml';
import {
  formatGeoSourceProperty,
  visibleGeoSourceFields,
} from '../lib/geo-source-properties';
import { resolveCssColor } from '../lib/resolve-css-color';


import type { GeoSourceCombinedView } from '../lib/geo-source-initial-asset';
import type { PointExport } from '../lib/geo-source-publication';
import type { GeoSourceField } from '@stats47/data-configs/geo';
import type { FeatureCollection } from 'geojson';

type MapStatus =
  | {
      total: number;
      matched: number;
      displayed: number;
      excluded: number;
      collection: FeatureCollection;
    }
  | { error: string }
  | null;

/** 区分の台帳で地物を色分けするときの色。区分の無い地物は既定の色で描く */
function useClassColors(classification: KsjAttributeClassification | null) {
  return useMemo(() => {
    if (!classification) return null;
    return {
      byCode: new Map(classification.classes.map((item) => [item.code, resolveCssColor(item.color)])),
      unclassified: resolveCssColor(KSJ_UNCLASSIFIED_COLOR),
    };
  }, [classification]);
}

function SourceContent({
  urls,
  combinedView,
  fields,
  classification,
  hiddenCodes,
  onBounds,
  cityField,
  onStatus,
}: {
  urls: readonly string[];
  combinedView: GeoSourceCombinedView | null;
  fields: GeoSourceField[];
  classification: KsjAttributeClassification | null;
  hiddenCodes: ReadonlySet<string>;
  onBounds: (bounds: L.LatLngBoundsExpression) => void;
  cityField?: string;
  onStatus: (status: MapStatus) => void;
}) {
  const map = useMap();
  const classColors = useClassColors(classification);
  // 区分の色 (区分を持たないデータは従来の 1 色)。表示を切った区分は描かない
  const colorOf = (properties: Record<string, unknown> | null | undefined) => {
    if (!classification || !classColors) return null;
    const item = classifyKsjFeature(classification, properties);
    return item ? (classColors.byCode.get(item.code) ?? classColors.unclassified) : classColors.unclassified;
  };
  const isShown = (properties: Record<string, unknown> | null | undefined) => {
    if (!classification || hiddenCodes.size === 0) return true;
    const item = classifyKsjFeature(classification, properties);
    return !hiddenCodes.has(item ? item.code : KSJ_UNCLASSIFIED_KEY);
  };
  const worker = useRef<Worker | null>(null);
  const [result, setResult] = useState<{
    collection: FeatureCollection;
    matched: number;
    total: number;
    revision: number;
  } | null>(null);
  const sendView = () => {
    const b = map.getBounds();
    worker.current?.postMessage({
      type: 'view',
      bounds: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()],
    });
  };
  useMapEvents({ movestart: () => onStatus(null), moveend: sendView });
  useEffect(() => {
    const instance = new Worker(
      new URL('../lib/geo-source-worker.ts', import.meta.url)
    );
    worker.current = instance;
    const container = map.getContainer();
    let initialBounds: L.LatLngBoundsExpression | null = null;
    let hasFitted = false;
    const syncSize = () => {
      // Hidden tabs/panels have no usable viewport; fit only after they appear.
      if (!container.clientWidth || !container.clientHeight) return;
      map.invalidateSize({ animate: false, debounceMoveend: true });
      if (!initialBounds) return;
      if (!hasFitted) {
        hasFitted = true;
        fitGeoSourceBounds(map, initialBounds);
      }
      sendView();
    };
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);
    instance.onmessage = ({ data }) => {
      if (data.type === 'ready') {
        const [west, south, east, north] = combinedView?.extent ?? data.bounds;
        const bounds: L.LatLngBoundsExpression = [
          [south, west],
          [north, east],
        ];
        initialBounds = bounds;
        onBounds(bounds);
        syncSize();
      }
      if (data.type === 'view') {
        setResult((previous) => ({
          ...data,
          revision: (previous?.revision ?? 0) + 1,
        }));
        onStatus({
          total: data.total,
          matched: data.matched,
          displayed: data.collection.features.length,
          excluded: data.excluded,
          collection: data.collection,
        });
      }
      if (data.type === 'error') onStatus({ error: data.message });
    };
    instance.onerror = () =>
      onStatus({
        error:
          '地図を処理できませんでした。ページを再読み込みし、別の配布区画でもお試しください。',
      });
    instance.postMessage({ type: 'load', urls, cityField, maxVisible: combinedView?.maxVisible });
    return () => {
      resizeObserver.disconnect();
      instance.terminate();
      worker.current = null;
    };
    // The worker and map share this lifecycle; urls changes remount the component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);
  return (
    <>
      {result && (
        <GeoJSON
          key={`${result.revision}-${[...hiddenCodes].join(',')}`}
          data={result.collection}
          filter={(feature) => isShown(feature.properties)}
          style={(feature) => {
            const color = colorOf(feature?.properties);
            return {
              color: color ?? GEO_MAP_COLORS.sourceResult.stroke,
              weight: 1.5,
              fillColor: color ?? GEO_MAP_COLORS.sourceResult.fill,
              fillOpacity: color ? 0.6 : 0.35,
            };
          }}
          pointToLayer={(feature, ll) =>
            L.circleMarker(ll, {
              radius: 5,
              color: colorOf(feature.properties) ?? GEO_MAP_COLORS.sourceResult.point,
              weight: 1,
              fillOpacity: 0.8,
            })
          }
          onEachFeature={(feature, layer) => {
            const box = document.createElement('div');
            for (const field of visibleGeoSourceFields(
              fields,
              feature.properties ?? {}
            )) {
              const row = document.createElement('p');
              row.textContent = `${field.label}：${formatGeoSourceProperty(field, feature.properties ?? {})}`;
              box.append(row);
            }
            const raw = document.createElement('details');
            const summary = document.createElement('summary');
            summary.textContent = '原典の全属性';
            raw.append(summary);
            for (const [key, value] of Object.entries(
              feature.properties ?? {}
            )) {
              const row = document.createElement('p');
              row.textContent = `${key}：${typeof value === 'object' ? JSON.stringify(value) : String(value)}`;
              (fields.length ? raw : box).append(row);
            }
            if (fields.length) box.append(raw);
            if (!box.childNodes.length) box.textContent = '属性情報なし';
            box.style.maxHeight = '180px';
            box.style.overflowY = 'auto';
            box.style.overflowWrap = 'anywhere';
            layer.bindPopup(box, {
              maxWidth: 200,
              minWidth: 120,
              autoPanPadding: [8, 8],
              keepInView: true,
            });
          }}
        />
      )}
    </>
  );
}
export function GeoSourceMap({
  urls,
  pointExport,
  cityField,
  combinedView = null,
  label,
  fields = [],
  classification = null,
}: {
  pointExport?: PointExport;
  cityField?: string;
  /** 描く配布ファイル。ふだんは 1 つ、まとめて見る表示では全ファイル */
  urls: readonly string[];
  /** 全ファイルをまとめて描くときの範囲と上限 */
  combinedView?: GeoSourceCombinedView | null;
  label: string;
  fields?: GeoSourceField[];
  /** 区分の台帳 (`@stats47/gis/mlit-ksj/classifications`)。あれば色分けし、凡例で表示を切り替える */
  classification?: KsjAttributeClassification | null;
}) {
  const [hiddenCodes, setHiddenCodes] = useState<ReadonlySet<string>>(() => new Set());
  const toggleClass = (code: string) =>
    setHiddenCodes((current) => {
      const next = new Set(current);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  const map = useRef<L.Map | null>(null);
  const [bounds, setBounds] = useState<L.LatLngBoundsExpression | null>(null);
  const [status, setStatus] = useState<MapStatus>(null);
  const [saveError, setSaveError] = useState('');
  const tracked = useRef(false);
  const view = status && 'collection' in status ? status : null;
  useEffect(() => {
    if (view?.total && pointExport && !tracked.current) {
      tracked.current = true;
      trackGeoSource('view', pointExport.id, pointExport.version, Boolean(cityField));
    }
  }, [view, pointExport, cityField]);
  const points = pointExport && view ? view.collection.features.filter(f => {
    if (!classification || !hiddenCodes.size) return true;
    return !hiddenCodes.has(classifyKsjFeature(classification, f.properties)?.code ?? KSJ_UNCLASSIFIED_KEY);
  }) : [];
  const issue = view && pointExportIssue(view.matched, view.displayed, points.length);
  const save = () => {
    if (!pointExport || !view || issue) return;
    try {
      const kml = buildPointKml(pointExport, fields, points, view.matched, view.displayed, view.excluded);
      const link = document.createElement('a');
      const url = URL.createObjectURL(new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' }));
      link.href = url;
      link.download = `${pointExport.id}-${pointExport.version}-${cityField ? '13201' : 'map'}.kml`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      trackGeoSource('download', pointExport.id, pointExport.version, Boolean(cityField));
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'KMLを作成できませんでした。');
    }
  };
  const error = status && 'error' in status ? status.error : '';
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-sm font-medium wrap-anywhere">
          表示中：{label}
        </p>
        <Button
          variant="outline"
          className="min-h-11 shrink-0"
          disabled={!bounds || !!error}
          onClick={() => {
            map.current?.closePopup();
            if (bounds && map.current) fitGeoSourceBounds(map.current, bounds);
          }}
        >
          区画全体に戻す
        </Button>
      </div>
      <div className="relative z-0 overflow-hidden">
        <MapContainer
          ref={map}
          center={[36, 138]}
          zoom={5}
          minZoom={0}
          scrollWheelZoom={false}
          preferCanvas
          className="h-[420px] w-full sm:h-[560px] [&_.leaflet-control-zoom_a]:h-11! [&_.leaflet-control-zoom_a]:w-11! [&_.leaflet-control-zoom_a]:leading-[44px]!"
        >
          <TileLayer
            url={GEO_BASEMAP.url}
            attribution={GEO_BASEMAP.attribution}
            minNativeZoom={GEO_BASEMAP.minNativeZoom}
            maxZoom={17}
          />
          <SourceContent
            urls={urls}
            combinedView={combinedView}
            fields={fields}
            classification={classification}
            hiddenCodes={hiddenCodes}
            onBounds={setBounds}
            cityField={cityField}
            onStatus={next => { setSaveError(''); setStatus(next); }}
          />
        </MapContainer>
      </div>
      {classification && (
        <ChartLegend
          layout="list"
          label={`表示する${classification.label}`}
          className="grid gap-x-6 sm:grid-cols-2"
          items={[
            ...classification.classes.map((item) => ({ key: item.code, label: item.label, color: item.color })),
            // 原典で区分の属性を持たない地物 (空港の標点など)。隠すと区分のある地物だけを見られる
            { key: KSJ_UNCLASSIFIED_KEY, label: '区分のない地物', color: KSJ_UNCLASSIFIED_COLOR },
          ]}
          hiddenKeys={hiddenCodes}
          onToggle={code => { setSaveError(''); toggleClass(code); }}
        />
      )}
      <p
        className="text-xs leading-relaxed text-muted-foreground"
        role={error ? 'alert' : 'status'}
      >
        {error ||
          (!status
            ? '地図データを読み込んでいます…'
            : 'total' in status &&
              `区画内 ${status.total.toLocaleString('ja-JP')}地物／表示対象候補 ${status.matched.toLocaleString('ja-JP')}地物${status.matched > status.displayed ? `。うち${status.displayed}地物を表示中。拡大すると表示対象を絞れます。` : classification ? '。地物をタップして属性を確認。' : '。青い地物をタップして属性を確認。'}`)}
      </p>
      {view && view.excluded > 0 && (
        <p role="alert" className="text-sm">元の{(view.total + view.excluded).toLocaleString('ja-JP')}件のうち、形状を確認できない{view.excluded.toLocaleString('ja-JP')}件を除いています。表示のない場所も原典で確認してください。</p>
      )}
      {pointExport && view && (
        <div className="space-y-2">
          <Button type="button" variant="outline" className="min-h-11" disabled={Boolean(issue)} onClick={save}>
            {issue ? '表示範囲のKMLを保存' : `表示範囲の${points.length.toLocaleString('ja-JP')}件をKMLで保存`}
          </Button>
          <p role="status" className="text-sm">{saveError || issue || `選択した区画で、画面内の${({ point: '地点', line: '線', area: '区域', mixed: '地点・区域' } as const)[pointExport.shape]}と属性を保存します。${view.excluded ? '形状を確認できない地物は含みません。' : ''}パソコンのGoogleマイマップで「インポート」を選び、保存したファイルを開いてください。`}</p>
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        {GEO_BASEMAP_SHORELINE_ATTRIBUTION}
      </p>
    </div>
  );
}
