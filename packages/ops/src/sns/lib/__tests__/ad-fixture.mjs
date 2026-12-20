// 本番の指標指定と独立した GA4 応答。単位は円で、端数を残す。
export function adFixture(data, yen = '0.01234') {
  return {
    ...data,
    metadata: { ...data.metadata, currencyCode: 'JPY' },
    metricHeaders: [
      { name: 'publisherAdImpressions', type: 'TYPE_INTEGER' },
      { name: 'totalAdRevenue', type: 'TYPE_CURRENCY' },
    ],
    rows: data.rows.map((row) => ({
      ...row,
      metricValues: [{ value: '4' }, { value: yen }],
    })),
  };
}
