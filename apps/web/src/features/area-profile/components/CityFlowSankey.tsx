"use client";

import { formatValueWithPrecision } from "@stats47/utils";

import { FLOW_CHART_COLORS } from "@/components/charts/ChartPalette";
import { HubSankey, type HubNode } from "@/components/charts/HubSankey";

interface Props {
  title: string;
  subtitle: string;
  cityShortName: string;
  /** 流入 − 流出 (人) */
  net: number;
  leftNodes: HubNode[];
  rightNodes: HubNode[];
}

const USABLE_HEIGHT = 340;
const formatPeople = (value: number) => formatValueWithPrecision(value, 0);

/** 書式の関数はサーバーの部品から渡せないので、流れ図だけをここで包む。 */
export function CityFlowSankey({ title, subtitle, cityShortName, net, leftNodes, rightNodes }: Props) {
  return (
    <HubSankey
      title={title}
      subtitle={subtitle}
      centerLabel={cityShortName}
      centerSub={`差 ${net > 0 ? "+" : ""}${formatPeople(net)}`}
      centerSubColor={net >= 0 ? FLOW_CHART_COLORS.inflow : FLOW_CHART_COLORS.outflow}
      leftNodes={leftNodes}
      rightNodes={rightNodes}
      leftColor={FLOW_CHART_COLORS.inflow}
      rightColor={FLOW_CHART_COLORS.outflow}
      formatValue={formatPeople}
      chrome="bare"
      usableHeight={USABLE_HEIGHT}
    />
  );
}
