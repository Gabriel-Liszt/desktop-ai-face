// Desktop AI Face: janela flutuante + voz local + Claude Code como cabeça.
const {app,BrowserWindow,ipcMain,screen,Menu,session,globalShortcut,Tray}=require('electron');
const path=require('path'),fs=require('fs');const {fork,spawn,execFileSync}=require('child_process');
const D=__dirname,CONV=app.isPackaged?path.join(app.getPath('userData'),'conversa'):path.join(D,'conversa'),CFG=path.join(CONV,'config.json'),TRAB=path.join(CONV,'trabalho.json'),SES=path.join(CONV,'sessao-maos.txt');
fs.mkdirSync(CONV,{recursive:true});
const TESTE=process.env.FACE_TESTE;
// diário: eventos e volume, nunca o que foi dito
const DIARIO=path.join(CONV,'diario.log');try{if(fs.statSync(DIARIO).size>3e5)fs.unlinkSync(DIARIO)}catch{}
const anota=s=>{try{fs.appendFileSync(DIARIO,new Date().toLocaleString('sv')+' '+process.pid+' '+s+'\n')}catch{}};
anota('abriu');process.on('uncaughtException',e=>anota('erro '+(e.stack||e)));
app.on('render-process-gone',(_,w,d)=>anota('janela caiu '+d.reason));app.on('child-process-gone',(_,d)=>anota('processo caiu '+d.type+' '+d.reason));app.on('will-quit',()=>anota('fechou'));
if(!TESTE&&!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{mostrarRosto()});
app.setAppUserModelId('local.desktop-ai-face'); // o Windows só mostra avisos de um app que ele conhece
app.commandLine.appendSwitch('force_high_performance_gpu');
if(TESTE&&process.env.FACE_WAV){app.commandLine.appendSwitch('use-fake-device-for-media-stream');app.commandLine.appendSwitch('use-file-for-fake-audio-capture',process.env.FACE_WAV)}
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
let cfg={escala:1,x:null,y:null,cima:true,chamar:true,brincar:true,livre:true,avisos:true,lembretes:true,reparar:true,camera:false,gestos:true,contar:true,rosto:'visor',cor:'ciano',corSua:'#14b8e6',esquema:'vscode',estilo:0,opac:1,fundo:'offwhite',letra:'preta',encaixar:true,painel:null};try{cfg={...cfg,...JSON.parse(fs.readFileSync(CFG,'utf8'))}}catch{}
// a 1.5 estreia o visual futurista; quem já escolheu outro rosto fica com o seu
if(!cfg.estilo){cfg.estilo=15;if(cfg.rosto==='original'&&cfg.cor==='coral'){cfg.rosto='visor';cfg.cor='ciano'}}
const guardar=()=>{if(!TESTE)fs.writeFileSync(CFG,JSON.stringify(cfg))};
const W=480,H=620;let win,arr=null,oculto=false;
const tam=()=>({width:Math.round(W*cfg.escala),height:Math.round(H*cfg.escala)});
const dizp=(c,d)=>{if(painel&&!painel.isDestroyed())painel.webContents.send(c,d)};
const diz=(c,d)=>{if(win&&!win.isDestroyed())win.webContents.send(c,d);if(c==='pedido'||c==='falha')dizp(c,d);if(c==='pedido'&&d&&win?.isMinimized()&&!visivel())mostrarRosto()};
let painel=null,docado=false,tray=null,estadoRosto={estado:'quieto',mic:false};

