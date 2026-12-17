/**
 * dataset-shape.mjs — 実体は packages/data-configs/src/datasets/dataset-shape.mjs に移した (PACKAGES-DEPS-FOLLOWUP-01)。
 * data-configs が ops を読むと、ops → data-configs の向きと合わせて turbo の依存が循環するため、下の層 (data-configs) に置く。
 * 既存の import (.claude/scripts と ops の約 40 箇所) を変えないための再公開であり、新しい呼び出しは data-configs 側を読んでよい。
 */
export * from "../../../data-configs/src/datasets/dataset-shape.mjs";
