import {criar} from './rosto.js';
import {chamado,PARA,limpo,resposta} from './nome.js';
const $=i=>document.getElementById(i),E=criar($('c')),{pc}=window;
let ped=null,atento=0,inicio=0,chamar=false,inteiro='',ligado=false,id=0,cut=0,fim=true,fila=0,sonId=0,pronto=false,some=0,ociosa=0,ctx=null,mic=null,toca=null,ana=null,prox=0,fontes=[];
const cap=(s,eu,dura)=>{const c=$('cap');c.textContent=s;c.className=eu?'eu':'';c.scrollTop=9e9;clearTimeout(some);if(dura)some=setTimeout(()=>c.classList.add('some'),dura)};
let rot='';const avisa=()=>pc.envia('estado',{estado:E.estado,mic:!!mic,rotulo:rot});
setInterval(()=>{const r=E.rotulo||'';if(r!==rot){rot=r;avisa()}},400);
/* o que há na tela: chega como posição e tipo, nunca como texto */
const olha=(x,y,tipo,larg,ms=1400)=>{const o=E.olhar;E.olhar={x,y,tipo,larg,ate:Date.now()+ms,novo:!o||o.tipo!==tipo||Math.hypot(o.x-x,o.y-y)>.08}};
pc.ouve('olhe',m=>olha(m.x,m.y,m.tipo,m.larg,m.ms));pc.ouve('sente',m=>E.sente(m.que,m.porque));
const olhaEl=(el,tipo,ms)=>{const r=el.getBoundingClientRect();olha((r.x+r.width/2-240)/500,(r.y+r.height/2-250)/500,tipo,r.width/500,ms)};
const est=s=>{const n=E.estado!==s;E.estado=s;if(n)avisa();pc.envia('modo',s!=='ouvindo'&&!ped&&atento<Date.now())};
const trabalhando=()=>!fim&&inicio>0;

