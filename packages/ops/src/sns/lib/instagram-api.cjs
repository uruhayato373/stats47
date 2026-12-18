'use strict';
// Instagram ログインの API (graph.instagram.com) の版。投稿・計測・確認で同じ版を使う。
// v21.0 は 2027-01-21 に期限が切れる (限定実験の 2 本目の配信日)。v24.0 は 2028-02-18 まで。
// 出典: https://developers.facebook.com/docs/graph-api/changelog/versions (2026-12-18 確認)
const IG_API_VERSION = 'v24.0';
const IG_GRAPH = `https://graph.instagram.com/${IG_API_VERSION}`;
const IG_USERNAME = 'stats47jp';
module.exports = { IG_API_VERSION, IG_GRAPH, IG_USERNAME };