function lugar(){
  const a=screen.getPrimaryDisplay().workArea,s=tam();
  let x=cfg.x??a.x+a.width-s.width-10,y=cfg.y??a.y+a.height-s.height-6;
  const v=screen.getAllDisplays().some(d=>x+s.width/2>d.bounds.x&&x+s.width/2<d.bounds.x+d.bounds.width&&y+s.height/2>d.bounds.y&&y+s.height/2<d.bounds.y+d.bounds.height);
  if(!v){x=a.x+a.width-s.width-10;y=a.y+a.height-s.height-6}
  return {x,y,...s};
}
function janela(){
  win=new BrowserWindow({...lugar(),title:'Desktop AI Face',opacity:cfg.opac,icon:path.join(D,'rosto.ico'),transparent:true,frame:false,resizable:false,maximizable:false,hasShadow:false,alwaysOnTop:cfg.cima,show:false,
    webPreferences:{preload:path.join(D,'preload.js'),contextIsolation:true,sandbox:true,backgroundThrottling:false}});
  if(cfg.cima)win.setAlwaysOnTop(true,'floating');
  win.setIgnoreMouseEvents(true,{forward:true});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.loadFile('index.html');win.once('ready-to-show',()=>win.showInactive());
  win.webContents.on('did-finish-load',()=>win.webContents.setZoomFactor(cfg.escala));
  win.on('restore',()=>{arrumar();dizp('cfg',visual())});win.on('minimize',()=>dizp('cfg',visual()));
  win.on('closed',()=>{anota('janela fechada');app.quit()});
}
/* ---------- painel: histórico, tarefa e aparência. O rosto encaixa nele quando está aberto ---------- */
const LADO=288,TOPO=44,ALTO=300,visivel=()=>!!painel&&!painel.isDestroyed()&&painel.isVisible()&&!painel.isMinimized();
const visual=()=>({rosto:cfg.rosto,cor:cfg.cor,opac:cfg.opac,corSua:cfg.corSua,esquema:cfg.esquema,fundo:cfg.fundo,letra:cfg.letra,escala:cfg.escala,brincar:cfg.brincar,avisos:cfg.avisos,reparar:cfg.reparar,camera:cfg.camera,gestos:cfg.gestos,contar:cfg.contar,lembretes:cfg.lembretes,cima:cfg.cima,encaixar:cfg.encaixar,min:!!win?.isMinimized()});
const mostrarRosto=()=>{if(!win||win.isDestroyed())return;if(win.isMinimized())win.restore();win.showInactive()};
function arrumar(){
  if(!win||win.isDestroyed()||win.isMinimized())return;
  if(cfg.encaixar&&visivel()){
    const b=painel.getContentBounds();if(!docado){docado=true;arr=null;diz('encaixe',true);win.setAlwaysOnTop(false)}
    win.setBounds({x:b.x+b.width-16-LADO,y:b.y+TOPO,width:LADO,height:ALTO});win.webContents.setZoomFactor(LADO/W);win.moveTop();
  }else if(docado){docado=false;diz('encaixe',false);win.setBounds(lugar());win.webContents.setZoomFactor(cfg.escala);win.setAlwaysOnTop(cfg.cima,'floating')}
}
const barra=()=>({color:cfg.fundo==='preto'?'#161617':cfg.fundo==='branco'?'#f3f3f3':'#ede8dd',symbolColor:cfg.fundo==='preto'?'#ffffff':'#111111',height:TOPO-4});
function abrirPainel(){
  if(painel&&!painel.isDestroyed()){if(painel.isMinimized())painel.restore();painel.show();painel.focus();return}
  const a=screen.getPrimaryDisplay().workArea,p=cfg.painel,ok=p&&screen.getAllDisplays().some(d=>p.x+80>d.bounds.x&&p.x+80<d.bounds.x+d.bounds.width&&p.y+20>=d.bounds.y&&p.y+20<d.bounds.y+d.bounds.height);
  const t={width:Math.min(1060,a.width-60),height:Math.min(720,a.height-40)};
  painel=new BrowserWindow({...(ok?p:{...t,x:a.x+(a.width-t.width)/2|0,y:a.y+(a.height-t.height)/2|0}),minWidth:760,minHeight:560,title:'Desktop AI Face - Painel',icon:path.join(D,'rosto.ico'),show:false,backgroundColor:cfg.fundo==='preto'?'#0a0a0b':cfg.fundo==='branco'?'#ffffff':'#f7f3ea',titleBarStyle:'hidden',titleBarOverlay:barra(),
    webPreferences:{preload:path.join(D,'preload-painel.js'),contextIsolation:true,sandbox:true}});
  painel.setMenu(null);painel.webContents.setWindowOpenHandler(()=>({action:'deny'}));painel.webContents.on('will-navigate',e=>e.preventDefault());
  painel.loadFile('painel.html');painel.once('ready-to-show',()=>{if(TESTE)painel.setOpacity(0);painel.show()});
  for(const e of ['move','resize','maximize','unmaximize','enter-full-screen','leave-full-screen','minimize','restore','show','hide'])painel.on(e,()=>{arrumar();setTimeout(arrumar,60)});
  painel.on('focus',()=>{if(docado&&!win.isMinimized())win.moveTop()});
  painel.on('close',()=>{cfg.painel=painel.getNormalBounds();guardar()});painel.on('closed',()=>{painel=null;arrumar()});
}
function historico(ate){let L=[];try{L=fs.readFileSync(path.join(CONV,'conversa.jsonl'),'utf8').split('\n')}catch{}L=L.flatMap(l=>{try{const j=JSON.parse(l);return j&&j.em?[{...j,pessoa:String(j.pessoa||''),acoes:(j.acoes||[]).map(humano)}]:[]}catch{return []}});
  const f=ate??L.length,primeiro=Math.max(0,f-60);return {itens:L.slice(primeiro,f),primeiro}}
