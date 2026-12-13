# Cloudflare Usage — 2026-12-11

> 計測時刻: 2026-12-12T08:57:19.407Z
> 前日比: 2026-12-10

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
| Requests | 162.74K | ▲ +10.9% ✅ |
| Errors | 14 | ▲ +40.0% ⚠️ |
| Subrequests | 7.31K | ▼ -39.0% ✅ |

**Error rate**: 0.01% (14/162744)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 13.87K | ▲ +27.1%  |
| Class B ops (reads) | 794.76K | ▲ +23.7%  |
| Egress | 196169MB | ▲ +71.3% ⚠️ |
| Storage | 73.89GB | ▲ +0.0%  |
| Objects | 201,486 | ▲ +0.4% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.98 | 38,881 | 14 | 14 | 9 |
| stats47 | 54.41 | 139,699 | 13.21K | 773.20K | 191314 |
| doboku-note | 2.08 | 18,003 | 635 | 15.27K | 798 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.42 | 4,903 | 6 | 6.28K | 4048 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-04,0,0,0,0,0,98376,32,5137,10532,669649,106868,76.850,197754
2026-12-05,0,0,0,0,0,71923,3,2559,5550,216918,54114,86.312,205047
2026-12-07,0,0,0,0,0,85403,21,3047,9145,590081,94733,85.814,205995
2026-12-08,0,0,0,0,0,94352,32,8980,14714,720820,141681,86.260,206587
2026-12-09,0,0,0,0,0,71036,21,3818,15252,603595,106281,63.396,192832
2026-12-10,0,0,0,0,0,146812,10,11985,10910,642550,114489,73.856,200665
2026-12-11,0,0,0,0,0,162744,14,7314,13870,794764,196169,73.888,201486
```
