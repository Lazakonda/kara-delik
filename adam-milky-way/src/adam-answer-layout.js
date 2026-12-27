// Only decorate recognised, generated summaries. Preserve every character for
// copying, history and accessibility. Unrecognised answers stay plain text.
const header=/^[^\n]{1,40} · \d+(?: dk|m) · (?:↑ Long|↓ Short|Bekle|Wait|Kapanmış mumlar|Closed bars|Sadece mevcut planı izle|Manage existing plan only)/;
const decision=/^(Tetik bekleniyor|Teyit edildi|Geçersiz|İşlem yok|Waiting for trigger|Confirmed|Invalid|No trade) · ([^·]+ · \d+(?: dk|m)) · (.+)$/;
const ratios=/^(.+?) · ((?:Brüt getiri\/risk|Gross reward\/risk) [\d.,]+R) · (Net .+)$/;
const range=/^((?:Geçmiş benzerlik|Historical matches) · \d+ (?:kapanmış mum|closed candles)) · (.+ → .+)$/;
const sample=/^(\d+ (?:benzer durum|similar cases).*?) · (\d+ (?:sonucu ölçülen giriş|measurable entries))$/;
const outcomes=/^((?:Hedef|Target) \d+[^·]*?) · (Stop \d+[^·]*?) · ((?:Süre dolumu|Time limit) \d+[^·]*)$/;
const bias=/^(Yukarı eğilim|Aşağı eğilim|Yönler çelişiyor|Belirgin yön yok|Tek yön bulgusu|Upward bias|Downward bias|Conflicting directions|No clear direction|Only one directional reading) · (.+)$/;
const pair=/^((?:Taslak · |Scenario · )?)(TP )([\d.,\u00a0\u202f]+)( +)(SL )([\d.,\u00a0\u202f]+)$/;
const leading=/^(?:Giriş koşulu · |Entry test · |Teyitli eşik |Confirmed threshold |Giriş |Entry )/;
const audit=/^(?:Yeniden kontrol ettim|Rechecked) · /;
const foot=/^\d+ (?:pencere|windows) × \d+ (?:kural|rules) · \d+ (?:kontrol|checks)$/;
const note=/^(?:Giriş teyitsiz\.|Wait for confirmation\.|Geçerlilik sonu |Valid until |Risk · |Önceki taslak · |Previous scenario · |Teyitten önce |A stop touch |Her kapanışta |Review at each close|Kural geçmişi · |Base rule history · |Aynı kurulum, |Same setup, |SMA20 eğilimi |SMA20 bias )/;
const fx=/^(?:FX · |Ana kanal \(|Ara kanal \(|Main channel \(|Local channel \()/;

export function layoutReply(node){
  const doc=node?.ownerDocument;
  if(!doc?.createDocumentFragment||!node.replaceChildren||node.firstElementChild)return;
  const raw=node.textContent;
  if(!raw||raw.length>3600||!raw.includes('\n'))return;
  const rows=raw.split('\n');
  const historic=range.test(rows[1])&&/^[^·]+ · \d+(?: dk|m) · [^·]+$/.test(rows[0]);
  if(rows.length>24||!(historic||decision.test(rows[0])||rows.some(line=>header.test(line)||fx.test(line)||audit.test(line))))return;
  const span=(name,text)=>{
    const e=doc.createElement('span');e.className='ar-'+name;e.textContent=text;return e;
  };
  const group=(name,...parts)=>{
    const row=span(name,'');
    parts.forEach((part,i)=>{
      if(i)row.append(span('separator',' · '));
      row.append(part);
    });
    return row;
  };
  const fragment=doc.createDocumentFragment(),body=span('body','');
  rows.forEach((line,i)=>{
    if(i)body.append(doc.createTextNode('\n'));
    const levels=pair.exec(line);
    const verdict=i===0&&decision.exec(line),ratio=ratios.exec(line);
    const window=historic&&range.exec(line),count=historic&&sample.exec(line),results=historic&&outcomes.exec(line);
    if(verdict){
      const [,label,market,state]=verdict;
      const tone=/^(Teyit edildi|Confirmed)$/.test(label)?'confirmed':/^(Geçersiz|Invalid)$/.test(label)?'invalid':
        /^(İşlem yok|No trade)$/.test(label)?'idle':'pending';
      const status=span('verdict',label);
      status.className+=' ar-'+tone;
      body.append(group('title',status,span('market',market),span(state.startsWith('↑')?'up':state.startsWith('↓')?'down':'state',state)));
    }else if(ratio){
      body.append(group('ratios',span('setup',ratio[1]),span('gross',ratio[2]),span('net',ratio[3])));
    }else if(historic&&i===0){
      body.append(span('title',line));
    }else if(window){
      body.append(group('range',span('setup',window[1]),span('metrics',window[2])));
    }else if(count){
      body.append(group('counts',span('metrics',count[1]),span('sample',count[2])));
    }else if(results){
      const parts=results.slice(1).map((s,index)=>{
        const block=span(['up','down','state'][index],'');
        const at=s.search(/\d/);
        block.append(span('label',s.slice(0,at)),span('result',s.slice(at)));
        return block;
      });
      body.append(group('outcomes',...parts));
    }else if(levels){
      const [,qualifier,tp,target,gap,sl,stop]=levels;
      const group=span('limits','');
      if(qualifier){
        const tag=span('qualifier',qualifier.slice(0,-3));
        tag.append(span('separator',qualifier.slice(-3)));
        group.append(tag);
      }
      const gain=span('target',''),loss=span('stop','');
      gain.append(span('label',tp),span('number',target));
      loss.append(span('label',sl),span('number',stop));
      group.append(gain,doc.createTextNode(gap),loss);
      body.append(group);
    }else if(bias.test(line)){
      const [,label,frames]=bias.exec(line);
      const row=span('bias','');
      const tone=/^(?:Yukarı|Upward)/.test(label)?'up':/^(?:Aşağı|Downward)/.test(label)?'down':'state';
      row.append(span(tone,label),span('separator',' · '),span('frames',frames));
      body.append(row);
    }else if(/^(?:Kapanış |Close )\d/.test(line)){
      body.append(span('metrics',line));
    }else if(header.test(line)){
      const i=line.indexOf(' · ',line.indexOf(' · ')+3);
      const title=span('title',''),state=line.slice(i+3);
      title.append(span('market',line.slice(0,i+3)),span(state.startsWith('↑')?'up':state.startsWith('↓')?'down':'state',state));
      body.append(title);
    }else if(leading.test(line)&&/\d$/.test(line)){
      const split=line.search(/(?:[<>] )?[\d.,\u00a0\u202f]+$/),entry=span('entry','');
      entry.append(span('condition',line.slice(0,split)),span('number',line.slice(split)));
      body.append(entry);
    }else{
      const name=foot.test(line)?'foot':audit.test(line)?'audit':fx.test(line)?'fx':note.test(line)?'note':'line';
      body.append(span(name,line));
    }
  });
  fragment.append(body);
  if(fragment.textContent===raw)node.replaceChildren(fragment);
}
