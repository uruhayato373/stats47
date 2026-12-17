# Cloudflare Usage — 2026-12-16

> 計測時刻: 2026-12-17T21:26:29.381Z
> 前日比: 2026-12-15

## D1

| 指標 | 当日 | 前日比 |
|---|---|---|
| Databases (active) | 0 | → |
| Read queries | 0 | → |
| Rows read | 0 | → |
| Write queries | 0 | → |
| Rows written | 0 | → |

## Workers

| 指標 | 当日 | 前日比 |
|---|---|---|
| Requests | 116.78K | ▼ -1.9%  |
| Errors | 83 | ▲ +72.9% ⚠️ |
| Subrequests | 10.13K | ▼ -20.3% ✅ |

**Error rate**: 0.07% (83/116782)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 6.78K | ▼ -56.9% ✅ |
| Class B ops (reads) | 612.93K | ▼ -32.0% ✅ |
| Egress | 106921MB | ▼ -27.2% ✅ |
| Storage | 83.10GB | ▲ +6.2%  |
| Objects | 208,620 | ▲ +2.0% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.99 | 38,952 | 37 | 230 | 1 |
| stats47 | 63.47 | 146,681 | 6.70K | 591.74K | 102954 |
| doboku-note | 2.08 | 18,052 | 41 | 15.48K | 373 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.56 | 4,935 | 3 | 5.48K | 3594 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-10,0,0,0,0,0,146812,10,11985,10910,642550,114489,73.856,200665
2026-12-11,0,0,0,0,0,162744,14,7314,13870,794764,196169,73.888,201486
2026-12-12,0,0,0,0,0,190453,68,15927,13906,913228,198509,80.083,205468
2026-12-13,0,0,0,0,0,105810,101,8952,10507,872641,146834,66.570,195481
2026-12-14,0,0,0,0,0,101388,20,10801,13290,623767,107754,66.744,195858
2026-12-15,0,0,0,0,0,119041,48,12713,15724,900753,146964,78.222,204609
2026-12-16,0,0,0,0,0,116782,83,10126,6779,612927,106921,83.103,208620
```
