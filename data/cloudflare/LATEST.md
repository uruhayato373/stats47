# Cloudflare Usage — 2026-12-08

> 計測時刻: 2026-12-09T02:51:40.785Z
> 前日比: 2026-12-07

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
| Requests | 94.35K | ▲ +10.5% ✅ |
| Errors | 32 | ▲ +52.4% ⚠️ |
| Subrequests | 8.98K | ▲ +194.7% ⚠️ |

**Error rate**: 0.03% (32/94352)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 14.71K | ▲ +60.9% ⚠️ |
| Class B ops (reads) | 720.82K | ▲ +22.2%  |
| Egress | 141681MB | ▲ +49.6% ⚠️ |
| Storage | 86.26GB | ▲ +0.5%  |
| Objects | 206,587 | ▲ +0.3% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.98 | 38,878 | 0 | 101 | 9 |
| stats47 | 66.82 | 145,856 | 14.32K | 670.12K | 122112 |
| doboku-note | 2.06 | 16,977 | 355 | 23.38K | 1471 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.40 | 4,876 | 36 | 27.22K | 18089 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-11-30,0,0,0,0,0,76361,44,742,23665,936340,149109,87.148,202630
2026-12-01,0,0,0,0,0,70672,28,1274,21428,630384,104186,96.798,214421
2026-12-02,0,0,0,0,0,65028,22,536,9719,595920,101889,70.275,192817
2026-12-04,0,0,0,0,0,98376,32,5137,10532,669649,106868,76.850,197754
2026-12-05,0,0,0,0,0,71923,3,2559,5550,216918,54114,86.312,205047
2026-12-07,0,0,0,0,0,85403,21,3047,9145,590081,94733,85.814,205995
2026-12-08,0,0,0,0,0,94352,32,8980,14714,720820,141681,86.260,206587
```
