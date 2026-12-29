export function paintCandleVolumeProfile(ctx,p,{left,right,top,bottom,priceY}){
  if(p?.kind!=='ready'||right-left<80||bottom-top<30)return false;
  const width=Math.min(150,(right-left)*.22);
  let painted=false;
  ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
  p.bins.forEach((v,i)=>{
    if(!v)return;
    const y0=priceY(p.lo+(i+1)*p.size),y1=priceY(p.lo+i*p.size);
    if(y0>=bottom||y1<=top||!Number.isFinite(y0)||!Number.isFinite(y1))return;
    const w=width*v/p.peak;
    ctx.fillStyle=i===p.poc?'#f5c16db3':i>=p.lower&&i<=p.upper?'#53c9b887':'#8095b560';
    ctx.fillRect(right-w,y0,w,Math.max(1,y1-y0-1));painted=true;
  });
  const labelBaselines=[];
  if(painted)for(const [value,label,color] of [[p.pocPrice,'POC','#f5c16d'],[p.vah,'VAH','#8bdbd0'],[p.val,'VAL','#8bdbd0']]){
    const y=priceY(value);
    if(!Number.isFinite(y)||y<top+2||y>bottom-2)continue;
    ctx.strokeStyle=color;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(right-width,y);ctx.lineTo(right,y);ctx.stroke();
    // Keep the exact price lines. Omit only colliding text, with POC first;
    // ADAM's reply still lists all three prices even on a compressed scale.
    const baseline=y-2;
    if(y>=top+12&&labelBaselines.every(other=>Math.abs(other-baseline)>=12)){
      ctx.fillStyle=color;ctx.font='10px ui-monospace, monospace';ctx.fillText(label,right-width+3,baseline);
      labelBaselines.push(baseline);
    }
  }
  ctx.restore();return painted;
}
