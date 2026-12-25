import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@stats47/components';
import { DecisionNav, Decisions, SearchDeclines } from '@/components/home/decisions';
import { KpiHeadline } from '@/components/home/kpi-headline';
import { NextMoves } from '@/components/home/next-moves';
import { PageHeading } from '@/components/ops/primitives';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <>
      <PageHeading
        title="管理コンソール"
        source="週次の計測記録・広告収益・施策台帳"
        accessLabel="ローカル専用・この画面は読み取り専用"
      >
        <DecisionNav />
      </PageHeading>
      <SearchDeclines />
      <Decisions />
      <KpiHeadline />
      <Collapsible>
        <CollapsibleTrigger className="cursor-pointer font-medium">
          検索流入の改善候補と承認済みの施策
        </CollapsibleTrigger>
        <CollapsibleContent>
          <NextMoves />
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}
