import { describe, expect, it } from 'vitest';

import { chartValueLabels } from '../../lib/template-ranking-data';

// 型の画像の単位は、ランキングのページと同じ決め方にする (METRIC-DISPLAY-UNIT-WIRING-01)
describe('chartValueLabels', () => {
  const kilowatts = [5287064.972, 494876.836, 0];

  it('定義の表示単位があれば、図の規則の万kWでなくMWで書く', () => {
    const labels = chartValueLabels('kW', kilowatts, { displayUnit: 'MW', conversionFactor: 0.001, decimalPlaces: 0 });
    expect(labels.unit).toBe('MW');
    expect(labels.formatValue(kilowatts[0])).toBe('5,287');
    expect(labels.display.conversionFactor).toBe(0.001);
  });

  it('表示単位を書いていない定義は、図の規則のまま', () => {
    expect(chartValueLabels('kW', kilowatts, { decimalPlaces: 0 }).unit).toBe('万kW');
    expect(chartValueLabels('%', [12.3, 4.5], { decimalPlaces: 1 }).formatValue(4.5)).toBe('4.5');
  });
});
