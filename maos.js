// As mãos: servidor MCP pequeno (stdio). Só o que é seguro fazer sem perguntar, mais a foto da tela (que pede permissão).
const {execFile,spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const ps=(cmd,env={})=>new Promise((ok,no)=>execFile('powershell.exe',['-NoProfile','-NonInteractive','-Command','[Console]::OutputEncoding=[Text.Encoding]::UTF8;$ErrorActionPreference="Stop";'+cmd],{env:{...process.env,...env},windowsHide:true,timeout:20000,maxBuffer:4e7},(e,o,r)=>e?no(Error((r||e.message).trim().split('\n')[0].slice(0,300))):ok(o.trim())));
const DOCS=/\.(pdf|docx?|xlsx?|pptx?|odt|ods|txt|md|csv|json|log|png|jpe?g|gif|webp|bmp|mp3|wav|flac|m4a|mp4|mkv|avi|mov|webm|psd|ai|blend)$/i;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const PASTAS={'area de trabalho':'Desktop',desktop:'Desktop',documentos:'MyDocuments',imagens:'MyPictures',musicas:'MyMusic',videos:'MyVideos'};
async function abrir({alvo}){
  alvo=String(alvo||'').trim();if(!alvo)throw Error('Diga o que abrir.');
  const ir=x=>ps('Start-Process -FilePath $env:ALVO',{ALVO:x});
  if(/^https?:\/\//i.test(alvo)){const u=new URL(alvo);if(u.username||u.search.length>300)throw Error('Endereço recusado: use um link sem dados embutidos.');await ir(u.href);return 'Abri '+u.hostname}
  const n=norm(alvo);
  if(PASTAS[n]){await ps('Invoke-Item -LiteralPath ([Environment]::GetFolderPath($env:ALVO))',{ALVO:PASTAS[n]});return 'Abri a pasta '+alvo}
  if(n==='downloads'){await ps('Invoke-Item -LiteralPath $env:ALVO',{ALVO:path.join(os.homedir(),'Downloads')});return 'Abri Downloads'}
  if(/^\\\\/.test(alvo))throw Error('Não abro caminhos de rede por aqui.');
  if(/^[a-z]:[\\/]/i.test(alvo)){
    if(!fs.existsSync(alvo))throw Error('Esse caminho não existe.');
    if(!fs.statSync(alvo).isDirectory()&&!DOCS.test(alvo))throw Error('Por aqui só abro pastas e documentos. Para executar este arquivo, use o PowerShell, que pede confirmação.');
    await ps('Invoke-Item -LiteralPath $env:ALVO',{ALVO:alvo});return 'Abri '+path.basename(alvo)}
  const L=[].concat(JSON.parse(await ps('ConvertTo-Json -Compress @(Get-StartApps | Select-Object Name,AppID)')||'[]')).filter(a=>!/^https?:/i.test(a.AppID));
  const p=a=>{const m=norm(a.Name);return m===n?0:m.startsWith(n+' ')?1:(' '+m+' ').includes(' '+n+' ')?2:m.includes(n)?3:9};
  const C=L.map(a=>[p(a),a]).filter(x=>x[0]<9&&!/uninstall|desinstalar/i.test(x[1].Name)).sort((a,b)=>a[0]-b[0]||a[1].Name.length-b[1].Name.length);
  if(!C.length)throw Error('Não achei esse programa no menu Iniciar.');
  await ps('Start-Process -FilePath ("shell:AppsFolder\\"+$env:ALVO)',{ALVO:C[0][1].AppID});return 'Abri '+C[0][1].Name;
}
const TECLA={tocar_pausar:179,proxima:176,anterior:177,parar:178,mudo:173,aumentar:175,diminuir:174};
async function midia({acao,vezes=1}){const k=TECLA[acao];if(!k)throw Error('Ação desconhecida.');vezes=Math.max(1,Math.min(50,vezes|0));if(k!==174&&k!==175)vezes=1;
  await ps(`$s=New-Object -ComObject WScript.Shell;1..${vezes}|%{$s.SendKeys([string][char]${k})}`);return 'Feito'}
// mouse, teclado e tela: um PowerShell que fica vivo (mouse.ps1)
let mo=null,esp=new Map(),mid=0;
function ligar(){
  const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'mouse.ps1')],{windowsHide:true});let b='';mo=p;
  p.stdout.setEncoding('utf8');p.stderr.resume();p.stdin.on('error',()=>{});
  p.stdout.on('data',d=>{b+=d;let i;while((i=b.indexOf('\n'))>=0){let m;const l=b.slice(0,i);b=b.slice(i+1);try{m=JSON.parse(l)}catch{continue}const e=esp.get(m.id);if(e){esp.delete(m.id);clearTimeout(e.t);m.erro?e.no(Error(m.erro)):e.ok(m)}}});
  const fim=()=>{if(mo===p)mo=null;for(const [k,e] of esp)if(e.p===p){esp.delete(k);clearTimeout(e.t);e.no(Error('O controle do mouse caiu. Tente de novo.'))}};p.on('exit',fim);p.on('error',fim);
}
// se o clique falhou, digitar em seguida cairia no lugar errado
let errou=false,fila=Promise.resolve();
const mao=acao=>(a={})=>{const r=fila.then(async()=>{
  if(errou&&/digitar|tecla/.test(acao))throw Error('O clique anterior falhou, então não digitei. Veja a janela de novo e clique no lugar certo antes.');
  try{const x=await cru(acao,a);if(/^(clicar|elementos|tela)$/.test(acao))errou=false;return x}catch(e){if(acao==='clicar')errou=true;throw e}});fila=r.catch(()=>{});return r};
