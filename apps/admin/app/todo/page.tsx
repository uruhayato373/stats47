import { redirect } from "next/navigation";

import { LAYER_PATH } from "@/components/todo/todo-board";
import type { LayerId } from "@/lib/server/todo";

/**
 * 旧 URL /todo?f=<層> の転送。層は URL のパスになった (計画は /plan/…、効果の判定待ちは /strategy/effects)。
 * 絞り込み (t・k・w) は保ち、旧「実行」の絞り込み e と層の f は落とす。未知の f はやること (backlog) へ。
 */
export default async function TodoRedirect({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { f, e: _e, ...rest } = await searchParams;
  const layer = f && f in LAYER_PATH ? (f as LayerId) : "backlog";
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(rest)) if (v) p.set(k, v);
  const s = p.toString();
  redirect(s ? `${LAYER_PATH[layer]}?${s}` : LAYER_PATH[layer]);
}
