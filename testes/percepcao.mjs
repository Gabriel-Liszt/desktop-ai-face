const {criarPercepcao}=await import(new URL('../percepcao.js',import.meta.url));
const N={mouthSmileLeft:.02,mouthSmileRight:.02,browDownLeft:.1,browDownRight:.1,browInnerUp:.05,eyeBlinkLeft:.1,eyeBlinkRight:.1,jawOpen:.02,mouthFrownLeft:.03,mouthFrownRight:.03,eyeWideLeft:.03,eyeWideRight:.03,browOuterUpLeft:.05,browOuterUpRight:.05};
const lr=(p,v)=>({[p+'Left']:v,[p+'Right']:v});let falhas=0;const ok=(n,c,x)=>{if(!c)falhas++;console.log(c?'ok  ':'ERRO',n,x??'')};
function face(seq){const L=[];const P=criarPercepcao(m=>{if(m.t!=='onde')L.push(m.emo||m.t)});let t=0;for(const [d,b] of seq)for(const f=t+d;t<f;t+=250){const r={};if(b)for(const k in {...N,...b})r[k]=({...N,...b})[k]+(Math.random()-.5)*.04;P.rosto(b?r:null,.5,.45,t)}return L.join(',')}
const T=(n,seq,e)=>{const r=face(seq);ok(n,r===e,r)};
T('neutro fica neutro',[[20000,{}]],'chegou');T('sorriso',[[5000,{}],[4000,lr('mouthSmile',.6)],[6000,{}]],'chegou,feliz,neutro');
T('sorriso de 0,4 s ignorado',[[5000,{}],[400,lr('mouthSmile',.6)],[4000,{}]],'chegou');
T('surpresa',[[5000,{}],[1500,{browInnerUp:.7,...lr('browOuterUp',.6),jawOpen:.4,...lr('eyeWide',.3)}],[5000,{}]],'chegou,surpreso,neutro');
T('testa franzida',[[5000,{}],[4000,lr('browDown',.6)],[6000,{}]],'chegou,tenso,neutro');T('triste',[[5000,{}],[4000,{...lr('mouthFrown',.4),browInnerUp:.4}],[6000,{}]],'chegou,triste,neutro');
T('olhos pesados',[[5000,{}],[12000,lr('eyeBlink',.75)]],'chegou,cansado');T('rosto naturalmente sério',[[25000,lr('browDown',.4)]],'chegou');
T('falando não é surpresa',[[5000,{}],...Array.from({length:20},(_,i)=>[250,{jawOpen:i%2?.35:.05}])],'chegou');T('sai e volta',[[3000,{}],[6000,null],[2000,{}]],'chegou,saiu,chegou');
function mao(seq){const L=[];const P=criarPercepcao(m=>m.t==='gesto'&&L.push(m.g));let t=5000;for(const [d,g,fx] of seq)for(const i=t,f=t+d;t<f;t+=125)P.mao(g,g?.8:0,fx===null?undefined:fx?fx((t-i)/1000):.5,.5,t);return L.join(',')}
const H=(n,s,e)=>{const r=mao(s);ok(n,r===e,r)};H('joinha segura',[[1200,'Thumb_Up'],[800,'None']],'joinha');H('joinha rápido demais',[[400,'Thumb_Up'],[800,'None']],'');
H('segurar não repete',[[6000,'Thumb_Up']],'joinha');H('palma parada',[[1500,'Open_Palm']],'palma');H('aceno',[[2000,'Open_Palm',s=>.5+.15*Math.sin(s*9)]],'aceno');H('mão passando',[[900,'Open_Palm',s=>.2+.6*s]],'');
H('dois joinhas',[[1200,'Thumb_Up'],[1500,null,null],[1200,'Thumb_Up']],'joinha,joinha');H('falha de um quadro',[[375,'Closed_Fist'],[125,'None'],[1100,'Closed_Fist']],'punho');H('V',[[1300,'Victory']],'vitoria');
console.log('falhas',falhas);process.exitCode=falhas?1:0;
