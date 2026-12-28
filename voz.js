// Ouvido (silero + parakeet) e voz (piper), tudo local.
const path=require('path'),M=path.join(__dirname,'modelos');
let atento,vigia=true,vad,rec,tts,falando=false,resto=new Float32Array(0);
// Guarda os últimos 30 s só na memória, para devolver o comecinho da fala que o detector corta.
const HZ=16000,ANEL=new Float32Array(HZ*30);let lido=0;
function trecho(ini,n,ate){if(ate)n=lido-ini;const a=Math.max(0,lido-ANEL.length+1,ini-HZ*.4|0),b=Math.min(lido,ini+n+(HZ*.15|0)),z=HZ*.25|0,o=new Float32Array(z*2+Math.max(0,b-a));for(let i=a;i<b;i++)o[z+i-a]=ANEL[i%ANEL.length];return o}
try{
  const s=require('sherpa-onnx-node'),P=path.join(M,'ouvido'),V=path.join(M,'voz');
  vad=new s.Vad({sileroVad:{model:path.join(M,'silero_vad.onnx'),threshold:.5,minSpeechDuration:.2,minSilenceDuration:.85,maxSpeechDuration:25,windowSize:512},sampleRate:16000,numThreads:1,debug:false},60);
  const R={featConfig:{sampleRate:16000,featureDim:80},modelConfig:{transducer:{encoder:path.join(P,'encoder.int8.onnx'),decoder:path.join(P,'decoder.int8.onnx'),joiner:path.join(P,'joiner.int8.onnx')},tokens:path.join(P,'tokens.txt'),numThreads:4,provider:'cpu',modelType:'nemo_transducer',debug:false}};
  rec=new s.OfflineRecognizer(R); // neutro: transcreve a conversa
  // atento: favorece "Claude"; só decide se fui chamado
  atento=new s.OfflineRecognizer({...R,modelConfig:{...R.modelConfig,modelingUnit:'bpe',bpeVocab:path.join(P,'bpe.vocab')},decodingMethod:'modified_beam_search',maxActivePaths:4,hotwordsFile:path.join(P,'nomes.txt'),hotwordsScore:4});
  tts=new s.OfflineTts({model:{vits:{model:path.join(V,'pt_BR-faber-medium.onnx'),tokens:path.join(V,'tokens.txt'),dataDir:path.join(V,'espeak-ng-data')},numThreads:4,provider:'cpu',debug:false},maxNumSentences:1});
  process.send({t:'pronto'});
}catch(e){process.send({t:'erro',e:String(e.message||e).slice(0,200)})}
const nota=s=>process.send({t:'diario',s});let pico=0,quadros=0;
const ler=(r,f)=>{const st=r.createStream();st.acceptWaveform({sampleRate:16000,samples:f});r.decode(st);return r.getResult(st).text.trim()};
const {decidir,apos}=require('./chamado.js');
// Escuta corrida: com som de fundo o silêncio não chega, então confere a cada segundo de fala.
// Janela curta: numa longa, o nome se perde no meio da conversa alheia.
let desde=0,ultimo=0,antes=null,igual=0,chamada=null; // chamada: {ini, resto}
const limpo=t=>t.toLowerCase().replace(/[^\p{L}\d ]/gu,'').replace(/\s+/g,' ').trim();
function limpar(){vad.reset();while(!vad.isEmpty())vad.pop();resto=new Float32Array(0);falando=false;lido=0;ANEL.fill(0);desde=ultimo=0;antes=null;igual=0;chamada=null}
function fechar(texto,chamou){limpar();process.send({t:'ouvi',texto,chamou})}
function correr(){
  if(!vigia){ // conversa: a frase parou de crescer?
    const n=ler(rec,trecho(Math.max(desde,lido-25*HZ),0,true)),q=limpo(n);igual=q&&q===antes?igual+1:0;antes=q;
    if(igual>=2)fechar(n,false);return}
  const ini=chamada?chamada.ini:Math.max(1,lido-3.2*HZ|0),r=apos(ler(rec,trecho(ini,0,true)));
  if(!chamada){if(r===null)return;chamada={ini,resto:r};igual=0;nota('chamado no meio da fala');process.send({t:'chamou'});return}
  const a=limpo(chamada.resto),b=r===null?null:limpo(r);
  if(b!==null&&b!==a&&(b.length>a.length||!a)&&b.startsWith(a.split(' ').slice(0,-1).join(' '))&&lido-ini<12*HZ){chamada.resto=r;igual=0;return} // ainda crescendo
  if(b===a)igual++;else if(!a)igual++;else igual=9; // o fundo cobriu: vale o que já entendi
  if(igual>=(a.split(' ').length>1?2:3))fechar(chamada.resto,true);
}
function escutar(f,g){
  if(!vigia){process.send({t:'ouvi',texto:ler(rec,f)});return}
  let p=0;for(const v of f)p=Math.max(p,Math.abs(v));const D='fala '+(f.length/16000-.5).toFixed(1)+'s volume '+p.toFixed(3)+' ';
  const t=ler(atento,f);if(!g&&!/cl[aáo]u?d/i.test(t)){nota(D+'sem nome');return} // não é comigo: morre aqui
  let r=decidir(t,ler(rec,f));if(g&&(r===null||r.length<g.resto.length))r=g.resto;if(r===null){nota(D+'parecido, mas não era chamado');return}
  nota(D+'chamado');process.send({t:'ouvi',texto:r,chamou:true});
}
process.on('disconnect',()=>process.exit());
process.on('message',m=>{
  try{
    if(m.t==='modo'&&vigia!==!!m.vigia){vigia=!!m.vigia;antes=null;igual=0;chamada=null}
    if(m.t==='zerar')limpar();
    if(m.t==='pcm'){
      const a=new Float32Array(resto.length+m.f.length);a.set(resto);a.set(m.f,resto.length);let i=0;
      for(;i+512<=a.length;i+=512){const q=a.slice(i,i+512);for(const v of q)ANEL[lido++%ANEL.length]=v;vad.acceptWaveform(q)}resto=a.slice(i);
      for(const v of m.f)pico=Math.max(pico,Math.abs(v));if(++quadros%470===0){nota('microfone 30s, pico '+pico.toFixed(3));pico=0}
      const d=vad.isDetected();if(d!==falando){falando=d;process.send({t:'detectou',v:d})}
      while(!vad.isEmpty()){const seg=vad.front(false);vad.pop();const g=chamada;chamada=null;desde=0;antes=null;igual=0;escutar(trecho(seg.start,seg.samples.length),g)}
      if(d){if(!desde)desde=Math.max(1,lido-HZ*.6|0);if(lido-ultimo>=HZ*.6){ultimo=lido;correr()}}
    }
    if(m.t==='falar'){const r=tts.generate({text:m.texto,sid:0,speed:1.05,enableExternalBuffer:false});process.send({t:'som',id:m.id,f:Float32Array.from(r.samples),hz:r.sampleRate})}
  }catch(e){if(m.t==='falar')process.send({t:'som',id:m.id,f:null});process.send({t:'falhou',e:String(e.message||e)})}
});
