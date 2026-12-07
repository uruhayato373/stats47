# Cloudflare Usage — 2026-12-05

> 計測時刻: 2026-12-06T23:33:48.541Z
> 前日比: 2026-12-04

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
| Requests | 71.92K | ▼ -26.9%  |
| Errors | 3 | ▼ -90.6% ✅ |
| Subrequests | 2.56K | ▼ -50.2% ✅ |

**Error rate**: 0.00% (3/71923)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 5.55K | ▼ -47.3% ✅ |
| Class B ops (reads) | 216.92K | ▼ -67.6% ✅ |
| Egress | 54114MB | ▼ -49.4% ✅ |
| Storage | 86.31GB | ▲ +12.3%  |
| Objects | 205,047 | ▲ +3.7% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.98 | 38,808 | 0 | 143 | 1 |
| stats47 | 67.07 | 144,756 | 5.53K | 200.87K | 50145 |
| doboku-note | 2.00 | 16,617 | 2 | 10.29K | 238 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.25 | 4,866 | 23 | 5.62K | 3729 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-11-27,0,0,0,0,0,103537,38,4594,12792,501633,91805,96.858,211135
2026-11-28,0,0,0,0,0,139269,34,3123,15043,786806,216154,100.745,214060
2026-11-30,0,0,0,0,0,76361,44,742,23665,936340,149109,87.148,202630
2026-12-01,0,0,0,0,0,70672,28,1274,21428,630384,104186,96.798,214421
2026-12-02,0,0,0,0,0,65028,22,536,9719,595920,101889,70.275,192817
2026-12-04,0,0,0,0,0,98376,32,5137,10532,669649,106868,76.850,197754
2026-12-05,0,0,0,0,0,71923,3,2559,5550,216918,54114,86.312,205047
```
