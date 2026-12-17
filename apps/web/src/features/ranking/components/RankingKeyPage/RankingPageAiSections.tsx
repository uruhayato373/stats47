import { CAPITAL_CITY_SCOPE, type RankingAreaScope } from "@stats47/ranking";

import { ContentDisclosure } from "@/components/content";

import { AiInsightCard } from "../AiInsightCard";
import { AiMarkdownContent } from "../AiMarkdownContent";
import { RankingFaqSection } from "../RankingFaqSection";

interface RankingPageAiContent {
  insights?: string | null;
  regionalAnalysis?: string | null;
}

interface RankingPageInsightsSectionProps {
  aiContent: RankingPageAiContent | null;
  areaScope: RankingAreaScope;
}

/** 解説の文は県名で書かれているので、値が県庁所在市のものだと先に断る */
function CapitalCityNote() {
  return (
    <p className="mb-2 text-sm leading-relaxed text-muted-foreground">
      値は県庁所在市（東京都は区部）のもので、県全体の値ではありません。文中の県名は、その県の県庁所在市を指します。
    </p>
  );
}

export function RankingPageInsightsSection({
  aiContent,
  areaScope,
}: RankingPageInsightsSectionProps) {
  const note = areaScope.name === CAPITAL_CITY_SCOPE.name ? <CapitalCityNote /> : null;
  if (aiContent?.insights) {
    return (
      <AiInsightCard
        title="データの考察"
        footer={
          aiContent.regionalAnalysis ? (
            <ContentDisclosure title="地域別の傾向" bordered={false}>
              <AiMarkdownContent content={aiContent.regionalAnalysis} />
            </ContentDisclosure>
          ) : undefined
        }
      >
        {note}
        <AiMarkdownContent content={aiContent.insights} />
      </AiInsightCard>
    );
  }

  if (aiContent?.regionalAnalysis) {
    return (
      <ContentDisclosure title="地域別の傾向">
        {note}
        <AiMarkdownContent content={aiContent.regionalAnalysis} />
      </ContentDisclosure>
    );
  }

  return null;
}

export function RankingPageFaqSection({
  faqJson,
  rankingName,
}: {
  faqJson: string | null;
  rankingName: string;
}) {
  return <RankingFaqSection faqJson={faqJson} rankingName={rankingName} />;
}
