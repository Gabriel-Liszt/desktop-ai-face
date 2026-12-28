// O rosto: uma cabeça tecida de linhas de escrita. A forma inteira vive no shader.
import * as T from 'three';
import {paleta} from './cores.js';
import {criarVida} from './vida.js';
const FORMA=`
uniform float t,open_,wide,smile,eyeL,eyeR,squint,hear,think,loose,appear,vaga,torce,fiar,bola,ondas,orb,trac,vale,boca,modo,fino,pulso,emb,fuga,falha,gira,abre,eco,erica,focoF;uniform vec3 foco;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float ga(float d,float s){return exp(-d*d/(s*s));}
const vec2 EYE=vec2(.36,.08); const float MY=-.47;
vec3 skull(float th,float ph){
  float y=sin(ph),c=cos(ph),j=smoothstep(.05,-1.,y)*trac;
  return vec3(1.0*c*sin(th)*(1.-.12*j),(1.02+.12*trac)*y,1.0*c*cos(th)*(1.-.04*j));
}
float lid(float dx,float op){float k=1.-dx*dx/(.255*.255);return k>0.?op*.215*pow(k,.62):0.;}
vec3 face(float th,float ph,float abre){
  float f=smoothstep(.05,.5,cos(th));
  vec3 p=skull(th,ph);float x=p.x,y=p.y;
  // pálpebras: as linhas se afastam para o olho aparecer
  float s=x<0.?-1.:1.,dx=x-s*EYE.x,a=lid(dx,s<0.?eyeL:eyeR)*f*abre*vale,d=y-EYE.y,R=.62;
  if(abs(d)<R){float aa=d<0.?a*(1.-squint*.85):a;y=EYE.y+(d<0.?-1.:1.)*(aa+abs(d)*(1.-aa/R));}
  // boca: sorriso entorta as linhas, a fala as separa
  d=p.y-MY;float mw=.27*wide,k=1.-x*x/(mw*mw);
  float m=k>0.?(.022+open_*.19)*pow(k,.8)*f*abre*boca:0.;
  float sh=boca*smile*(.85*x*x-.03)*ga(d,.24)*f*smoothstep(.62,.3,abs(x));
  if(d>0.&&d<.4)y+=m*.4*(1.-d/.4);
  if(d<=0.)y-=m*(1.-smoothstep(.0,.75,-d)*.75);
  y+=sh;
  float jd=open_*.05*smoothstep(-.5,-1.1,p.y);y-=jd;
  p=skull(th,asin(clamp(y/(1.02+.12*trac),-1.,1.)));p.y=y;
  x=p.x;float z=0.;
  z+=.10*ga(x,.13)*ga(y+.17,.15);
  z-=.05*(ga(x-.36,.25)+ga(x+.36,.25))*ga(y-.08,.22);
  z+=.035*(ga(x-.52,.2)+ga(x+.52,.2))*ga(y+.24,.18);
  z+=.035*ga(y-MY-sh,.14)*ga(x,.26);
  p.z+=z*f*trac;
  return p;
}
// modo 1: núcleo de anéis; modo 2: o rosto surge de linhas de varredura
vec3 forma(float th,float ph,float id){
  if(modo>1.5){
    float x=th/3.14159*1.22,c=cos(ph),k=x/max(c,.001);vec3 p=vec3(x,1.14*sin(ph),0.);
    if(abs(k)<.999){vec3 q=face(asin(k),ph,1.);float m=smoothstep(.999,.80,abs(k));p=vec3(mix(x,q.x,m),mix(p.y,q.y,m),max(0.,q.z)*.62);}
    p.z+=.035*sin(x*7.+id*.8+t*1.3)*smoothstep(.75,1.15,length(p.xy))+open_*.09*sin(x*26.+id+t*13.)*ga(p.y-MY,.22)*ga(p.x,.6);p.z-=.35;return p;}
  float g=floor(id/9.),s=mod(id,9.)-4.,R=.40+.155*g+.006*abs(s);R*=1.+open_*.022*sin(th*(9.+g*3.)+t*(9.+g))+hear*.03+abre*(.03+.035*g);
  vec3 p=vec3(R*cos(th),s*(.021+.004*g),R*sin(th));float a=.38+.30*sin(t*.31+g*1.25)+(mod(g,3.)<1.?1.15:0.),b=g*1.05+t*(.34-.03*g)*(mod(g,2.)<1.?1.:-1.)*(1.+think*2.)+gira*(mod(g,2.)<1.?1.:-1.)*(1.-.12*g);
  p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;p.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xz;return p;
}`;
const PAL=`uniform vec3 CORAL,PEACH,ROSE,PLUM,BEIRA;uniform float neo,holo,arco,vico;
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
vec3 sai(vec3 c){c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,min(1.15,.35+.65*vico))*(.45+.55*vico);return pow(clamp(c,0.,1.),vec3(1./1.12));}`;

