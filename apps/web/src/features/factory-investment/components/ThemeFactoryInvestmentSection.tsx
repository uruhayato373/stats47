import { ChartPanel } from '@stats47/components';
import { FACTORY_INVESTMENT_SOURCE } from '@stats47/data-configs/theme-catalog';
import { fetchFromR2AsJson } from '@stats47/r2-storage/server';


import { parseFactoryInvestmentSnapshot } from '../lib/factory-investment-snapshot';

import { ThemeFactoryInvestmentClientLazy } from './ThemeFactoryInvestmentClientLazy';

export async function ThemeFactoryInvestmentSection() {
  const raw = await fetchFromR2AsJson<unknown>(
    FACTORY_INVESTMENT_SOURCE.r2Key
  ).catch(() => null);
  const snapshot = parseFactoryInvestmentSnapshot(raw);
  return snapshot ? (
    <ThemeFactoryInvestmentClientLazy snapshot={snapshot} />
  ) : (
    <ChartPanel title="工場立地に伴う設備投資">
      <p className="text-sm text-muted-foreground" role="status">
        現在、確認済みの設備投資データを取得できません。
      </p>
    </ChartPanel>
  );
}
