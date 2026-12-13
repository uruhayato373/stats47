# Cloudflare Usage — 2026-12-12

> 計測時刻: 2026-12-13T07:00:12.758Z
> 前日比: 2026-12-11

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
| Requests | 190.45K | ▲ +17.0% ✅ |
| Errors | 68 | ▲ +385.7% ⚠️ |
| Subrequests | 15.93K | ▲ +117.8% ⚠️ |

**Error rate**: 0.04% (68/190453)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 13.91K | ▲ +0.3%  |
| Class B ops (reads) | 913.23K | ▲ +14.9%  |
| Egress | 198509MB | ▲ +1.2%  |
| Storage | 80.08GB | ▲ +8.4%  |
| Objects | 205,468 | ▲ +2.0% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.99 | 38,895 | 0 | 286 | 2 |
| stats47 | 60.60 | 143,658 | 13.60K | 887.93K | 193025 |
| doboku-note | 2.08 | 18,007 | 304 | 17.07K | 386 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.42 | 4,908 | 7 | 7.94K | 5095 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-05,0,0,0,0,0,71923,3,2559,5550,216918,54114,86.312,205047
2026-12-07,0,0,0,0,0,85403,21,3047,9145,590081,94733,85.814,205995
2026-12-08,0,0,0,0,0,94352,32,8980,14714,720820,141681,86.260,206587
2026-12-09,0,0,0,0,0,71036,21,3818,15252,603595,106281,63.396,192832
2026-12-10,0,0,0,0,0,146812,10,11985,10910,642550,114489,73.856,200665
2026-12-11,0,0,0,0,0,162744,14,7314,13870,794764,196169,73.888,201486
2026-12-12,0,0,0,0,0,190453,68,15927,13906,913228,198509,80.083,205468
```
