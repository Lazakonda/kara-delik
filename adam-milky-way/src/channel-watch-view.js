// Presentation-only adapter. Never draws a guessed price or authorizes an entry.
const finite=Number.isFinite;
const roles=['roof','floor'];
const results=new Set(['touched','rejected','closed-break']);
const matchingState=new Set(['active','watching-break','forming','returned-old','no-band']);
function knownBand(band,cutoff){
  return band&&[band.startsAt,band.knownAt,band.roof,band.floor].every(finite)&&
    band.floor>0&&band.roof>band.floor&&band.startsAt<=band.knownAt&&band.knownAt<=cutoff;
}
export function channelWatchView(snapshot,{cutoff,expanded=false}={}){
  const state=matchingState.has(snapshot?.state)?snapshot.state:'unavailable';
  const counts={roof:0,floor:0}, lines=[], attempts=[], branches=[];
  if(!finite(cutoff)||state==='unavailable')return {state,counts,lines,attempts,branches};
  const active=knownBand(snapshot.active,cutoff)?snapshot.active:null;
  if(active){
    for(const role of roles){
      lines.push({role,price:active[role],start:active.startsAt,end:cutoff,historical:false});
      const valid=(Array.isArray(active[role+'Tests'])?active[role+'Tests']:[]).filter(event=>
        [event?.firstAt,event?.lastAt,event?.extremeAt,event?.price].every(finite)&&event.price>0&&
        active.knownAt<event.firstAt&&event.firstAt<=event.extremeAt&&event.extremeAt<=event.lastAt&&
        event.lastAt<=cutoff&&results.has(event.outcome));
      counts[role]=valid.length;
      if(expanded)for(const event of valid.slice(-12))
        attempts.push({role,choseAt:event.extremeAt,start:event.firstAt,end:event.lastAt,price:event.price,outcome:event.outcome});
    }
  }
  const old=snapshot.previous;
  if(expanded&&knownBand(old,cutoff)&&finite(old.endsAt)&&old.knownAt<=old.endsAt&&old.endsAt<=cutoff){
    for(const role of roles)lines.push({role,price:old[role],start:old.startsAt,end:old.endsAt,historical:true});
  }
  if(expanded&&state!=='returned-old'&&Array.isArray(snapshot.transition?.branches)){
    for(const id of ['hold-new','return-old']){
      const branch=snapshot.transition.branches.find(b=>b?.id===id);
      if(branch&&['up','down'].includes(branch.side))branches.push({id,side:branch.side});
    }
  }
  attempts.sort((a,b)=>a.choseAt-b.choseAt);
  return {state,counts,lines,attempts,branches};
}
export function channelWatchGeometry(view,{x,y,attemptX=x,left,right,top,bottom}={}){
  const lines=[],attempts=[];
  if(typeof x!=='function'||typeof y!=='function'||![left,right,top,bottom].every(finite)||
      right<=left||bottom<=top)return {lines,attempts};
  for(const l of view?.lines??[]){
    const a=x(l.start),b=x(l.end),at=y(l.price);
    if([a,b,at].every(finite)&&at>=top&&at<=bottom){
      const from=Math.max(left,a),to=Math.min(right,b);
      if(to>from)lines.push({...l,x1:from,x2:to,y:at});
    }
  }
  for(const m of view?.attempts??[]){
    const at=attemptX(m.choseAt), level=y(m.price);
    if([at,level].every(finite)&&at>=left&&at<=right&&level>=top&&level<=bottom)
      attempts.push({...m,x:at,y:level});
  }
  return {lines,attempts};
}

// Verified event times, shown only on disclosure, never projected into the future.
export function channelWatchMilestones(snapshot,cutoff){
  const t=snapshot?.transition;
  if(!t||!finite(cutoff)||!finite(t.breakAt)||t.breakAt>cutoff)return [];
  const moments=[{id:'break',at:t.breakAt}];
  const between=(at,after)=>finite(at)&&at>after&&at<=cutoff;
  if(between(t.confirmedAt,t.breakAt))moments.push({id:'retest',at:t.confirmedAt});
  if(moments.length===2&&between(t.newBandKnownAt,t.confirmedAt))moments.push({id:'accepted',at:t.newBandKnownAt});
  if(between(t.returnedAt,moments.at(-1).at))moments.push({id:'returned',at:t.returnedAt});
  return moments;
}

