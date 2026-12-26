// Only presentation. Callers own the decision, candle evidence and feed checks.
import {describeBreakEvidence} from './adam-break-evidence.js?v=99469';
import {describeFvgEvidence} from './adam-fvg-evidence.js?v=99543';

const unit=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=unit(x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const roles=['entry','stop','target'];

export function isAdamStructureRequest(input){
  const text=String(input).toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  return /\b(?:ict|smc)\b/.test(text)&&/\b(?:ciz|cizer|goster|gosterir|isaretle|isaretler|draw|plot|mark|show)\b/.test(text)&&
    !/\b(?:degil|istemiyorum|yapma|sil|kaldir|cizme\w*|gosterme\w*|isaretleme\w*|sadece|soru|acikla|nedir|dont|don t|do not|without|remove|only|emir|pozisyon|alarm|uyari|order|position|alert|stop|tp|sl|fvg|bos|choch)\b/.test(text);
}

// A closed command for the active chart's drawings, never a saved set or account.
function matchesAdamClearChart(input){
  const text=String(input??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
    .replace(/\p{M}/gu,'').replace(/^[\s,]+|[\s.!?]+$/g,'').replace(/[,\s]+/g,' ');
  return /^(?:(?:adam|lutfen|please) )*(?:temizle|grafigi temizle|temizle grafigi|(?:grafikteki )?(?:tum|butun) cizimleri (?:temizle|sil)|clear (?:the )?chart|clear all (?:chart )?drawings)(?: lutfen| please)?$/.test(text);
}

const clearChartQualifier=/["'“”‘’«»\x60?]/u;
export function isAdamClearChart(input){
  return !clearChartQualifier.test(String(input??''))&&matchesAdamClearChart(input);
}
export function isAdamAmbiguousClearChart(input){
  const text=String(input??'');
  return clearChartQualifier.test(text)&&matchesAdamClearChart(text.replace(/["'“”‘’«»\x60?]/gu,''));
}

// Only recognize removal of this assistant's transient chart overlay.
export function readAdamOverlayRemoval(input){
  const text=String(input??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
    .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ')
    .replace(/^(?:(?:adam|lutfen|simdi) )+/,'')
    .replace(/ (?:lutfen|misin|musun|bilir misin)$/,'');
  const action='(?:sil|kaldir|geri al|geri kaldir|siler|kaldirir)';
  const refine='(?:grafikten |grafikte |grafikteki )?';
  if(new RegExp('^'+refine+'(?:ict|smc)(?:yi|i| yi| i| isaretlerini| cizimlerini)? (?:grafikten )?'+action+'$').test(text))return 'structure';
  if(new RegExp('^'+refine+'(?:fx|fx ?matik)(?: i| yi| bolgelerini| cizimini| kanalini| kanallarini| cizgilerini)? (?:grafikten )?'+action+'$').test(text))return 'fx';
  const drawings='(?:cizimi|(?:son |kendi |adam in )?(?:cizdiklerini|czidiklerini|cizdigin(?:i)?|cizdigini|cizimini|cizimi))';
  if(new RegExp('^'+refine+drawings+' (?:grafikten )?'+action+'$').test(text))return 'latest';
  if(new RegExp('^(?:(?:grafikten |grafikte |grafikteki )(?:cizgileri|cizimleri)|cizgileri) '+action+'$').test(text)||
     /^(?:geri al|geri kaldir)$/.test(text))return 'latest';
  if(/^(?:geri sil(?: grafikteki nesneleri)?|(?:grafikteki |butun |tum )*(?:nesneleri|cizimleri) (?:sil|kaldir))$/.test(text)||
     new RegExp('^'+refine+drawings+' sik$').test(text))return 'clarify';
  return null;
}

// Last two parts describe data freshness, not ownership. The axis, source,
// symbol and replay context must still match to remove an owned overlay.
function overlayScope(identity){
  try{
    const parts=JSON.parse(identity);
    if(!Array.isArray(parts)||parts.length!==7||!parts[0]||!parts[1]||!parts[2]||parts[3]!=='bars'||parts[4]!==null)return null;
    return JSON.stringify(parts.slice(0,5));
  }catch{return null;}
}

export function adamOverlayRemovalResult(target,overlay,identity){
  if(target==='clarify')return 'clarify';
  if(target!=='latest'&&target!=='structure'&&target!=='fx')return 'absent';
  if(target==='fx'&&!overlay?.watch?.channel?.request?.fx)return 'absent';
  if(target==='fx'&&overlay.identity===identity)return 'removed';
  const scope=overlayScope(identity);
  if(!scope||!overlay||scope!==overlayScope(overlay.identity))return 'absent';
  if(target==='structure'&&!overlay.examples?.length)return 'absent';
  if(!overlay.plan&&!overlay.watch&&!overlay.anchor&&!overlay.examples?.length)return 'absent';
  return 'removed';
}

// Pick one visible, independently verified example of each type, not an inferred trade.
export function structureExamples(marks,bars,cadence,first,end,now){
  if(!Array.isArray(marks)||!Array.isArray(bars)||!Number.isFinite(now)||!Number.isFinite(cadence)||cadence<=0)return [];
  const found=new Map();
  for(const mark of marks){
    if(!Array.isArray(mark))continue;
    const [type,price,,start,low,last]=mark;
    if(type!=='fvg'&&type!=='breaks')continue;
    const at=type==='fvg'?start+2:last;
    if(!Number.isInteger(start)||!Number.isInteger(at)||start<first||at>=end||!(bars[at]?.[0]+cadence<=now))continue;
    const proof=type==='fvg'?describeFvgEvidence(mark,bars,cadence):describeBreakEvidence(mark,bars,cadence);
    if(!proof)continue;
    const label=proof.kind||'FVG';
    if(found.has(label)&&found.get(label).at>=at)continue;
    found.set(label,{type,label,side:proof.side,start,at,price,low:type==='fvg'?low:null,
      time:bars[at][0]+cadence,origin:bars[start][0]});
  }
  return [...found.values()].sort((a,b)=>a.at-b.at);
}

export function sameSetup(plan,weave){
  return Boolean(plan?.key&&plan.key===weave?.key&&plan.scope&&plan.scope===weave.scope&&
    roles.every(k=>Number.isFinite(plan.levels?.[k])&&plan.levels[k]>0&&plan.levels[k]===weave.levels?.[k])&&
    (plan.levels.stop<plan.levels.entry&&plan.levels.entry<plan.levels.target||
     plan.levels.stop>plan.levels.entry&&plan.levels.entry>plan.levels.target));
}

export function plotFrame(ms,count){
  const index=Math.min(count-1,Math.max(0,Math.floor((ms-420)/670)));
  const local=ms-420-index*670;
  return {space:ease(ms/420),index,travel:ease(local/215),amount:ease((local-215)/455),
    amountAt:i=>ease((ms-635-i*670)/455),done:ms>=620+count*670};
}

export function plotSpace(right,frame){
  return Math.min(155,(right-16)*.31)*frame.space;
}

function pointer(c,x,y,box){
  const [left,top,right,bottom]=box;
  if(x<left||x>right||y<top||y>bottom)return;
  c.save();c.translate(x,y);c.shadowColor='#48e4f6';c.shadowBlur=12;c.fillStyle='#c9fdff';
  c.beginPath();c.moveTo(0,0);c.lineTo(12,5);c.lineTo(7,7);c.lineTo(5,12);c.closePath();c.fill();
  const dx=x+55>right?-44:10,dy=y+25>bottom?-20:9;
  c.beginPath();c.roundRect(dx,dy,36,14,7);c.fillStyle='#92effa';c.fill();
  c.shadowBlur=0;c.fillStyle='#102b33';c.font='bold 9px system-ui';c.textAlign='center';
  c.textBaseline='middle';c.fillText('ADAM',dx+18,dy+7);c.restore();
}
function tag(c,text,x,y,color,anchor){
  const w=Math.ceil(c.measureText(text).width)+10;
  c.fillStyle=color;c.beginPath();c.roundRect(x-w/2,y-8,w,16,3);c.fill();
  c.fillStyle='#f8fbff';c.fillText(text,x,y+.5);
  if(Math.abs(y-anchor)>8){c.fillStyle=color;c.fillRect(x-1,Math.min(y,anchor),2,Math.abs(y-anchor));}
}

// Draw in CSS pixels on the existing chart surface so export, DPI, pan and zoom agree.
export function paintGuidedPlot(c,{frame,items,box,plan,priceText,phrase,animate}){
  if(!items.length||!box||!items.every(i=>[i.x,i.end,i.y,i.base].every(Number.isFinite)))return false;
  const [left,top,right,bottom]=box;
  if(right-left<90||bottom-top<60||items.some(i=>i.x<left||i.end>right+1||i.end<i.x||
    (!Number.isFinite(i.inside)&&(i.y<top||i.y>bottom||i.base<top||i.base>bottom))))return false;
  const p=plan?.levels;
  c.save();c.beginPath();c.rect(left,top,right-left,bottom-top);c.clip();
  c.font='600 10px system-ui';c.textAlign='center';c.textBaseline='middle';c.setLineDash([]);
  // Paint one shared channel interior. The two wick zones stay distinct
  // even when the shorter study overlaps the larger one.
  if(Number.isFinite(items[0].inside)&&Number.isFinite(items[1]?.inside)){
    const [floor,roof]=items;
    const a=Math.min(frame.amountAt(0),frame.amountAt(1));
    c.fillStyle='rgba(66,193,220,0.075)';
    c.fillRect(floor.x,roof.inside,(floor.end-floor.x)*a,floor.inside-roof.inside);
  }
  const tags=[],candleTags=[];
  items.forEach(({x,end,y,base,title,channelRole,channelScope,diagonal,inside,anchors,points,events,confirmed},i)=>{
    const a=frame.amountAt(i);if(!a)return;
    const zone=Number.isFinite(inside),main=channelScope==='main';
    const boundary=zone?(main?'#68b5ff':'#77d8e8'):channelRole==='roof'?'#dec9a3':channelRole==='floor'?'#b8cdc0':null;
    const tip=mix(x,end,a),tint=boundary??(p?['#a7b5bf','#ef5269','#22c997'][i]:title==='FVG'?'#b2a5ff':'#87dbed');
    if(!diagonal){c.fillStyle=tint+'30';c.fillRect(x,y,tip-x,base-y);}
    if(zone){
      c.fillStyle=main?'rgba(245,104,132,0.22)':'rgba(255,145,161,0.16)';
      c.fillRect(x,y,tip-x,inside-y);
      c.strokeStyle='#e58294';c.lineWidth=.8;c.setLineDash([]);
      c.beginPath();c.moveTo(x,inside);c.lineTo(tip,inside);c.stroke();
    }
    c.strokeStyle=tint;c.lineWidth=main?1.5:1.1;
    c.setLineDash(zone?(confirmed?[]:[4,3]):main?[5,3]:[]);c.beginPath();c.moveTo(x,y);
    c.lineTo(tip,diagonal?mix(y,base,a):y);c.stroke();
    if(zone){
      // Reveal actual pivot coordinates as the pointer reaches their bar.
      c.fillStyle=tint;
      for(const dot of points??(anchors??[]).map(x=>({x,y}))){
        if(dot.x<x||dot.x>tip||dot.y<top||dot.y>bottom)continue;
        c.beginPath();c.arc(dot.x,dot.y,2.3,0,Math.PI*2);c.fill();
      }
      c.setLineDash([]);c.lineWidth=1.4;
      for(const m of events??[]){
        if(m.x<x||m.x>tip||m.y<top||m.y>bottom)continue;
        const px=m.x,py=m.y;
        if(m.label&&a>=.80)candleTags.push({...m,color:tint,priority:0});
        c.strokeStyle=tint;c.fillStyle='#151618';
        c.beginPath();
        if(m.kind==='return'){
          c.moveTo(px-3,py-3);c.lineTo(px+3,py+3);
          c.moveTo(px+3,py-3);c.lineTo(px-3,py+3);
        }else if(m.kind==='retest'){
          c.arc(px,py,4,0,Math.PI*2);c.fill();
        }else{
          const d=channelRole==='roof'?-1:1;
          c.moveTo(px,py+d*4);c.lineTo(px-3.5,py-d*3);c.lineTo(px+3.5,py-d*3);
          c.closePath();c.fill();
        }
        c.stroke();
      }
    }
    if(a<1)return;
    let label=title,cy=y-11,color=boundary?'#303332':'#294351';
    if(zone){
      color=main?'#244e76':'#21545d';
      cy=channelRole==='roof'?y-11:y+11;
      if(!confirmed)label+=' *';
      // Off-screen prices get a direction cue, never a false line on the edge.
      if(y<top||y>bottom)label=(y<top?'↑ ':'↓ ')+label;
    }
    if(p){
      const long=p.target>p.entry,dir=long?1:-1;
      const ratio=(Math.abs(p.target-p.entry)/Math.abs(p.stop-p.entry)).toFixed(2);
      const name=i===0?(long?'LONG':'SHORT'):i===1?'SL':'TP';
      const value=priceText(p[roles[i]]);
      label=name+'  '+value;
      if(!i&&c.measureText(label+' · 1:'+ratio).width+12<=end-x)label+=' · 1:'+ratio;
      if(c.measureText(label).width+10>end-x&&i===0)label=phrase('Entry','Giriş')+' '+value;
      color=['#424852','#873144','#11634c'][i];
      cy=i===0?y:i===1?y+dir*10:y-dir*10;
    }
    const w=c.measureText(label).width+10;
    const center=zone?(main?x+w/2+5:end-w/2-5):(x+end)/2;
    const cx=Math.max(left+w/2+1,Math.min(right-w/2-1,center));
    const limit=v=>Math.max(top+9,Math.min(bottom-9,v));
    const seq=[0,-18,18,-36,36,-54,54].map(d=>limit(cy+d));
    const ty=seq.find(v=>tags.every(t=>Math.abs(v-t.y)>=17||Math.abs(cx-t.x)>(w+t.w)/2));
    if(ty!==undefined)tags.push({label,x:cx,y:ty,color,anchor:zone&&(y<top||y>bottom)?ty:y,w});
  });
  c.setLineDash([]);
  for(const t of tags)tag(c,t.label,t.x,t.y,t.color,t.anchor);
  const mainEvents=frame.done?items.flatMap(item=>item.marketEvents??[]):[];
  const picked=new Set();
  const eventIdentity=({time,side,breakoutSide=side,kind,price})=>Number.isSafeInteger(time)?
    [time,breakoutSide,['break-high','break-low'].includes(kind)?'break':kind,price].join('|'):null;
  let placed=0;
  for(const event of [...mainEvents.map(m=>({...m,priority:1,color:m.kind==='return'?'#e99bb7':'#8adce6'})),...candleTags]
    .sort((a,b)=>b.priority-a.priority||(b.time??b.x)-(a.time??a.x))){
    const {x,y,label,color}=event;
    const identity=eventIdentity(event);
    if(!label||x<left||x>right||y<top||y>bottom||identity&&picked.has(identity))continue;
    const width=Math.min(right-left-10,c.measureText(label).width+10);
    const cx=Math.max(left+width/2+2,Math.min(right-width/2-2,x));
    const cy=[-15,15,-34,34,-53,53].map(d=>y+d).find(v=>v>=top+9&&v<=bottom-9&&
      tags.every(t=>Math.abs(v-t.y)>=16||Math.abs(cx-t.x)>(width+t.w)/2));
    if(cy===undefined)continue;
    if(event.priority){
      c.fillStyle=color;c.beginPath();
      const d=event.side>0?1:-1;
      c.moveTo(x,y);c.lineTo(x-4,y+7*d);c.lineTo(x+4,y+7*d);c.closePath();c.fill();
    }
    c.font='650 11px system-ui';c.strokeStyle='#14171b';c.lineWidth=3;c.fillStyle='#f5f7fa';
    c.strokeText(label,cx,cy,width);c.fillText(label,cx,cy,width);
    tags.push({x:cx,y:cy,w:width});if(identity)picked.add(identity);
    if(++placed>=2)break;
  }
  if(animate&&frame.space===1&&!frame.done){
    const item=items[frame.index],prev=items[frame.index-1];
    const x=frame.travel<1?mix(prev?.end??item.x-20,item.x,frame.travel):mix(item.x,item.end,frame.amount);
    const y=item.diagonal&&frame.travel>=1?mix(item.y,item.base,frame.amount):mix(prev?.y??item.y-12,item.y,frame.travel);
    pointer(c,x,y,box);
  }
  c.restore();return true;
}

export function createGuidedPlayback({paint,allowed,schedule,cancel}){
  let run=null,retained=null,raf=null;
  function stop(){
    if(raf!==null)cancel(raf);
    raf=null;run=null;
  }
  const pair=(left,right)=>Boolean(left?.group&&right.group&&left.group!==right.group&&
    left.ownerKey===right.ownerKey&&overlayScope(left.identity)&&overlayScope(left.identity)===overlayScope(right.identity));
  function start(request){
    retained=run?.frame?.done&&!run.running&&!run.reversing&&run.visible&&pair(run,request)?run:
      pair(retained,request)?retained:null;
    stop();
    const active=run={...request,running:true,start:null,playhead:0,frame:plotFrame(0,request.count)};
    const tick=now=>{
      if(active!==run)return;
      raf=null;
      if(active.canContinue?.()===false){stop();active.finish(false);return;}
      active.start??=now;
      active.playhead=Math.min(620+active.count*670,allowed()?now-active.start:1e6);
      active.frame=plotFrame(active.playhead,active.count);
      active.visible=false;
      paint();
      if(active!==run)return;
      if(!active.visible||active.frame.done){
        active.running=false;
        if(!active.visible)stop();
        active.finish(active.visible);return;
      }
      raf=schedule(tick);
    };
    raf=schedule(tick);
  }
  function clear(target,identity,{animate=false,finish,eligible=()=>true}={}){
    const active=eligible(run)?run:null,result=adamOverlayRemovalResult(target,active,identity);
    if(result!=='removed'){
      if(result==='absent'&&eligible(retained)&&adamOverlayRemovalResult(target,retained,identity)==='removed'){
        retained=null;return 'removed';
      }
      return result;
    }
    if(active.reversing){
      if(finish)active.finishRemoval=finish;
      return 'reversing';
    }
    if(!animate||!allowed()||!active.visible||active.identity!==identity||active.playhead<=635){
      stop();return result;
    }
    if(raf!==null)cancel(raf);
    active.reversing=true;active.running=true;active.finishRemoval=finish;
    const from=active.playhead,duration=Math.min(760,Math.max(260,from*.29));
    let began=null;
    const complete=()=>{
      stop();paint();active.finishRemoval?.();
    };
    const tick=now=>{
      if(active!==run)return;
      raf=null;began??=now;
      const t=(now-began)/duration;
      if(t>=1||!allowed()){complete();return;}
      // Reverse the same frames, including the pointer and each line's original origin.
      active.frame=plotFrame(from*(1-t),active.count);
      active.visible=false;paint();
      if(active!==run)return;
      if(!active.visible){complete();return;}
      raf=schedule(tick);
    };
    raf=schedule(tick);
    return 'reversing';
  }
  function clearChart(identity,ownerKey,eligible=()=>true){
    const owned=item=>item&&eligible(item)&&(!item.ownerKey||item.ownerKey===ownerKey)&&
      adamOverlayRemovalResult('latest',item,identity)==='removed';
    const primary=owned(run),secondary=owned(retained);
    if(primary)stop();
    if(secondary)retained=null;
    return Number(Boolean(primary))+Number(Boolean(secondary));
  }
  return {start,stop,clear,clearChart,get:()=>run,getRetained:()=>retained};
}
