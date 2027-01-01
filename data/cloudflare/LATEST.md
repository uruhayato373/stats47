# Cloudflare Usage — 2026-12-31

> 計測時刻: 2027-01-01T22:51:17.061Z
> 前日比: 2026-12-30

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
| Requests | 291.56K | ▲ +9.4% ✅ |
| Errors | 19 | ▼ -80.4% ✅ |
| Subrequests | 33.49K | ▲ +18.6%  |

**Error rate**: 0.01% (19/291562)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

### 地図の負荷と国別の HTML GET（UTC・推計）

地図の CPU は取得不能。Workers Observability の読取権限と応答を確認。

国別 HTML は取得不能。Zone Analytics の読取権限と応答を確認。

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 121.92K | ▲ +184.2% ⚠️ |
| Class B ops (reads) | 3.03M | ▲ +10.3%  |
| Egress | 443594MB | ▼ -7.9% ✅ |
| Storage | 164.15GB | ▲ +5.9%  |
| Objects | 480,388 | ▲ +6.8% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 9.19 | 44,638 | 1 | 4.03K | 124 |
| stats47 | 140.85 | 410,401 | 112.93K | 2.96M | 426303 |
| doboku-note | 4.37 | 20,344 | 8.96K | 56.22K | 6935 |
| stats47-cache | 0.00 | 0 | 1 | 0 | 0 |
| doboku-note-archive | 9.73 | 5,005 | 18 | 15.72K | 10231 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-24,0,0,0,0,0,347663,338,89783,70704,4165743,531501,90.150,244418
2026-12-25,0,0,0,0,0,390147,201,86898,65349,3102176,452151,102.973,255463
2026-12-26,0,0,0,0,0,287804,72,82362,16628,1261638,208011,110.609,262691
2026-12-28,0,0,0,0,0,223443,190,14433,110267,1383626,278265,139.798,388240
2026-12-29,0,0,0,0,0,193194,264,12024,55192,791450,202232,142.134,398489
2026-12-30,0,0,0,0,0,266423,97,28242,42895,2748135,481619,154.939,449957
2026-12-31,0,0,0,0,0,291562,19,33495,121916,3032410,443594,164.149,480388
```
