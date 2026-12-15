# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-15T21:49:42.751Z
- GSC snapshot: 2026-W49 / スコープ: GSC流入のある /ranking/ ページ (SEO優先母集団)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (GSC流入 /ranking/ ページ 2614 件)

- ✅ done: 2135 件 (81.7% / impressions 計 201790)
- ⏳ needs-regen: 36 件 (impressions 計 4571)
  - 内訳: missing 30 / stale-year 6
- 🚫 not-eligible: 443 件 — 観測値が順位として成立しないので生成しない
  - 内訳: over-coverage 5 / no-values 438

## 生成しない (接地データが不成立)

`--next` から除外している。metric 側の是正 (軸の絞り込み) か isActive の見直しが要る。

| key | year | 理由 |
|---|---|---|
| fiscal-strength-index | 2021 | 1913 行 (都道府県は 47 しかない) |
| real-public-debt-service-ratio-city | 2021 | 1742 行 (都道府県は 47 しかない) |
| per-taxpayer-income | - | values.json が R2 に無い |
| elderly-population-ratio | - | values.json が R2 に無い |
| future-burden-ratio-city | 2021 | 925 行 (都道府県は 47 しかない) |
| manufacturing-shipment | - | values.json が R2 に無い |
| projected-population-2045-city | - | values.json が R2 に無い |
| current-balance-ratio-city | 2021 | 1742 行 (都道府県は 47 しかない) |
| total-area-prefecture-ratio | - | values.json が R2 に無い |
| projected-population-2050-city | - | values.json が R2 に無い |
| waste-treated-total | - | values.json が R2 に無い |
| employed-persons-mainly-working | - | values.json が R2 に無い |
| large-retail-store-count | - | values.json が R2 に無い |
| nhi-insured-persons | - | values.json が R2 に無い |
| urbanization-area | - | values.json が R2 に無い |
| resident-registry-population-total | - | values.json が R2 に無い |
| golf-course-tax-grant-municipal | - | values.json が R2 に無い |
| projected-population-2040-city | - | values.json が R2 に無い |
| projected-population-2030-city | - | values.json が R2 に無い |
| national-treasury-disbursements-municipal | - | values.json が R2 に無い |
| single-mother-households-3plus-children | - | values.json が R2 に無い |
| self-employed-and-family-workers | - | values.json が R2 に無い |
| manufacturing-sales-private | - | values.json が R2 に無い |
| property-income-municipal | - | values.json が R2 に無い |
| total-population-male-city | - | values.json が R2 に無い |
| employed-persons | - | values.json が R2 に無い |
| occupation-factory-owner-workers | - | values.json が R2 に無い |
| retail-stores-per | - | values.json が R2 に無い |
| apartment-dwellings | - | values.json が R2 に無い |
| waste-generated-planned-collection | - | values.json が R2 に無い |
| non-flush-toilet-population-city | - | values.json が R2 に無い |
| manufacturing-net-value-added-private | - | values.json が R2 に無い |
| resident-registry-households-japanese | - | values.json が R2 に無い |
| local-consumption-tax-grant-municipal | - | values.json が R2 に無い |
| subsistence-farm-households | - | values.json が R2 に無い |
| total-revenue-municipal | - | values.json が R2 に無い |
| outflow-population-within-prefecture | - | values.json が R2 に無い |
| elderly-welfare-facility-count | - | values.json が R2 に無い |
| unemployed-persons | - | values.json が R2 に無い |
| dispatched-workers | - | values.json が R2 に無い |
| japanese-population-female | - | values.json が R2 に無い |
| kindergarten-enrollment-city | - | values.json が R2 に無い |
| ordinary-construction-expense-municipal | - | values.json が R2 に無い |
| population-aged-under-15 | - | values.json が R2 に無い |
| rent-per-tatami-exclusive-dwellings | - | values.json が R2 に無い |
| debt-service-by-purpose-municipal | - | values.json が R2 に無い |
| workers-in-other-prefecture | - | values.json が R2 に無い |
| regular-employees | - | values.json が R2 に無い |
| total-dwellings | - | values.json が R2 に無い |
| public-hall-count-city | - | values.json が R2 に無い |
| population-aged-65-plus | - | values.json が R2 に無い |
| waste-direct-recycling | - | values.json が R2 に無い |
| owner-and-for-sale-housing-starts | - | values.json が R2 に無い |
| projected-population-2035-city | - | values.json が R2 に無い |
| population-aged-70-plus | - | values.json が R2 に無い |
| education-attainment-graduates-total | - | values.json が R2 に無い |
| nursery-facility-count | - | values.json が R2 に無い |
| detached-houses-wooden | - | values.json が R2 に無い |
| private-employees-individual | - | values.json が R2 に無い |
| child-welfare-facility-count | - | values.json が R2 に無い |
| light-and-small-special-vehicle-count | - | values.json が R2 に無い |
| social-welfare-expense-municipal | - | values.json が R2 に無い |
| hospital-count-city | - | values.json が R2 に無い |
| kindergarten-count-city | - | values.json が R2 に無い |
| commuters-by-taxi | - | values.json が R2 に無い |
| population-aged-40-plus | - | values.json が R2 に無い |
| satellite-broadcast-reception-contracts | - | values.json が R2 に無い |
| traffic-accident-per-100k | - | values.json が R2 に無い |
| general-revenue-municipal | - | values.json が R2 に無い |
| secondary-industry-workers | - | values.json が R2 に無い |
| japanese-population-male | - | values.json が R2 に無い |
| debt-service-by-nature-municipal | - | values.json が R2 に無い |
| occupation-personal-service-workers | - | values.json が R2 に無い |
| finance-insurance-private-net-value-added | - | values.json が R2 に無い |
| primary-industry-workers | - | values.json が R2 に無い |
| dwellings-tatami-under-6 | - | values.json が R2 に無い |
| occupation-clerical-workers | - | values.json が R2 に無い |
| private-establishments-individual | - | values.json が R2 に無い |
| specified-small-moped-count | - | values.json が R2 に無い |
| waste-generated-direct-delivery | - | values.json が R2 に無い |
| commercial-establishments | - | values.json が R2 に無い |
| median-age | - | values.json が R2 に無い |
| commuters-using-three-plus-modes | - | values.json が R2 に無い |
| food-store-count | - | values.json が R2 に無い |
| waste-generated-group-collection | - | values.json が R2 に無い |
| elderly-single-households | - | values.json が R2 に無い |
| pharmacists-pharmacies-medical-facilities | - | values.json が R2 に無い |
| population-aged-80-plus | - | values.json が R2 に無い |
| municipal-tax-assessed | - | values.json が R2 に無い |
| professional-services-private-sales | - | values.json が R2 に無い |
| ur-corporation-rented-dwellings | - | values.json が R2 に無い |
| commuters-within-own-municipality | - | values.json が R2 に無い |
| crime-rate-per-1k | - | values.json が R2 に無い |
| private-establishments | - | values.json が R2 に無い |
| commuters-by-other-means | - | values.json が R2 に無い |
| broadcast-reception-contracts | - | values.json が R2 に無い |
| owner-occupied-dwellings | - | values.json が R2 に無い |
| detached-houses | - | values.json が R2 に無い |
| hospital-bed-count-city | - | values.json が R2 に無い |
| local-special-grant-municipal | - | values.json が R2 に無い |
| paid-nursing-home-count | - | values.json が R2 に無い |
| reinforced-concrete-dwellings | - | values.json が R2 に無い |
| resident-registry-population-japanese-male | - | values.json が R2 に無い |
| total-households-housing-survey | - | values.json が R2 に無い |
| non-store-retailer-count | - | values.json が R2 に無い |
| occupation-skilled-workers | - | values.json が R2 に無い |
| part-time-workers | - | values.json が R2 に無い |
| population-aged-60-plus | - | values.json が R2 に無い |
| reserve-fund-expense-municipal | - | values.json が R2 に無い |
| senior-welfare-center-count | - | values.json が R2 に無い |
| single-mother-households-2-children | - | values.json が R2 に無い |
| construction-private-sales | - | values.json が R2 に無い |
| industrial-district-area | - | values.json が R2 に無い |
| public-nursery-facility-count | - | values.json が R2 に無い |
| workers-living-in-other-prefecture | - | values.json が R2 に無い |
| commuters-from-other-municipalities | - | values.json が R2 に無い |
| real-balance-ratio-city | 2021 | 1718 行 (都道府県は 47 しかない) |
| single-father-households-3plus-children | - | values.json が R2 に無い |
| dwellings-built-2016-2020 | - | values.json が R2 に無い |
| population-aged-14-19 | - | values.json が R2 に無い |
| retail-floor-space | - | values.json が R2 に無い |
| workers-in-own-municipality-male | - | values.json が R2 に無い |
| paid-nursing-home-capacity | - | values.json が R2 に無い |
| personnel-expense-municipal | - | values.json が R2 に無い |
| commercial-farm-households | - | values.json が R2 に無い |
| elderly-welfare-expense-municipal | - | values.json が R2 に無い |
| general-affairs-expense-municipal | - | values.json が R2 に無い |
| other-social-welfare-facility-count | - | values.json が R2 に無い |
| population-aged-85-plus | - | values.json が R2 に無い |
| protective-facility-count | - | values.json が R2 に無い |
| real-estate-leasing-private-sales | - | values.json が R2 に無い |
| education-attainment-junior-college | - | values.json が R2 に無い |
| housing-floor-area | - | values.json が R2 に無い |
| minicar-count | - | values.json が R2 に無い |
| retail-private-establishments | - | values.json が R2 に無い |
| transport-postal-private-sales | - | values.json が R2 に無い |
| elderly-friendly-apartment-dwellings | - | values.json が R2 に無い |
| employer-housing-starts | - | values.json が R2 に無い |
| inflow-population-from-other-prefectures | - | values.json が R2 に無い |
| manufacturing-private-establishments | - | values.json が R2 に無い |
| private-establishments-corporate | - | values.json が R2 に無い |
| total-population-female-city | - | values.json が R2 に無い |
| urbanization-control-area-city | - | values.json が R2 に無い |
| apparel-store-count | - | values.json が R2 に無い |
| double-glazed-dwellings | - | values.json が R2 に無い |
| fire-service-expense-municipal | - | values.json が R2 に無い |
| general-hospital-per-100k | - | values.json が R2 に無い |
| population-aged-6-11 | - | values.json が R2 に無い |
| special-nursing-home-capacity | - | values.json が R2 に無い |
| other-services-private-sales | - | values.json が R2 に無い |
| physical-disability-participation-facility-count | - | values.json が R2 に無い |
| private-employees | - | values.json が R2 に無い |
| private-establishments-company | - | values.json が R2 に無い |
| single-father-households-1-child | - | values.json が R2 に無い |
| cleaning-expense-municipal | - | values.json が R2 に無い |
| life-expectancy-at-birth-male | - | values.json が R2 に無い |
| loans-expense-municipal | - | values.json が R2 に無い |
| municipal-tax-collected | - | values.json が R2 に無い |
| occupied-dwellings | - | values.json が R2 に無い |
| personal-services-entertainment-private-net-value-added | - | values.json が R2 に無い |
| private-employees-non-company-corporation | - | values.json が R2 に無い |
| use-district-area | - | values.json が R2 に無い |
| workers-in-other-prefecture-male | - | values.json が R2 に無い |
| mining-private-sales | - | values.json が R2 に無い |
| septic-tank-flush-rate | - | values.json が R2 に無い |
| employed-persons-65plus | - | values.json が R2 に無い |
| occupation-home-based-piecework-workers | - | values.json が R2 に無い |
| population-aged-0-17 | - | values.json が R2 に無い |
| prefectural-disbursements-municipal | - | values.json が R2 に無い |
| projected-population-2025-city | - | values.json が R2 に無い |
| transfers-in-municipal | - | values.json が R2 に無い |
| exclusive-industrial-district-area | - | values.json が R2 に無い |
| accommodation-food-services-private-employees | - | values.json が R2 に無い |
| accommodation-food-services-private-sales | - | values.json が R2 に無い |
| child-welfare-expense-municipal | - | values.json が R2 に無い |
| exclusive-residential-district-area | - | values.json が R2 に無い |
| main-households-with-65plus | - | values.json が R2 に無い |
| occupation-professional-workers | - | values.json が R2 に無い |
| occupation-teacher-clergy-workers | - | values.json が R2 に無い |
| physicians-medical-facilities | - | values.json が R2 に無い |
| population-aged-70-plus-male | - | values.json が R2 に無い |
| unemployed-persons-male | - | values.json が R2 に無い |
| wholesale-retail-private-net-value-added | - | values.json が R2 に無い |
| agriculture-forestry-private-employees | - | values.json が R2 に無い |
| miscellaneous-revenue-municipal | - | values.json が R2 に無い |
| commuters-using-two-modes | - | values.json が R2 に無い |
| hospitals-with-long-term-care-beds | - | values.json が R2 に無い |
| population-aged-75-plus | - | values.json が R2 に無い |
| commuters-to-other-municipalities-male | - | values.json が R2 に無い |
| non-agriculture-excl-public-private-sales | - | values.json が R2 に無い |
| occupation-manual-labor-workers | - | values.json が R2 に無い |
| professional-services-private-net-value-added | - | values.json が R2 に無い |
| traffic-safety-grant-municipal | - | values.json が R2 に無い |
| clinic-bed-count | - | values.json が R2 に無い |
| dwellings-built-1970-or-earlier | - | values.json が R2 に無い |
| foreign-population-per-100k | - | values.json が R2 に無い |
| population-aged-0-3 | - | values.json が R2 に無い |
| subsidies-expense-municipal | - | values.json が R2 に無い |
| apartment-dwellings-non-wooden | - | values.json が R2 に無い |
| automobile-environmental-tax-grant-municipal | - | values.json が R2 に無い |
| construction-private-establishments | - | values.json が R2 に無い |
| donations-received-municipal | - | values.json が R2 に無い |
| information-communication-private-net-value-added | - | values.json が R2 に無い |
| interest-tax-grant-municipal | - | values.json が R2 に無い |
| medical-welfare-private-employees | - | values.json が R2 に無い |
| population-aged-0-15 | - | values.json が R2 に無い |
| population-aged-40-plus-female | - | values.json が R2 に無い |
| unoccupied-dwellings | - | values.json が R2 に無い |
| population-aged-14-19-female | - | values.json が R2 に無い |
| commuters-to-other-municipalities | - | values.json が R2 に無い |
| disaster-relief-expense-municipal | - | values.json が R2 に無い |
| geriatric-health-facility-count | - | values.json が R2 に無い |
| contributions-and-charges-municipal | - | values.json が R2 に無い |
| education-attainment-elementary-junior-high | - | values.json が R2 に無い |
| investments-and-capital-municipal | - | values.json が R2 に無い |
| low-cost-care-home-count | - | values.json が R2 に無い |
| medical-welfare-private-establishments | - | values.json が R2 に無い |
| occupation-manager-workers | - | values.json が R2 に無い |
| quasi-industrial-district-area | - | values.json が R2 に無い |
| residential-district-area | - | values.json が R2 に無い |
| two-wheeled-light-vehicle-count | - | values.json が R2 に無い |
| mining-private-employees | - | values.json が R2 に無い |
| population-aged-0-5 | - | values.json が R2 に無い |
| real-estate-leasing-private-net-value-added | - | values.json が R2 に無い |
| commerce-industry-expense-municipal | - | values.json が R2 に無い |
| employees-census | - | values.json が R2 に無い |
| industrial-and-quasi-industrial-area | - | values.json が R2 に無い |
| maintenance-repair-expense-municipal | - | values.json が R2 に無い |
| occupation-service-business-owner-workers | - | values.json が R2 に無い |
| population-aged-12-14 | - | values.json が R2 に無い |
| population-aged-14-19-male | - | values.json が R2 に無い |
| population-aged-15-17 | - | values.json が R2 に無い |
| population-aged-60-plus-male | - | values.json が R2 に無い |
| population-working-studying-in-own-municipality | - | values.json が R2 に無い |
| private-rented-dwellings | - | values.json が R2 に無い |
| resident-registry-population-japanese-female | - | values.json が R2 に無い |
| road-bridge-expense-municipal | - | values.json が R2 に無い |
| row-houses-wooden | - | values.json が R2 に無い |
| shop-combined-dwellings | - | values.json が R2 に無い |
| low-cost-care-home-capacity | - | values.json が R2 に無い |
| moped-count-50cc-or-less | - | values.json が R2 に無い |
| occupation-agriculture-forestry-fishery-workers | - | values.json が R2 に無い |
| agriculture-forestry-fisheries-expense-municipal | - | values.json が R2 に無い |
| agriculture-forestry-fisheries-private-sales | - | values.json が R2 に無い |
| care-home-yogo-count | - | values.json が R2 に無い |
| company-executives | - | values.json が R2 に無い |
| geriatric-health-facility-capacity | - | values.json が R2 に無い |
| labor-force-population-female | - | values.json が R2 に無い |
| manufacturing-private-employees | - | values.json が R2 に無い |
| night-soil-treatment-volume | - | values.json が R2 に無い |
| non-labor-force-population | - | values.json が R2 に無い |
| occupation-engineer-workers | - | values.json が R2 に無い |
| other-building-type-dwellings | - | values.json が R2 に無い |
| population-aged-4 | - | values.json が R2 に無い |
| population-aged-40-plus-male | - | values.json が R2 に無い |
| professional-services-private-employees | - | values.json が R2 に無い |
| sanitation-total-population | - | values.json が R2 に無い |
| waste-recycled-after-processing | - | values.json が R2 に無い |
| automobile-acquisition-tax-grant-municipal | - | values.json が R2 に無い |
| kindergarten-expense-municipal | - | values.json が R2 に無い |
| real-estate-leasing-private-employees | - | values.json が R2 に無い |
| agriculture-forestry-fisheries-private-establishments | - | values.json が R2 に無い |
| finance-insurance-private-establishments | - | values.json が R2 に無い |
| housing-expense-municipal | - | values.json が R2 に無い |
| institutional-households | - | values.json が R2 に無い |
| investment-expenditure-municipal | - | values.json が R2 に無い |
| nuclear-family-households-with-65plus | - | values.json が R2 に無い |
| occupation-writer-artist-entertainer-workers | - | values.json が R2 に無い |
| population-aged-10-13-male | - | values.json が R2 に無い |
| private-employees-company | - | values.json が R2 に無い |
| private-employees-size-30-49 | - | values.json が R2 に無い |
| public-nursery-enrolled-children | - | values.json が R2 に無い |
| steel-frame-dwellings | - | values.json が R2 に無い |
| transport-postal-private-employees | - | values.json が R2 に無い |
| utilities-private-establishments | - | values.json が R2 に無い |
| rented-dwellings | - | values.json が R2 に無い |
| row-houses | - | values.json が R2 に無い |
| solar-water-heater-dwellings | - | values.json が R2 に無い |
| wholesale-employees | - | values.json が R2 に無い |
| cohabiting-household-members | - | values.json が R2 に無い |
| commuters-by-company-school-bus | - | values.json が R2 に無い |
| commuters-to-other-municipality-same-prefecture | - | values.json が R2 に無い |
| disaster-recovery-expense-municipal | - | values.json が R2 に無い |
| dwellings-tatami-48-plus | - | values.json が R2 に無い |
| employed-persons-female | - | values.json が R2 に無い |
| exclusive-residential-dwellings | - | values.json が R2 に無い |
| general-household-members-in-dwellings | - | values.json が R2 に無い |
| inflow-population-within-prefecture | - | values.json が R2 に無い |
| labor-force-population-male | - | values.json が R2 に無い |
| local-transfer-tax-municipal | - | values.json が R2 に無い |
| main-households-census | - | values.json が R2 に無い |
| minimum-housing-standard-households | - | values.json が R2 に無い |
| nursery-type-ece-center-enrolled-children | - | values.json が R2 に無い |
| other-retail-store-count | - | values.json が R2 に無い |
| population-aged-0-15-female | - | values.json が R2 に無い |
| population-aged-15-plus-male | - | values.json が R2 に無い |
| population-aged-5-male | - | values.json が R2 に無い |
| population-aged-60-plus-female | - | values.json が R2 に無い |
| population-aged-under-15-female | - | values.json が R2 に無い |
| private-employees-size-1-4 | - | values.json が R2 に無い |
| private-employees-size-10-29 | - | values.json が R2 に無い |
| private-establishments-size-1-4 | - | values.json が R2 に無い |
| professional-services-private-establishments | - | values.json が R2 に無い |
| quasi-household-members | - | values.json が R2 に無い |
| total-household-members-housing-survey | - | values.json が R2 に無い |
| vacant-housing-rate-excluding-rental-sale-secondary | - | values.json が R2 に無い |
| other-structure-dwellings | - | values.json が R2 に無い |
| population-not-working-or-studying | - | values.json が R2 に無い |
| agriculture-forestry-private-establishments | - | values.json が R2 に無い |
| care-home-yogo-capacity | - | values.json が R2 に無い |
| commercial-and-neighborhood-commercial-area | - | values.json が R2 に無い |
| commuters-to-other-municipalities-female | - | values.json が R2 に無い |
| compound-services-private-sales | - | values.json が R2 に無い |
| dwellings-built-1991-2000 | - | values.json が R2 に無い |
| dwellings-built-2021-2023-sep | - | values.json が R2 に無い |
| dwellings-tatami-18-24 | - | values.json が R2 に無い |
| dwellings-tatami-6-12 | - | values.json が R2 に無い |
| finance-insurance-private-employees | - | values.json が R2 に無い |
| fisheries-private-establishments | - | values.json が R2 に無い |
| households-with-non-relatives | - | values.json が R2 に無い |
| institutional-household-members | - | values.json が R2 に無い |
| mining-private-establishments | - | values.json が R2 に無い |
| non-labor-force-other | - | values.json が R2 に無い |
| nursery-enrolled-children | - | values.json が R2 に無い |
| personal-services-entertainment-private-employees | - | values.json が R2 に無い |
| population-aged-10-13 | - | values.json が R2 に無い |
| population-aged-15-17-female | - | values.json が R2 に無い |
| population-aged-15-64 | - | values.json が R2 に無い |
| population-aged-15-64-female | - | values.json が R2 に無い |
| population-aged-15-plus | - | values.json が R2 に無い |
| population-aged-5 | - | values.json が R2 に無い |
| private-employees-size-50-99 | - | values.json が R2 に無い |
| private-establishments-size-30-49 | - | values.json が R2 に無い |
| real-estate-leasing-private-establishments | - | values.json が R2 に無い |
| transport-postal-private-establishments | - | values.json が R2 に無い |
| vacant-housing-rate-for-rent | - | values.json が R2 に無い |
| wholesale-retail-private-establishments | - | values.json が R2 に無い |
| workers-in-other-municipality-same-prefecture | - | values.json が R2 に無い |
| assembly-expense-municipal | - | values.json が R2 に無い |
| autolock-apartment-main-households | - | values.json が R2 に無い |
| city-planning-expense-municipal | - | values.json が R2 に無い |
| clinics-with-beds | - | values.json が R2 に無い |
| dentists-medical-facilities | - | values.json が R2 に無い |
| detached-houses-non-wooden | - | values.json が R2 に無い |
| dwellings-built-2011-2015 | - | values.json が R2 に無い |
| dwellings-built-2016-2018-sep | - | values.json が R2 に無い |
| dwellings-tatami-12-18 | - | values.json が R2 に無い |
| dwellings-tatami-36-48 | - | values.json が R2 に無い |
| elderly-equipment-dwellings | - | values.json が R2 に無い |
| employed-persons-while-studying | - | values.json が R2 に無い |
| employer-housing-floor-area-starts | - | values.json が R2 に無い |
| fisheries-private-employees | - | values.json が R2 に無い |
| general-households-in-dwellings | - | values.json が R2 に無い |
| grassland-area-non-forest | - | values.json が R2 に無い |
| health-physical-education-expense-municipal | - | values.json が R2 に無い |
| induced-housing-standard-households | - | values.json が R2 に無い |
| integrated-ece-center-enrolled-children | - | values.json が R2 に無い |
| labor-expense-municipal | - | values.json が R2 に無い |
| medical-welfare-private-sales | - | values.json が R2 に無い |
| neighborhood-commercial-district-area | - | values.json が R2 に無い |
| non-labor-force-housework | - | values.json が R2 に無い |
| non-labor-force-studying | - | values.json が R2 に無い |
| non-nuclear-family-households | - | values.json が R2 に無い |
| occupation-company-executive-workers | - | values.json が R2 に無い |
| occupation-sales-workers | - | values.json が R2 に無い |
| occupation-security-workers | - | values.json が R2 に無い |
| personal-services-entertainment-private-sales | - | values.json が R2 に無い |
| population-aged-0-5-male | - | values.json が R2 に無い |
| population-aged-12-14-female | - | values.json が R2 に無い |
| population-aged-15-17-male | - | values.json が R2 に無い |
| population-aged-15-64-male | - | values.json が R2 に無い |
| population-aged-3-5 | - | values.json が R2 に無い |
| population-aged-6-11-female | - | values.json が R2 に無い |
| population-aged-75-plus-male | - | values.json が R2 に無い |
| population-aged-85-plus-male | - | values.json が R2 に無い |
| post-office-bank-within-500m-household-ratio | - | values.json が R2 に無い |
| private-employees-corporate | - | values.json が R2 に無い |
| private-establishments-size-10-29 | - | values.json が R2 に無い |
| private-establishments-size-50-99 | - | values.json が R2 に無い |
| retail-private-employees | - | values.json が R2 に無い |
| single-father-households-2-children | - | values.json が R2 に無い |
| social-education-expense-municipal | - | values.json が R2 に無い |
| transport-postal-private-net-value-added | - | values.json が R2 に無い |
| unemployed-persons-female | - | values.json が R2 に無い |
| wholesale-private-employees | - | values.json が R2 に無い |
| wholesale-private-establishments | - | values.json が R2 に無い |
| wholesale-retail-private-employees | - | values.json が R2 に無い |
| wooden-dwellings-non-fireproof | - | values.json が R2 に無い |
| workers-in-other-municipality-same-prefecture-male | - | values.json が R2 に無い |
| paid-nursing-home-residents | - | values.json が R2 に無い |
| accommodation-food-services-private-establishments | - | values.json が R2 に無い |
| accommodation-food-services-private-net-value-added | - | values.json が R2 に無い |
| apartment-dwellings-wooden | - | values.json が R2 に無い |
| autolock-apartment-ordinary-households | - | values.json が R2 に無い |
| compound-services-private-establishments | - | values.json が R2 に無い |
| dwellings-built-1981-1990 | - | values.json が R2 に無い |
| dwellings-built-2001-2005 | - | values.json が R2 に無い |
| dwellings-built-2006-2010 | - | values.json が R2 に無い |
| dwellings-tatami-24-30 | - | values.json が R2 に無い |
| education-attainment-high-school | - | values.json が R2 に無い |
| education-learning-support-private-establishments | - | values.json が R2 に無い |
| education-learning-support-private-sales | - | values.json が R2 に無い |
| elderly-couple-households | - | values.json が R2 に無い |
| elderly-single-households-female | - | values.json が R2 に無い |
| employed-persons-male | - | values.json が R2 に無い |
| employers-with-employees | - | values.json が R2 に無い |
| family-workers | - | values.json が R2 に無い |
| fireproof-wooden-dwellings | - | values.json が R2 に無い |
| high-school-expense-municipal | - | values.json が R2 に無い |
| low-cost-care-home-residents | - | values.json が R2 に無い |
| main-household-members-housing-survey | - | values.json が R2 に無い |
| medical-welfare-private-net-value-added | - | values.json が R2 に無い |
| moped-count-over-90cc | - | values.json が R2 に無い |
| non-agriculture-excl-public-private-employees | - | values.json が R2 に無い |
| non-agriculture-excl-public-private-establishments | - | values.json が R2 に無い |
| non-wooden-dwellings | - | values.json が R2 に無い |
| occupation-agriculture-forestry-fishery-employee-workers | - | values.json が R2 に無い |
| ordinary-household-members | - | values.json が R2 に無い |
| other-services-private-net-value-added | - | values.json が R2 に無い |
| owner-housing-floor-area-starts | - | values.json が R2 に無い |
| population-aged-0-15-male | - | values.json が R2 に無い |
| population-aged-0-17-female | - | values.json が R2 に無い |
| population-aged-0-5-female | - | values.json が R2 に無い |
| population-aged-10-13-female | - | values.json が R2 に無い |
| population-aged-12-14-male | - | values.json が R2 に無い |
| population-aged-3 | - | values.json が R2 に無い |
| population-aged-6-11-male | - | values.json が R2 に無い |
| population-aged-65-plus-male | - | values.json が R2 に無い |
| population-aged-under-15-male | - | values.json が R2 に無い |
| private-establishments-non-company-corporation | - | values.json が R2 に無い |
| public-rented-dwellings | - | values.json が R2 に無い |
| quasi-households | - | values.json が R2 に無い |
| relatives-only-households | - | values.json が R2 に無い |
| row-houses-non-wooden | - | values.json が R2 に無い |
| seismic-retrofit-owner-houses-since-2019 | - | values.json が R2 に無い |
| station-within-1km-household-ratio | - | values.json が R2 に無い |
| tatami-per-dwelling | - | values.json が R2 に無い |
| tatami-per-ordinary-household | - | values.json が R2 に無い |
| temporary-occupant-dwellings | - | values.json が R2 に無い |
| three-wheeled-light-vehicle-count | - | values.json が R2 に無い |
| workers-in-other-municipality-same-prefecture-female | - | values.json が R2 に無い |
| workers-in-other-prefecture-female | - | values.json が R2 に無い |
| jr-jr-freight-shipment | - | values.json が R2 に無い |

