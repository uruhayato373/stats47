import type { MunicipalityValueDisplay } from '@stats47/ranking';

/** 順位の表の値。読みやすい単位 (20.5兆円) を主にし、寄せたときだけ元の単位の正確な値を下に小さく添える */
export function MunicipalityValueText({ value }: { value: MunicipalityValueDisplay }) {
  return (
    <>
      {value.value}
      {value.unit}
      {value.exact && <small className="block text-[11px] text-muted-foreground">{value.exact}</small>}
    </>
  );
}
