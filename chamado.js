// Fui chamado? Junta o ouvido atento (favorece "Claude") e o neutro. Devolve null ou o que veio depois do nome.
const N='(?:cl[aá]udi[oae]?|claude?|clau?d[eiy]?|clou?d[ei]?|klaude)',P='[\\s\\p{P}]';
const INICIO=new RegExp('(?:^|[.!?…,])'+P+'*(?:(?:ei|e|oi|olá|ô|hey|ok|e aí|bom dia|boa tarde|boa noite)'+P+'+)?'+N+'(?!\\p{L})','giu');
const REPETE=new RegExp('^(?:'+P+'*(?:ei|e|oi)?'+P+'*'+N+'(?!\\p{L}))+','iu'),FIM=new RegExp(','+P+'*'+N+P+'*$','iu');
function apos(t){
  const M=[...t.matchAll(INICIO)];
  if(M.length){const m=M.find(x=>t.slice(x.index+x[0].length).replace(REPETE,'').match(/\p{L}/u))||M[0];return t.slice(m.index+m[0].length).replace(REPETE,'').replace(/^[\s\p{P}]+/u,'').trim()}
  const f=t.match(FIM);if(f)return t.slice(0,f.index).split(/[.!?…]\s+/).pop().trim();
  return null;
}
const COMUM=/^(claro|sim|nao|pode|toca|todo|todos|toda|tudo|quando|quanto|cade|coloca|logo|saude|saudade|clube|cada|nada|onde|roda|moda|ajuda|cuidado|da|de|do)\b/;
const NATURAL=/^[a-z]{0,3}(o|u|au|ou|a|al)l? ?d/; // Rode, Todd, Lodzi, Faldi, "wa de"
function decidir(atento,neutro){
  const n=apos(neutro);if(n!==null)return n;
  const a=apos(atento);if(a===null)return null;
  const w=neutro.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim().replace(/^(ei|oi) /,'');
  if(!w)return null;
  const L=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim(),ra=L(a);
  if(!ra)return !COMUM.test(w)&&w.split(' ').length<3&&(/^[cfd]/.test(w)||NATURAL.test(w))?a:null; // só o nome
  // o resto da frase bate palavra por palavra: só o nome foi mal ouvido
  if(ra.split(' ').length>1&&!/^(de|ser|sim|fazer|ir|deixar) /.test(ra+' ')&&(w===ra||w==='pode '+ra))return a;
  return w&&!COMUM.test(w)&&NATURAL.test(w)?a:null;
}
module.exports={decidir,apos};
