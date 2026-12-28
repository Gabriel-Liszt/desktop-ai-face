// Baixa os modelos de voz, escuta e visão (cerca de 570 MB). Rode uma vez depois de "npm install".
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {createHash} from 'node:crypto';import {Readable} from 'node:stream';import {pipeline} from 'node:stream/promises';import {fileURLToPath} from 'node:url';
const M=path.resolve(process.env.MODELOS||path.join(path.dirname(fileURLToPath(import.meta.url)),'..','modelos')),
 K=process.env.BASE_SHERPA||'https://github.com/k2-fsa/sherpa-onnx/releases/download',G=process.env.BASE_VISAO||'https://storage.googleapis.com/mediapipe-models';
const ITENS=[
 {nome:'detector de fala',url:K+'/asr-models/silero_vad.onnx',para:'silero_vad.onnx'},
 {nome:'voz em português',url:K+'/tts-models/vits-piper-pt_BR-faber-medium.tar.bz2',pasta:'voz',prova:'pt_BR-faber-medium.onnx'},
 {nome:'reconhecimento de fala',url:K+'/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2',pasta:'ouvido',prova:'encoder.int8.weights'},
 {nome:'expressões do rosto',url:G+'/face_landmarker/face_landmarker/float16/1/face_landmarker.task',para:'visao/face_landmarker.task',sha:'64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff'},
 {nome:'gestos das mãos',url:G+'/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',para:'visao/gesture_recognizer.task',sha:'97952348cf6a6a4915c2ea1496b4b37ebabc50cbbf80571435643c455f2b0482'}];
async function baixa(url,para){const r=await fetch(url);if(!r.ok)throw Error(url+' respondeu '+r.status);fs.mkdirSync(path.dirname(para),{recursive:true});await pipeline(Readable.fromWeb(r.body),fs.createWriteStream(para+'.parte'));
  const t=+r.headers.get('content-length');if(t&&fs.statSync(para+'.parte').size!==t)throw Error('download incompleto: '+url);fs.renameSync(para+'.parte',para)}
for(const i of ITENS){
  const alvo=path.join(M,i.para||path.join(i.pasta,i.prova));if(fs.existsSync(alvo)){console.log('já existe:',i.nome);continue}
  console.log('baixando:',i.nome);
  if(i.para){await baixa(i.url,alvo);if(i.sha&&createHash('sha256').update(fs.readFileSync(alvo)).digest('hex')!==i.sha){fs.unlinkSync(alvo);throw Error('arquivo diferente do esperado: '+i.nome)}continue}
  const tmp=path.join(M,'tmp-'+i.pasta);fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});await baixa(i.url,path.join(tmp,'a.tar.bz2'));
  const tar=process.platform==='win32'?path.join(process.env.SystemRoot,'System32','tar.exe'):'tar',r=spawnSync(tar,['-xf','a.tar.bz2'],{cwd:tmp,stdio:'inherit'});if(r.status!==0)throw Error('não consegui extrair '+i.nome);
  const d=fs.readdirSync(tmp,{withFileTypes:true}).find(x=>x.isDirectory());if(!d||!fs.existsSync(path.join(tmp,d.name,i.prova)))throw Error('conteúdo inesperado em '+i.nome);
  fs.rmSync(path.join(M,i.pasta),{recursive:true,force:true});fs.renameSync(path.join(tmp,d.name),path.join(M,i.pasta));fs.rmSync(tmp,{recursive:true,force:true});
}
// vocabulário que ajuda a reconhecer o nome "Claude"
const O=path.join(M,'ouvido'),T=fs.readFileSync(path.join(O,'tokens.txt'),'utf8').split('\n').filter(Boolean).map(l=>{const i=l.lastIndexOf(' ');return [l.slice(0,i),+l.slice(i+1)]});
fs.writeFileSync(path.join(O,'bpe.vocab'),T.filter(t=>t[0]!=='<blk>').map(t=>t[0]+'\t'+(t[0].startsWith('<')?0:-t[1])).join('\n')+'\n');
fs.writeFileSync(path.join(O,'nomes.txt'),'Claude\nClaude,\nEi, Claude\n');
console.log('Pronto. Agora: npm start');
