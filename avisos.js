// Avisa quando uma tarefa termina e, enquanto a pessoa não responde, lembra a cada 2 minutos.
const {Notification,powerMonitor}=require('electron');
module.exports=({cfg,TESTE,ocupado,abrir,rosto,painel,anota})=>{
  const CADA=TESTE&&+process.env.FACE_LEMBRETE||120000,VIVOS=new Set();
  let e=null,relogio=null,tranca=false,ultima=null;
  const curto=(s,n)=>{s=String(s||'').replace(/\[[\p{L}]+\]\s*/gu,'').replace(/[*_#`]/g,'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1).trimEnd()+'…':s};
  function notifica(title,body){
    if(TESTE){console.log('A',title,'|',body);return}
    if(!Notification.isSupported())return;ultima?.close(); // um aviso de cada vez, sem empilhar
    const n=ultima=new Notification({title,body});VIVOS.add(n);n.on('click',abrir);n.on('close',()=>VIVOS.delete(n));n.on('failed',(_,m)=>{VIVOS.delete(n);anota('aviso falhou '+m)});n.show();
  }
  const mostra=()=>painel(e&&{texto:e.frase,em:e.em,n:e.n});
  function parar(){clearInterval(relogio);relogio=null;if(!e)return;e=null;ultima?.close();ultima=null;mostra()}
  function comecar(x){parar();e={em:Date.now(),n:0,...x};mostra();relogio=setInterval(lembrar,CADA)}
  function lembrar(){
    if(!e||!cfg.lembretes||tranca||(e.tipo!=='pedido'&&ocupado()))return;
    e.n++;const min=Math.max(1,Math.round((Date.now()-e.em)/60000)),ha=' há '+min+(min===1?' minuto':' minutos');
    const t=e.tipo==='pedido'?'Ainda preciso da sua resposta':'Estou livre, esperando você';
    notifica(t,(e.tipo==='pedido'?'Parado':'Terminei')+ha+': '+curto(e.tarefa,110));if(e.tipo!=='pedido')rosto(t+'. O que vem agora?');mostra();
  }
  powerMonitor.on('lock-screen',()=>tranca=true);powerMonitor.on('unlock-screen',()=>tranca=false);
  return {
    fim(tarefa,texto,erro){const f=erro?'Parei por causa de um erro. O que você quer fazer?':'Terminei. O que vem agora?';comecar({tipo:erro?'erro':'fim',tarefa,frase:f});if(cfg.avisos)notifica(erro?'A tarefa parou com um erro':'Tarefa concluída',curto(texto,170)||curto(tarefa,170))},
    pedido(tarefa,titulo){comecar({tipo:'pedido',tarefa,frase:'Preciso da sua resposta para continuar.'});if(cfg.avisos)notifica('Preciso de você para continuar',curto(titulo,170))},
    respondeu(){parar()},semPedido(){if(e?.tipo==='pedido')parar()},
    // o próprio fim da tarefa também manda "calar"; esse não conta como resposta
    calou(){if(e&&e.tipo!=='pedido'&&Date.now()-e.em>1500)parar()},
    atual:()=>e&&{texto:e.frase,em:e.em,n:e.n}
  };
};