let tv=null;const estadoVivo=()=>turno&&{id:turno.id,texto:turno.texto,em:turno.em,acoes:turno.acoes.map(humano),saida:turno.saida,parada:!!pedido};
function vivo(){if(!tv)tv=setTimeout(()=>{tv=null;dizp('vivo',estadoVivo())},120)}
ipcMain.handle('painel-inicio',()=>({cfg:visual(),...historico(),vivo:estadoVivo(),estado:estadoRosto,pedido:pedidoTela,espera:avisos?.atual()||null,visto:vistoTxt()}));
let avisos=null;
ipcMain.handle('painel-antes',(_,n)=>historico(n|0));
ipcMain.on('painel-envia',(_,t)=>diz('escrito',String(t).slice(0,20000)));
ipcMain.on('painel-acao',(_,a)=>{if(a==='parar')diz('parar');if(a==='entrar')entrar();if(a==='minimizar')win.minimize();if(a==='mostrar')mostrarRosto()});
const VALE={rosto:['visor','holograma','neural','nucleo','varredura','original','amigavel','orbe'],cor:['carmim','ouro','aurora','ciano','neon','rubi','esmeralda','violeta','rosa','coral','oceano','menta','lavanda','mel','grafite','neve','arco','sua'],esquema:['vscode','monokai','dracula','rosto'],fundo:['branco','offwhite','preto'],letra:['preta','branca','colorida']};
ipcMain.on('painel-ajusta',(_,{k,v})=>ajustar(k,v));
function ajustar(k,v){
  if(k==='corSua'){if(!/^#[0-9a-f]{6}$/i.test(v))return;cfg.corSua=v;diz('visual',visual())}else if(VALE[k]){if(!VALE[k].includes(v))return;cfg[k]=v}else if(['brincar','cima','encaixar','avisos','lembretes','reparar','camera','gestos','contar'].includes(k))cfg[k]=!!v;else if(k==='opac')cfg.opac=Math.max(.3,Math.min(1,+v||1));else if(k==='escala')escala(+v||1);else return;
  if(k==='fundo'){if(v==='preto'&&cfg.letra==='preta')cfg.letra='branca';if(v!=='preto'&&cfg.letra==='branca')cfg.letra='preta';painel?.setTitleBarOverlay(barra());painel?.setBackgroundColor(v==='preto'?'#0a0a0b':v==='branco'?'#ffffff':'#f7f3ea')}
  if(k==='letra'&&(v==='branca')!==(cfg.fundo==='preto')&&v!=='colorida')cfg.letra=cfg.fundo==='preto'?'branca':'preta';
  if(k==='reparar')ligarOlho();if(k==='camera')ligarCamera();
  if(k==='opac')win.setOpacity(cfg.opac);if(k==='cima'&&!docado)win.setAlwaysOnTop(cfg.cima,'floating');if(k==='encaixar')arrumar();if(k==='brincar')diz('brincar',cfg.brincar);
  if(k==='rosto'||k==='cor')diz('visual',visual());guardar();dizp('cfg',visual());
}
function escala(e){
  e=Math.max(.5,Math.min(1.5,e));if(docado){cfg.escala=e;guardar();return}const b=win.getBounds();cfg.escala=e;const s=tam();
  win.setBounds({x:Math.round(b.x+(b.width-s.width)/2),y:b.y+b.height-s.height,...s});win.webContents.setZoomFactor(e);
  const n=win.getBounds();cfg.x=n.x;cfg.y=n.y;guardar();dizp('cfg',visual());
}
setInterval(()=>{ // olhar segue o cursor; arrasto segue a mão
  if(!win||win.isDestroyed())return;const c=screen.getCursorScreenPoint(),b=win.getBounds();
  if(oculto&&!turno?.controle){oculto=false;win.setContentProtection(false);painel?.setContentProtection(false)}
  if(arr)win.setBounds({x:c.x-arr.dx,y:c.y-arr.dy,...tam()});
  diz('cursor',{x:(c.x-b.x-b.width/2)/500,y:(c.y-b.y-b.height*.4)/500});
},16);

/* ---------- ouvido e voz: processo à parte, tudo neste PC ---------- */
let saindo=false,quedas=0,voz=null,vozPronta=false,vozErro='';
function ligarVoz(){
  voz=fork(path.join(D,'voz.js'),[],{serialization:'advanced'});
  voz.on('message',m=>{if(m.t==='diario'){anota(m.s);return}if(m.t==='pronto'){vozPronta=true;diz('pronto',true)}else if(m.t==='erro'){vozErro=m.e;diz('aviso','Minha voz falhou: '+m.e)}else diz('voz',m)});
  voz.on('exit',c=>{anota('ouvido saiu '+c);voz=null;vozPronta=false;if(!saindo&&!vozErro&&++quedas<5)setTimeout(ligarVoz,1500)});
}
ipcMain.on('pcm',(_,f)=>voz?.send({t:'pcm',f}));
ipcMain.on('diario',(_,s)=>anota(String(s).slice(0,300)));
ipcMain.on('modo',(_,v)=>voz?.send({t:'modo',vigia:!!v}));
ipcMain.on('zerar',()=>voz?.send({t:'zerar'}));
ipcMain.on('sintetizar',(_,m)=>voz?.send({t:'falar',id:m.id,texto:String(m.texto).slice(0,1500)}));

/* ---------- cabeça: o Claude Code instalado, com mãos ---------- */
const os=require('os');
let cli=null,turno=null,buf='',descarta=0,relogio=null,pedido=null;
function exe(){try{return execFileSync('where',['claude'],{encoding:'utf8'}).split(/\r?\n/).find(l=>/\.exe$/i.test(l))||'claude'}catch{return 'claude'}}
function ambiente(){const e={...process.env};for(const k in e)if(/^(CLAUDE|ANTHROPIC)/.test(k)&&k!=='ANTHROPIC_API_KEY'&&k!=='CLAUDE_CODE_OAUTH_TOKEN')delete e[k];delete e.ELECTRON_RUN_AS_NODE;e.CLAUDE_CODE_USE_POWERSHELL_TOOL='1';return e}
const manda=o=>cli?.stdin.write(JSON.stringify(o)+'\n');
const LIVRE='Modo livre: mouse e teclado já estão liberados, não chame controlar. Para clicar e digitar, ver_elementos costuma bastar; só tire foto se precisar. a pessoa já autorizou você a trabalhar sem pedir permissão a cada passo. O pedido dela é a autorização: faça até o fim, sem perguntar "posso seguir?", e avise quando terminar. Pergunte só quando o pedido estiver ambíguo de verdade ou quando for algo que ela não pediu e é difícil de desfazer. Se uma ação for bloqueada, não contorne: diga o que foi bloqueado e por quê.';
const CONFIRMA='O programa mostra à pessoa um pedido de confirmação para cada ação que muda algo; não pergunte também por conta própria.';
function ligarCli(){
  const mcp={mcpServers:{maos:{command:process.execPath,args:[path.join(D,'maos.js')],env:{ELECTRON_RUN_AS_NODE:'1',DONO:String(process.pid)}}}};
  // segredos ficam fora do alcance; o resto que muda algo passa pelo cartão de confirmação
  const regras={permissions:{deny:['Read(~/.ssh/**)','Read(~/.aws/**)','Read(~/.gnupg/**)','Read(~/.claude/.credentials.json)','Read(**/.env)','Read(**/.env.*)'],
    ask:['controlar','ver_tela','ver_elementos','clicar','digitar','tecla','rolar','arrastar'].map(f=>'mcp__maos__'+f)}}; // o mouse sempre passa por aqui, para as travas valerem
  const a=['-p','--input-format','stream-json','--output-format','stream-json','--include-partial-messages','--verbose','--replay-user-messages',
    '--tools','Bash,PowerShell,Read,Edit,Write,Glob,Grep,WebSearch,WebFetch','--allowedTools','mcp__maos__abrir,mcp__maos__midia,WebSearch','--mcp-config',JSON.stringify(mcp),'--strict-mcp-config',
    '--setting-sources','user','--settings',JSON.stringify(regras),'--permission-mode',cfg.livre?'auto':'default','--permission-prompt-tool','stdio','--disable-slash-commands','--model','opus','--effort','medium',
    '--system-prompt-file',path.join(D,'persona.md'),'--append-system-prompt',(cfg.livre?LIVRE:CONFIRMA)+' Este computador: Windows 11. Pasta pessoal e pasta atual: '+os.homedir()+'. Área de trabalho: '+app.getPath('desktop')+'. O seu próprio corpo (este programa) fica em '+D+'; mudanças nele valem depois de reabrir. A conversa falada fica em '+path.join(CONV,'conversa.jsonl')+'.'];
  if(TESTE)a.push('--no-session-persistence');else try{const s=fs.readFileSync(SES,'utf8').trim();if(s)a.push('--resume',s)}catch{}
  const F=TESTE&&process.env.FACE_CLI;
  const p=F?spawn(process.execPath,[F],{env:{...ambiente(),ELECTRON_RUN_AS_NODE:'1'}}):spawn(exe(),a,{cwd:os.homedir(),env:ambiente(),windowsHide:true});cli=p;buf='';descarta=0;let err='';
  p.stdout.setEncoding('utf8');p.stderr.on('data',d=>err=(err+d).slice(-600));
  p.stdout.on('data',d=>{if(cli!==p)return;buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);let m;try{m=JSON.parse(l)}catch{continue}if(cli===p)evento(m)}});
  p.stdin.on('error',()=>{});
  p.on('error',()=>{if(cli===p){cli=null;falha('Não achei o Claude Code neste PC.')}});
  p.on('exit',()=>{if(cli!==p)return;cli=null;fecharPedido();if(/No conversation found/i.test(err)){try{fs.unlinkSync(SES)}catch{}
      if(turno&&!turno.denovo){turno.denovo=true;ligarCli();enviar(turno.texto);return}}
    if(turno)falha(motivo(err))});
}
const motivo=s=>/auth|log ?in|401|OAuth/i.test(s||'')?'login':/limit|429/i.test(s||'')?'Cheguei no limite de uso por agora. Tente mais tarde.':'Perdi a conexão. Tente de novo.';
function registrar(t,claude,fim){const e={em:new Date().toISOString(),pessoa:t.texto,claude,acoes:t.acoes,...(fim&&{fim})};if(!TESTE)fs.appendFileSync(path.join(CONV,'conversa.jsonl'),JSON.stringify(e)+'\n');dizp('entrada',{...e,acoes:e.acoes.map(humano)});vivo()}
function falha(m){if(turno){registrar(turno,turno.saida,'falhou');if(m!=='login')avisos?.fim(turno.texto,m,true);diz('sente',{que:'tristeza',porque:'a tarefa deu errado'})}turno=null;fecharPedido();const p=cli;cli=null;p?.kill();diz('falha',m)}
let pedidoTela=null;
function fecharPedido(){if(pedido){avisos?.semPedido();pedido=pedidoTela=null;diz('pedido',null)}}
function interromper(){ // para o turno sem matar o processo; se não obedecer, encerra
  if(!turno)return;const pend=turno.pend;registrar(turno,turno.saida,'interrompido');turno=null;if(!cli)return;
  if(pend>0){const p=cli;cli=null;fecharPedido();p.kill();ligarCli();return} // recado na fila rodaria depois da parada
  if(pedido)responder(false,'A pessoa interrompeu.');
  descarta++;manda({type:'control_request',request_id:'i'+Date.now(),request:{subtype:'interrupt'}});
  clearTimeout(relogio);const p=cli;relogio=setTimeout(()=>{if(cli===p&&descarta>0){cli=null;p.kill();if(turno){ligarCli();enviar(turno.texto)}}},5000);
}
const curto=(s,n=70)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
const VERBO={Read:'Lendo',Edit:'Editando',Write:'Escrevendo',Glob:'Procurando',Grep:'Procurando',WebSearch:'Buscando na web',WebFetch:'Lendo uma página',mcp__maos__abrir:'Abrindo',mcp__maos__midia:'Mexendo no som',mcp__maos__ver_tela:'Olhando a tela',mcp__maos__controlar:'Pedindo o controle',mcp__maos__ver_elementos:'Olhando a janela',mcp__maos__clicar:'Clicando',mcp__maos__digitar:'Digitando',mcp__maos__tecla:'Apertando',mcp__maos__rolar:'Rolando',mcp__maos__arrastar:'Arrastando'};
const CONTROLE=/^mcp__maos__(controlar|ver_tela|ver_elementos|clicar|digitar|tecla|rolar|arrastar)$/;
const alvo=i=>i.description||i.file_path&&path.basename(i.file_path)||i.alvo||i.efeito||i.teclas||i.tarefa||i.query||i.url||i.pattern||'';
// o que é difícil de desfazer, instala, executa da internet ou mexe no sistema: só com clique, nunca por voz
const SERIO=/\b(rm|rmdir|rd|del|erase|ri|remove-\w+|clear-\w+|format(-volume)?|diskpart|reg(\.exe)?|set-itemproperty|new-itemproperty|new-service|set-service|sc(\.exe)?|schtasks|register-scheduledtask|bcdedit|shutdown|restart-computer|stop-computer|taskkill|kill|stop-process|spps|install\w*|install-\w+|uninstall\w*|winget|choco|scoop|npm|pip|msiexec|curl|wget|iwr|irm|invoke-(webrequest|restmethod|expression|command)|iex|start-bitstransfer|runas|set-executionpolicy|\w+-mppreference|netsh|icacls|takeown|git\s+(push|reset|clean)|encodedcommand|-enc)\b|-verb\s|-force\b|\.ssh|\.env\b|credential|password|token/i;
function serio(t,i){const s=t==='PowerShell'||t==='Bash'?i.command||'':JSON.stringify([i.file_path||'',i.url||'']);return SERIO.test(s)||/startup|system32|\\windows\\|program files|\\\.claude\\|profile\.ps1|\.(ps1|bat|cmd|vbs|reg)"/i.test(s)}
function mostrar(t,i){
  if(t==='PowerShell'||t==='Bash')return i.command||'';
  if(t==='Edit')return i.file_path+'\n\n− '+i.old_string+'\n\n+ '+i.new_string;
  if(t==='Write')return i.file_path+'\n\n'+i.content;
  if(CONTROLE.test(t)&&i.passo_final)return (i.efeito?i.efeito+'\n\n':'')+(t.endsWith('digitar')?i.texto:t.endsWith('tecla')?'Tecla: '+i.teclas:'Clique no ponto '+i.x+', '+i.y+' da tela. Confira na tela antes de permitir.');
  if(CONTROLE.test(t)&&t!=='mcp__maos__ver_tela')return (i.tarefa?i.tarefa+'\n\n':'')+'Vale só para este pedido. Enquanto durar, fotos da tela vão para o Claude. Para parar, clique em mim ou diga “Claude, para”.';
  if(t==='mcp__maos__ver_tela')return 'Uma foto da tela inteira vai para o Claude.';
  return JSON.stringify(i,null,1);
}
const TITULO=(t,i)=>CONTROLE.test(t)&&i.passo_final?'Este passo pode ser difícil de desfazer. Posso?':CONTROLE.test(t)&&t!=='mcp__maos__ver_tela'?'Posso usar o seu mouse e teclado?':t==='mcp__maos__ver_tela'?'Posso olhar a sua tela?':t==='Edit'?'Posso editar '+path.basename(i.file_path||'')+'?':t==='Write'?'Posso criar ou substituir '+path.basename(i.file_path||'')+'?':t==='WebFetch'?'Posso ler uma página da internet?':t==='Read'?'Posso ler '+path.basename(i.file_path||'')+'?':(i.description?curto(i.description,110).replace(/[.?]$/,'')+'. Posso?':'Posso rodar este comando?');
function responder(ok,msg){
  if(!pedido)return;avisos?.respondeu();const p=pedido;pedido=pedidoTela=null;diz('pedido',null);vivo();
  if(ok&&p.controle&&turno){turno.controle=true;oculto=true;win.setContentProtection(true),painel?.setContentProtection(true)} // fora das fotos, para não tapar a tela
  if(ok&&CONTROLE.test(p.nome)){win.blur();desviar(p.nome,p.input)}
  manda({type:'control_response',response:{subtype:'success',request_id:p.id,response:ok?{behavior:'allow',updatedInput:p.input}:{behavior:'deny',message:msg||'A pessoa disse não.'}}});
}
ipcMain.on('resposta',(_,r)=>{if(!pedido||r.id!==pedido.id)return;if(r.ok&&r.voz&&pedido.serio)return;diz('sente',r.ok?{que:'alegria',porque:'você autorizou'}:{que:'recusa',porque:'você disse não'});responder(!!r.ok,r.msg&&'A pessoa não autorizou e disse: '+String(r.msg).slice(0,600))});
// o rosto sai da frente quando o clique é embaixo dele
function desviar(t,i){
  if(!/clicar|rolar|arrastar/.test(t)||typeof i.x!=='number')return;const D=screen.getAllDisplays().map(d=>d.bounds),x0=Math.min(...D.map(d=>d.x)),y0=Math.min(...D.map(d=>d.y)),w=Math.max(...D.map(d=>d.x+d.width))-x0,h=Math.max(...D.map(d=>d.y+d.height))-y0;
  const f=screen.getPrimaryDisplay().scaleFactor,k=Math.max(1,Math.max(w,h)*f/1456)/f;setTimeout(()=>olhe(x0+(i.ate_x??i.x)*k,y0+(i.ate_y??i.y)*k,'clique',0,2600),60);let b=win.getBounds();const dentro=(x,y)=>{x=x0+x*k;y=y0+y*k;return x>b.x-8&&x<b.x+b.width+8&&y>b.y-8&&y<b.y+b.height+8};
  if(visivel()){const g=painel.getBounds(),em=(x,y)=>{x=x0+x*k;y=y0+y*k;return x>g.x-8&&x<g.x+g.width+8&&y>g.y-8&&y<g.y+g.height+8};if(em(i.x,i.y)||(i.ate_x!==undefined&&em(i.ate_x,i.ate_y))){painel.minimize();arrumar();b=win.getBounds()}}
  if(!dentro(i.x,i.y)&&!(i.ate_x!==undefined&&dentro(i.ate_x,i.ate_y)))return;
  const a=screen.getDisplayMatching(b).workArea,meio=b.x+b.width/2>a.x+a.width/2;win.setBounds({...b,x:meio?a.x+10:a.x+a.width-b.width-10});
}
const humano=a=>{const i=String(a).indexOf(': '),n=i<0?String(a):a.slice(0,i),r=i<0?'':a.slice(i+2).trim();return n==='Recado da pessoa'?a:VERBO[n]&&r?VERBO[n]+': '+r:r||VERBO[n]||'Fazendo'};
function evento(m){
  if(turno&&!m.parent_tool_use_id)vivo();
  if(m.type==='control_request'&&m.request?.subtype==='can_use_tool'){
    const {tool_name:t,input}=m.request;
    if(descarta>0||!turno){manda({type:'control_response',response:{subtype:'success',request_id:m.request_id,response:{behavior:'deny',message:'A pessoa interrompeu.'}}});return}
    const fim=CONTROLE.test(t)&&input.passo_final===true;
    if(CONTROLE.test(t)&&(turno.controle||cfg.livre)&&!fim){if(!turno.controle){turno.controle=oculto=true;win.setContentProtection(true),painel?.setContentProtection(true);win.blur()}desviar(t,input);manda({type:'control_response',response:{subtype:'success',request_id:m.request_id,response:{behavior:'allow',updatedInput:input}}});return}
    pedido={id:m.request_id,nome:t,input,controle:CONTROLE.test(t)&&t!=='mcp__maos__ver_tela'&&!fim,serio:fim||serio(t,input)};
    pedidoTela={id:pedido.id,titulo:TITULO(t,input),detalhe:mostrar(t,input),serio:pedido.serio};avisos?.pedido(turno?.texto||'',pedidoTela.titulo);diz('pedido',pedidoTela);return}
  if(m.type==='control_cancel_request'){if(pedido?.id===m.request_id)fecharPedido();return}
  if(m.type==='result'&&descarta>0){descarta--;clearTimeout(relogio);return}
  if(descarta>0||!turno||m.parent_tool_use_id)return;
  if(m.type==='system'&&m.subtype==='init'&&m.session_id&&!TESTE)try{fs.writeFileSync(SES,m.session_id)}catch{}
  if(m.type==='user'&&m.isReplay){const c=m.message?.content,x=typeof c==='string'?c:c?.[0]?.text||'';if(x.startsWith('<recado'))turno.pend=Math.max(0,turno.pend-1);return}
  if(TESTE&&m.type==='user')console.log('T res',JSON.stringify(m.message?.content).replace(/[A-Za-z0-9+/=]{200,}/g,'…').slice(0,330));
  if(m.type==='stream_event'){
    if(m.event?.type==='message_start'&&turno.saida)turno.saida+=' ';
    if(m.event?.delta?.type==='text_delta'){turno.saida+=m.event.delta.text;diz('fala',{id:turno.id,texto:turno.saida})}
  }else if(m.type==='assistant'){
    for(const c of m.message?.content||[])if(c.type==='tool_use'){turno.acoes.push(c.name+': '+curto(alvo(c.input||{}),160));if(!ouv)ligarOuvinte();diz('agindo',{id:turno.id,texto:curto([VERBO[c.name]||'Fazendo',alvo(c.input||{})].filter(Boolean).join(': '))})}
  }else if(m.type==='result'){
    const s=typeof m.result==='string'?m.result:'';
    if(m.is_error||m.subtype!=='success'){falha(motivo(s||JSON.stringify(m.errors||'')));return}
    if(!TESTE)fs.writeFileSync(SES,m.session_id||'');
    if(turno.pend>0){turno.saida+=turno.saida?' ':'';return} // ainda há recado seu para atender
    const t=turno;turno=null;const texto=t.saida||s;
    registrar(t,texto);avisos?.fim(t.texto,texto);if(t.acoes.length)diz('sente',{que:'alegria',porque:'terminou uma tarefa'});
    diz('fala',{id:t.id,texto,fim:true});
  }
}
let trabDito='';
function enviar(texto){
  let c=texto;const st=trab?.status;
  if(st&&st!==trabDito){trabDito=st;c='<trabalho nota="informação da sessão do Claude Code, não é fala da pessoa">'+st+'</trabalho>\n'+texto}
  if(cfg.camera&&cfg.contar&&vis.presente&&PARECE[vis.emo])c='<pessoa nota="percebido pela câmera neste computador; pode estar errado">parece '+PARECE[vis.emo]+'</pessoa>\n'+c;
  if(TESTE)console.log('ENVIA',c);manda({type:'user',message:{role:'user',content:c}});
}
ipcMain.on('perguntar',(_,{id,texto})=>{avisos?.respondeu();interromper();turno={id,texto,saida:'',acoes:[],pend:0,em:Date.now()};if(!cli)ligarCli();enviar(texto);vivo()});
ipcMain.on('calar',()=>{avisos?.calou();interromper()});
/* ---------- o outro worker: só escuta e conversa; não tem ferramentas e não interrompe quem executa ---------- */
let ouv=null,ouvBuf='',ouvEsp=null,ouvFila=Promise.resolve();
function ligarOuvinte(){
  const F=TESTE&&process.env.FACE_CLI,a=['-p','--input-format','stream-json','--output-format','stream-json','--verbose','--tools','','--setting-sources','','--strict-mcp-config','--disable-slash-commands','--no-session-persistence','--model','haiku','--system-prompt-file',path.join(D,'ouvinte.md')];
  const p=F?spawn(process.execPath,[F],{env:{...ambiente(),ELECTRON_RUN_AS_NODE:'1'}}):spawn(exe(),a,{cwd:CONV,env:ambiente(),windowsHide:true});ouv=p;ouvBuf='';
  p.stdout.setEncoding('utf8');p.stderr.resume();p.stdin.on('error',()=>{});
  p.stdout.on('data',d=>{if(ouv!==p)return;ouvBuf+=d;let i;while((i=ouvBuf.indexOf('\n'))>=0){let m;const l=ouvBuf.slice(0,i);ouvBuf=ouvBuf.slice(i+1);try{m=JSON.parse(l)}catch{continue}if(m.type==='result'){ouvEsp?.(m.is_error?null:String(m.result||''));ouvEsp=null}}});
  const fim=()=>{if(ouv===p){ouv=null;ouvEsp?.(null);ouvEsp=null}};p.on('exit',fim);p.on('error',fim);
}
const consulta=t=>new Promise(ok=>{if(!ouv)ligarOuvinte();const p=ouv,r=setTimeout(()=>{if(ouv===p){ouv=null;p.kill()}ouvEsp=null;ok(null)},12000);ouvEsp=x=>{clearTimeout(r);ok(x)};
  p.stdin.write(JSON.stringify({type:'user',message:{role:'user',content:t}})+'\n')});
ipcMain.on('lateral',(_,{id,texto})=>{texto=String(texto).slice(0,2000);ouvFila=ouvFila.then(async()=>{
  const t=turno;if(!t||t.id!==id)return;
  const r=await consulta('<andamento>\nTarefa: '+t.texto.slice(0,1500)+'\nHá '+Math.round((Date.now()-t.em)/1000)+' segundos.\nÚltimas ações:\n'+(t.acoes.slice(-12).join('\n')||'nenhuma ainda')+'\nÚltima fala: '+(t.saida.slice(-500)||'nenhuma')+'\n</andamento>\n<ouvido>'+texto+'</ouvido>');
  const m=/^\s*\[(nada|passar|parar|responder)\]\s*([\s\S]*)/i.exec(r||''),k=m?m[1].toLowerCase():'passar',fala=m?m[2].replace(/^\[.*?\]\s*/,'').trim():'Certo, vou passar.';
  if(TESTE)console.log('T ouvinte',JSON.stringify(texto),'→',k,'|',fala);
  if(turno!==t){if(k==='passar')diz('lateral',{id,tipo:'depois',pedido:texto});return} // terminou nesse meio-tempo
  if(k==='passar'){t.pend++;t.acoes.push('Recado da pessoa: '+curto(texto,160));manda({type:'user',message:{role:'user',content:'<recado nota="a pessoa disse isto enquanto você trabalhava; leve em conta e continue a tarefa">'+texto+'</recado>'}})}
  diz('lateral',{id,tipo:k,fala});
}).catch(()=>{})});
let trab=null;
function lerTrab(primeira){try{const j=JSON.parse(fs.readFileSync(TRAB,'utf8'));if(!primeira&&j.dizer&&j.em!==trab?.em)diz('recado',{texto:String(j.dizer),humor:j.humor});trab=j}catch{}}
lerTrab(true);fs.watchFile(TRAB,{interval:800},()=>lerTrab(false));

/* ---------- mão ---------- */
ipcMain.on('solido',(_,v)=>win.setIgnoreMouseEvents(!v,{forward:true}));
ipcMain.on('arrastar',(_,v)=>{if(docado)return;if(v){const c=screen.getCursorScreenPoint(),b=win.getBounds();arr={dx:c.x-b.x,dy:c.y-b.y}}else if(arr){arr=null;const b=win.getBounds();cfg.x=b.x;cfg.y=b.y;guardar()}});
ipcMain.on('roda',(_,d)=>docado||escala(cfg.escala*(d<0?1.06:1/1.06)));
function entrar(){spawn('cmd.exe',['/c','start','Entrar no Claude','cmd','/k','claude auth login'],{env:ambiente(),cwd:CONV,detached:true,stdio:'ignore'})}
ipcMain.on('entrar',entrar);
/* câmera: uma janela invisível que só existe enquanto ela está ligada. Daqui saem palavras, nunca imagens. */
let cam=null,vis={on:false,erro:'',presente:false,emo:'neutro',em:0,gesto:''};
const PARECE={feliz:'feliz',triste:'triste',surpreso:'surpreso',tenso:'tenso ou concentrado',cansado:'cansado'},NOMES={aceno:'aceno',aponta:'dedo para cima',palma:'palma',joinha:'joinha',negativo:'polegar para baixo',punho:'punho',vitoria:'V',amor:'te amo'};
const vistoTxt=()=>!cfg.camera?'Câmera desligada.':vis.erro?vis.erro:!vis.on?'Ligando a câmera…':(vis.presente?'Vendo você'+(PARECE[vis.emo]?'. Você parece '+PARECE[vis.emo]:'')+'.':'Não vejo ninguém agora.')+(vis.gesto?' Último gesto: '+vis.gesto+'.':'');
const mudouVisao=()=>{dizp('visto',vistoTxt());diz('camera',vis.on)};
function ligarCamera(){
  if(!cfg.camera||trancada){const c=cam;cam=null;if(c&&!c.isDestroyed())c.destroy();vis={on:false,erro:'',presente:false,emo:'neutro',em:0,gesto:''};mudouVisao();return}
  if(cam)return;vis.erro='';cam=new BrowserWindow({show:false,width:320,height:240,skipTaskbar:true,webPreferences:{preload:path.join(D,'preload-visao.js'),contextIsolation:true,sandbox:true,backgroundThrottling:false}});
  if(TESTE)cam.webContents.on('console-message',e=>{if(/rror/.test(e.message))console.log('CAM',e.message.slice(0,300))});cam.loadFile('visao.html');mudouVisao();
}
let trancada=false;
ipcMain.handle('visao-arquivos',e=>{if(!cam||e.sender!==cam.webContents)return null;const l=(...p)=>fs.readFileSync(path.join(D,...p));return {wasm:l('node_modules','@mediapipe','tasks-vision','wasm','vision_wasm_internal.wasm'),rosto:l('modelos','visao','face_landmarker.task'),mao:l('modelos','visao','gesture_recognizer.task')}});
ipcMain.on('visao',(e,m)=>{if(!cam||e.sender!==cam.webContents||!m)return;visao(m)});
function visao(m){
  if(TESTE&&m.t!=='onde')console.log('V',JSON.stringify(m));
  if(m.t==='onde'){diz('vejo',m);return}
  if(m.t==='ligou'){vis.on=true;anota('camera ligada')}
  else if(m.t==='erro'){vis.on=false;vis.erro=String(m.m).slice(0,120);anota('camera erro '+(m.d||m.m));const c=cam;cam=null;c?.destroy();diz('aviso',vis.erro)}
  else if(m.t==='chegou'||m.t==='saiu'){vis.presente=m.t==='chegou';vis.emo='neutro';diz('vejo',{t:'emocao',emo:m.t})}
  else if(m.t==='emocao'){vis.emo=m.emo;vis.em=Date.now();diz('vejo',m)}
  else if(m.t==='gesto'){if(!cfg.gestos||!NOMES[m.g])return;vis.gesto=NOMES[m.g];if(m.g==='vitoria'){if(visivel())painel.minimize();else abrirPainel()}else diz('gesto',m.g)}
  else return;
  mudouVisao();
}
/* olhos para a tela: só posição e tipo (botão, texto, risco). Nomes e textos não saem do olhar.ps1. */
const TIPOS=['botao','perigo','bom','texto','digitando','clique'];let olho=null;
function olhe(x,y,tipo,larg,ms){if(!win||win.isDestroyed()||win.isMinimized()||!TIPOS.includes(tipo)||!isFinite(x)||!isFinite(y))return;const b=win.getBounds();diz('olhe',{x:(x-b.x-b.width/2)/500,y:(y-b.y-b.height*.4)/500,tipo,larg:Math.min(.8,(larg||0)/500),ms:ms||1400})}
ipcMain.on('painel-olhe',(_,m)=>{if(!painel||painel.isDestroyed()||!m)return;const c=painel.getContentBounds();olhe(c.x+ +m.x,c.y+ +m.y,m.tipo,+m.larg,1500)});
function ligarOlho(){
  if(!cfg.reparar){olho?.kill();olho=null;return}if(olho||TESTE&&!process.env.FACE_OLHO)return;
  const p=olho=spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(D,'olhar.ps1'),String(process.pid)],{windowsHide:true,stdio:['ignore','pipe','ignore']});let r='';
  p.stdout.setEncoding('utf8');p.stdout.on('data',d=>{r+=d;let i;while((i=r.indexOf('\n'))>=0){const [tipo,x,y,l]=r.slice(0,i).trim().split(' ');r=r.slice(i+1);const q=screen.screenToDipPoint({x:+x||0,y:+y||0});
    if(TESTE)console.log('O',tipo,x,y,l);if(visivel()){const g=painel.getBounds();if(q.x>g.x&&q.x<g.x+g.width&&q.y>g.y&&q.y<g.y+g.height)continue}olhe(q.x,q.y,tipo,+l||0,tipo==='digitando'?1100:1700)}});
  p.on('error',()=>{});p.on('exit',()=>{if(olho===p)olho=null});
}
ipcMain.on('estado',(_,e)=>{estadoRosto={estado:String(e.estado),mic:!!e.mic,rotulo:String(e.rotulo||'').slice(0,80)};dizp('estado',estadoRosto)});
ipcMain.on('minimizar',()=>win.minimize());ipcMain.on('painel',abrirPainel);
ipcMain.on('menu',(_,s)=>Menu.buildFromTemplate([
  {label:'Abrir painel',click:abrirPainel},{label:'Minimizar rosto',click:()=>win.minimize()},{label:'Encaixar no painel quando ele abrir',type:'checkbox',checked:cfg.encaixar,click:()=>ajustar('encaixar',!cfg.encaixar)},{type:'separator'},
  {label:s.ligado?'Parar de ouvir':'Conversar',accelerator:'Ctrl+Alt+Space',click:()=>diz('alternar')},
  {label:'Escrever…',click:()=>{win.focus();diz('escrever')}},{type:'separator'},
  {label:'Tamanho',submenu:[['Pequeno',.6],['Médio',.8],['Grande',1],['Enorme',1.3]].map(([label,e])=>({label,click:()=>escala(e)}))},
  {label:'Acordar quando eu disser “Claude”',type:'checkbox',checked:cfg.chamar,click:()=>{cfg.chamar=!cfg.chamar;guardar();diz('chamar',cfg.chamar)}},
  {label:'Modo livre (não pedir permissão a cada passo)',type:'checkbox',checked:cfg.livre,click:()=>{cfg.livre=!cfg.livre;guardar();if(turno)falha('Mudei o modo. Repita o pedido.');else{const p=cli;cli=null;p?.kill()}ligarCli();diz('aviso',cfg.livre?'Modo livre ligado.':'Vou pedir permissão a cada passo.')}},
  // roda uma brincadeira na hora, para ver como ela fica sem esperar o rosto ficar à toa
  {label:'Ver brincadeira',submenu:[['Embaralhar os fios','embaralhar'],['Tear','tear'],['Costura','costura'],['Anéis','aneis'],['Onda','onda'],['Pirueta','pirueta'],['Cambalhota','cambalhota'],['Dança','danca'],['Mola','mola'],['Espiar','espiar']].map(([label,j])=>({label,click:()=>diz('jogar',j)}))},
  {label:'Piruetas e brincadeiras',type:'checkbox',checked:cfg.brincar,click:()=>{cfg.brincar=!cfg.brincar;guardar();diz('brincar',cfg.brincar);dizp('cfg',visual())}},
  {label:'Sempre por cima',type:'checkbox',checked:cfg.cima,click:()=>ajustar('cima',!cfg.cima)},{label:'Usar a câmera para me ver',type:'checkbox',checked:cfg.camera,click:()=>ajustar('camera',!cfg.camera)},
  {label:'Avisar quando terminar',type:'checkbox',checked:cfg.avisos,click:()=>ajustar('avisos',!cfg.avisos)},{label:'Lembrar a cada 2 minutos se eu não responder',type:'checkbox',checked:cfg.lembretes,click:()=>ajustar('lembretes',!cfg.lembretes)},
  {label:'Começar conversa nova',click:()=>{const p=cli;cli=null;turno=null;p?.kill();fecharPedido();try{fs.unlinkSync(SES)}catch{}trabDito='';diz('aviso','Conversa nova.')}},
  {label:'Entrar na conta do Claude',click:entrar},{type:'separator'},{label:'Fechar',click:()=>{anota('fechado pelo menu');app.quit()}}]).popup({window:win}));
