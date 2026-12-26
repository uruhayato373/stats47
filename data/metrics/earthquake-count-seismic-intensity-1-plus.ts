import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const earthquakeCountSeismicIntensity1Plus: MetricConfig = {
  "key": "earthquake-count-seismic-intensity-1-plus",
  "title": "震度1以上の地震が観測された回数",
  "subtitle": "県内のいずれかの観測点で観測",
  "unit": "回",
  "category": "landweather",
  "description": "1年間に、都道府県内の震度観測点のどれかで震度1以上を観測した地震の回数。県内の複数の地点で観測した地震も1回と数え、震源が県の外にある地震も含む。",
  "note": "震度観測点の数と置かれた場所は県ごとに違う。群発地震や大きな地震の後の余震がある年は回数が大きく増える（2016年の熊本県、2024年の石川県、2025年の鹿児島県のトカラ列島近海など）。回数は揺れの強さや被害の大きさ、これから起こる地震の確率を表さない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "気象庁「震度データベース」",
        "url": "https://www.data.jma.go.jp/eqdb/data/shindo/index.html",
        "license": "公共データ利用規約（第1.0版）(https://www.jma.go.jp/jma/kishou/info/coment.html)。出典を明記しstats47が集計。"
      },
      "description": "観測した都道府県と震度1以上を指定し、都道府県ごとに年別の地震回数を集計する。",
      "provenance": {
        "publicationIndexUrl": "https://www.data.jma.go.jp/eqdb/data/shindo/index.html",
        "url": "https://www.data.jma.go.jp/eqdb/data/shindo/api/",
        "table": "震度データベース検索の「震度別地震回数表」（年別回数・観測された震度で指定）",
        "valueColumn": "各年の震度1から震度7までの合計（応答の SS）",
        "dataYear": "2016〜2025年（暦年）",
        "accessedAt": "2026-12-26",
        "extraction": "検索画面と同じ条件（観測した都道府県1つ、震度1以上、年別の回数）を api/ に送り、年ごとの合計を読む。都道府県の番号は気象庁の画面の番号（山口県が70）で、JISの順に並べる。",
        "verification": "47県すべての2016〜2025年を画面からの取得と復元コマンドの2回で取り、2025年の47県が一致した。香川県の2025年の6回は、同じ条件の地震一覧の6件と一致した。",
        "restore": "node -e \"const codes='10,20,21,22,23,24,25,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,50,51,52,53,54,55,56,57,58,59,70,60,61,62,63,71,72,73,74,75,76,77,80'.split(',');(async()=>{for(const [i,c] of codes.entries()){const f=new FormData();for(const [k,v] of Object.entries({mode:'search','dateTimeF[]':['2016-01-01','00:00'],'dateTimeT[]':['2025-12-31','23:59'],'mag[]':['0.0','9.9'],'dep[]':['000','999'],'epi[]':['99'],'pref[]':[c],'city[]':['99'],'station[]':['99'],obsInt:'1',maxInt:'1',additionalC:'true',Sort:'S0',Comp:'C3',seisCount:'true',observed:'false'}))[].concat(v).forEach(x=>f.append(k,x));const r=await (await fetch('https://www.data.jma.go.jp/eqdb/data/shindo/api/',{method:'POST',body:f})).json();console.log([i+1,...r.res.filter(x=>x.lb!='合計').map(x=>x.SS)].join(','));await new Promise(s=>setTimeout(s,500))}})()\""
      }
    },
    "displayName": "気象庁「震度データベース」",
    "url": "https://www.data.jma.go.jp/eqdb/data/shindo/index.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "気象庁が地震の観測記録から震度を集めた業務の記録で、統計調査を原典としないため",
  "isActive": true
};
