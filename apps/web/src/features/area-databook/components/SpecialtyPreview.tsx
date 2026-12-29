import { AREA_EDITORIALS } from "@stats47/data-configs";
import { hrefFor } from "@stats47/data-configs/content/href";

import { PanelGrid } from "@/components/layout";
import { SectionHeader, SectionIndexLink } from "@/components/section";
import { getSurfaceCardClassName, ValueTable } from "@/components/surface";

/** 県のトップに出す特産品の一覧 (品名と産地だけ)。解説と農業・漁業の数字は「特産品と食」のページにある */
export function SpecialtyPreview({ areaCode, areaName }: { areaCode: string; areaName: string }) {
  const specialties = AREA_EDITORIALS[areaCode]?.specialties ?? [];
  if (specialties.length === 0) return null;
  return (
    <PanelGrid as="section">
      <SectionHeader
        title={`${areaName}の特産品`}
        action={
          <SectionIndexLink href={hrefFor("area-food", { areaCode })} label={`${areaName}の特産品と食へ`}>
            特産品と食を見る
          </SectionIndexLink>
        }
        className="mb-0"
      />
      <div className={getSurfaceCardClassName({ className: "p-0" })}>
        <ValueTable
          ariaLabel={`${areaName}の特産品`}
          columns={[
            { key: "name", header: "品名", rowHeader: true },
            { key: "place", header: "産地" },
          ]}
          rows={specialties.map((item) => ({ key: item.slug, cells: [item.name, item.municipality] }))}
        />
      </div>
    </PanelGrid>
  );
}