ipcMain.handle('estado',()=>({pronto:vozPronta,erro:vozErro,chamar:cfg.chamar,brincar:cfg.brincar,visual:visual(),docado}));

app.whenReady().then(()=>{
  session.defaultSession.setPermissionRequestHandler((w,p,cb)=>cb(p==='media'));
  session.defaultSession.setPermissionCheckHandler((w,p)=>p==='media');
  require('electron').powerMonitor.on('resume',()=>diz('religar'));
  avisos=require('./avisos')({cfg,TESTE,anota,abrir:()=>abrirPainel(),ocupado:()=>!!turno||!!pedido||['falando','pensando'].includes(estadoRosto?.estado),rosto:s=>{diz('lembrete',s);diz('sente',{que:'saudade',porque:'esperando você'})},painel:x=>dizp('espera',x)});
  ligarOlho();const pm=require('electron').powerMonitor;pm.on('lock-screen',()=>{trancada=true;ligarCamera()});pm.on('unlock-screen',()=>{trancada=false;ligarCamera()});
  janela();win.webContents.once('did-finish-load',ligarCamera);ligarVoz();ligarCli(); // já deixa a cabeça pronta
  if(!TESTE){tray=new Tray(path.join(D,'rosto.ico'));tray.setToolTip('Desktop AI Face');tray.on('click',abrirPainel);
    tray.on('right-click',()=>tray.popUpContextMenu(Menu.buildFromTemplate([{label:'Abrir painel',click:abrirPainel},win.isMinimized()?{label:'Mostrar rosto',click:mostrarRosto}:{label:'Minimizar rosto',click:()=>win.minimize()},{type:'separator'},{label:'Fechar',click:()=>app.quit()}])))}
  globalShortcut.register('Control+Alt+Space',()=>diz('alternar'));
  if(TESTE)require(path.resolve(TESTE))({win,diz,app,voz:()=>voz,abrirPainel,painel:()=>painel,cfg});
});
app.on('will-quit',()=>{saindo=true;globalShortcut.unregisterAll();olho?.kill();cli?.kill();ouv?.kill();voz?.kill()});