const cru=(acao,a)=>new Promise((ok,no)=>{if(!mo)ligar();const p=mo,id=++mid;esp.set(id,{ok:r=>ok(r.b64?r:r.texto),no,p,t:setTimeout(()=>{esp.delete(id);p.kill();no(Error('Demorou demais. Tente de outro jeito.'))},25000)});p.stdin.write(JSON.stringify({...a,acao,id})+'\n')});
process.on('exit',()=>mo?.kill());
const EF={type:'string',description:'com passo_final: o que este passo faz, em português simples, citando o botão e em quê'};
const X={type:'integer',description:'pixels, na foto inteira da tela'},FIM={type:'boolean',description:'Verdadeiro só quando esta ação envia, publica, apaga, instala, aceita termos ou dá permissão. Salvar, preencher, navegar, abrir e fechar menus não são passo final. A pessoa confirma com um clique.'};
const F={abrir:[abrir,'Abre algo no computador da pessoa, na hora: um programa pelo nome (ex.: "spotify", "calculadora"), uma pasta ou documento por caminho completo, uma pasta conhecida (downloads, documentos, área de trabalho) ou um site (https://...).',{alvo:{type:'string'}},['alvo']],
  midia:[midia,'Controla música, vídeo e volume. Cada passo de volume muda 2 por cento.',{acao:{type:'string',enum:Object.keys(TECLA)},vezes:{type:'integer',description:'passos de volume'}},['acao']],
  controlar:[async()=>'Liberado até o fim deste pedido. Comece por ver_tela ou ver_elementos.','Pede à pessoa, uma vez por pedido, para usar mouse e teclado e ver a tela. Chame antes de clicar, digitar ou rolar.',{tarefa:{type:'string',description:'em português simples, o que você vai fazer e em qual programa'}},['tarefa']],
  ver_tela:[mao('tela'),'Foto da tela, para ver o que a pessoa está vendo ou conferir um resultado. As coordenadas da foto inteira são as usadas em clicar, arrastar e rolar. Para ler algo pequeno, passe x, y, largura e altura de um pedaço: ele vem ampliado, mas as coordenadas de clique continuam sendo as da foto inteira.',{x:X,y:X,largura:X,altura:X},[]],
  ver_elementos:[mao('elementos'),'Lista botões, campos, links e itens da janela da frente, com nome e posição prontos para clicar. Mais rápido e exato que a foto; se vier vazio, use ver_tela.',{busca:{type:'string',description:'filtra pelo nome'}},[]],
  clicar:[mao('clicar'),'Clica num ponto.',{x:X,y:X,botao:{type:'string',enum:['esquerdo','direito']},duplo:{type:'boolean'},passo_final:FIM,efeito:EF},['x','y']],
  digitar:[mao('digitar'),'Digita no campo que está com o foco; clique nele antes.',{texto:{type:'string'},passo_final:FIM,efeito:EF},['texto']],
  tecla:[mao('tecla'),'Aperta uma tecla ou combinação: enter, esc, tab, espaco, backspace, delete, home, end, pageup, pagedown, cima, baixo, esquerda, direita, f1 a f12, letras e números, com ctrl, shift, alt. Ex.: ctrl+a.',{teclas:{type:'string'},passo_final:FIM,efeito:EF},['teclas']],
  rolar:[mao('rolar'),'Rola a página ou lista que está sob o ponto.',{x:X,y:X,direcao:{type:'string',enum:['baixo','cima','esquerda','direita']},passos:{type:'integer',description:'1 a 30'}},['x','y','direcao','passos']],
  arrastar:[mao('arrastar'),'Arrasta de um ponto a outro.',{x:X,y:X,ate_x:X,ate_y:X},['x','y','ate_x','ate_y']]};
const sai=o=>process.stdout.write(JSON.stringify({jsonrpc:'2.0',...o})+'\n');let buf='';
process.stdin.setEncoding('utf8');process.stdin.on('end',()=>process.exit());
process.stdin.on('data',async d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){let m;const l=buf.slice(0,i);buf=buf.slice(i+1);try{m=JSON.parse(l)}catch{continue}tratar(m)}});
async function tratar(m){
  if(m.id===undefined)return;
  if(m.method==='initialize')return sai({id:m.id,result:{protocolVersion:m.params?.protocolVersion||'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'maos',version:'1.0.0'}}});
  if(m.method==='ping')return sai({id:m.id,result:{}});
  if(m.method==='tools/list')return sai({id:m.id,result:{tools:Object.entries(F).map(([name,[,description,properties,required]])=>({name,description,inputSchema:{type:'object',properties,required}}))}});
  if(m.method==='tools/call'){const f=Object.hasOwn(F,m.params.name)&&F[m.params.name];
    try{if(!f)throw Error('Ferramenta desconhecida');const r=await f[0](m.params.arguments||{});return sai({id:m.id,result:{content:[r.b64?{type:'image',data:r.b64,mimeType:'image/png'}:{type:'text',text:r}]}})}
    catch(e){return sai({id:m.id,result:{isError:true,content:[{type:'text',text:e.message}]}})}}
  sai({id:m.id,error:{code:-32601,message:'?'}});
}
