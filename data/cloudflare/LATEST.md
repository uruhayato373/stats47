# Cloudflare Usage — 2026-11-30

> 計測時刻: 2026-12-01T07:50:49.381Z
> 前日比: 2026-11-28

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
| Requests | 76.36K | ▼ -45.2% ⚠️ |
| Errors | 44 | ▲ +29.4%  |
| Subrequests | 742 | ▼ -76.2% ✅ |

**Error rate**: 0.06% (44/76361)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 23.66K | ▲ +57.3% ⚠️ |
| Class B ops (reads) | 936.34K | ▲ +19.0%  |
| Egress | 149109MB | ▼ -31.0% ✅ |
| Storage | 87.15GB | ▼ -13.5% ✅ |
| Objects | 202,630 | ▼ -5.3%  |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.97 | 36,061 | 760 | 3.49K | 973 |
| stats47 | 68.04 | 145,518 | 22.70K | 894.91K | 137497 |
| doboku-note | 1.99 | 16,282 | 17 | 20.80K | 395 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.15 | 4,769 | 186 | 17.14K | 10244 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-11-23,0,0,0,0,0,78073,33,866,26265,773308,140187,80.363,196737
2026-11-24,0,0,0,0,0,65922,19,597,10312,519315,87784,86.159,201840
2026-11-25,0,0,0,0,0,67259,22,724,13776,605448,111388,73.256,190843
2026-11-26,0,0,0,0,0,88967,39,829,11622,549109,85859,81.787,198856
2026-11-27,0,0,0,0,0,103537,38,4594,12792,501633,91805,96.858,211135
2026-11-28,0,0,0,0,0,139269,34,3123,15043,786806,216154,100.745,214060
2026-11-30,0,0,0,0,0,76361,44,742,23665,936340,149109,87.148,202630
```
