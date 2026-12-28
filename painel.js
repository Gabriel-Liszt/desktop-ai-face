import {CORES,tom,derivar} from './cores.js';
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const sem=s=>String(s||'').replace(/\[\p{L}+\]\s*/gu,'').trim();
/* Texto colorido por tipo de palavra, como o realce de código do VS Code */
const TOK=[['t',/https?:\/\/\S+|[a-z]:\\[^\s"”]+|[\p{L}\d_-]+\.(?:txt|md|pdf|docx?|xlsx?|pptx?|csv|json|ya?ml|toml|ini|env|log|py|js|mjs|ts|tsx|jsx|html|css|sql|sh|ps1|bat|exe|zip|png|jpe?g|svg|mp3|mp4|wav)(?![\p{L}\d])/iu],['s',/"[^"\n]*"|“[^”\n]*”|`[^`\n]*`/u],['n',/(?<![\p{L}\d])\d+(?:[.,:]\d+)*%?(?![\p{L}\d])/u],
 ['e',/(?<!\p{L})(?:n[ãa]o|nunca|erros?|falh(?:a|ou|as)|recus\p{L}*|bloque\p{L}*|problemas?)(?!\p{L})/iu],['k',/(?<!\p{L})(?:se|mas|porque|ent[ãa]o|quando|depois|antes|agora|enquanto|para|como|onde|ou|sim|pronto|que)(?!\p{L})/iu],
 ['f',/(?<!\p{L})(?:abr|cri|escrev|edit|apag|exclu|instal|rod|test|procur|busc|organiz|copi|mov|mand|envi|fech|consert|corrig|verific|confer|configur|atualiz|salv|clic|digit|le[ri]|lendo|olh|coloc|mud|troc|faz|fiz|fa[çc]|termin|começ)\p{L}*/iu],['v',/(?<=[\p{Ll}\d,;:] )\p{Lu}[\p{L}\d]+(?: \p{Lu}[\p{L}\d]+)*/u]];
const TODOS=new RegExp(TOK.map(([n,r])=>'(?<'+n+'>'+r.source.replace(/^/,r.flags.includes('i')?'(?i:':'(?:')+'))').join('|'),'gu');
function pinta(e,x){e.replaceChildren();let u=0;for(const m of x.matchAll(TODOS)){if(m.index>u)e.append(x.slice(u,m.index));const k=TOK.find(([n])=>m.groups[n]!==undefined)[0];e.append(el('span','k-'+k,m[0]));u=m.index+m[0].length}e.append(x.slice(u));return e}
let cfg=null,vivo=null,primeiro=0,ultDia='';

/* ---- histórico ---- */
const dia=d=>{const h=new Date(),o=new Date();o.setDate(h.getDate()-1);return d.toDateString()===h.toDateString()?'Hoje':d.toDateString()===o.toDateString()?'Ontem':d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})};
function troca(e){
  const d=new Date(e.em),r=el('article','troca'),h=el('time','',d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}));h.dateTime=e.em;r.append(h,pinta(el('p','eu'),e.pessoa));
  if(e.acoes?.length){const x=el('details'),n=e.acoes.length;x.append(el('summary','',n===1?'1 ação':n+' ações'));for(const a of e.acoes)x.append(pinta(el('div'),a));r.append(x)}
  if(sem(e.claude))r.append(pinta(el('p'),sem(e.claude)));if(e.fim)r.append(el('div','fim',e.fim==='interrompido'?'Você interrompeu esta tarefa.':'Esta tarefa falhou.'));return r}
function por(L,antes){const f=document.createDocumentFragment();let u=antes?'':ultDia;for(const e of L){const n=dia(new Date(e.em));if(n!==u){f.append(el('h2','dia',n));u=n}f.append(troca(e))}
  const l=$('lista');if(antes){const a=l.scrollHeight,p=l.querySelector('.dia');if(p&&p.textContent===u)p.remove();$('mais')?.remove();l.prepend(f);if(primeiro>0)mais();l.scrollTop+=l.scrollHeight-a}else{const fim=l.scrollHeight-l.scrollTop-l.clientHeight<90;l.querySelector('.vazio')?.remove();l.append(f);ultDia=u;if(fim)l.scrollTop=l.scrollHeight}}
function mais(){const b=el('button','','Mostrar mensagens anteriores');b.id='mais';b.style.display='block';b.onclick=async()=>{const r=await pp.antes(primeiro);primeiro=r.primeiro;por(r.itens,true)};$('lista').prepend(b)}

/* ---- tarefa atual ---- */
function mostrar(){
  const v=vivo;document.body.classList.toggle('age',!!v&&!v.parada);$('parar').hidden=!v;$('tt').textContent=v?'Tarefa atual':'Nenhuma tarefa agora';
  const q=v?v.texto:'Diga “Claude” e o que você precisa, ou escreva ao lado.';if($('oque').textContent!==q)pinta($('oque'),q);
  const p=$('passos'),A=v?.acoes||[];if(p.childElementCount>A.length||p.dataset.id!==String(v?.id)){p.replaceChildren();p.dataset.id=String(v?.id)}
  for(let i=p.childElementCount;i<A.length;i++)p.append(pinta(el('li'),A[i]));
  pinta($('fala'),v?(A.length?sem(v.saida).slice(-400):sem(v.saida)||'Pensando…'):'');tique()}
function tique(){if(!vivo){$('tempo').textContent='';return}const s=Math.max(0,Math.round((Date.now()-vivo.em)/1000));$('tempo').textContent=s<60?s+' s':Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s'}
setInterval(tique,1000);
const EST=e=>e.rotulo&&e.estado!=='ouvindo'&&e.estado!=='falando'&&(e.mic||e.estado==='pensando')?e.rotulo:e.estado==='ouvindo'?'Ouvindo você':e.estado==='falando'?'Falando':e.estado==='pensando'?'Trabalhando':e.mic?'Esperando você dizer “Claude”':'Microfone desligado';

/* ---- aparência ---- */
function opcoes(id,nome,L,muda){const c=$(id);for(const [v,t,fig,nota] of L){const l=el('label'),i=el('input');i.type='radio';i.name=nome;i.value=v;i.onchange=()=>muda(v);l.append(i,fig(),el('span','',t));if(nota)l.append(el('small','',nota));c.append(l)}}
const img=n=>()=>{const i=el('img');i.src='miniaturas/'+n+'.png';i.alt='';return i},faixa=C=>()=>{const d=el('div','cor');d.style.background='repeating-linear-gradient('+C.map((c,i)=>c+' '+i*6+'px '+(i*6+5)+'px,#0003 '+(i*6+5)+'px '+(i+1)*6+'px').join(',')+')';return d};
const am=(f,c)=>()=>{const d=el('div','am','Aa');d.style.background=f;d.style.color=c;return d};
opcoes('rostos','rosto',[['visor','Visor','Metal escuro e uma faixa de luz'],['holograma','Holograma','Só linhas de luz, transparente'],['neural','Neural','Dados correndo pelos fios'],['nucleo','Núcleo','Anéis em órbita, sem rosto'],['varredura','Varredura','O rosto surge das linhas'],['original','Original','Tecido de fios, olhos de lanterna'],['amigavel','Amigável','Redondo, olhos de botão'],['orbe','Orbe','Esfera de fios que pulsa']].map(([v,t,n])=>[v,t,img(v),n]),v=>pp.ajusta('rosto',v));
opcoes('cores','cor',[...Object.entries(CORES).map(([v,[t,C]])=>[v,t,v==='arco'?()=>{const d=el('div','cor');d.style.background='repeating-linear-gradient(#ff5a5a 0 5px,#ffc24d 5px 11px,#5ad17a 11px 17px,#4db8ff 17px 23px,#9a6bff 23px 29px,#ff6bd0 29px 35px)';return d}:faixa(C.slice(0,3).map(c=>'#'+c))]),['sua','Sua cor',()=>{const d=el('div','cor');d.id='fs';return d}]],v=>pp.ajusta('cor',v));
$('corsua').oninput=e=>{pp.ajusta('corSua',e.target.value);if(cfg.cor!=='sua')pp.ajusta('cor','sua')};
opcoes('esquemas','esquema',[['vscode','VS Code'],['monokai','Monokai'],['dracula','Dracula'],['rosto','Uma cor só']].map(([v,t])=>[v,t,()=>{const d=el('div','mostra');d.dataset.mostra=v;for(const [k,x] of [['k','se'],['f',' abre'],['s',' "notas"'],['n',' 42']])d.append(el('span','k-'+k,x));return d}]),v=>pp.ajusta('esquema',v));
opcoes('fundos','fundo',[['branco','Branco',am('#fff','#111')],['offwhite','Off-white',am('#f7f3ea','#111')],['preto','Preto',am('#0a0a0b','#fff')]],v=>pp.ajusta('fundo',v));
opcoes('letras','letra',[['preta','Pretas',am('#fff','#121212')],['branca','Brancas',am('#0a0a0b','#fafafa')],['colorida','Coloridas',am('transparent','var(--tom)')]],v=>pp.ajusta('letra',v));
for(const k of ['escala','opac'])$(k).oninput=e=>pp.ajusta(k,+e.target.value);for(const k of ['brincar','cima','avisos','lembretes','reparar','camera','gestos','contar'])$(k).onchange=e=>pp.ajusta(k,e.target.checked);
function vestir(c){cfg=c;const b=document.body,escuro=c.fundo==='preto';b.dataset.fundo=c.fundo;b.dataset.letra=c.letra;b.style.setProperty('--tom',tom(c,escuro));b.dataset.esq=c.letra==='colorida'?c.esquema:'';$('fe').hidden=c.letra!=='colorida';$('corsua').value=c.corSua;{const C=derivar(c.corSua).slice(0,3).map(x=>'#'+x);$('fs').style.background='repeating-linear-gradient('+C.map((x,i)=>x+' '+i*6+'px '+(i*6+5)+'px,#0003 '+(i*6+5)+'px '+(i+1)*6+'px').join(',')+')'}
  for(const k of ['rosto','cor','fundo','letra','esquema'])for(const i of document.getElementsByName(k))i.checked=i.value===c[k];
  for(const i of document.getElementsByName('letra'))i.disabled=i.value===(escuro?'preta':'branca');$('nl').textContent=escuro?'Letras pretas ficam ilegíveis no fundo preto, por isso estão desativadas.':'Letras brancas ficam ilegíveis em fundo claro, por isso estão desativadas.';
  $('escala').value=c.escala;$('opac').value=c.opac;$('brincar').checked=c.brincar;$('avisos').checked=c.avisos;$('reparar').checked=c.reparar;for(const k of ['camera','gestos','contar'])$(k).checked=c[k];$('lembretes').checked=c.lembretes;$('cima').checked=c.cima;
  b.classList.toggle('solto',!c.encaixar);$('soltar').textContent=c.encaixar?'Soltar rosto':'Encaixar aqui';$('mini').textContent=c.min?'Mostrar rosto':'Minimizar rosto';$('vt').textContent=c.min?'O rosto está minimizado. Ele continua ouvindo.':c.encaixar?'':'O rosto está solto na tela.'}
$('soltar').onclick=()=>pp.ajusta('encaixar',!cfg.encaixar);$('mini').onclick=()=>pp.acao(cfg.min?'mostrar':'minimizar');$('parar').onclick=()=>pp.acao('parar');$('entrar').onclick=()=>{pp.acao('entrar');$('entrar').hidden=true};

/* ---- resto ---- */
const abas=[['t1','conversa'],['t2','aparencia']];for(const [t] of abas)$(t).onclick=()=>{for(const [a,s] of abas){$(a).setAttribute('aria-selected',a===t);$(s).hidden=a!==t}if(t==='t1')$('lista').scrollTop=9e9};
const mandar=()=>{const v=$('txt').value.trim();if(!v)return;pp.envia(v);$('txt').value='';$('txt').style.height=''};
$('f').onsubmit=e=>{e.preventDefault();mandar()};$('txt').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();mandar()}};$('txt').oninput=e=>{e.target.style.height='42px';e.target.style.height=Math.min(140,e.target.scrollHeight+2)+'px'};
let ped=null;function pedido(p){ped=p;$('pedido').hidden=!p;if(p){$('pt').textContent=p.titulo;$('pd').textContent=p.detalhe}}$('sim').onclick=()=>ped&&pp.responde({id:ped.id,ok:true});$('nao').onclick=()=>ped&&pp.responde({id:ped.id,ok:false});
let esp=null;const pintaEspera=()=>{$('espera').hidden=!esp;if(!esp)return;const m=Math.floor((Date.now()-esp.em)/60000),x=esp.texto+(m?' Esperando há '+m+(m===1?' minuto.':' minutos.'):'');if($('espera').textContent!==x)$('espera').textContent=x};setInterval(pintaEspera,5000);pp.ouve('espera',x=>{esp=x;pintaEspera()});
/* o rosto repara no que você aponta e escreve aqui; só a posição e o tipo saem desta página */
{let el=null,n=0;const manda=(e,tipo)=>{const r=e.getBoundingClientRect();pp.olhe({x:r.x+Math.min(r.width/2,300),y:r.y+Math.min(r.height/2,40),larg:Math.min(r.width,600),tipo})},
  acha=t=>t.closest?.('button,label,input,summary,textarea,.item,#lista p,#tarefa,legend'),tipo=e=>e.matches('#nao,#parar')?'perigo':e.matches('#sim,.forte')?'bom':e.matches('button,label,input,summary')?'botao':'texto';
  addEventListener('pointerover',e=>{const a=acha(e.target);clearInterval(n);el=a;if(!a)return;manda(a,tipo(a));n=setInterval(()=>{if(!a.isConnected||el!==a)return clearInterval(n);manda(a,tipo(a))},1000);setTimeout(()=>{if(el===a)clearInterval(n)},9000)});
  document.documentElement.addEventListener('pointerleave',()=>{el=null;clearInterval(n)});
  $('txt').addEventListener('input',e=>{clearInterval(n);const r=$('txt').getBoundingClientRect(),c=Math.floor(r.width/8),i=e.target.selectionStart;pp.olhe({x:r.x+13+(i%c)*7.4,y:r.y+14,larg:60,tipo:'digitando'})})}
pp.ouve('visto',s=>$('visto').textContent=s);
pp.ouve('cfg',vestir);pp.ouve('estado',e=>$('estado').textContent=EST(e));pp.ouve('vivo',v=>{vivo=v;if(v)$('entrar').hidden=true;mostrar()});pp.ouve('entrada',e=>por([e]));pp.ouve('pedido',pedido);
pp.ouve('falha',m=>{$('fala').textContent=m==='login'?'O login do Claude neste PC venceu.':m;$('entrar').hidden=m!=='login'});
pp.inicio().then(r=>{vestir(r.cfg);$('estado').textContent=EST(r.estado);primeiro=r.primeiro;if(r.itens.length)por(r.itens);else $('lista').append(el('p','vazio','Suas conversas vão aparecer aqui.'));if(primeiro>0)mais();$('lista').scrollTop=9e9;vivo=r.vivo;mostrar();esp=r.espera;$('visto').textContent=r.visto;pintaEspera();pedido(r.pedido)});
