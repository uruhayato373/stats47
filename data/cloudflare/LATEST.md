# Cloudflare Usage — 2026-12-24

> 計測時刻: 2026-12-25T22:03:34.326Z
> 前日比: 2026-12-23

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
| Requests | 347.66K | ▲ +47.5% ✅ |
| Errors | 338 | ▲ +48.9% ⚠️ |
| Subrequests | 89.78K | ▲ +86.5% ⚠️ |

**Error rate**: 0.10% (338/347663)

### Route 別 CPU

取得不能: telemetry query total: HTTP 403 [{"message":"Forbidden"}]

### 地図の負荷と国別の HTML GET（UTC・推計）

地図の CPU は取得不能。Workers Observability の読取権限と応答を確認。

国別 HTML は取得不能。Zone Analytics の読取権限と応答を確認。

## R2

| 指標 | 当日 | 前日比 |
|---|---|---|
| Class A ops (writes) | 70.70K | ▲ +81.8% ⚠️ |
| Class B ops (reads) | 4.17M | ▲ +175.0% ⚠️ |
| Egress | 531501MB | ▲ +116.2% ⚠️ |
| Storage | 90.15GB | ▼ -1.5% ✅ |
| Objects | 244,418 | ▲ +2.8% ✅ |

### Bucket breakdown

| Bucket | Storage (GB) | Objects | Class A | Class B | Egress (MB) |
|---|---|---|---|---|---|
| stats47-private | 9.03 | 40,103 | 33 | 106 | 2 |
| stats47 | 69.33 | 179,292 | 70.43K | 4.12M | 521850 |
| doboku-note | 2.12 | 20,056 | 242 | 30.18K | 537 |
| stats47-cache | 0.00 | 0 | 0 | 0 | 0 |
| doboku-note-archive | 9.67 | 4,967 | 0 | 14.22K | 9113 |

## History

Last 7 days (`data/cloudflare/history.csv`):

```
date,d1_databases,d1_read_queries,d1_rows_read,d1_write_queries,d1_rows_written,workers_requests,workers_errors,workers_subrequests,r2_class_a_ops,r2_class_b_ops,r2_egress_mb,r2_storage_gb,r2_objects
2026-12-18,0,0,0,0,0,454184,86,50946,79408,2405662,812778,82.907,221604
2026-12-19,0,0,0,0,0,312148,230,72974,26235,1635230,364201,76.953,216937
2026-12-20,0,0,0,0,0,192833,159,29887,28870,1341694,263115,79.559,221359
2026-12-21,0,0,0,0,0,206729,111,37080,31137,1708238,301414,93.263,232601
2026-12-22,0,0,0,0,0,261901,200,56662,47081,2231703,357692,90.385,231684
2026-12-23,0,0,0,0,0,235699,227,48133,38888,1514585,245849,91.498,237826
2026-12-24,0,0,0,0,0,347663,338,89783,70704,4165743,531501,90.150,244418
```
