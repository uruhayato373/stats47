# Cloudflare Usage — 2026-12-02

> 計測時刻: 2026-12-03T19:00:30.780Z
> 前日比: 2026-12-01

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
| Requests | 65.03K | ▼ -8.0%  |
| Errors | 22 | ▼ -21.4% ✅ |
| Subrequests | 536 | ▼ -57.9% ✅ |

**Error rate**: 0.03% (22/65028)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 9.72K | ▼ -54.6% ✅ |
| Class B ops (reads) | 595.92K | ▼ -5.5% ✅ |
| Egress | 101889MB | ▼ -2.2% ✅ |
| Storage | 70.28GB | ▼ -27.4% ✅ |
| Objects | 192,817 | ▼ -10.1%  |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.99 | 39,056 | 338 | 598 | 176 |
| stats47 | 51.08 | 132,337 | 9.33K | 564.56K | 90861 |
| doboku-note | 2.00 | 16,586 | 46 | 14.02K | 491 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.20 | 4,838 | 4 | 16.74K | 10361 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-11-25,0,0,0,0,0,67259,22,724,13776,605448,111388,73.256,190843
2026-11-26,0,0,0,0,0,88967,39,829,11622,549109,85859,81.787,198856
2026-11-27,0,0,0,0,0,103537,38,4594,12792,501633,91805,96.858,211135
2026-11-28,0,0,0,0,0,139269,34,3123,15043,786806,216154,100.745,214060
2026-11-30,0,0,0,0,0,76361,44,742,23665,936340,149109,87.148,202630
2026-12-01,0,0,0,0,0,70672,28,1274,21428,630384,104186,96.798,214421
2026-12-02,0,0,0,0,0,65028,22,536,9719,595920,101889,70.275,192817
```
