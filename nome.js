// Decide se uma frase é um chamado. Devolve null (não é comigo) ou o resto da frase.
// O reconhecedor costuma escrever "Claude" como Cláudio, Clode, Cloud...
const NOME='(?:claudio|claudi|claude|claud|clode|clodi|clod|cloud|claudie|klaude|glaude|claudo)';
const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function chamado(t){
  const s=plano(t.normalize('NFC')),o=t.normalize('NFC');if(s.length!==o.length)return null;
  let m=s.match(new RegExp('^[\\s\\p{P}]*(?:(?:ei|oi|ola|o|e ai|hey|ok|bom dia|boa tarde|boa noite)[\\s\\p{P}]+)?'+NOME+'(?![\\p{L}\\d])[\\s\\p{P}]*','u'));
  if(m&&!/^[\s\p{P}]*o\s/iu.test(o))return o.slice(m[0].length).trim(); // "O Cláudio disse..." fala de alguém
  m=s.match(new RegExp('[\\s\\p{P}]+'+NOME+'[\\s\\p{P}]*$','u')); // "abre a calculadora, Claude"
  if(m&&/,/.test(m[0]))return o.slice(0,m.index).trim();
  return null;
}
export const PARA=/^(para|pare|para ai|chega|silencio|quieto|fica quieto|cala a boca|cancela|esquece|deixa|obrigad[oa]|valeu|tchau|so isso)$/;
export const limpo=s=>plano(s).replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();

// Resposta falada a um pedido de autorização: 'sim', 'nao' ou null (outra coisa).
export function resposta(t){
  const s=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim().replace(/^(ah|e|entao|ta|ei|oi|bom|entendi) (?=\w)/,'').replace(/^po de\b/,'pode');
  const w=s.split(' ');if(!s||w.length>7)return null;
  if(/\b(nao|nunca|nem|cancela|cancelar|negativo|espera|para|pera)\b/.test(s))return w.length<4&&/^(nao|cancela|cancelar|negativo|para)\b/.test(s)?'nao':null;
  if(/\b(mas|so que|antes|em vez|outro|outra)\b/.test(s))return null;
  if(/^(sim|pode|podi|pod|podem|autorizo|autorizado|confirmo|confirma|ok|okay|beleza|blz|claro|isso|manda ver|manda bala|vai|segue|continua|permito|permitido|libera|liberado|com certeza|faz|faca)\b/.test(s))return 'sim';
  return null;
}
