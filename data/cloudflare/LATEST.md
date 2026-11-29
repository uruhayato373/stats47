# Cloudflare Usage — 2026-11-28

> 計測時刻: 2026-11-29T23:17:04.912Z
> 前日比: 2026-11-27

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
| Requests | 139.27K | ▲ +34.5% ✅ |
| Errors | 34 | ▼ -10.5% ✅ |
| Subrequests | 3.12K | ▼ -32.0% ✅ |

**Error rate**: 0.02% (34/139269)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 15.04K | ▲ +17.6%  |
| Class B ops (reads) | 786.81K | ▲ +56.8% ⚠️ |
| Egress | 216154MB | ▲ +135.4% ⚠️ |
| Storage | 100.75GB | ▲ +4.0%  |
| Objects | 214,060 | ▲ +1.4% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.97 | 35,560 | 0 | 648 | 10 |
| stats47 | 81.68 | 157,548 | 14.04K | 764.21K | 207967 |
| doboku-note | 1.99 | 16,282 | 0 | 9.66K | 245 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.11 | 4,670 | 1.00K | 12.28K | 7932 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-11-21,0,0,0,0,0,93060,102,1358,9941,960554,158678,65.693,183735
2026-11-23,0,0,0,0,0,78073,33,866,26265,773308,140187,80.363,196737
2026-11-24,0,0,0,0,0,65922,19,597,10312,519315,87784,86.159,201840
2026-11-25,0,0,0,0,0,67259,22,724,13776,605448,111388,73.256,190843
2026-11-26,0,0,0,0,0,88967,39,829,11622,549109,85859,81.787,198856
2026-11-27,0,0,0,0,0,103537,38,4594,12792,501633,91805,96.858,211135
2026-11-28,0,0,0,0,0,139269,34,3123,15043,786806,216154,100.745,214060
```
