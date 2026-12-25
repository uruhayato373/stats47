// @vitest-environment node
import satori from 'satori';
import { describe, expect, it } from 'vitest';

import { LinkCardOgp, resolveLinkCardTitleLayout } from '../../../src/features/ogp/LinkCardOgp';
import { assertLinkCardTextLayout } from '../link-card-preview';
import { loadFonts } from '../satori-image-render';

describe('external link-card readability', () => {
  const titleBox = {text:'年間日照時間',left:300,top:260,width:600,height:170};
  it('accepts readable primary text in the square safe area', () => {
    expect(() => assertLinkCardTextLayout([titleBox], titleBox.text, 100)).not.toThrow();
  });
  it('rejects the old left-aligned composition that gets cut off in note', () => {
    expect(() => assertLinkCardTextLayout([{...titleBox,left:64}], titleBox.text, 100)).toThrow('安全域');
  });
  it('rejects tiny primary text even when it technically fits', () => {
    expect(() => assertLinkCardTextLayout([titleBox], titleBox.text, 44)).toThrow('15px');
  });
  it('requires evidence for the actual headline, not an empty review', () => {
    expect(() => assertLinkCardTextLayout([], titleBox.text, 100)).toThrow('検査');
    expect(() => assertLinkCardTextLayout([{...titleBox,text:'別の主題'}], titleBox.text, 100)).toThrow('検査');
  });
  it('rejects overlapping headline and footer', () => {
    expect(() => assertLinkCardTextLayout([titleBox,{...titleBox,text:'stats47',top:400,height:40}], titleBox.text, 100)).toThrow('重な');
  });
  it('keeps statistical qualifiers and stops instead of truncating a long title', () => {
    const title='持ち家率（二人以上世帯）';
    expect(resolveLinkCardTitleLayout(title).text).toBe(title);
    expect(() => resolveLinkCardTitleLayout('長い指標名'.repeat(20))).toThrow('短い見出し');
  });

  // 共有用画像は題だけで内容を伝えるので、句読点で始まる行や数字の途中の改行は読み違いになる。
  describe('title line breaks', () => {
    const fonts=loadFonts(process.cwd().replace(/\/apps\/web$/,''));
    async function titleLines(title:string) {
      const svg=await satori(LinkCardOgp({title}),{width:1200,height:630,fonts,embedFont:false});
      const rows=new Map<number,[number,string][]>();
      for(const [,x,y,text] of svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"[^>]*>([^<]*)<\/text>/g)) {
        rows.set(Number(y),[...(rows.get(Number(y))??[]),[Number(x),text]]);
      }
      const lines=[...rows].sort(([a],[b])=>a-b).map(([,row])=>row.sort(([a],[b])=>a-b).map(([,text])=>text).join(''));
      return lines.slice(1,-1); // 先頭は見出しの帯、末尾は stats47
    }
    it.each([
      '犯罪が多い県は、昼間に人が集まる県か？',
      '病床が多い県ほど、入院は長いか？',
      '公務員ボーナスは県でどれだけ違う？1.29倍の差',
      '通信にお金を使う県は、テレワークも多いか？',
      '売上金額（製造業）',
    ])('never starts a line with punctuation or a small kana: %s', async (title) => {
      const lines=await titleLines(title);
      expect(lines.join('')).toBe(title);
      for(const line of lines.slice(1))expect(line).not.toMatch(/^[、。？！）」ーっゃゅょッャュョ]/);
      for(const line of lines.slice(0,-1))expect(line).not.toMatch(/[（「]$/);
    });
    // 同梱フォントに ₂ の字形が無く、描くと四角に化ける。
    it('draws subscript digits as normal digits', async () => {
      expect((await titleLines('家庭部門のCO₂排出量推計')).join('')).toBe('家庭部門のCO2排出量推計');
    });
    it('keeps a number on one line', async () => {
      expect((await titleLines('整備士の年収、東京と沖縄で1.70倍の差')).some((line)=>line.includes('1.70倍'))).toBe(true);
    });
    it('shrinks the title instead of overflowing when the rules add a line', async () => {
      const title='出生率の1位と最下位で2.16倍の開き';
      const {fontSize}=resolveLinkCardTitleLayout(title);
      expect(fontSize).toBeGreaterThanOrEqual(64);
      expect((await titleLines(title)).length*fontSize*1.04).toBeLessThanOrEqual(370);
    });
  });
});
