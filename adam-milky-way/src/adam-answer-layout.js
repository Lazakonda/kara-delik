// Only decorate recognised, generated summaries. Preserve every character for
// copying, history and accessibility. Unrecognised answers stay plain text.
const header=/^[^\n]{1,40} · \d+(?: dk|m) · (?:↑ Long|↓ Short|Bekle|Wait|Kapanmış mumlar|Closed bars|Sadece mevcut planı izle|Manage existing plan only)/;
const bias=/^(Yukarı eğilim|Aşağı eğilim|Yönler çelişiyor|Belirgin yön yok|Tek yön bulgusu|Upward bias|Downward bias|Conflicting directions|No clear direction|Only one directional reading) · (.+)$/;
const pair=/^((?:Taslak · |Scenario · )?)(TP )([\d.,\u00a0\u202f]+)( +)(SL )([\d.,\u00a0\u202f]+)$/;
const leading=/^(?:Giriş koşulu · |Entry test · |Giriş |Entry )/;
const audit=/^(?:Yeniden kontrol ettim|Rechecked) · /;
const foot=/^\d+ (?:pencere|windows) × \d+ (?:kural|rules) · \d+ (?:kontrol|checks)$/;
const note=/^(?:Giriş teyitsiz\.|Wait for confirmation\.|Geçerlilik sonu |Valid until |Risk · |Önceki taslak · |Previous scenario · )/;
const fx=/^(?:FX · |Ana kanal \(|Ara kanal \(|Main channel \(|Local channel \()/;

export function layoutReply(node){
  const doc=node?.ownerDocument;
  if(!doc?.createDocumentFragment||!node.replaceChildren||node.firstElementChild)return;
  const raw=node.textContent;
  if(!raw||raw.length>3600||!raw.includes('\n'))return;
  const rows=raw.split('\n');
  if(rows.length>24||!rows.some(line=>header.test(line)||fx.test(line)||audit.test(line)))return;
  const span=(name,text)=>{
    const e=doc.createElement('span');e.className='ar-'+name;e.textContent=text;return e;
  };
  const fragment=doc.createDocumentFragment(),body=span('body','');
  rows.forEach((line,i)=>{
    if(i)body.append(doc.createTextNode('\n'));
    const levels=pair.exec(line);
    if(levels){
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
