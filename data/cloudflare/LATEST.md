# Cloudflare Usage — 2026-12-17

> 計測時刻: 2026-12-18T21:16:20.707Z
> 前日比: なし（初回）

## D1

| 指標 | 当日 | 前日比 |
|---|---|---|
| Databases (active) | 0 | — |
| Read queries | 0 | — |
| Rows read | 0 | — |
| Write queries | 0 | — |
| Rows written | 0 | — |

## Workers

| 指標 | 当日 | 前日比 |
|---|---|---|
| Requests | 77.47K | — |
| Errors | 18 | — |
| Subrequests | 4.51K | — |

**Error rate**: 0.02% (18/77474)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 15.72K | — |
| Class B ops (reads) | 654.27K | — |
| Egress | 113598MB | — |
| Storage | 85.33GB | — |
| Objects | 221,985 | — |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.99 | 38,963 | 28 | 12.55K | 333 |
| stats47 | 65.70 | 160,031 | 15.68K | 609.05K | 104239 |
| doboku-note | 2.08 | 18,056 | 9 | 19.32K | 332 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.56 | 4,935 | 2 | 13.35K | 8694 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-11,0,0,0,0,0,162744,14,7314,13870,794764,196169,73.888,201486
2026-12-12,0,0,0,0,0,190453,68,15927,13906,913228,198509,80.083,205468
2026-12-13,0,0,0,0,0,105810,101,8952,10507,872641,146834,66.570,195481
2026-12-14,0,0,0,0,0,101388,20,10801,13290,623767,107754,66.744,195858
2026-12-15,0,0,0,0,0,119041,48,12713,15724,900753,146964,78.222,204609
2026-12-16,0,0,0,0,0,116782,83,10126,6779,612927,106921,83.103,208620
2026-12-17,0,0,0,0,0,77474,18,4515,15717,654267,113598,85.328,221985
```
