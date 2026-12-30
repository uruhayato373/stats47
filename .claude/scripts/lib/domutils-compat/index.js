// cheerio 1.2 が使う domutils 3 には脆弱性があり、修正版 (4.1 以上) は下の関数を外したので cheerio がそのままでは動かない。
// 修正版に、外れた関数だけを足して渡す。cheerio が domutils 4 に対応したら、このパッケージと
// ルートの package.json の domutils (devDependencies と overrides) を消す (DEPS-DOMUTILS-4-01)。
export * from "domutils-fixed";
export { hasChildren, isCDATA, isComment, isDocument, isTag, isText } from "domhandler";

export function findOneChild(test, nodes) {
  return nodes.find(test);
}
