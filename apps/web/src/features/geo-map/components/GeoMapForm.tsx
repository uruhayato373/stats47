'use client';

import type { ReactNode } from 'react';

import Form from 'next/form';

import { trackNavClick } from '@/lib/analytics/events';

import type { geoMapFields } from '../lib/geo-map-selection';

/** 組み合わせを巡回可能なリンクにしない。JS 無効時にも同じ GET で復元できる。 */
export function GeoMapForm({ action, fields, label, children }: {
  action: string;
  fields: ReturnType<typeof geoMapFields>;
  label: string;
  children: ReactNode;
}) {
  return (
    <Form
      action={action}
      prefetch={false}
      className="flex shrink-0"
      onSubmit={() => trackNavClick({
        surface: 'geo_map_control',
        label,
        href: `${action}?${new URLSearchParams(fields)}`,
      })}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
    </Form>
  );
}
