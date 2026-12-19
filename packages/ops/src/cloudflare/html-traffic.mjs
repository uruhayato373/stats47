// HTMLはリクエストの推計値。GA4の閲覧やWorkerのイベントとは別々に扱う。
export const HTML_QUERY = `query($z:string!,$f:ZoneHttpRequestsAdaptiveGroupsFilter_InputObject!,$m:ZoneHttpRequestsAdaptiveGroupsFilter_InputObject!) {
  viewer { zones(filter:{zoneTag:$z}) {
    site:httpRequestsAdaptiveGroups(filter:$f,limit:1000) {
      count dimensions { clientCountryName clientDeviceType }
    }
    map:httpRequestsAdaptiveGroups(filter:$m,limit:1000) {
      count dimensions { clientCountryName clientDeviceType }
    }
  } }
}`;

function groups(rows) {
  if (!Array.isArray(rows) || rows.length >= 1000) throw new Error("incomplete groups");
  const countries = {};
  let total = 0;
  for (const { count, dimensions } of rows) {
    if (!Number.isFinite(count) || count < 0) throw new Error("invalid count");
    const country = /^[A-Z]{2}$/.test(dimensions.clientCountryName) ? dimensions.clientCountryName : "unknown";
    const type = String(dimensions.clientDeviceType).toLowerCase();
    const row = countries[country] ??= { desktop: 0, mobile: 0, other: 0, total: 0 };
    row[type === "desktop" || type === "mobile" ? type : "other"] += count;
    row.total += count;
    total += count;
  }
  return { total, countries };
}

export async function collectHtml(gql, zone, since, until) {
  try {
    const z = await zone;
    if (!z) return { status: "unavailable", reason: "zone" };
    const f = { datetime_geq: since, datetime_leq: until, requestSource: "eyeball",
      clientRequestHTTPHost: "stats47.jp", clientRequestHTTPMethodName: "GET", edgeResponseContentTypeName: "html" };
    const data = await gql(HTML_QUERY, { z, f, m: { ...f, clientRequestPath: "/geo/map" } });
    const result = data.viewer.zones[0];
    const site = groups(result.site);
    if (!site.total) return { status: "unavailable", reason: "empty" };
    return { status: "ok", site, map: groups(result.map) };
  } catch {
    return { status: "unavailable", reason: "zone-analytics-or-incomplete" };
  }
}

export function trafficLines(snapshot, previous) {
  const lines = ["### 地図の負荷と国別の HTML GET（UTC・推計）", ""];
  const map = snapshot.routeCpu?.map;
  if (map?.status === "ok") {
    lines.push(`GET /geo/map の CPU ${map.cpuMs} ms（Worker 比 ${map.cpuShare}%）。観測 ${map.requests} 件、異なる URL 約 ${map.uniqueUrls} 件、最多 CPU の同一 UA 比率 ${map.topUaShare === null ? "不明" : map.topUaShare + "%"}。`);
  } else lines.push("地図の CPU は取得不能。Workers Observability の読取権限と応答を確認。");
  lines.push("");
  const html = snapshot.html;
  if (html?.status !== "ok") return [...lines, "国別 HTML は取得不能。Zone Analytics の読取権限と応答を確認。", ""];
  const prev = previous?.html?.status === "ok" ? previous.html : null;
  const countries = Object.keys(html.site.countries).sort((a, b) => html.site.countries[b].total - html.site.countries[a].total);
  lines.push(`全体 ${html.site.total} 件、地図 ${html.map.total} 件。閲覧者数やボット判定には使わない。`,
    "", "| 国 | HTML | 前週同日 | PC | モバイル | 地図 |", "|---|---:|---:|---:|---:|---:|");
  for (const code of new Set([...countries.slice(0, 8), "JP", "US", "GB", "CN", "SG", "HK"])) {
    const c = html.site.countries[code];
    lines.push(`| ${code} | ${c?.total ?? "—"} | ${prev?.site.countries[code]?.total ?? "—"} | ${c?.desktop ?? "—"} | ${c?.mobile ?? "—"} | ${html.map.countries[code]?.total ?? "—"} |`);
  }
  return [...lines, ""];
}
