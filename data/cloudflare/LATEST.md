# Cloudflare Usage — 2026-12-14

> 計測時刻: 2026-12-15T13:25:30.255Z
> 前日比: 2026-12-13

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
| Requests | 101.39K | ▼ -4.2%  |
| Errors | 20 | ▼ -80.2% ✅ |
| Subrequests | 10.80K | ▲ +20.7%  |

**Error rate**: 0.02% (20/101388)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 13.29K | ▲ +26.5%  |
| Class B ops (reads) | 623.77K | ▼ -28.5% ✅ |
| Egress | 107754MB | ▼ -26.6% ✅ |
| Storage | 66.74GB | ▲ +0.3%  |
| Objects | 195,858 | ▲ +0.2% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 7.99 | 38,899 | 0 | 135 | 1 |
| stats47 | 47.12 | 133,978 | 13.20K | 596.42K | 103020 |
| doboku-note | 2.08 | 18,047 | 0 | 21.23K | 383 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.56 | 4,934 | 90 | 5.98K | 4351 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-08,0,0,0,0,0,94352,32,8980,14714,720820,141681,86.260,206587
2026-12-09,0,0,0,0,0,71036,21,3818,15252,603595,106281,63.396,192832
2026-12-10,0,0,0,0,0,146812,10,11985,10910,642550,114489,73.856,200665
2026-12-11,0,0,0,0,0,162744,14,7314,13870,794764,196169,73.888,201486
2026-12-12,0,0,0,0,0,190453,68,15927,13906,913228,198509,80.083,205468
2026-12-13,0,0,0,0,0,105810,101,8952,10507,872641,146834,66.570,195481
2026-12-14,0,0,0,0,0,101388,20,10801,13290,623767,107754,66.744,195858
```
