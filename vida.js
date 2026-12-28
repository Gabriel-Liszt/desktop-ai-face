// O que faz o rosto parecer vivo: corpo que respira, atenção que passeia, ânimo que muda por um motivo.
// Nada aqui é sorteado sem causa: o ânimo e o sono escolhem o gesto, e E.rotulo diz em palavras o que se passa.
const suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*k*(k*(k*6-15)+10)},vai=(k,a=.2)=>suave(k/a)*suave((1-k)/a),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),ale=(a,b)=>a+Math.random()*(b-a);
const h=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},ruido=(t,s)=>{const i=Math.floor(t),f=suave(t-i);return (h(i+s*57)*(1-f)+h(i+1+s*57)*f)*2-1};
const GESTOS={ // [segundos, k => {g: corpo, A: rosto, l: para onde olha}]
  suspiro:[3.4,k=>{const i=k<.42?suave(k/.42):1-suave((k-.42)/.58);return {g:{infla:.055*i,pula:.03*i-.03*vai(k,.4)*(k>.5),rx:.05*(k>.45?vai((k-.45)/.55,.4):0)},A:{eyeL:-.3*i,eyeR:-.3*i}}}],
  bocejo:[3,k=>{const b=vai(k,.34);return {g:{infla:.04*b,estica:.05*b,rx:-.13*b},A:{open_:.95*b,wide:-.1*b,eyeL:-1.1*b,eyeR:-1.1*b,smile:-.4*b}}}],
  espreguica:[3.4,k=>{const b=vai(k,.38);return {g:{estica:.10*b,rz:.10*Math.sin(k*9)*b,erica:.18*b},A:{eyeL:-.7*b,eyeR:-.7*b,smile:.3*b}}}],
  inclina:[2.8,(k,s)=>({g:{rz:.17*s*vai(k,.22),pula:.015*vai(k,.22)},A:{eyeL:.14*vai(k),eyeR:.14*vai(k)}})],
  sacode:[1.1,k=>({g:{ry:.20*Math.sin(k*30)*(1-k)*suave(k*6),erica:.35*vai(k,.3)},A:{eyeL:-.6*vai(k),eyeR:-.6*vai(k)}})],
  procura:[4.4,(k,s)=>({l:[s*(k<.45?-.9:.9)*vai(k,.12),-.12],g:{},A:{eyeL:.12,eyeR:.12}})],
  pescada:[3.2,k=>{const c=k<.7?suave(k/.7):1-suave((k-.7)/.09);return {g:{rx:.24*c,pula:-.05*c},A:{eyeL:-.5*c+(k>.72?.5*(1-k):0),eyeR:-.5*c+(k>.72?.5*(1-k):0)}}}],
  pulinho:[1.5,k=>({g:{pula:.16*Math.abs(Math.sin(k*Math.PI*2))*(1-k*.5),estica:.07*Math.sin(k*Math.PI*4)*(1-k),rz:.07*Math.sin(k*Math.PI*2)},A:{smile:.5,squint:.3}})],
  murcha:[4,k=>({g:{rx:.17*vai(k,.25),pula:-.07*vai(k,.25),estica:-.05*vai(k,.25)},A:{smile:-.7*vai(k),eyeL:-.25*vai(k),eyeR:-.25*vai(k)}})],
  assente:[1.2,k=>({g:{rx:.11*Math.sin(k*Math.PI*4)*(1-k)},A:{smile:.25}})]
};
const TIPO={ // como ele se sente perto de cada coisa: [rótulo, corpo, rosto]
  botao:['Curioso com esse botão',{rz:.07},{eyeL:.12,eyeR:.10,smile:.05}],
  perigo:['Receoso com esse botão',{pula:-.03,erica:.30,longe:.16,rx:.03},{eyeL:.30,eyeR:.30,smile:-.75,open_:.10}],
  bom:['Animado com esse botão',{pula:.035,longe:-.10},{eyeL:.10,eyeR:.10,smile:.45,squint:.25}],
  texto:['Lendo junto com você',{rx:.03,longe:-.06},{squint:.30,smile:-.05}],
  digitando:['Acompanhando você escrever',{rx:.04,longe:-.05},{eyeL:.05,eyeR:.05,smile:.10}],
  clique:['Concentrado no que está fazendo',{longe:-.08},{squint:.35,smile:-.1}]
};
const VI={chegou:'Feliz em ver você',saiu:'Você saiu, fico por aqui',feliz:'Gostou de ver você sorrir',triste:'Achou você meio triste',surpreso:'Viu você surpreso',cansado:'Achou você cansado',tenso:'Achou você tenso'};
export function criarVida(E){
  const S={animo:.15,porque:'',tedio:0,sono:0,dorme:false,carinho:0,susto:0,sv:0,fase:0,resp:0,lx:0,ly:0,ate:0,modo:'voce',hab:0,mex:-99,mx:0,my:0,p:0,pv:0,q:0,qv:0,wx:null,wy:0,gesto:null,gk:0,gs:1,prox:7,fundo:.01,pr:0,pf:0,tipo:'',ti:0,leu:0,g:{},agil:false,ultRot:'',carT:0};
  E.vida=S;E.voce=null;E.toque=0;E.ruido=0;E.olhar=null;
  const faz=(n,s)=>{S.gesto=n;S.gk=0;S.gs=s||(Math.random()<.5?-1:1)};
  // Acontecimentos que mexem com ele
  E.sente=(que,porque='')=>{const q={alegria:[.55,'pulinho'],orgulho:[.4,'pulinho'],tristeza:[-.6,'murcha'],recusa:[-.35,'murcha'],atencao:[.12,'assente'],saudade:[-.18,'suspiro'],curiosidade:[.08,'inclina']}[que];if(!q)return;
    S.animo=lim(S.animo+q[0],-1,1);S.porque=porque;S.tedio=0;if(S.dorme)acorda();faz(q[1])};
  // o que a câmera percebeu em você: ele se importa, não imita
  E.vejo=emo=>{S.vi=emo;S.viT=-1;if(emo==='chegou'){if(S.dorme)acorda();else faz('assente');S.animo=lim(S.animo+.15,-1,1);S.tedio=0;return}if(emo==='saiu'||emo==='neutro')return;S.tedio=Math.min(S.tedio,20);
    if(emo==='feliz'){S.animo=lim(S.animo+.3,-1,1);S.porque='você sorriu';faz('pulinho')}else if(emo==='triste')faz('inclina');else if(emo==='surpreso'){S.sv+=2.5;faz('procura')}else if(emo==='cansado')faz('bocejo');else if(emo==='tenso')faz('assente')};
  function acorda(){S.dorme=false;S.sono=Math.min(S.sono,.35);S.tedio=0;S.sv+=5;faz('sacode')}
  S.assusta=f=>{S.sv+=f;S.agil=true};
  function passo(t,dt,rosto,livre,ocupado){
    const R={A:{},g:{},l:[0,0]},q=v=>1-Math.exp(-dt*v),A=(k,v)=>R.A[k]=(R.A[k]||0)+v,G=(k,v)=>R.g[k]=(R.g[k]||0)+v,est=E.estado,parado=est==='quieto';
    const mx=lim(E.mx,-3,3),my=lim(E.my,-3,3),vel=Math.hypot(mx-S.mx,my-S.my)/dt,perto=Math.hypot(mx,my+.05)<.42;S.mx=mx;S.my=my;if(vel>.06)S.mex=t;
    // arrasto: o corpo fica para trás e balança
    const wx=window.screenX,wy=window.screenY;let vx=0,vy=0;if(S.wx!==null&&Math.abs(wx-S.wx)<220&&Math.abs(wy-S.wy)<220){vx=lim((wx-S.wx)/dt/900,-1.6,1.6);vy=lim((wy-S.wy)/dt/900,-1.6,1.6)}S.wx=wx;S.wy=wy;
    S.pv+=(-62*S.p-5.5*S.pv+22*vx)*dt;S.p+=S.pv*dt;S.qv+=(-90*S.q-7*S.qv-16*vy)*dt;S.q+=S.qv*dt;
    // susto: barulho de repente ou o cursor passando raspando; ele se acostuma
    const ru=E.ruido||0;if(parado&&ru>Math.max(.15,S.fundo*7)&&t>S.pr){S.pr=t+20;if(S.dorme)acorda();S.sv+=8;S.porque='barulho'}S.fundo+=(ru-S.fundo)*q(.8);
    if(vel>16&&S.carinho<.05&&perto&&t>S.pf&&!ocupado){S.pf=t+9;S.sv+=4.5;R.pisca=true}
    S.sv+=(-46*S.susto-9*S.sv)*dt;S.susto+=S.sv*dt;const su=lim(S.susto,-.3,1);
    // carinho: passar o mouse devagar em cima
    S.vt=(S.vt||0)+((E.toque||0)/dt-(S.vt||0))*q(7);E.toque=0;const mao=Math.min(1,S.vt/90)*(1-suave((S.vt-420)/260));S.carinho=lim(S.carinho+dt*((S.vt>12?.85*mao:0)-.15),0,1);const ca=suave((S.carinho-.10)/.35);if(ca>.6){S.animo=lim(S.animo+dt*.10,-1,1);S.porque='carinho';S.carT=t}
    // tédio e sono
    S.tedio=parado?S.tedio+dt:0;if(parado&&(ca>.3||perto&&vel>.06))S.tedio=Math.min(S.tedio,8);
    const hora=new Date().getHours(),noite=hora>=23||hora<6,lims=noite?100:300;
    if(!parado||perto&&vel>.06){if(S.dorme)acorda();S.sono+=(0-S.sono)*q(2)}
    else{const alvo=S.tedio>lims?1:S.tedio>lims*.6?.5:noite?.18:0;S.sono+=(alvo-S.sono)*q(S.dorme?.8:.35);if(S.sono>.9&&!S.dorme){S.dorme=true;S.gesto=null}}
    S.animo+=((S.tedio>90?-.08:.12)-S.animo)*q(1/80);const an=S.animo,so=S.sono;
    // respiração: puxa mais rápido do que solta; muda com sono, susto e trabalho
    S.fase+=dt*(.23-.10*so+.07*Math.max(0,an)+.30*Math.max(0,su)+(est==='pensando'?.09:0));const f=S.fase%1;S.resp=f<.4?suave(f/.4):1-suave((f-.4)/.6);
    G('infla',.020*(S.resp-.4)*(1+.9*so)*(est==='falando'?.4:1));G('pula',.014*S.resp);G('rx',-.016*S.resp);
    // postura nunca igual
    const pz=1-so*.8;G('rx',.030*ruido(t*.33,1)*pz);G('ry',.055*ruido(t*.27,2)*pz);G('rz',.030*ruido(t*.24,3)*pz);G('pula',.026*ruido(t*.42,4)*pz);G('lado',.018*ruido(t*.2,5)*pz);
    // atenção: um botão ou texto vale mais que o cursor, o cursor cansa, e aí ele olha em volta
    const o=E.olhar&&E.olhar.ate>Date.now()?E.olhar:null;if(!o)E.olhar=null;let lx=0,ly=0;
    if(o&&!S.dorme){if(S.tipo!==o.tipo||o.novo){S.tipo=o.tipo;o.novo=false;S.leu=t;if(o.tipo==='perigo')S.sv+=2.2;if(o.tipo==='botao'&&!ocupado&&Math.random()<.4)faz('inclina',Math.sign(o.x)||1);S.tedio=Math.min(S.tedio,10)}
      lx=o.x;ly=o.y;if(o.tipo==='texto'){const p=(t-S.leu)/1.5,l=p%1;lx+=(o.larg||.4)*((l<.86?l/.86:1-(l-.86)/.14)-.5);ly+=.03*(Math.floor(p)%4)}}
    else S.tipo='';
    S.ti+=((o&&!S.dorme?1:0)-S.ti)*q(5);if(o)S.ult=o.tipo;const T=TIPO[S.ult];if(T&&S.ti>.01){for(const k in T[1])G(k,T[1][k]*S.ti*(k==='rz'?Math.sign(lx||1):1));for(const k in T[2])A(k,T[2][k]*S.ti)}
    if(!o){const mexe=t-S.mex<1.1;S.hab=lim(S.hab+(mexe&&!perto?dt*.16:-dt*.07),0,1);
      if(est==='pensando'){lx=ly=0}
      else if(perto||mexe&&S.hab<.75&&(parado||est==='ouvindo'&&S.hab<.3)){lx=mx;ly=my;S.ate=t+ale(.5,1.4);S.lx=lx;S.ly=ly}
      else{if(t>S.ate){const r=Math.random(),v=Math.hypot(S.lx,S.ly);S.ate=t+ale(1.2,parado?5:3.4);
          if(!parado||r<(E.voce?.72:.42)){S.lx=ale(-.07,.07);S.ly=ale(-.05,.05);S.voce=true}else if(r<.62){S.lx=mx;S.ly=my}else{S.lx=ale(-1,1);S.ly=ale(-.55,.5)}
          if(Math.abs(Math.hypot(S.lx,S.ly)-v)>.45&&Math.random()<.6)R.pisca=true}
        lx=S.lx;ly=S.ly;if(E.voce&&Math.hypot(S.lx,S.ly)<.1){lx+=E.voce.x*.55;ly+=E.voce.y*.4}}} // olha para onde você está de verdade
    // gestos: cada um tem uma razão de ser
    if(S.gesto){const [d,fn]=GESTOS[S.gesto];S.gk+=dt/d*(parado||S.gesto==='pulinho'||S.gesto==='murcha'||S.gesto==='assente'?1:2.5);if(S.gk>=1){S.gesto=null;S.prox=t+ale(7,17)}else{const x=fn(S.gk,S.gs);for(const k in x.g)G(k,x.g[k]);for(const k in x.A)A(k,x.A[k]);if(x.l){lx=x.l[0];ly=x.l[1]}}}
    else if(livre&&!ocupado&&!S.dorme&&!o&&ca<.2&&t>S.prox)faz(so>.35?(Math.random()<.6?'pescada':'bocejo'):S.animo<-.25?'suspiro':S.tedio>70?['bocejo','suspiro','procura','espreguica'][Math.random()*4|0]:['procura','inclina','suspiro'][Math.random()*3|0]);
    if(S.vi&&S.viT<0)S.viT=t;const cd=S.vi==='triste'||S.vi==='cansado'?1:0;S.cui=(S.cui||0)+(cd-(S.cui||0))*q(.8);G('longe',-.22*S.cui);G('rz',.05*S.cui);A('eyeL',-.08*S.cui);A('eyeR',-.08*S.cui);if(S.vi==='feliz')A('smile',.35);
    lx=lim(lx,-1.1,1.1)*(1-so);ly=lim(ly,-1,1)*(1-so);R.l=[lx,ly];
    // ânimo no corpo todo, para que os rostos sem olhos também mostrem
    G('pula',.035*an-.05*so);G('estica',.022*an-.03*so);G('rx',-.05*an*(an<0?1.8:1)+.17*so);A('smile',.5*an);if(an<0){A('eyeL',.28*an);A('eyeR',.28*an)}
    A('eyeL',-.98*so);A('eyeR',-.98*so);A('smile',-.15*so);if(S.dorme){A('loose',.35);A('open_',.05*S.resp)}
    if(ca>0){G('rz',-.16*ca*Math.sign(mx||1)*Math.min(1,Math.abs(mx)*5));G('rx',.05*ca);G('infla',.007*Math.sin(t*17)*ca);A('eyeL',-.75*ca);A('eyeR',-.75*ca);A('smile',.6*ca);A('squint',.4*ca)}
    G('pula',.10*su);G('longe',.32*Math.max(0,su));G('erica',.9*Math.max(0,su));G('infla',.03*su);A('eyeL',.45*Math.max(0,su));A('eyeR',.45*Math.max(0,su));if(su>.25)A('smile',-.5);
    G('rz',S.p);G('lado',-S.p*.18);G('estica',lim(S.q,-.16,.16));if(Math.abs(S.p)>.05)A('eyeL',.12),A('eyeR',.12);
    R.vico=lim(1+.22*an-.42*so+.12*ca,.5,1.25);R.agil=S.agil=!!S.gesto||Math.abs(S.pv)>.05||Math.abs(S.sv)>.05||ca>0||S.ti>.05;
    // o corpo nunca pula de uma pose para outra: tudo passa por um amortecimento
    for(const k in R.g)if(!(k in S.g))S.g[k]=0;for(const k in S.g){S.g[k]+=((R.g[k]||0)-S.g[k])*q(12);R.g[k]=S.g[k]}
    // em palavras, para o painel
    const bem=S.porque&&S.porque!=='barulho'&&S.porque!=='carinho'?': '+S.porque:'';
    E.rotulo=est==='falando'||est==='ouvindo'?'':S.dorme?'Dormindo. É só chamar':ca>.5?'Gostando do carinho':su>.25||t-S.pr<-17&&S.porque==='barulho'?'Levou um susto com o barulho':Math.abs(S.p)>.12?'Balançando com você':S.ti>.4&&T?T[0]:S.vi&&S.viT>=0&&t-S.viT<9&&VI[S.vi]?VI[S.vi]:est==='pensando'?'Concentrado':so>.35?'Com sono':an>.38?'Contente'+bem:an<-.25?'Chateado'+bem:S.tedio>90?'Entediado, olhando em volta':'';
    return R;
  }
  return {passo,S};
}
