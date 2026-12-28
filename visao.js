// A câmera vive só nesta janela invisível. As imagens são analisadas aqui, na memória, e nunca são gravadas nem enviadas.
import {FaceLandmarker,GestureRecognizer} from './node_modules/@mediapipe/tasks-vision/vision_bundle.mjs';
import {criarPercepcao} from './percepcao.js';
const diz=m=>window.pv.envia(m);let onde=0;
const P=criarPercepcao(m=>{if(m.t==='onde'){if(performance.now()-onde<180)return;onde=performance.now()}diz(m)});
(async()=>{
  const {wasm,rosto,mao}=await pv.arquivos();
  const F={wasmLoaderPath:new URL('./node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js',location.href).href,wasmBinaryPath:URL.createObjectURL(new Blob([wasm],{type:'application/wasm'}))};
  const fl=await FaceLandmarker.createFromOptions(F,{baseOptions:{modelAssetBuffer:new Uint8Array(rosto),delegate:'CPU'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true});
  const gr=await GestureRecognizer.createFromOptions(F,{baseOptions:{modelAssetBuffer:new Uint8Array(mao),delegate:'CPU'},runningMode:'VIDEO',numHands:1});
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:15,max:30}}})}
  catch(e){diz({t:'erro',m:e.name==='NotAllowedError'?'O Windows não liberou a câmera. Confira em Privacidade, Câmera.':e.name==='NotFoundError'?'Não achei nenhuma câmera.':'A câmera está ocupada em outro programa.'});return}
  const v=document.querySelector('video');v.srcObject=st;await v.play();st.getVideoTracks()[0].onended=()=>diz({t:'erro',m:'Perdi a câmera.'});
  diz({t:'ligou'});let i=0,ult=0,soma=0,q=0;
  (function olha(){
    const a=performance.now(),t=Math.max(ult+1,Math.round(a));ult=t;
    if(v.readyState>=2){
      const G=gr.recognizeForVideo(v,t),g=G.gestures?.[0]?.[0],L=G.landmarks?.[0];P.mao(g?.categoryName,g?.score||0,L?L[9].x:undefined,L?L[9].y:undefined,t);
      if(i++%2===0){const R=fl.detectForVideo(v,t),B=R.faceBlendshapes?.[0]?.categories,l=R.faceLandmarks?.[0];P.rosto(B?Object.fromEntries(B.map(c=>[c.categoryName,c.score])):null,l?l[4].x:.5,l?l[4].y:.5,t)}
      soma+=performance.now()-a;if(++q===40){diz({t:'ritmo',ms:Math.round(soma/q)});soma=q=0}
    }
    setTimeout(olha,Math.max(30,125-(performance.now()-a)));
  })();
})().catch(e=>diz({t:'erro',m:'A visão falhou ao abrir.',d:String(e&&e.message||e).slice(0,300)}));
