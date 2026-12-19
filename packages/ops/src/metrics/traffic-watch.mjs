// 国内の入口・海外の閲覧・Bing自身の検索露出は別系列。行レベルの参照元やURLを保存しない。
const HOST = "stats47.jp";
const PAGES = ["inbound-visitors-by-destination", "agricultural-output", "bread-consumption-quantity",
  "annual-sunshine-duration", "natto-consumption-expenditure", "coffee-consumption-quantity"];
const pathOf = key => "/ranking/" + key;
const countries = ["US", "CN", "GB", "SG", "HK"];
const match = (fieldName, value, matchType = "EXACT") => ({ filter: { fieldName, stringFilter: { matchType, value } } });
const windows = periods => [periods.previous7d, periods.finalized7d];
const inside = (day, p) => day >= p.periodStart && day <= p.periodEnd;
const number = value => {
  if (value == null || value === "" || !Number.isFinite(+value) || +value < 0) throw new Error("invalid metric");
  return +value;
};

async function rowsFor(client, property, periods, dims, measures, filters) {
  const result = [];
  for (let offset = 0; ; offset += 10000) {
    const { data } = await client.properties.runReport({ property, requestBody: {
      dateRanges: [{ startDate: periods.previous7d.periodStart, endDate: periods.finalized7d.periodEnd }],
      dimensions: dims.map(name => ({ name })), metrics: measures.map(name => ({ name })),
      dimensionFilter: { andGroup: { expressions: [match("hostName", HOST), ...filters] } },
      orderBys: dims.map(dimensionName => ({ dimension: { dimensionName } })), limit: 10000, offset,
    } });
    if (data.metadata?.dataLossFromOtherRow || data.metadata?.subjectToThresholding || data.metadata?.samplingMetadatas?.length)
      throw new Error("limited");
    for (const row of data.rows ?? []) {
      const fields = Object.fromEntries(dims.map((d, i) => [d, row.dimensionValues[i].value]));
      fields.date = fields.date.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
      for (const [i, key] of measures.entries()) fields[key] = number(row.metricValues[i].value);
      result.push(fields);
    }
    if (result.length === (data.rowCount ?? 0)) return result;
    if (data.rows?.length !== 10000 || result.length > data.rowCount) throw new Error("truncated");
  }
}

function split(rows, periods, summarize) {
  return windows(periods).map(period => {
    const selected = rows.filter(row => inside(row.date, period));
    const days = new Set(selected.map(row => row.date)).size;
    if (days !== 7) return { ...period, status: "incomplete", days };
    return { ...period, status: "ok", ...summarize(selected) };
  });
}

const sum = (rows, field) => rows.reduce((n, r) => n + r[field], 0);
async function entrances(client, property, periods) {
  const rows = await rowsFor(client, property, periods, ["date", "landingPage"], ["sessions"], [
    match("countryId", "JP"), match("deviceCategory", "desktop"),
    match("sessionSourceMedium", "bing / organic"), match("landingPage", "/ranking/", "BEGINS_WITH"),
  ]);
  return split(rows, periods, part => ({
    sessions: sum(part, "sessions"),
    byPage: Object.fromEntries(PAGES.map(key => [key, sum(part.filter(r => r.landingPage === pathOf(key)), "sessions")])),
    byDate: Object.fromEntries([...new Set(part.map(r => r.date))].map(day => [day, sum(part.filter(r => r.date === day), "sessions")])),
  }));
}

async function overseas(client, property, periods) {
  const rows = await rowsFor(client, property, periods,
    ["date", "countryId", "deviceCategory", "sessionSourceMedium", "pagePath"], ["screenPageViews", "publisherAdImpressions"],
    [{ filter: { fieldName: "countryId", inListFilter: { values: countries } } }]);
  return split(rows, periods, part => ({
    countries: Object.fromEntries(countries.map(code => {
      const group = part.filter(r => r.countryId === code);
      const views = test => sum(group.filter(test), "screenPageViews");
      return [code, group.length ? {
        pv: sum(group, "screenPageViews"), ads: sum(group, "publisherAdImpressions"),
        direct: views(r => r.sessionSourceMedium === "(direct) / (none)"),
        unknown: views(r => r.sessionSourceMedium === "(not set)"),
        desktop: views(r => r.deviceCategory === "desktop"), mobile: views(r => r.deviceCategory === "mobile"),
        municipalities: views(r => r.pagePath.startsWith("/municipalities/")),
        map: views(r => r.pagePath === "/geo/map"),
        municipalPc: views(r => r.pagePath.startsWith("/municipalities/") && r.deviceCategory === "desktop"),
        municipalMobile: views(r => r.pagePath.startsWith("/municipalities/") && r.deviceCategory === "mobile"),
      } : null];
    })),
  }));
}

