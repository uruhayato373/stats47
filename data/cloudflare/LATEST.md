# Cloudflare Usage — 2026-12-13

> 計測時刻: 2026-12-14T07:08:07.536Z
> 前日比: 2026-12-12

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
| Requests | 105.81K | ▼ -44.4% ⚠️ |
| Errors | 101 | ▲ +48.5% ⚠️ |
| Subrequests | 8.95K | ▼ -43.8% ✅ |

**Error rate**: 0.10% (101/105810)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 10.51K | ▼ -24.4% ✅ |
| Class B ops (reads) | 872.64K | ▼ -4.4% ✅ |
| Egress | 146834MB | ▼ -26.0% ✅ |
| Storage | 66.57GB | ▼ -16.9% ✅ |
| Objects | 195,481 | ▼ -4.9%  |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.99 | 38,897 | 16 | 139 | 10 |
| stats47 | 47.09 | 133,669 | 10.46K | 848.67K | 139393 |
| doboku-note | 2.08 | 18,007 | 8 | 12.94K | 388 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.42 | 4,908 | 23 | 10.89K | 7043 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-07,0,0,0,0,0,85403,21,3047,9145,590081,94733,85.814,205995
2026-12-08,0,0,0,0,0,94352,32,8980,14714,720820,141681,86.260,206587
2026-12-09,0,0,0,0,0,71036,21,3818,15252,603595,106281,63.396,192832
2026-12-10,0,0,0,0,0,146812,10,11985,10910,642550,114489,73.856,200665
2026-12-11,0,0,0,0,0,162744,14,7314,13870,794764,196169,73.888,201486
2026-12-12,0,0,0,0,0,190453,68,15927,13906,913228,198509,80.083,205468
2026-12-13,0,0,0,0,0,105810,101,8952,10507,872641,146834,66.570,195481
```