// One disclosure makes both the chart overlay and the text details opt-in.
export function mountChannelWatch(anchor,{onReveal}={}){
  const doc=anchor.ownerDocument, el=(tag)=>doc.createElement(tag);
  const shell=el('details'), head=el('summary'), panel=el('div'), status=el('p');
  const times=el('p'), milestones=el('ol'), attempts=el('ol'), branches=el('ul');
  shell.className='channel-watch';shell.hidden=true;
  panel.className='channel-watch__details';panel.append(status,times,attempts,branches,milestones);
  shell.append(head,panel);anchor.append(shell);
  let key=null,current=null,requestedOpen=false,lastRendered=null;
  shell.addEventListener('toggle',()=>{
    const next=!shell.hidden&&shell.open;
    if(next===requestedOpen)return;
    requestedOpen=next;onReveal?.(next);
  });
  const update=(value,{identity,phrase=en=>en,formatPrice=String,formatTime=String,cutoff,locale}={})=>{
    if(!identity||!value||!matchingState.has(value.state)){
      shell.open=false;shell.hidden=true;current=null;key=null;lastRendered=null;return null;
    }
    if(identity!==key){shell.open=false;key=identity;}
    if(lastRendered?.value===value&&lastRendered.cutoff===cutoff&&lastRendered.open===shell.open&&
      lastRendered.locale===locale&&lastRendered.identity===identity)return current;
    lastRendered={value,cutoff,open:shell.open,locale,identity};
    current=channelWatchView(value,{cutoff,expanded:shell.open});
    const {counts,state}=current;
    const names={roof:phrase('Roof','Çatı'),floor:phrase('Floor','Zemin')};
    const forming=state==='forming',ready=current.lines.some(l=>!l.historical);
    const caption=ready?names.roof+' '+counts.roof+' · '+names.floor+' '+counts.floor:
      forming?phrase('Waiting for new band','Yeni bant teyit bekliyor'):phrase('Channel not verified','Kanal doğrulanmadı');
    if(head.textContent!==caption)head.textContent=caption;
    shell.hidden=false;
    if(!shell.open)return current;
    status.textContent=state==='watching-break'?phrase('Closed break to review; retest pending.','Dışarıda kapanış var; geri test bekleniyor.'):
      forming?phrase('Previous channel ended. No new band yet.','Önceki kanal bitti. Henüz yeni bant yok.'):
      state==='returned-old'?phrase('Price returned to its previous band.','Fiyat önceki banda döndü.'):
        state==='no-band'?phrase('There are not enough confirmed boundaries to draw a channel.',
          'Kanal çizmek için yeterli sayıda teyitli sınır yok. Çizgi eklenmedi.'):
        phrase('Based on closed candles only.','Yalnız kapanmış mumlara göre.');
    const active=value.active;
    times.textContent=ready?
      phrase('Band start: ','Bant başlangıcı: ')+formatTime(active.startsAt)+' · '+
      names.roof+' '+formatPrice(active.roof)+' · '+names.floor+' '+formatPrice(active.floor):'';
    const momentNames={break:phrase('Close outside prior band','Eski kanal dışında kapanış'),
      retest:phrase('Retest held','Geri test tuttu'),accepted:phrase('New band confirmed','Yeni kanal teyit edildi'),
      returned:phrase('Return to prior band','Eski kanala dönüş')};
    milestones.replaceChildren(...channelWatchMilestones(value,cutoff).map(m=>{
      const item=el('li');item.textContent=momentNames[m.id]+' · '+formatTime(m.at);return item;
    }));
    attempts.replaceChildren(...current.attempts.map(event=>{
      const item=el('li');
      const outcome=event.outcome==='closed-break'?phrase('closed break','kapanışla kırılım'):
        event.outcome==='rejected'?phrase('rejected','geri dönüş'):phrase('touch','temas');
      item.textContent=names[event.role]+' · '+formatTime(event.choseAt)+' · '+formatPrice(event.price)+' · '+outcome;
      return item;
    }));
    branches.replaceChildren(...current.branches.map(({id})=>{
      const item=el('li');
      item.textContent=id==='hold-new'?phrase('If the new band holds, watch its next boundary.','Yeni bant tutarsa sonraki sınırı izle.'):
        phrase('If price closes back inside, watch the old band.','Fiyat eski bantta kapanırsa eski aralığı izle.');
      return item;
    }));
    return current;
  };
  return {update,isOpen:()=>!shell.hidden&&shell.open};
}