// Microsoft JSON dates contain a UTC epoch and an optional local offset.
function dateOf(raw) {
  const m = /^\/Date\((\d+)(?:([+-])(\d\d)(\d\d))?\)\/$/.exec(raw);
  if (!m) throw new Error("invalid date");
  const offset = m[2] ? (m[2] === "-" ? -1 : 1) * (+m[3] * 60 + +m[4]) : 0;
  return new Date(+m[1] + offset * 60000).toISOString().slice(0, 10);
}

async function webmaster(periods, key, request) {
  if (!key) return { status: "unavailable", reason: "missing-key" };
  async function read(method) {
    const url = new URL("https://ssl.bing.com/webmaster/api.svc/json/" + method);
    url.searchParams.set("siteUrl", "https://" + HOST + "/");
    url.searchParams.set("apikey", key);
    const response = await request(url, { redirect: "error", signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error("unavailable");
    const { d } = await response.json();
    if (!Array.isArray(d)) throw new Error("invalid");
    return d.map(r => ({ ...r, date: dateOf(r.Date) }));
  }
  const daily = await read("GetRankAndTrafficStats");
  if (new Set(daily.map(r => r.date)).size !== daily.length) throw new Error("duplicate days");
  const site = split(daily, periods, part => {
    const clicks = part.reduce((n, r) => n + number(r.Clicks), 0);
    const impressions = part.reduce((n, r) => n + number(r.Impressions), 0);
    return { clicks, impressions, ctrPct: impressions ? +(100 * clicks / impressions).toFixed(2) : null };
  });
  // Pagesはサイト全体と粒度が異なる。欠落したURLを0件とせずAPIの観測日を保つ。
  let pages;
  try {
    const observations = (await read("GetPageStats")).filter(r => windows(periods).some(p => inside(r.date, p))
      && PAGES.some(k => r.Query === "https://" + HOST + pathOf(k)))
      .map(r => ({ date: r.date, path: new URL(r.Query).pathname, clicks: number(r.Clicks),
        impressions: number(r.Impressions), position: number(r.AvgImpressionPosition) || null }));
    pages = observations.length ? { status: "ok", observations } : { status: "incomplete" };
  } catch { pages = { status: "unavailable" }; }
  return { status: site.every(p => p.status === "ok") ? "ok" : "incomplete", site, pages };
}

export async function trafficWatch({ client, property, periods, key, request = fetch }) {
  const safe = promise => promise.catch(() => ({ status: "unavailable", reason: "request-or-data" }));
  const domestic = await safe(entrances(client, property, periods));
  const foreign = await safe(overseas(client, property, periods));
  const bing = await safe(webmaster(periods, key, request));
  return { site: HOST, periods: windows(periods), domestic, foreign, bing };
}

export function trafficSummary({ domestic, foreign, bing }) {
  const compare = (series, read) => Array.isArray(series) && series.length === 2 && series.every(p => p.status === "ok")
    ? series.map(p => read(p) ?? "—").join(" → ") : "欠測";
  const lines = [
    "### 流入の比較（前週 → 確定週）",
    "",
    "- GA4 国内PC・Bing自然検索のランキング入口 " + compare(domestic, p => p.sessions),
    "- Bing 全検索面の表示 " + compare(bing.site, p => p.impressions) + "、クリック " + compare(bing.site, p => p.clicks) +
      "、CTR（%）" + compare(bing.site, p => p.ctrPct) + "。ページ別 " + (bing.pages?.status ?? "未取得"),
    "- 海外 PV（GA4） " + countries.map(c => c + " " + compare(foreign, p => p.countries[c]?.pv)).join("、"),
    "- 市区町村 PV（GA4） 中国PC " + compare(foreign, p => p.countries.CN?.municipalPc) +
      "、英国モバイル " + compare(foreign, p => p.countries.GB?.municipalMobile),
  ];
  if (domestic?.[0]?.sessions > 0 && domestic?.[1]?.sessions < domestic[0].sessions) {
    const drops = PAGES.map(key => ({ key, delta: domestic[1].byPage[key] - domestic[0].byPage[key] }))
      .filter(row => row.delta < 0).sort((a, b) => a.delta - b.delta).slice(0, 3);
    if (drops.length) lines.push("- 監視対象の入口減 " + drops.map(({ key, delta }) => key + " " + delta).join("、"));
  }
  return lines.join("\n");
}
