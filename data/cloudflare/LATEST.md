# Cloudflare Usage — 2026-12-07

> 計測時刻: 2026-12-08T05:46:00.343Z
> 前日比: 2026-12-05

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
| Requests | 85.40K | ▲ +18.7% ✅ |
| Errors | 21 | ▲ +600.0% ⚠️ |
| Subrequests | 3.05K | ▲ +19.1%  |

**Error rate**: 0.02% (21/85403)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 9.14K | ▲ +64.8% ⚠️ |
| Class B ops (reads) | 590.08K | ▲ +172.0% ⚠️ |
| Egress | 94733MB | ▲ +75.1% ⚠️ |
| Storage | 85.81GB | ▼ -0.6% ✅ |
| Objects | 205,995 | ▲ +0.5% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.98 | 38,878 | 70 | 140 | 1 |
| stats47 | 66.57 | 145,612 | 9.04K | 556.77K | 89240 |
| doboku-note | 2.01 | 16,637 | 12 | 25.56K | 428 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.25 | 4,868 | 26 | 7.61K | 5064 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-11-28,0,0,0,0,0,139269,34,3123,15043,786806,216154,100.745,214060
2026-11-30,0,0,0,0,0,76361,44,742,23665,936340,149109,87.148,202630
2026-12-01,0,0,0,0,0,70672,28,1274,21428,630384,104186,96.798,214421
2026-12-02,0,0,0,0,0,65028,22,536,9719,595920,101889,70.275,192817
2026-12-04,0,0,0,0,0,98376,32,5137,10532,669649,106868,76.850,197754
2026-12-05,0,0,0,0,0,71923,3,2559,5550,216918,54114,86.312,205047
2026-12-07,0,0,0,0,0,85403,21,3047,9145,590081,94733,85.814,205995
```