/* ---- fala ---- */
function calar(){id++;fim=true;atento=0;fila=0;pc.envia('calar');for(const f of fontes)try{f.stop()}catch{}fontes=[];prox=0;E.boca=0}
function calarSom(){for(const f of fontes){f.onended=null;try{f.stop()}catch{}}fontes=[];prox=0;fila=0;E.boca=0;est('ouvindo')}
function dizer(texto){
  texto=texto.replace(/[*_#`]/g,'').trim();if(!texto)return;
  if(!toca){toca=new AudioContext();ana=toca.createAnalyser();ana.fftSize=1024;ana.connect(toca.destination)}
  fila++;pc.envia('sintetizar',{id:id+':'+(++sonId),texto});
}
function som(m){
  if(+m.id.split(':')[0]!==id)return;
  if(!m.f){fila--;acabou();return}
  const b=toca.createBuffer(1,m.f.length,m.hz);b.copyToChannel(m.f,0);const s=toca.createBufferSource();s.buffer=b;s.connect(ana);
  const eu=id,q=Math.max(toca.currentTime+.03,prox);s.start(q);prox=q+b.duration+.09;fontes.push(s);est('falando');
  s.onended=()=>{if(eu!==id)return;fontes=fontes.filter(x=>x!==s);fila--;acabou()};
}
function acabou(){if(!fim&&fila<=0&&!ped){fila=0;E.boca=0;est('pensando');return}if(ped&&fila<=0){fila=0;E.boca=0;ouvirDeNovo();return}if(fim&&fila<=0){fila=0;E.boca=0;clearTimeout(some);some=setTimeout(()=>$('cap').classList.add('some'),6000);ouvirDeNovo()}}
function ouvirDeNovo(){if(depois){const d=depois;depois='';perguntar(d);return}
  // depois de um trabalho longo, volta a esperar o nome em vez de ouvir a sala toda
  if(fim&&inicio&&ligado&&chamar&&Date.now()-inicio>30000&&!/\?\s*$/.test(inteiro)){inicio=0;dormir();return}if(fim)inicio=0;if(ligado){pc.envia('zerar');est('ouvindo');contar()}else est('quieto')}
const on=new Float32Array(1024),fq=new Uint8Array(512);
(function labios(){requestAnimationFrame(labios);if(E.estado!=='falando'||!ana)return;
  ana.getFloatTimeDomainData(on);let s=0;for(const v of on)s+=v*v;const v=Math.sqrt(s/on.length);
  ana.getByteFrequencyData(fq);let a=0,b=0;const hz=toca.sampleRate/1024;for(let i=1;i*hz<4000;i++){if(i*hz<900)a+=fq[i];else if(i*hz>1500)b+=fq[i]}
  E.boca=Math.min(1,Math.max(0,v-.012)*7.5);E.larg=.72+.5*Math.min(1,b/(a+1)/1.1);
})();

/* ---- resposta ---- */
function perguntar(t){if(trabalhando()){lateral(t);return}calar();inicio=Date.now();cut=0;inteiro='';fim=false;E.humor='neutro';est('pensando');cap(t,true);$('login').hidden=true;clearTimeout(ociosa);pc.envia('perguntar',{id,texto:t})}
/* Enquanto o trabalho corre, o que você fala vai para o worker que escuta; quem executa não para. */
function lateral(t){atento=0;pc.envia('modo',true);cap(t,true);pc.envia('lateral',{id,texto:t})}
pc.ouve('lateral',m=>{
  if(m.tipo==='depois'){if(fim&&E.estado!=='falando'&&E.estado!=='pensando')perguntar(m.pedido);else depois=m.pedido;return}
  if(m.id!==id)return;
  if(m.tipo==='nada'){cap('',true);return}
  if(m.tipo==='parar'){calar();dizerSolto(m.fala||'Parei.');return}
  if(m.fala){cap(m.fala);dizer(m.fala)}
});
let depois='';
function dizerSolto(t){cap(t);dizer(t)}
pc.ouve('fala',m=>{
  if(m.id!==id)return;let x=m.texto;const T=[...x.matchAll(/\[([\p{L}]+)\]/gu)],h=T.at(-1);
  if(h){const k=h[1].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(E.humores.includes(k)&&E.estado!=='pensando'||m.fim)E.humor=E.humores.includes(k)?k:'neutro'}
  x=x.replace(/\[[\p{L}]+\]\s*/gu,'').replace(/\[[\p{L}]*$/u,'').trimStart();
  if(x&&!ped)cap(x.slice(Math.max(0,x.length>220?cut:0)));
  inteiro=x;
  if(m.fim){dizer(x.slice(cut));cut=x.length;fim=true;acabou()}
  else{let r;while((r=x.slice(cut).match(/^[\s\S]{18,}?[.!?…](?=\s)/))){cut+=r[0].length;dizer(r[0])}}
});
pc.ouve('agindo',m=>{if(m.id!==id)return;dizerResto();if(!ped)cap(m.texto,true)});
pc.ouve('pedido',p=>{
  $('carta').hidden=!p;$('pe').hidden=!!p;const antes=ped;ped=p;
  if(!p){if(antes&&!fim){pc.envia('zerar');est('pensando')}return}
  dizerResto();$('pt').textContent=p.titulo;$('pd').textContent=p.detalhe;$('pv').textContent=p.serio?'Este precisa do seu clique':ligado?'ou diga “pode” ou “não”':'';
  if(!ligado&&chamar)acordar();pc.envia('modo',false);
  setTimeout(()=>ped&&olhaEl($('pt'),'texto',2600),200);E.humor='curioso';dizer(p.serio?p.titulo+' Este precisa do seu clique.':p.titulo);
});
for(const [b,k] of [['sim','bom'],['nao','perigo'],['bp','botao'],['bm','botao']]){let q=0;$(b).addEventListener('pointerenter',()=>{clearInterval(q);olhaEl($(b),k);let n=0;q=setInterval(()=>{if(++n>5||!$(b).matches(':hover')){clearInterval(q);return}olhaEl($(b),k)},900)});$(b).addEventListener('pointerleave',()=>{clearInterval(q);if(E.olhar?.tipo===k)E.olhar=null})}
$('sim').onclick=()=>ped&&pc.envia('resposta',{id:ped.id,ok:true});$('nao').onclick=()=>ped&&pc.envia('resposta',{id:ped.id,ok:false});
function ouviPedido(t,falando){const r=resposta(t);
  if(r==='sim'){if(ped.serio){calarSom();dizer('Este eu só faço com o seu clique.');return}pc.envia('resposta',{id:ped.id,ok:true,voz:true})}
  else if(r==='nao')pc.envia('resposta',{id:ped.id,ok:false});
  else if(falando)return; // pode ser eco da minha própria pergunta
  else if(limpo(t).split(' ').length>2)pc.envia('resposta',{id:ped.id,ok:false,msg:t});
  else{dizer('Não entendi. Autoriza, sim ou não?')}}
function dizerResto(){const r=inteiro.slice(cut);cut=inteiro.length;if(r.trim())dizer(r)}
pc.ouve('falha',m=>{calar();E.humor='triste';ouvirDeNovo();
  if(m==='login'){ligado&&dormir();cap('Meu corpo está pronto, mas o login do Claude neste PC venceu. Entre de novo e volte a falar comigo.');$('login').hidden=false}else cap(m,false,8000)});
$('login').onclick=()=>{pc.envia('entrar');$('login').hidden=true;cap('Abri a janela de login. Quando terminar, clique em mim.')};
pc.ouve('recado',m=>{if(E.estado==='falando'||E.estado==='pensando')return;calar();fim=true;E.humor=E.humores.includes(m.humor)?m.humor:'neutro';cap(m.texto);dizer(m.texto)});
pc.ouve('aviso',s=>cap(s,false,6000));pc.ouve('lembrete',s=>{if(E.estado==='quieto'||E.estado==='ouvindo'){E.humor='curioso';cap(s,false,9000)}});

/* ---- escuta ---- */
const W=`registerProcessor('m',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c)for(const v of c){this.b[this.n++]=v;if(this.n===1024){this.port.postMessage(this.b.slice());this.n=0}}return true}})`;
let abrindo=null;
function ligarMic(){return abrindo||=abrirMic().finally(()=>abrindo=null)}
async function abrirMic(){
  if(mic?.getTracks()[0]?.readyState==='live')return;desligarMic();
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const c=new AudioContext({sampleRate:16000});const u=URL.createObjectURL(new Blob([W],{type:'text/javascript'}));await c.audioWorklet.addModule(u);
  const n=new AudioWorkletNode(c,'m');n.port.onmessage=e=>{
    const at=E.estado==='ouvindo'||!!ped;if(!at&&!chamar)return;
    let s=0;for(const v of e.data)s+=v*v;E.ruido=Math.sqrt(s/1024);E.nivel=at?E.nivel+(Math.min(1,Math.sqrt(s/1024)*9)-E.nivel)*.4:0;pc.envia('pcm',e.data)};
  c.createMediaStreamSource(st).connect(n);mic=st;ctx=c;sinal();const T=st.getAudioTracks()[0];pc.envia('diario','microfone aberto: '+T.label+' | audio '+c.state+' '+c.sampleRate+' | mudo '+T.muted);if(c.state!=='running')c.resume();
}
function desligarMic(){mic?.getTracks().forEach(t=>t.stop());mic=null;ctx?.close();ctx=null;sinal()}
function sinal(){avisa();$('mic').hidden=!mic;$('mic').title=ligado?'Ouvindo você':'Microfone aberto, esperando "Claude"';$('mic').className=ligado?'at':''}
/* Dois modos: conversa (ligado) e vigia (só espera o nome). Na vigia, o que não é chamado é descartado aqui. */
function contar(){clearTimeout(ociosa);ociosa=setTimeout(()=>{if(ped){contar();return}if(ligado&&E.estado==='ouvindo'){dormir();cap(chamar?'É só chamar: Claude.':'Parei de ouvir. Clique em mim quando quiser.',false,4000)}},chamar?25000:120000)}
function dormir(){ligado=false;clearTimeout(ociosa);if(!chamar)desligarMic();pc.envia('zerar');est('quieto');sinal()}
async function acordar(){
  if(!pronto){cap('Ainda estou acordando, só um instante.',false,4000);return false}
  ligado=true;try{await ligarMic();sinal();return ligado}
  catch{ligado=false;desligarMic();cap('Não consegui usar o microfone. Confira a permissão de microfone no Windows.',false,8000);return false}
}
async function alternar(){
  if(E.estado==='falando'||E.estado==='pensando'){calar();cap('Pode falar.',false,3000);if(await acordar())ouvirDeNovo();else est('quieto');return}
  if(ligado){dormir();cap(chamar?'É só chamar: Claude.':'Microfone desligado.',false,3000);return}
  if(await acordar()){E.humor='neutro';cap('Estou ouvindo.',false,4000);ouvirDeNovo()}
}
async function vigiar(v){chamar=v;if(!pronto)return;
  if(v){try{await ligarMic();cap('Pode me chamar: Claude.',false,7000)}catch{cap('Não consegui usar o microfone. Confira a permissão de microfone no Windows.',false,8000)}}
  else{if(!ligado)desligarMic();cap('Não vou mais acordar pelo nome. Clique em mim para conversar.',false,5000)}}
async function ouvi(t,chamou){
  if(!chamou&&!/[\p{L}\d]/u.test(t)){if(E.estado==='ouvindo'&&!ped)cap('Não entendi. Pode repetir?',false,3000);return}
  if(ped&&t&&(!chamou||t.trim())){const f=chamou?t:chamado(t)||t;if(PARA.test(limpo(f))&&resposta(f)===null){calar();dormir();return}ouviPedido(f,E.estado==='falando'||fila>0||limpo(ped.titulo).includes(limpo(f)));return}
  const c=chamou?t:chamado(t),ativo=(ligado&&E.estado==='ouvindo')||(trabalhando()&&atento>Date.now());
  if(c===null&&!ativo)return; // não é comigo: esquece
  if(!ativo&&!trabalhando()){if(!chamar||!await acordar())return}
  if(trabalhando()&&!ped){const f=(c??t).trim();
    if(!f){atento=Date.now()+8000;pc.envia('modo',false);cap('Estou ouvindo, sem parar o trabalho.',false,8000);setTimeout(()=>{if(trabalhando()&&!ped&&atento<=Date.now())pc.envia('modo',true)},8100);return}
    if(/^(para|pare|para ai|para tudo|para agora|para para|cancela|cancelar|cancela tudo|chega)$/.test(limpo(f))){calar();dizerSolto('Parei.');return}
    lateral(f);return}
  contar();const f=c??t;
  if(ped&&f){if(E.estado==='falando')calarSom();ouviPedido(f);return}
  if(!f){ // só o nome
    if(ped)return;calar();E.humor='curioso';cap('Oi, pode falar.');dizer('Oi, pode falar.');return}
  if(PARA.test(limpo(f))){calar();E.humor='neutro';dormir();cap('Tá bom.',false,2500);return}
  perguntar(f);
}
/* ---- câmera: emoções e gestos ---- */
pc.ouve('camera',v=>{$('cam').hidden=!v;if(!v)E.voce=null});
pc.ouve('vejo',m=>{if(m.t==='onde')E.voce={x:m.x,y:m.y};else{if(m.emo==='saiu')E.voce=null;E.vejo(m.emo)}});
pc.ouve('gesto',async g=>{
  if(ped){if(g==='joinha'){if(ped.serio){calarSom();dizer('Este eu só faço com o seu clique.')}else pc.envia('resposta',{id:ped.id,ok:true,voz:true})}else if(g==='negativo')pc.envia('resposta',{id:ped.id,ok:false});return}
  if(g==='palma'){if(trabalhando()||E.estado==='falando'||E.estado==='pensando'){calar();cap('Parei.',false,3000);ouvirDeNovo()}}
  else if(g==='aceno'||g==='aponta'){if(trabalhando()){atento=Date.now()+8000;pc.envia('modo',false);cap('Estou ouvindo, sem parar o trabalho.',false,8000);setTimeout(()=>{if(trabalhando()&&!ped&&atento<=Date.now())pc.envia('modo',true)},8100)}
    else if(E.estado==='quieto'&&await acordar()){E.humor='curioso';cap('Oi, pode falar.');dizer('Oi, pode falar.')}}
  else if(g==='punho'){if(ligado&&!trabalhando()){calar();dormir();cap('Tá bom, até já.',false,3000)}}
  else if(g==='joinha')E.sente('orgulho','você fez joinha');else if(g==='negativo')E.sente('recusa','você não gostou');
  else if(g==='amor'){E.sente('alegria','você mandou carinho');if(!trabalhando()&&(E.estado==='quieto'||E.estado==='ouvindo'))E.jogar='pirueta'}
});
pc.ouve('voz',m=>{
  if(m.t==='som')som(m);
  if(m.t==='detectou'&&m.v&&E.estado==='ouvindo'){contar();if(!ped)cap('…',true)}
  if(m.t==='chamou'&&!ped&&trabalhando())cap('Ouvi. Pode falar, continuo trabalhando…',true);
  if(m.t==='chamou'&&!ped&&E.estado==='quieto'){E.humor='curioso';cap('Ouvi. Pode falar…',true)}
  if(m.t==='ouvi')ouvi(m.texto,m.chamou);
});
pc.ouve('alternar',alternar);pc.ouve('chamar',vigiar);
let troca=0;const religar=()=>{clearTimeout(troca);troca=setTimeout(async()=>{if(!mic)return;desligarMic();try{await ligarMic()}catch{cap('Perdi o microfone. Clique em mim para tentar de novo.',false,8000)}},1500)};
navigator.mediaDevices.addEventListener('devicechange',religar);pc.ouve('religar',religar);
function acordei(){if(pronto)return;pronto=true;if(chamar)vigiar(true);else cap('Clique em mim para conversar.',false,9000)}
pc.ouve('brincar',v=>E.brincar=v);
pc.ouve('jogar',j=>{if(E.jogos?.includes(j))E.jogar=j}); // "Ver brincadeira" no menu
pc.ouve('visual',v=>E.vestir(v));const encaixe=v=>document.body.classList.toggle('encaixado',v);pc.ouve('encaixe',encaixe);
pc.ouve('escrito',t=>perguntar(t));pc.ouve('parar',()=>{if(trabalhando()||E.estado==='falando'||E.estado==='pensando'){calar();cap('Parei.',false,3000);ouvirDeNovo()}});
pc.estado().then(s=>{E.vestir(s.visual);encaixe(s.docado);E.brincar=s.brincar;chamar=s.chamar;pc.ouve('pronto',acordei);if(s.pronto)acordei();else if(s.erro)cap('Minha voz falhou: '+s.erro)});
// carinho: mede o caminho do cursor sobre a cabeça pela posição na tela, que chega sempre, mesmo quando a janela não recebe o mouse
let toqX=null,toqY=0;
pc.ouve('cursor',c=>{E.mx=c.x;E.my=c.y;const k=480/outerWidth,x=240+c.x*500*k,y=(c.y*500+outerHeight*.4)*k;
  if(!ini&&((x-240)/195)**2+((y-250)/235)**2<1){if(toqX!==null){const d=Math.hypot(x-toqX,y-toqY);if(d<120)E.toque+=Math.min(40,d)}toqX=x;toqY=y}else toqX=null});

/* ---- mão ---- */
$('bp').onclick=()=>pc.envia('painel');$('bm').onclick=()=>pc.envia('minimizar');
const naCabeca=e=>!e.target.closest?.('#carta')&&((e.clientX-240)/165)**2+((e.clientY-250)/205)**2<1;
let solido=false,ini=null;
const sobre=e=>naCabeca(e)||!!e.target.closest?.('input,button,#carta')||ini;
addEventListener('mousemove',e=>{const s=!!sobre(e);if(s!==solido){solido=s;pc.envia('solido',s)}document.body.classList.toggle('perto',s);document.body.style.cursor=naCabeca(e)?'pointer':'';
  if(ini&&!ini.foi&&Math.hypot(e.screenX-ini.x,e.screenY-ini.y)>5){ini.foi=true;pc.envia('arrastar',true)}});
addEventListener('mousedown',e=>{if(e.button===0&&naCabeca(e))ini={x:e.screenX,y:e.screenY}});
addEventListener('mouseup',e=>{if(!ini)return;const f=ini.foi;ini=null;if(f)pc.envia('arrastar',false);else alternar()});
addEventListener('blur',()=>{if(ini?.foi)pc.envia('arrastar',false);ini=null});
addEventListener('contextmenu',e=>{e.preventDefault();if(naCabeca(e))pc.envia('menu',{ligado})});
addEventListener('wheel',e=>{if(naCabeca(e))pc.envia('roda',e.deltaY)});
function escrever(c=''){$('txt').hidden=false;$('txt').value=c;$('txt').focus()}
pc.ouve('escrever',()=>escrever());
addEventListener('keydown',e=>{const x=$('txt');
  if(e.key==='Escape'){x.hidden=true;if(E.estado==='falando'||E.estado==='pensando'){calar();ouvirDeNovo()}}
  else if(e.target===x){if(e.key==='Enter'&&x.value.trim()){const v=x.value.trim();x.value='';x.hidden=true;perguntar(v)}}
  else if(e.key.length===1&&!e.ctrlKey&&!e.altKey&&e.key!==' '){e.preventDefault();escrever(e.key)}});
pc.ouve('teste',m=>{window.E=E;if(m.visual)E.vestir(m.visual);Object.assign(E,m.E||{});if(m.cap)cap(m.cap);if(m.perguntar)perguntar(m.perguntar);if(m.dizer){calar();dizer(m.dizer)}});
