import type { PilotRow } from "@/lib/pilot-board";

const MISSING = "基準なし";

/** pilot の合格・撤退の基準。台帳に無いものは空欄にせず「基準なし」と出す */
export function PilotCriteria({ criteria }: { criteria: PilotRow["criteria"] }) {
  return (
    <dl className="m-0 flex min-w-48 flex-col gap-1">
      {(
        [
          ["合格", criteria.pass],
          ["撤退", criteria.stop],
        ] as const
      ).map(([label, value]) => (
        <div key={label} className="flex gap-1.5">
          <dt className="shrink-0 font-medium">{label}</dt>
          <dd className={value ? "m-0" : "m-0 text-muted-foreground"}>{value ?? MISSING}</dd>
        </div>
      ))}
    </dl>
  );
}
