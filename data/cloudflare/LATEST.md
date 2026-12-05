# Cloudflare Usage — 2026-12-04

> 計測時刻: 2026-12-05T23:24:09.526Z
> 前日比: 2026-12-02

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
| Requests | 98.38K | ▲ +51.3% ✅ |
| Errors | 32 | ▲ +45.5% ⚠️ |
| Subrequests | 5.14K | ▲ +858.4% ⚠️ |

**Error rate**: 0.03% (32/98376)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 10.53K | ▲ +8.4%  |
| Class B ops (reads) | 669.65K | ▲ +12.4%  |
| Egress | 106868MB | ▲ +4.9%  |
| Storage | 76.85GB | ▲ +9.4%  |
| Objects | 197,754 | ▲ +2.6% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.98 | 38,769 | 202 | 1.00K | 40 |
| stats47 | 57.61 | 137,503 | 10.19K | 639.58K | 97759 |
| doboku-note | 2.00 | 16,617 | 65 | 15.88K | 482 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.25 | 4,865 | 78 | 13.19K | 8586 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-11-26,0,0,0,0,0,88967,39,829,11622,549109,85859,81.787,198856
2026-11-27,0,0,0,0,0,103537,38,4594,12792,501633,91805,96.858,211135
2026-11-28,0,0,0,0,0,139269,34,3123,15043,786806,216154,100.745,214060
2026-11-30,0,0,0,0,0,76361,44,742,23665,936340,149109,87.148,202630
2026-12-01,0,0,0,0,0,70672,28,1274,21428,630384,104186,96.798,214421
2026-12-02,0,0,0,0,0,65028,22,536,9719,595920,101889,70.275,192817
2026-12-04,0,0,0,0,0,98376,32,5137,10532,669649,106868,76.850,197754
```
