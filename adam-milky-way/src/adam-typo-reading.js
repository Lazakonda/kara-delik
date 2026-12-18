// Only used by read-only explanations, never by order, alarm, drawing, or removal matchers.
function oneEdit(a,b){
 if(a===b||Math.abs(a.length-b.length)>1)return false;
 if(a.length===b.length){
   const diff=[];
   for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);
   return diff.length===1||diff.length===2&&diff[1]===diff[0]+1&&
     a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]];
 }
 const [longer,shorter]=a.length>b.length?[a,b]:[b,a];
 let i=0;while(i<shorter.length&&longer[i]===shorter[i])i++;
 return longer.slice(i+1)===shorter.slice(i);
}
const contextualTypos=new Map(Object.entries({
 kirlim:'kirilim',kirlm:'kirilim',kirlirsa:'kirilirsa',catii:'cati',zemni:'zemin',
 nedr:'nedir',nasl:'nasil',teyt:'teyit',anlm:'anlam',kapans:'kapanis',bassitce:'basitce',
}).filter(([a,b])=>a!==b));
const protect=new Set(['al','sat','sil','ciz','ac','kapat','alarm','emir','kaldir','gonder',
 'kaldor','emri','borsa','spread','alarmi','satir','hangi','baska','calis','yaz','sal','isim']);
export function recoverAdamReadingWords(text,vocabulary){
 if(typeof text!=='string'||text.length>220||!Array.isArray(vocabulary))return text;
 const words=new Set(vocabulary);
 let edits=0;
 const repaired=text.split(' ').map(word=>{
   if(edits>=2||words.has(word)||protect.has(word)||!/^\p{L}{4,18}$/u.test(word))return word;
   const exact=contextualTypos.get(word);
   if(exact&&words.has(exact)){edits++;return exact;}
   if(word.length<5)return word;
   const options=vocabulary.filter(candidate=>candidate.length>=5&&oneEdit(word,candidate));
   if(options.length!==1)return word;
   edits++;return options[0];
 });
 return repaired.join(' ');
}
