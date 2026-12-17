# Cloudflare Usage — 2026-12-15

> 計測時刻: 2026-12-16T23:30:08.165Z
> 前日比: 2026-12-14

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
| Requests | 119.04K | ▲ +17.4% ✅ |
| Errors | 48 | ▲ +140.0% ⚠️ |
| Subrequests | 12.71K | ▲ +17.7%  |

**Error rate**: 0.04% (48/119041)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 15.72K | ▲ +18.3%  |
| Class B ops (reads) | 900.75K | ▲ +44.4% ⚠️ |
| Egress | 146964MB | ▲ +36.4% ⚠️ |
| Storage | 78.22GB | ▲ +17.2%  |
| Objects | 204,609 | ▲ +4.5% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.99 | 38,942 | 8 | 24.84K | 335 |
| stats47 | 58.60 | 142,681 | 15.63K | 833.35K | 131187 |
| doboku-note | 2.08 | 18,052 | 48 | 19.67K | 668 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.56 | 4,934 | 33 | 22.90K | 14774 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-09,0,0,0,0,0,71036,21,3818,15252,603595,106281,63.396,192832
2026-12-10,0,0,0,0,0,146812,10,11985,10910,642550,114489,73.856,200665
2026-12-11,0,0,0,0,0,162744,14,7314,13870,794764,196169,73.888,201486
2026-12-12,0,0,0,0,0,190453,68,15927,13906,913228,198509,80.083,205468
2026-12-13,0,0,0,0,0,105810,101,8952,10507,872641,146834,66.570,195481
2026-12-14,0,0,0,0,0,101388,20,10801,13290,623767,107754,66.744,195858
2026-12-15,0,0,0,0,0,119041,48,12713,15724,900753,146964,78.222,204609
```
