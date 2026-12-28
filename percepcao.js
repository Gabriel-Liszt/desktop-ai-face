// Transforma o que o detector vê em emoções e comandos. Só números entram e só palavras saem; nenhuma imagem passa por aqui.
const GESTO={Thumb_Up:'joinha',Thumb_Down:'negativo',Open_Palm:'palma',Closed_Fist:'punho',Pointing_Up:'aponta',Victory:'vitoria',ILoveYou:'amor'};
const SEGURA={joinha:700,negativo:700,palma:900,punho:1000,aponta:700,vitoria:900,amor:800}; // tempo parado para valer como comando
const lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function criarPercepcao(avisa){
  const base={},peso={feliz:0,triste:0,surpreso:0,tenso:0,cansado:0};let n=0,t0=null,ult=0,emo='neutro',cand='neutro',desde=0,visto=0,presente=false,fechado=0,boca=0;
  let g=null,gDesde=0,gUlt=0,travado=false,livre=0,rastro=[];
  function rosto(b,x,y,t){ // b: expressões de 0 a 1; x,y: centro do rosto na imagem
    if(!b){if(presente&&t-visto>4000){presente=false;emo=cand='neutro';for(const k in peso)peso[k]=0;avisa({t:'saiu'})}return}
    visto=t;if(!presente){presente=true;avisa({t:'chegou'})}
    const dt=Math.min(.6,(t-ult)/1000||.2);ult=t;t0??=t;const m=(p)=>((b[p+'Left']||0)+(b[p+'Right']||0))/2;
    const v={sorriso:m('mouthSmile'),franze:m('browDown'),cantos:m('mouthFrown'),dentro:b.browInnerUp||0,fora:m('browOuterUp'),aberto:m('eyeWide'),queixo:b.jawOpen||0,pisca:m('eyeBlink'),aperta:m('mouthPress')};
    // cada pessoa tem um rosto neutro diferente: aprende o dela e mede só a diferença
    n++;const ap=t-t0<4000?1/Math.min(n,20):emo==='neutro'?.004:.0005;for(const k in v)base[k]=base[k]===undefined?Math.min(v[k],.35):base[k]+(Math.min(v[k],.45)-base[k])*ap;
    const d=k=>Math.max(0,v[k]-base[k]);
    fechado+=((v.pisca>.55&&d('sorriso')<.25?1:0)-fechado)*(1-Math.exp(-dt/6));boca=v.queixo>.55&&v.pisca>.3?boca+dt:Math.max(0,boca-dt*.2);
    const s={feliz:lim(d('sorriso')*2.1),surpreso:lim((d('dentro')+d('fora'))*.8+d('queixo')*.9+d('aberto')*1.2-.35)*(1-lim(d('sorriso')*2)),tenso:lim(d('franze')*1.9+d('aperta')*.4-d('sorriso')*2),triste:lim(d('cantos')*2+d('dentro')*.7-d('franze')*.6-d('queixo')-d('sorriso')*2-.1),cansado:lim(Math.max((fechado-.30)*3,boca>1.4?1:0))};
    for(const k in peso)peso[k]+=(s[k]-peso[k])*(1-Math.exp(-dt/.45));
    let q='neutro',mx=.42;for(const k in peso)if(peso[k]>mx||k===emo&&peso[k]>.25&&q==='neutro'){q=k;mx=Math.max(mx,peso[k])}
    if(q!==cand){cand=q;desde=t}
    if(cand!==emo&&t-t0>2500&&t-desde>(cand==='neutro'?1800:cand==='surpreso'?350:900)){emo=cand;avisa({t:'emocao',emo})}
    avisa({t:'onde',x:lim((.5-x)*1.6,-1,1),y:lim((y-.45)*1.2,-1,1)});
  }
  function mao(nome,nota,x,y,t){
    const a=nota>=.55?GESTO[nome]||null:null;
    if(x!==undefined&&(a==='palma'||a===null&&rastro.length)){rastro.push([t,x]);while(rastro.length&&t-rastro[0][0]>1500)rastro.shift()}else if(x===undefined)rastro=[];
    // aceno: a palma vai e volta pelo menos duas vezes
    let voltas=0,dir=0,ant=rastro[0]?.[1];for(const [,p] of rastro){if(Math.abs(p-ant)>.05){const e=Math.sign(p-ant);if(dir&&e!==dir)voltas++;dir=e;ant=p}}
    const R=rastro.map(r=>r[1]),faixa=R.length?Math.max(...R.slice(-7))-Math.min(...R.slice(-7)):0;
    if(voltas>=2&&!travado&&t>livre){travado=true;livre=t+2500;rastro=[];avisa({t:'gesto',g:'aceno'});return}
    if(!a){if(t-gUlt>350){g=null;travado=false}return}
    if(a!==g){if(t-gUlt<260&&g)return;g=a;gDesde=t;travado=false}
    gUlt=t;if(a==='palma'&&faixa>.07){gDesde=t;return} // mão em movimento não é "pare"
    if(!travado&&t>livre&&t-gDesde>=SEGURA[a]){travado=true;livre=t+1500;avisa({t:'gesto',g:a})}
  }
  return {rosto,mao,estado:()=>({emo,peso:{...peso},presente})};
}
