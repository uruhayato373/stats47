# Cloudflare Usage — 2026-12-01

> 計測時刻: 2026-12-02T14:33:22.477Z
> 前日比: 2026-11-30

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
| Requests | 70.67K | ▼ -7.5%  |
| Errors | 28 | ▼ -36.4% ✅ |
| Subrequests | 1.27K | ▲ +71.7% ⚠️ |

**Error rate**: 0.04% (28/70672)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 21.43K | ▼ -9.5% ✅ |
| Class B ops (reads) | 630.38K | ▼ -32.7% ✅ |
| Egress | 104186MB | ▼ -30.1% ✅ |
| Storage | 96.80GB | ▲ +11.1%  |
| Objects | 214,421 | ▲ +5.8% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.99 | 39,056 | 2.94K | 8.88K | 54 |
| stats47 | 77.62 | 154,234 | 18.25K | 591.86K | 92677 |
| doboku-note | 1.99 | 16,296 | 0 | 11.46K | 326 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.19 | 4,835 | 240 | 18.20K | 11130 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-11-24,0,0,0,0,0,65922,19,597,10312,519315,87784,86.159,201840
2026-11-25,0,0,0,0,0,67259,22,724,13776,605448,111388,73.256,190843
2026-11-26,0,0,0,0,0,88967,39,829,11622,549109,85859,81.787,198856
2026-11-27,0,0,0,0,0,103537,38,4594,12792,501633,91805,96.858,211135
2026-11-28,0,0,0,0,0,139269,34,3123,15043,786806,216154,100.745,214060
2026-11-30,0,0,0,0,0,76361,44,742,23665,936340,149109,87.148,202630
2026-12-01,0,0,0,0,0,70672,28,1274,21428,630384,104186,96.798,214421
```
