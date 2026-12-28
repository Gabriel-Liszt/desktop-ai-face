const {contextBridge,ipcRenderer:i}=require('electron');
const R=['vivo','entrada','estado','cfg','pedido','falha','espera','visto'];
contextBridge.exposeInMainWorld('pp',{inicio:()=>i.invoke('painel-inicio'),antes:n=>i.invoke('painel-antes',n),olhe:m=>i.send('painel-olhe',m),ajusta:(k,v)=>i.send('painel-ajusta',{k,v}),acao:a=>i.send('painel-acao',a),envia:t=>i.send('painel-envia',t),responde:r=>i.send('resposta',r),ouve:(c,f)=>{if(R.includes(c))i.on(c,(_,d)=>f(d))}});
