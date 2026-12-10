# Cloudflare Usage — 2026-12-09

> 計測時刻: 2026-12-10T07:03:27.569Z
> 前日比: 2026-12-08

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
| Requests | 71.04K | ▼ -24.7%  |
| Errors | 21 | ▼ -34.4% ✅ |
| Subrequests | 3.82K | ▼ -57.5% ✅ |

**Error rate**: 0.03% (21/71036)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 15.25K | ▲ +3.7%  |
| Class B ops (reads) | 603.60K | ▼ -16.3% ✅ |
| Egress | 106281MB | ▼ -25.0% ✅ |
| Storage | 63.40GB | ▼ -26.5% ✅ |
| Objects | 192,832 | ▼ -6.7%  |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.98 | 38,880 | 0 | 0 | 0 |
| stats47 | 43.94 | 131,849 | 14.17K | 573.00K | 97289 |
| doboku-note | 2.06 | 17,207 | 268 | 17.23K | 347 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.41 | 4,896 | 818 | 13.37K | 8646 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-01,0,0,0,0,0,70672,28,1274,21428,630384,104186,96.798,214421
2026-12-02,0,0,0,0,0,65028,22,536,9719,595920,101889,70.275,192817
2026-12-04,0,0,0,0,0,98376,32,5137,10532,669649,106868,76.850,197754
2026-12-05,0,0,0,0,0,71923,3,2559,5550,216918,54114,86.312,205047
2026-12-07,0,0,0,0,0,85403,21,3047,9145,590081,94733,85.814,205995
2026-12-08,0,0,0,0,0,94352,32,8980,14714,720820,141681,86.260,206587
2026-12-09,0,0,0,0,0,71036,21,3818,15252,603595,106281,63.396,192832
```