export function criar(canvas){
  const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(2,devicePixelRatio*1.25));r.setSize(480,500,false);r.setClearColor(0,0);
  const cena=new T.Scene(),cam=new T.PerspectiveCamera(27,480/500,.1,30);cam.position.set(0,0,6.6);
  const U={t:{value:0}};for(const k of ['open_','wide','smile','eyeL','eyeR','squint','hear','think','loose','appear','flow','vaga','torce','fiar','orb','bola','ondas','emb','fuga','falha','gira','abre','eco','brilho','erica','focoF'])U[k]={value:0};U.bola.value=9;
  U.gaze={value:new T.Vector3(0,0,1)};U.foco={value:new T.Vector3(0,0,1)};U.vico={value:1};for(const k of ['trac','vale','boca','bochecha','modo','neo','holo','arco','luzvoz','pulso'])U[k]={value:0};U.fino={value:1};for(const k of ['CORAL','PEACH','ROSE','PLUM','BEIRA'])U[k]={value:new T.Vector3()};
  const cab=new T.Group();cena.add(cab);

  // fios
  const N=54,M=300,K=7,pos=[],idx=[];
  for(let i=0;i<N;i++){const y=-.992+1.984*(i+.5)/N,ph=Math.asin(y)*.55+y*Math.PI/2*.45;
    for(let j=0;j<=M;j++)for(let k=0;k<K;k++)pos.push(-Math.PI+j/M*Math.PI*2,ph,i+k/K);}
  const at=(i,j,k)=>(i*(M+1)+j)*K+k%K;
  for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(let k=0;k<K;k++)idx.push(at(i,j,k),at(i,j+1,k),at(i,j,k+1),at(i,j,k+1),at(i,j+1,k),at(i,j+1,k+1));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const fios=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,vertexShader:FORMA+`
varying vec3 vN,vV;varying float vTh,vI,vB,vF,vFu,vFo;varying vec2 vB2;
void main(){
  float th=position.x,ph=position.y,id=floor(position.z+.01),al=fract(position.z+.01)*6.28318;
  vec3 p=vec3(0.),a=p,b=p;if(modo>.5){p=forma(th,ph,id);a=forma(th+.012,ph,id)-p;b=modo>1.5?forma(th,ph+.006,id)-p:cross(p,a);}else{p=face(th,ph,1.);a=face(th+.012,ph,1.)-p;b=face(th,ph+.006,1.)-p;}
  vB2=vec2(abs(p.x),p.y);vF=p.z;
  vec3 T1=normalize(a),n=normalize(cross(a,b));if(modo>.5&&modo<1.5)n=normalize(p-T1*dot(p,T1));vec3 B=normalize(cross(n,T1));
  float tras=modo>.5?0.:smoothstep(.15,-.95,cos(th)),q=h1(id);
  // atrás, os fios se soltam
  float onda=.5+.5*sin(th+t*(.3+q*.4)+id*1.7);
  p+=n*tras*(loose*(.03+.62*q*q*q*onda)+think*.10*(.5+.5*sin(th*5.-t*5.+id)));
  p.y+=tras*loose*.10*sin(t*.6+id*.9+th*2.);
  // ouvindo, ondas descem pelo rosto
  p+=n*hear*.035*sin(ph*15.+t*11.);
  // arrepio; e, no orbe, um ponto de atenção que olha e pisca
  p+=n*erica*(.03+.17*step(.62,q)*(.6+.4*sin(th*7.+id)))*(modo>.5?.45:1.);
  vFo=focoF*exp(-(1.-dot(normalize(p),foco))*11.);p+=n*vFo*.10;
  // sem boca, a voz vira pulso
  p+=n*pulso*open_*.10*(.4+.6*sin(ph*9.-t*9.));
  p+=n*think*.012*sin(th*9.+id*2.4-t*6.);
  // à toa: ondinhas passeiam, um calombo desce, anéis se soltam, fios giram
  p+=n*vaga*(.012+.03*tras)*sin(th*3.+id*.55+t*1.5);
  // calombo que desce; na brincadeira "onda", vem um trem de três seguidos
  float ox=ph*.72-bola;p.xz*=1.+.17*(ga(ox,.24)+ondas*(ga(ox-.75,.24)+ga(ox-1.5,.24)));
  float anel=step(abs(mod(id,9.)-4.),.1)*orb;
  p.xz*=1.+anel*(1.40/max(.55,length(p.xz))-1.);
  p.y+=anel*(.10*sin(th*(mod(id,2.)<1.?1.:-1.)+t*1.8+id)-p.y*.25);
  // calmo de propósito: os fios giram quase juntos, sem desmanchar o rosto
  float fz=clamp(fiar*1.35-(id/54.)*.35,0.,1.);fz=fz*fz*(3.-2.*fz);
  float an=fz*6.28318*(mod(id,2.)<1.?1.:-1.)+torce*sin(ph*1.6);
  mat2 G=mat2(cos(an),-sin(an),sin(an),cos(an));p.xz=G*p.xz;n.xz=G*n.xz;B.xz=G*B.xz;
  // embaralhar: como um cadeado de segredo, cada fio gira em volta da cabeça um tanto
  // diferente e depois todos voltam. Só gira, sem mudar de altura: o rosto nunca entorta.
  float par=mod(id,2.)<1.?1.:-1.,ek=clamp(emb*1.5-q*.5,0.,1.);ek=ek*ek*(3.-2.*ek);
  float ae=ek*(h1(id*7.31+2.)-.5)*3.6;
  mat2 Ge=mat2(cos(ae),-sin(ae),sin(ae),cos(ae));p.xz=Ge*p.xz;n.xz=Ge*n.xz;B.xz=Ge*B.xz;
  // entrar e sair: metade abre para fora, metade mergulha, e cada fio se recolhe e volta
  float fk=sin(3.14159*clamp((fuga-q*.6)/.4,0.,1.));fk*=fk;vFu=fk;p.xz*=1.+fk*(par>0.?.16:-.15);
  // falha de sinal do holograma; eco da voz na varredura
  float fb=floor(id/5.),fq=floor(t*9.);p.x+=falha*step(.55,h1(fb+fq*7.))*.22*(h1(fb*3.+fq)-.5);
  float le=length(p.xy-vec2(0.,MY)),ec=eco*sin(le*15.-t*9.)*smoothstep(1.7,.15,le);p.z+=ec*.07;p.y+=ec*.024;
  // nascer: as linhas chegam de longe
  float ap=clamp(appear*1.6-q*.6,0.,1.);ap=1.-pow(1.-ap,3.);
  float gi=(1.-ap)*(2.5*(q-.5)*2.);p.xz=mat2(cos(gi),-sin(gi),sin(gi),cos(gi))*p.xz;p*=1.+(1.-ap)*(.2+q*.5);
  float w=.0212*fino*ap*(1.-.45*tras*min(1.,loose));
  vec3 nn=n*cos(al)+B*sin(al);p+=nn*w+n*.004;
  vN=normalize(normalMatrix*nn);vec4 mv=modelViewMatrix*vec4(p,1.);vV=-mv.xyz;vTh=th;vI=id+.5;vB=tras;
  gl_Position=projectionMatrix*mv;
}`,fragmentShader:PAL+`
uniform float t,flow,think,bochecha,open_,hear,modo,luzvoz;varying vec3 vN,vV;varying float vTh,vI,vB,vF,vFu,vFo;varying vec2 vB2;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  if(vFu>.002){float s=vTh/6.28318+.5;if(mod(floor(vI),2.)<1.)s=1.-s;if(s>1.-vFu)discard;}
  float I=floor(vI);vec3 n=normalize(vN),v=normalize(vV);if(dot(n,v)<0.)n=-n;
  float dif=max(0.,dot(n,normalize(vec3(-.55,.65,.75)))),rim=pow(1.-max(0.,dot(n,v)),2.5);
  float beira=max(0.,dot(n,normalize(vec3(.9,.1,-.25))));
  // palavras correndo pela linha
  float dir=mod(I,2.)<1.?1.:-1.,q=h2(vec2(I,3.)),c=(vTh/6.28318+.5)*22.+dir*(flow*(.6+q))+q*22.;
  float cel=mod(floor(c),22.),pal=h2(vec2(cel,I)),fr=fract(c),vao=smoothstep(0.,.05,fr)*smoothstep(1.,.92,fr);
  float brilho=mix(.84,1.08,pal)*mix(.72,1.,vao);
  vec3 base=mix(CORAL,PEACH,smoothstep(.3,1.05,pal*.35+dif*.75));base=mix(base,ROSE,vB*.6+.2*step(.86,pal));
  vec3 cor=mix(PLUM,base*1.12,smoothstep(-.12,.6,dif))*brilho;
  cor+=BEIRA*beira*.42+PEACH*rim*.10+PEACH*think*.45*step(.8,pal)*vao;
  if(arco>.5){vec3 hh=mix(vec3(1.),hue(I/54.+t*.03),.72);cor*=hh*1.25;}
  float alfa=1.;
  if(neo>.0){
    // metal escuro; a luz corre pelos fios como dados
    vec3 viva=arco>.5?mix(vec3(1.),hue(I/54.+t*.03),.8):CORAL,clara=arco>.5?mix(viva,vec3(1.),.6):PEACH;
    float s1=fract(vTh/6.28318*2.+dir*(t*.05+flow*.35)*(.6+q)+q*7.),rastro=pow(s1,9.)*smoothstep(1.,.985,s1)*step(.30,h2(vec2(I,9.)));
    vec3 m=mix(PLUM*.35,PLUM*1.5,dif)+PLUM*1.6*pow(dif,12.);
    float voz=luzvoz*exp(-pow((vB2.y+.47)/.17,2.)-pow(vB2.x/.42,2.))*step(0.,vF),bz=.5+.5*sin(vTh*46.+I*2.1-t*15.);
    vec3 c2=m+viva*rim*1.25+BEIRA*beira*.55+viva*rastro*1.5+clara*pow(rastro,3.)*1.2+viva*(hear*.5+think*.35*step(.72,pal));
    c2+=mix(viva,clara,bz)*voz*(.16+open_*1.9*bz);
    if(holo>.5){float var=pow(.5+.5*sin(vB2.y*3.2-t*1.4),14.),fr=max(0.,dot(normalize(vN),v));
      c2=mix(viva*.80,clara,clamp(rastro+var*.55+pow(1.-fr,3.)*.35+voz*open_*bz,0.,1.));alfa=modo>.5?.92:mix(.95,.13,smoothstep(.25,.6,vB));
      if(modo<.5&&vF<0.)alfa*=.35;}
    if(modo>.5&&modo<1.5){float g=floor(I/9.),s=mod(I,9.)-4.;c2=mix(viva*(.62+.4*dif),clara,clamp(rastro*1.3+step(3.5,abs(s))*.35+open_*.5,0.,1.));
      float ar=fract(vTh/6.28318*(1.+mod(g,3.))+g*.37);if(ar>.90)discard;if(abs(s)>2.5&&abs(s)<3.5)discard;if(abs(s)<1.5&&h2(vec2(floor(vTh*14.),I))>.72)discard;}
    cor=mix(cor,c2,neo);
  }
  // bochechas do rosto amigável
  cor=mix(cor,mix(ROSE,vec3(1.,.42,.46),.5)*1.1,bochecha*(exp(-dot(vB2-vec2(.52,-.16),vB2-vec2(.52,-.16))*26.))*.55*step(0.,vF));
  cor=mix(cor,mix(PEACH,vec3(1.),.35),vFo*.8);gl_FragColor=vec4(sai(cor),alfa);
}`}));fios.frustumCulled=false;cab.add(fios);

  // miolo escuro, para um lado não aparecer através do outro
  const mi=new T.PlaneGeometry(Math.PI*2,Math.PI*.985,200,200);
  const miolo=new T.Mesh(mi,new T.ShaderMaterial({uniforms:U,vertexShader:FORMA+`
varying vec3 vN;varying float vM;
void main(){
  float th=position.x,ph=position.y,f=smoothstep(.05,.5,cos(th));
  vec3 p=face(th,ph,0.),n=normalize(cross(face(th+.02,ph,0.)-p,face(th,ph+.02,0.)-p));
  float dx=(abs(p.x)-EYE.x)/.29,dy=(p.y-EYE.y)/.235;
  float ce=smoothstep(1.15,.75,dx*dx+dy*dy)*f*vale;
  float ym=(p.y-MY+open_*.05)/(.03+open_*.15),xm=p.x/(.27*wide);
  vM=smoothstep(1.2,.5,xm*xm+ym*ym)*f*smoothstep(.04,.2,open_)*boca;
  p-=n*.03;p.z-=.30*ce+.16*vM;
  p*=smoothstep(.45,1.,appear);
  vN=normalize(normalMatrix*n);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:PAL+`varying vec3 vN;varying float vM;
void main(){float d=max(0.,dot(normalize(vN),normalize(vec3(-.55,.65,.75))));
  vec3 c=mix(PLUM*.25,mix(PLUM,ROSE,.22)*.55,d*.8);gl_FragColor=vec4(sai(mix(c,mix(PLUM,ROSE,.6)*.45,vM)),1.);}`}));
  miolo.frustumCulled=false;cab.add(miolo);

  // olhos: lanternas atrás das linhas
  const lanternas=[],botoes=[];
  for(const s of [-1,1]){
    const o=new T.Mesh(new T.SphereGeometry(.262,48,32),new T.ShaderMaterial({uniforms:{...U,lado:{value:s}},vertexShader:`
varying vec3 vP,vN;void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:PAL+`uniform float lado,eyeL,eyeR,squint,appear;uniform vec3 gaze;varying vec3 vP,vN;
void main(){
  if(appear<.7)discard;
  float op=lado<0.?eyeL:eyeR,k=max(0.,1.-vP.x*vP.x/(.255*.255)),a=op*.215*pow(k,.62);
  float up=a-vP.y,dn=vP.y+a*(1.-squint*.85);if(up<-.02||dn<-.02)discard;
  vec3 n=normalize(vP);float g=acos(clamp(dot(n,normalize(gaze)),-1.,1.));
  // vidro escuro com uma luz morna dentro, que olha
  vec3 c=mix(PLUM*.33,mix(PLUM,ROSE,.3)*.55,smoothstep(-.7,.6,-n.y)*.8);
  c+=CORAL*exp(-g*g*5.)*.55;
  c=mix(c,mix(mix(PEACH,vec3(1.),.72),mix(PEACH,CORAL,.28),smoothstep(.05,.50,g)),smoothstep(.54,.46,g));
  c*=mix(.55,1.,smoothstep(-.01,.06,up))*smoothstep(.10,.32,op);
  c+=smoothstep(.10,.32,op)*vec3(1.,.9,.95)*.55*smoothstep(.13,.05,length((n.xy-vec2(-.42,.42))*vec2(1.,1.5)));
  gl_FragColor=vec4(sai(c),1.);}`}));
    o.position.set(s*.36,.08,.655);cab.add(o);lanternas.push(o);
  }

  // olhos do rosto amigável: dois botões escuros e brilhantes, por cima dos fios
  for(const s of [-1,1]){const o=new T.Mesh(new T.SphereGeometry(1,40,28),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vP,vN;void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:PAL+`varying vec3 vP,vN;uniform vec3 gaze;void main(){vec3 n=normalize(vN);vec3 c=mix(PLUM*.42,PLUM*.95,smoothstep(.2,-.9,vP.y));
      vec2 g=gaze.xy*.18;float a=smoothstep(.34,.26,length((vP.xy-vec2(-.30,.42)-g)*vec2(.75,1.)));float b=smoothstep(.17,.11,length((vP.xy-vec2(.32,-.34)-g)*vec2(.75,1.)));
      c=mix(c,vec3(1.),a*.96+b*.6);gl_FragColor=vec4(sai(c),1.);}`}));o.visible=false;cab.add(o);botoes.push(o)}

  // peças de luz: visor, aros dos olhos e o coração do núcleo
  const VS='varying vec3 vP,vN,vV;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}';
  const luz=(geo,fr,extra={})=>{const o=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{...U,...extra},transparent:true,depthWrite:false,vertexShader:VS,fragmentShader:PAL+'varying vec3 vP,vN,vV;uniform float t,open_,eyeL,eyeR,squint,smile,think,hear;uniform vec3 gaze;'+fr}));o.visible=false;o.renderOrder=2;cab.add(o);return o};
  const vis=new T.SphereGeometry(1.045,96,40,Math.PI/2-1.18,2.36,Math.PI/2-.40,.62);vis.scale(1,1.08,1);
  const visor=luz(vis,`void main(){
    float x=atan(vP.x,vP.z),y=vP.y-.085,L=1.06;vec2 d=abs(vec2(x,y))-vec2(L-.13,.145-.13);float r=length(max(d,0.))+min(max(d.x,d.y),0.)-.13;if(r>0.)discard;
    float ab=clamp((eyeL+eyeR)*.5,0.,1.3),gx=x-gaze.x*.30,gy=y-gaze.y*.05;
    float curva=smile*.05*(1.-min(1.,gx*gx*2.2))-smile*.02,fio=gy-curva;
    float e=max(.004,.020*ab*(1.-squint*.3)),nucleo=exp(-fio*fio/(e*e)),halo=exp(-fio*fio/(e*e*14.));
    float foco=.10+exp(-pow((abs(gx)-.40)/.20,2.));float on=.75+.25*sin(gx*40.-t*9.)*think;
    vec3 c=mix(PLUM*.10,PLUM*.55,smoothstep(-.12,.14,y))+vec3(1.)*.10*smoothstep(.03,.0,abs(y-.095+x*x*.03));
    c+=CORAL*halo*foco*1.0*on+mix(PEACH,vec3(1.),.4)*nucleo*foco*1.25*on*step(.08,ab)+CORAL*smoothstep(-.022,-.004,r)*(.75+hear);
    gl_FragColor=vec4(sai(c),1.);}`);
  const aros=[-1,1].map(s=>{const o=luz(new T.PlaneGeometry(.56,.56,1,1),`uniform float lado;void main(){vec2 p=vP.xy;float op=clamp(lado<0.?eyeL:eyeR,.0,1.3);p.y/=max(.06,min(1.,op));float r=length(p),a=atan(p.y,p.x);vec2 g=gaze.xy*.075;
      float aro=smoothstep(.013,.004,abs(r-.205)),seg=smoothstep(.012,.004,abs(r-.247))*step(.5,fract(a/6.28318*3.+t*.08*lado+think*t*.4));
      float iris=smoothstep(.095,.078,length(p-g)),anel=smoothstep(.012,.004,abs(length(p-g)-.135));float halo=exp(-pow(length(p-g)/.13,2.))*.45;
      float A=clamp(aro*.9+seg*.8+iris+anel*.7+halo,0.,1.);if(A<.01)discard;vec3 c=mix(CORAL,mix(PEACH,vec3(1.),.5),clamp(iris+aro*.35,0.,1.));gl_FragColor=vec4(sai(c),A);}`,{lado:{value:s}});o.position.set(s*.36,.08,.90);o.rotation.y=s*.30;return o});
  const nucleo=luz(new T.SphereGeometry(.27,48,32),`void main(){float f=max(0.,dot(normalize(vN),normalize(vV))),l=.5+.5*sin(vP.y*70.-t*5.);
      vec3 c=mix(CORAL,mix(PEACH,vec3(1.),.65),pow(f,2.2)*(.65+open_*.6+hear*.5));c*=mix(.78,1.05,l);gl_FragColor=vec4(sai(c),smoothstep(0.,.35,f)*(.72+.28*l));}`);

  // aparência: que rosto e que cores
  const Z={trac:0,vale:0,boca:0,bochecha:0,modo:0,neo:0,holo:0,luzvoz:0,pulso:0,fino:1,solto:1};
  const ROSTOS={original:{...Z,trac:1,vale:1,boca:1,pecas:lanternas},amigavel:{...Z,boca:1,bochecha:1,solto:.25,pecas:botoes},orbe:{...Z,pulso:1,solto:1.35},
    visor:{...Z,trac:1,neo:1,luzvoz:1,solto:.15,pecas:[visor]},holograma:{...Z,trac:1,vale:1,boca:1,neo:1,holo:1,luzvoz:1,fino:.5,solto:.5,pecas:aros,oco:true},
    neural:{...Z,trac:.75,vale:1,boca:1,neo:1,luzvoz:.6,solto:.9,pecas:aros},nucleo:{...Z,modo:1,neo:1,fino:.42,pecas:[nucleo],oco:true},varredura:{...Z,trac:1,vale:1,boca:1,modo:2,neo:1,holo:1,luzvoz:1,fino:.42,pecas:aros,oco:true}};
  let solto=1,rosto='visor';
  function vestir(v={}){
    const c=paleta(v);['CORAL','PEACH','ROSE','PLUM','BEIRA'].forEach((k,i)=>{const n=parseInt(c[i],16);U[k].value.set((n>>16)/255,(n>>8&255)/255,(n&255)/255)});U.arco.value=v.cor==='arco'?1:0;
    rosto=ROSTOS[v.rosto]?v.rosto:'visor';const r=ROSTOS[rosto];solto=r.solto;for(const k in Z)if(k!=='solto')U[k].value=r[k];
    for(const o of [...lanternas,...botoes,visor,...aros,nucleo])o.visible=!!r.pecas?.includes(o);miolo.visible=!r.oco;fios.material.depthWrite=!r.holo;
    for(const [k,o] of aros.entries()){const pl=rosto==='varredura';o.position.set((k?1:-1)*.36,.08,pl?.26:.90);o.rotation.y=pl?0:(k?.30:-.30)}
  }
  vestir();

  const HUM={neutro:{smile:.5},feliz:{smile:.95,squint:.55},curioso:{smile:.3,eyeL:1.15,eyeR:.86,rz:.10},pensativo:{smile:.05,eyeL:.85,eyeR:.85,gy:.5,gx:.4},
    surpreso:{smile:.1,eyeL:1.32,eyeR:1.32,open_:.45,wide:.7},triste:{smile:-.55,eyeL:.72,eyeR:.72,gy:-.3,rx:.10},brincalhao:{smile:.95,squint:.4,rz:-.09}};
  const BASE={open_:0,wide:1,smile:.5,eyeL:1,eyeR:1,squint:0,hear:0,think:0,loose:.55,vaga:0,gx:0,gy:0,rx:0,ry:0,rz:0};
  const P={...BASE},E={estado:'quieto',humor:'neutro',nivel:0,boca:0,larg:1,mx:0,my:0};
  let humAnt='neutro',pisca1=0,ult=0,piscar=0,prox=2,ap=0,flow=0,par=0,sac=[0,0],ps=1;
  /* Brincadeiras de quando ninguém chama. Cada uma começa e termina no rosto parado;
     se alguém chama no meio, ela só acelera até o fim, sem tranco. */
  const suave=k=>k*k*k*(k*(k*6-15)+10),vai=(k,a=.2)=>suave(Math.min(1,k/a))*suave(Math.min(1,(1-k)/a)),V=Math.PI*2,sen=Math.sin;
  const JOGOS={
    pirueta:[2.8,k=>({ry:V*2*suave(k),torce:1.5*sen(V*suave(k)),pula:.10*sen(Math.PI*k),smile:.9})],
    // três passadas, cada uma com um trem de três ondas; some e volta suave entre elas
    onda:[5,k=>{const f=k*3%1;return {bola:1.7-4.9*f,ondas:sen(Math.PI*f),gy:.32*Math.cos(k*3*V),smile:.8}}],
    tear:[6,k=>({fiar:k,smile:.8,eyeL:.95,eyeR:.95})],
    aneis:[6,k=>({orb:vai(k),gx:.5*sen(k*V*2)*vai(k),rx:.16*vai(k),smile:.9,eyeL:.95,eyeR:.95,squint:.35})],
    cambalhota:[2,k=>({rz:-V*suave(k),pula:.20*sen(Math.PI*k),longe:1.7*sen(Math.PI*k),smile:.95,eyeL:1,eyeR:1,squint:.3})],
    mola:[2.6,k=>({estica:.17*sen(k*V*3)*(1-k),torce:.3*sen(k*V*2)*(1-k),smile:.9})],
    espiar:[4.4,k=>({ry:2.7*suave(Math.min(1,k/.25))*(1-suave(Math.max(0,Math.min(1,(k-.6)/.16)))),eyeL:k>.82&&k<.92?.05:1.1,eyeR:1.1,smile:.95,rz:.08*vai(k)})],
    embaralhar:[4.2,k=>({emb:sen(Math.PI*k),smile:.85})], // sobe e desce sem parar no meio
    costura:[5.2,k=>({fuga:k,smile:.85})],
    danca:[5,k=>({rz:.20*sen(k*V*4)*vai(k),lado:.14*sen(k*V*4)*vai(k),pula:.06*Math.abs(sen(k*V*4))*vai(k),torce:.45*sen(k*V*4-.7)*vai(k),smile:.95,squint:.5})]
  };
  /* Jeito de cada um falar. F acompanha a voz: nova frase muda a pose, ênfase dá um impulso, pausa relaxa. */
  const F={g:0,ef:0,es:0,ac:0,av:0,sil:1,troca:0,lado:1,a:0,b:0,x:0,z:0,ta:0,tb:-9,gira:0,falou:0,prox:3};
  const GESTO={
    original:()=>({rx:.075*F.ac,ry:.14*F.x,rz:.07*F.z,pula:.02*F.ac,A:{eyeL:.14*F.ac,eyeR:.14*F.ac,gx:.22*F.x}}),
    amigavel:()=>({estica:.05*F.ac,pula:.055*F.ac,rz:.13*F.z,ry:.10*F.x,lado:.035*F.x,A:{squint:.3*F.es}}),
    orbe:t=>({torce:.55*F.x,ry:.35*F.x,estica:.05*F.ac,bola:1.7-(t-F.tb)*1.25}),
    visor:()=>({ry:.18*F.x,rx:.06*F.ac,rz:.03*F.z,A:{gx:.5*F.x,eyeL:F.sil>.15?-.35:.2*F.ac,eyeR:F.sil>.15?-.35:.2*F.ac}}),
    holograma:()=>({falha:Math.max(0,F.ac-.2),ry:.13*F.x,rz:.05*F.z,pula:.02*F.ac}),
    neural:()=>({torce:.18*F.z,ry:.13*F.x,rx:.065*F.ac,rz:.07*F.z,corre:3*F.es,A:{loose:.6*F.es,gx:.2*F.x}}),
    nucleo:()=>({abre:.9*F.es+.5*F.ac,rx:.25*F.z,ry:.2*F.x}),
    varredura:()=>({eco:.9*F.es+.5*F.ac,ry:.27*F.x,rx:.10*F.z})
  };
  // acrobacias no meio da fala, sempre no começo de uma frase
  const ACRO={original:['embaralhar','pirueta','costura','cambalhota'],amigavel:['cambalhota','pirueta','embaralhar','costura'],orbe:['embaralhar','costura','aneis','tear'],visor:['pirueta','costura','cambalhota','embaralhar'],
    holograma:['costura','embaralhar','pirueta','cambalhota'],neural:['embaralhar','costura','pirueta','cambalhota'],nucleo:['cambalhota','embaralhar','costura','pirueta'],varredura:['embaralhar','costura','pirueta','cambalhota']};
  let nafala=false,acult='';
  function frase(t){if(Math.random()<.75)F.lado=-F.lado;F.a=F.lado*(.45+.55*Math.random());F.b=(Math.random()<.5?-1:1)*(.3+.7*Math.random());F.troca=t+2.6+Math.random()*2.2;if(t-F.tb>2.8)F.tb=t;
    if(!jogo&&E.brincar&&F.falou>F.prox){const L=ACRO[rosto].filter(j=>j!==acult);acult=jogo=L[Math.random()*L.length|0];jk=0;nafala=true;F.prox=F.falou+9+Math.random()*7}}
  function voz(t,dt){
    const fala=E.estado==='falando'&&!calmo,b=fala?E.boca:0,q=v=>1-Math.exp(-dt*v);
    F.g+=((fala?1:0)-F.g)*q(3);F.ef+=(b-F.ef)*q(18);F.es+=(b-F.es)*q(2.5);
    if(fala){F.falou+=dt;if(b<.05)F.sil+=dt;else{if(F.sil>.22||t>F.troca)frase(t);F.sil=0}
      if(F.ef-F.es>.17&&t>F.ta){F.av+=11+5*Math.random();F.ta=t+.5+Math.random()*1.1}}
    else{F.sil=1;if(E.estado==='quieto'){F.falou=0;F.prox=2.5+Math.random()*2}}
    F.av+=(-60*F.ac-11*F.av)*dt;F.ac+=F.av*dt;const l=2.2;F.x+=(F.a-F.x)*q(l);F.z+=(F.b-F.z)*q(l);F.gira+=dt*F.g*(2.4*F.es+Math.max(0,F.ac)*1.2);
    if(F.g<.004)return {};const G=GESTO[rosto](t);for(const k in G)if(k!=='bola'&&k!=='A')G[k]*=F.g;return G;
  }
  const vida=criarVida(E);
  let jogo=null,jk=0,jprox=6,jult='',folga=0;E.brincar=true;E.jogos=Object.keys(JOGOS);
  const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function quadro(ms){
    requestAnimationFrame(quadro);
    if(E.estado==='quieto'&&ap>=1&&!jogo&&!vida.S.agil&&(par^=1))return; // descansa a placa de vídeo
    const t=ms/1000,dt=Math.min(.06,t-ult||.016);ult=t;
    const A={...BASE,...HUM[E.humor]};
    if(E.estado==='quieto'&&E.humor==='neutro')A.eyeL=A.eyeR=.9;
    const livre=E.estado==='quieto'&&E.humor==='neutro'&&ap>=1&&!calmo;
    folga=E.estado==='quieto'?folga+dt:0;if(folga>7&&E.humor!=='neutro')E.humor='neutro';
    if(E.jogar){jogo=E.jogar;E.jogar=null;jk=0;nafala=true}
    else if(!livre)jprox=t+7+Math.random()*6;
    else if(!jogo&&E.brincar&&t>jprox&&!vida.S.gesto&&vida.S.sono<.3&&!E.olhar&&vida.S.carinho<.2){
      // contente ele pula e gira; entediado, mexe nos próprios fios
      const V1=vida.S,quer=V1.animo>.3?['pirueta','cambalhota','danca','mola']:V1.tedio>45?['tear','embaralhar','costura','aneis','onda']:E.jogos;
      let L=quer.filter(j=>j!==jult);if(!L.length)L=['pirueta'];nafala=false;jult=jogo=L[Math.random()*L.length|0];jk=0}
    let J={};
    if(jogo){const [d,f]=JOGOS[jogo];jk+=dt/d*((livre||nafala&&(E.estado==='falando'||E.estado==='quieto'||E.estado==='ouvindo'))&&E.brincar?1:Math.max(3,d/.6));
      if(jk>=1){jogo=null;jprox=t+(vida.S.animo>.3?7:14)+Math.random()*12}
      else{J=f(jk);if(livre)for(const k of ['smile','eyeL','eyeR','squint','gx','gy'])if(k in J)A[k]=J[k]}}
    A.vaga=livre&&E.brincar?1:0;
    if(E.estado==='ouvindo'){A.hear=E.nivel;A.eyeL=Math.max(A.eyeL,1.08);A.eyeR=Math.max(A.eyeR,1.08);A.squint*=.3;A.rx+=.03;A.loose=.35}
    if(E.estado==='pensando')Object.assign(A,{think:1,gx:.45,gy:.55,smile:.12,eyeL:.88,eyeR:.88,loose:1.15,rz:.06,squint:0});
    if(E.estado==='falando'){A.open_=E.boca;A.wide=E.larg;A.smile*=.7;A.loose=.6;A.rx+=E.boca*.03}
    const Q=voz(t,dt);if(Q.A)for(const k in Q.A)A[k]+=Q.A[k]*F.g;const W=calmo?{A:{},g:{},l:[E.mx,E.my],vico:1}:vida.passo(t,dt,rosto,livre,!!jogo);for(const k in W.A)A[k]=(A[k]||0)+W.A[k];for(const k of ['eyeL','eyeR'])A[k]=Math.max(.03,Math.min(1.4,A[k]));A.smile=Math.max(-1,Math.min(1,A.smile));A.open_=Math.min(1,Math.max(0,A.open_));A.squint=Math.max(0,Math.min(1,A.squint));if(W.pisca&&t<prox)prox=t;
    const soma=k=>(J[k]||0)+(Q[k]||0)+(W.g[k]||0);
    if(E.humor!==humAnt){humAnt=E.humor;pisca1=t+.55}
    if(E.humor==='brincalhao'&&t<pisca1&&E.estado!=='pensando')A.eyeL=.08; // piscadela rápida, uma só
    const [cx,cy]=W.l;
    if(t>ps){ps=t+.8+Math.random()*2.6;sac=[(Math.random()-.5)*.09,(Math.random()-.5)*.06]}
    if(E.estado!=='pensando'){A.gx+=cx*.52;A.gy-=cy*.44}
    A.gx+=sac[0];A.gy+=sac[1];A.ry+=cx*.42;A.rx+=cy*.24;
    for(const k in P){const v=k==='open_'||k==='wide'?24:k[0]==='g'?16:k[0]==='r'?4.5:8;P[k]+=(A[k]-P[k])*(1-Math.exp(-dt*v))}
    if(t>prox){const q=(t-prox)/.18;piscar=q<1?Math.sin(q*Math.PI):0;if(q>=1)prox=t+(Math.random()<.18?.12:2+Math.random()*3.8)}
    ap=Math.min(1,ap+dt/2.4);flow+=dt*(E.estado==='pensando'?3.2:E.estado==='falando'?1.3+(Q.corre||0):.18);
    for(const k in U)if(k in P)U[k].value=P[k];U.loose.value=P.loose*solto;if(rosto==='orbe')U.vaga.value=P.vaga*1.6;
    U.eyeL.value=P.eyeL*(1-piscar*.98);U.eyeR.value=P.eyeR*(1-piscar*.98);
    U.t.value=calmo?0:t;U.flow.value=calmo?0:flow;U.appear.value=ap;U.torce.value=soma('torce');for(const k of ['emb','fuga','falha','abre','eco','brilho','erica'])U[k].value=Math.max(0,soma(k));U.vico.value+=(W.vico-U.vico.value)*(1-Math.exp(-dt*2));
    U.focoF.value=rosto==='orbe'?ap*Math.max(0,Math.min(1.25,P.eyeL))*(1-piscar):0;U.foco.value.set(P.gx*1.15,P.gy*1.15+.05,1).normalize();U.gira.value=F.gira;U.fiar.value=J.fiar||0;U.orb.value=J.orb||0;U.bola.value=J.bola??Q.bola??9;U.ondas.value=J.ondas||0;U.gaze.value.set(P.gx,P.gy,1).normalize();
    cab.rotation.set(P.rx+soma('rx'),P.ry+soma('ry'),P.rz+soma('rz'));
    const es=soma('estica');{const e=1+soma('infla');cab.scale.set((1-es*.6)*e,(1+es)*e,(1-es*.6)*e)};cab.position.x=soma('lado');cab.position.z=-soma('longe');
    cab.position.y=.02+soma('pula');
    if(rosto==='nucleo'){nucleo.scale.setScalar(ap*(1+P.open_*.35+P.hear*.2+soma('infla')*3));nucleo.scale.y*=Math.max(.08,Math.min(1.15,P.eyeL)*(1-piscar*.9));nucleo.position.set(P.gx*.24,P.gy*.22,.06)}else for(const o of [visor,...aros])o.scale.setScalar(ap>.8?1:.001);
    if(rosto==='amigavel')botoes.forEach((o,i)=>{const s=i?1:-1,a=(i?P.eyeR:P.eyeL)*(1-piscar*.94),x=s*.31+P.gx*.07,y=.06+P.gy*.05;
      o.position.set(x,y,Math.sqrt(Math.max(.1,1-x*x-y*y))-.005);o.rotation.set(-y*.9,x*.9,0);o.scale.set(.115,.165*Math.max(.09,Math.min(1.15,a))*(1-P.squint*.35),.05);o.scale.multiplyScalar(ap>.7?1:.001)});
    E.pose=[cab.rotation.x,cab.rotation.y,cab.rotation.z,jogo||''];r.render(cena,cam);
  }
  requestAnimationFrame(quadro);
  E.humores=Object.keys(HUM);E.vestir=vestir;return E;
}
