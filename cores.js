// Paletas: [CORAL (principal), PEACH (clara), ROSE (apoio), PLUM (sombra), BEIRA (contraluz)]
export const CORES={
  ciano:['Ciano',['14b8e6','b3f5ff','2b6cf0','06263d','2fd6ff']],neon:['Neon',['ff2bd6','8ffcff','7a3cff','1d0a45','19e3ff']],rubi:['Rubi',['e6203f','ffb3a8','a10f4a','380818','ff4d5e']],
  esmeralda:['Esmeralda',['12b866','c4ffd6','0b8f7a','04301f','3df09a']],violeta:['Violeta',['7b3ff2','d9c7ff','c23cf0','1b0b4a','9f6bff']],rosa:['Rosa',['f0569b','ffd3e4','c23a8f','4a1238','ff8abf']],
  carmim:['Carmim',['ff1f2e','ffb8ae','8a0f1c','0e0e14','8f98a8']],ouro:['Ouro',['d9a21b','fff0b8','a8641a','2b1a05','ffd65c']],aurora:['Aurora',['19d3a2','d6fff0','7a4dff','0a1f3d','5fa8ff']],
  coral:['Coral',['f2663f','ffc294','db4573','4d2166','bf478c']],oceano:['Oceano',['2985db','a8e6f5','2e5cc7','12215c','408cd9']],menta:['Menta',['29a880','bdf2cc','1a808c','0d333d','4db399']],
  lavanda:['Lavanda',['8c6be6','dbccff','b85ccc','301f6b','a666d9']],mel:['Mel',['f5a829','ffe899','e67033','5c2b24','e6804d']],grafite:['Grafite',['808a99','e6ebf2','5c6680','1f212e','808ca6']],
  neve:['Neve',['c9d6e6','ffffff','93a9c9','39465e','dfeaff']],arco:['Arco-íris',['ff5a5a','fff2b0','8a5cff','201a45','5ad1ff']]};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function hsl(h){const [r,g,b]=rgb(h),M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;if(!d)return [0,0,l];return [((M===r?(g-b)/d+6:M===g?(b-r)/d+2:(r-g)/d+4)%6)*60,d/(1-Math.abs(2*l-1)),l]}
function hex(h,s,l){const f=n=>{const k=(n+h/30+120)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return f(0)+f(8)+f(4)}
export function derivar(cor){const [h,s,l]=hsl(/^#[0-9a-f]{6}$/i.test(cor||'')?cor:'#14b8e6'),L=Math.max(.42,Math.min(.62,l));return [hex(h,s,L),hex(h+8,s,.86),hex(h-28,s*.9,.48),hex(h-18,s*.75,.14),hex(h+12,s,.62)]}
export const paleta=v=>v.cor==='sua'?derivar(v.corSua):(CORES[v.cor]||CORES.ciano)[1];
const lum=h=>{const c=rgb('#'+h).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
// tom da paleta que se lê bem sobre o fundo do painel
export function tom(v,escuro){const [h,s]=hsl('#'+paleta(v)[0]);for(let l=.5;l>.05&&l<.95;l+=escuro?.02:-.02){const x=hex(h,s,l);if(escuro?(lum(x)+.05)/.053>=6:.95/(lum(x)+.05)>=5)return '#'+x}return escuro?'#ffffff':'#111111'}