## 進捗 (progress-history.csv より)

- 消化ペース: **16.2 件/日** (2026-08-26 からの平均)
- 残り 36 件 → **完了見込み 約 3 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 08 Dec 2026 04:49:09 GMT | census-population-change-5y | 104 |
| Tue, 08 Dec 2026 04:49:09 GMT | tissue-toilet-paper-group-consumption-expenditure | 51 |
| Tue, 08 Dec 2026 04:49:09 GMT | national-assessment-elementary-mathematics-correct-rate | 14 |
| Tue, 08 Dec 2026 04:49:09 GMT | furniture-household-goods-budget-share-kakei | 6 |
| Tue, 08 Dec 2026 04:49:09 GMT | natural-disaster-partially-damaged-houses | 2 |
| Tue, 08 Dec 2026 04:49:09 GMT | mens-jacket-consumption-quantity | 1 |
| Tue, 08 Dec 2026 04:17:19 GMT | vacant-housing-secondary-residences | 23 |
| Tue, 08 Dec 2026 04:17:19 GMT | single-father-employment-rate | 6 |
| Tue, 08 Dec 2026 04:17:19 GMT | salt-intake-male-age-adjusted | 2 |
| Tue, 08 Dec 2026 04:17:19 GMT | single-mother-households-income-400to499 | 1 |
| Tue, 08 Dec 2026 04:17:17 GMT | medical-physicians-emergency-medicine | 35 |
| Tue, 08 Dec 2026 04:17:17 GMT | primary-school-commute-time-weekday | 34 |
| Tue, 08 Dec 2026 04:17:17 GMT | medical-physicians-obstetrics-gynecology | 27 |
| Tue, 08 Dec 2026 04:17:17 GMT | roundwood-hinoki-production-volume | 24 |
| Tue, 08 Dec 2026 04:17:17 GMT | national-assessment-elementary-school-enjoyment-rate | 15 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 615 | public-assistance-purpose-expense-municipal | missing | 🟠手動是正候補 | - |
| 448 | restaurant-count | missing | 🟠手動是正候補 | - |
| 276 | disability-support-facility-count | missing | 🟠手動是正候補 | - |
| 191 | own-source-revenue-municipal | missing | 🟠手動是正候補 | - |
| 188 | local-bond-balance-municipal | missing | 🟠手動是正候補 | - |
| 184 | high-school-students | missing | 🟠手動是正候補 | - |
| 145 | workers-by-place-of-work | missing | 🟠手動是正候補 | - |
| 144 | finance-insurance-private-sales | missing | 🟠手動是正候補 | - |
| 144 | fixed-asset-tax-municipal | missing | 🟠手動是正候補 | - |
| 143 | labor-force-population-city | missing | 🟠手動是正候補 | - |
| 140 | single-mother-households-1-child | missing | 🟠手動是正候補 | - |
| 136 | local-tax-revenue-municipal | missing | 🟠手動是正候補 | - |
| 135 | general-merchandise-store-count | missing | 🟠手動是正候補 | - |
| 133 | retail-annual-sales | missing | 🟠手動是正候補 | - |
| 128 | workers-in-own-municipality | missing | 🟠手動是正候補 | - |
| 121 | total-expenditure-municipal | missing | 🟠手動是正候補 | - |
| 112 | library-count-city | missing | 🟠手動是正候補 | - |
| 111 | wholesale-retail-private-sales | missing | 🟠手動是正候補 | - |
| 110 | local-allocation-tax-municipal | missing | 🟠手動是正候補 | - |
| 102 | waste-per-capita-per-day | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
