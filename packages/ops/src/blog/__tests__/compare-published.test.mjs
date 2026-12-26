import assert from 'node:assert/strict';
import { test } from 'node:test';

import { compareArticle, headlineOnlyNumbers } from '../compare-published.mjs';

const article = (body, title = 't') => `---\ntitle: ${title}\n---\n${body}`;
const text = 'あ'.repeat(100);

test('数字だけを直した改稿は候補にしない', () => {
  assert.equal(compareArticle(article(`${text}1位は秋田県`), article(`${text}1位は山形県`, '長い題'.repeat(50))).review, false);
});
test('本文が6割を切ったら候補にする', () => {
  assert.equal(compareArticle(article(text), article('あ'.repeat(59))).review, true);
  assert.equal(compareArticle(article(text), article('あ'.repeat(60))).review, false);
});
test('長さが同じでも、指標や記事へのリンクが消えたら候補にする', () => {
  const result = compareArticle(article(`${text}[a](/ranking/rice)[b](/blog/old)`), article(`${text}${'い'.repeat(20)}[a](/ranking/rice)`));
  assert.deepEqual(result.lostLinks, ['/blog/old']);
  assert.equal(result.review, true);
});
test('画像のパスやタグの増減を本文の長さに数えない', () => {
  assert.equal(compareArticle(article(`${text}![図](data/${'x'.repeat(300)}.svg)`), article(text)).ratio, 1);
});
test('本文を新しい順位へ直し、題に古い順位が残ったら候補にする', () => {
  assert.deepEqual(headlineOnlyNumbers(article('京都府は24位、47都道府県の平均は1,234円', '京都44位、47都道府県で1234円')), ['44']);
  assert.equal(compareArticle(article(text), article(text, '京都44位')).review, true);
});
