import placements from '../../../../data/affiliate/ledger/placements.json';

/**
 * 広告の枠の台帳 (data/affiliate/ledger/placements.json) の読み口 (2026-10-29)。
 * 枠の部品は確保する箱の寸法をここから取り、本番の予約の高さとローカルの代わりの表示を同じ値にする。
 */

export type AdSlotTypeId = (typeof placements.slotTypes)[number]['id'];

export interface AdSlotBox {
  /** 数値 (px) か full (本文の幅いっぱい) */
  width: number | 'full';
  height: number;
  /** モバイルで寸法が違う枠だけ (本番の実測) */
  mobileWidth?: number | 'full';
  mobileHeight?: number;
  /** 幅いっぱいの箱の上限 (px)。本番で測った幅を超える広い本文では中央に置く */
  maxWidth?: number;
}

export interface AdSlotType {
  id: string;
  name: string;
  /** mixed = AdSense と PR を 1 行に並べる広告の段 */
  provider: 'adsense' | 'affiliate' | 'mixed';
  box: AdSlotBox;
  /** この枠を描く部品の名前 */
  component: string;
  /** 表示する画面幅 */
  devices: ReadonlyArray<'desktop' | 'mobile'>;
}

export interface AdPagePlacement {
  slot: string;
  position: string;
  adsenseSlot?: string;
  trackingPosition?: string;
}

const SLOT_TYPES = placements.slotTypes as readonly AdSlotType[];

/** 枠の種類を id で引く。台帳に無い id はコードの誤りなので投げる */
export function adSlotType(id: string): AdSlotType {
  const found = SLOT_TYPES.find((slot) => slot.id === id);
  if (!found) throw new Error(`広告の枠の台帳に無い枠の種類: ${id}`);
  return found;
}

/** ページの種類ごとの置き方 (上から順) */
export function adPagePlacements(page: string): readonly AdPagePlacement[] {
  return (placements.pages as Record<string, AdPagePlacement[]>)[page] ?? [];
}

/** AdSenseAd の slotBox に渡す形 (枠の名前と箱の寸法) */
export function adSlotBox(id: string): { name: string } & AdSlotBox {
  const slot = adSlotType(id);
  return { name: slot.name, ...slot.box };
}
