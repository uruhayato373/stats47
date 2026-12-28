import { FONT, LINK_CARD_PALETTE as COLORS } from './brand';

/** External cards only. Keep every word inside the central square. */
export const LINK_CARD_IMAGE = { width:1200, height:630, safeLeft:285, safeWidth:630, textWidth:560, noteWidth:220, noteHeight:150, version:'note-family-20261026-v1' } as const;

const LINE_HEIGHT=1.04;
const isAscii=(c:string)=>/^[\x20-\x7e]$/.test(c);
/** 途中で切らない並び (英数字・単位の添字・つなぎの罫線)。 */
const isUnbroken=(c:string)=>c!==' '&&(isAscii(c)||/^[²³─—]$/.test(c));
const charWidth=(c:string)=>/^[%+@MW]$/.test(c)?1:isAscii(c)?0.62:1;
// 行頭に置けない文字と、行末に置けない文字 (描画側の word-break: break-word と同じ禁則)。
const NO_LINE_START=/^[、。，．・：；？！）」』】〕》〉％…ー々ぁぃぅぇぉっゃゅょァィゥェォッャュョ]$/;
const NO_LINE_END=/^[（「『【〔《〈]$/;

/** 英数字の並びと禁則を保って折り返したときの行数。文字を枠に収める判断にだけ使う。 */
export function countLinkCardTitleLines(text:string,fontSize:number) {
  const chunks:string[]=[];
  let previous='';
  for(const c of Array.from(text)) {
    const joins=previous!=='' && (NO_LINE_START.test(c) || NO_LINE_END.test(previous) || (isUnbroken(c)&&isUnbroken(previous)));
    if(joins)chunks[chunks.length-1]+=c;
    else chunks.push(c);
    previous=c;
  }
  let lines=1,used=0;
  for(const chunk of chunks) {
    const width=Array.from(chunk).reduce((sum,c)=>sum+charWidth(c),0)*fontSize;
    if(used>0 && used+width>LINK_CARD_IMAGE.textWidth) { lines+=1; used=0; }
    used+=width;
  }
  return lines;
}

export function resolveLinkCardTitleLayout(title:string,maxHeight=370) {
  // 同梱フォントに下付き数字の字形が無く四角に化けるので、画像の中だけ普通の数字にする (CO₂ → CO2)。
  const text=title.trim().replace(/[₀-₉]/g,(c)=>String(c.charCodeAt(0)-0x2080));
  if(!text)throw Error('OGPの主題が空です');
  const units=Array.from(text).reduce((sum,c)=>sum+(/^[\x20-\x7e]$/.test(c)?0.58:1),0);
  // 5 lines at 64px remain readable in the observed 220x150 note crop.
  const lines=Math.min(5,Math.max(1,Math.ceil(units/8)));
  let fontSize=Math.min(108,Math.floor(550/Math.ceil(units/lines)));
  if(fontSize<64)throw Error(`意味を保つ短い見出しを指定してください: ${text}`);
  // 禁則で行が増えて枠を超えるときだけ、読める下限 (64px) まで小さくする。
  while(fontSize>64 && countLinkCardTitleLines(text,fontSize)*fontSize*LINE_HEIGHT>maxHeight)fontSize-=1;
  return {text,fontSize,lines};
}

export interface LinkCardOgpProps {
  title:string;
  eyebrow?:string;
  detail?:string;
  subtitle?:string|null;
  backgroundImage?:string;
}

export function LinkCardOgp({title,eyebrow='都道府県のデータ',detail='stats47',subtitle,backgroundImage}:LinkCardOgpProps) {
  const layout=resolveLinkCardTitleLayout(title);
  const showSubtitle=Boolean(subtitle && subtitle.length<=90 && layout.lines<5);
  return <div style={{width:1200,height:630,display:'flex',position:'relative',overflow:'hidden',background:COLORS.background,fontFamily:FONT.sansJP}}>
    {backgroundImage?<img alt="" src={backgroundImage} width={1200} height={630} style={{position:'absolute',inset:0,objectFit:'cover'}}/>:null}
    <div style={{position:'absolute',left:292,top:96,width:616,height:450,background:COLORS.accent,borderRadius:30,transform:'rotate(2deg)'}}/>
    <div style={{position:'absolute',left:294,top:84,width:612,height:450,background:COLORS.paper,border:'5px solid '+COLORS.ink,borderRadius:28}}/>
    <div style={{position:'absolute',left:320,top:38,width:560,height:60,display:'flex',alignItems:'center',justifyContent:'center',background:COLORS.ribbon,border:'3px solid '+COLORS.ink,borderRadius:16,color:COLORS.white,fontSize:30,fontWeight:900}}>{eyebrow}</div>
    <div style={{position:'absolute',left:320,top:112,width:560,height:showSubtitle?330:370,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontSize:layout.fontSize,lineHeight:LINE_HEIGHT,fontWeight:900,color:COLORS.ink,wordBreak:'break-word'}}>{layout.text}</div>
    {showSubtitle && subtitle?<div style={{position:'absolute',left:326,top:450,width:548,height:70,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontSize:subtitle.length>65?20:24,lineHeight:1.2,fontWeight:700,color:COLORS.ink,wordBreak:'break-all'}}>{subtitle}</div>:null}
    <div style={{position:'absolute',left:320,top:550,width:560,display:'flex',justifyContent:'center',color:COLORS.ink,fontSize:34,lineHeight:1.1,fontWeight:900}}>{detail}</div>
  </div>;
}
