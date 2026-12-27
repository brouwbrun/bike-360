// Abertura: o ciclista desce a serra ao pôr do sol e, com a pista pronta, salta para dentro do jogo.
// Tudo que se move é animação CSS de transform: continua fluida enquanto o jogo monta a pista.
(()=>{const m=document.getElementById('mini'),cl=document.documentElement.classList;
let po='';for(let i=0;i<5;i++)po+=`<i class="po" style="animation-delay:${-i*.16}s"></i>`;
m.innerHTML=`<div class="ceu"></div><img class="serra" src="ab-serra.webp" alt=""><div class="pano"><div class="cam mata"></div><div class="fundo"></div>${po}<div class="pil"><div class="salto"><div class="jan"><div class="fl"><img src="ab-piloto.webp" alt=""></div></div></div></div><div class="cam chao"></div></div><div class="som"></div><div class="txt"><div class="nm">Bike 360°</div><div class="num" role="status"><span>0</span><small>%</small></div><div class="bar"><i></i></div></div><div class="cl"></div>`;
const $q=s=>m.querySelector(s),num=$q('.num span'),bar=$q('.bar i'),nm=$q('.nm');
let vivo=true,ult=0,real=0,v=0,t0=performance.now(),fim=null,baixa=1,parado=0,uR=0;
const poe=()=>{const k=Math.min(100,Math.floor(v*100+.01));if(num.textContent!=k)num.textContent=k;bar.style.transform=`scaleX(${v.toFixed(3)})`},anda=()=>{};
// alvo: 0–30% baixando, 30–92% montando a pista, 92–99% preparando o vídeo; nunca fica parado
function quadro(q){if(!vivo)return;requestAnimationFrame(quadro);const dt=Math.min((q-ult)/1000||.016,.1);ult=q;const s=(performance.now()-t0)/1000;let a=fim?1:real>0?(baixa?.30:.12)+real*(baixa?.62:.80):(baixa?.28:.10)*(1-Math.exp(-s/3));if(!fim&&real>=.97){parado+=dt;a+=.07*(1-Math.exp(-parado/2.500))}
  if(real!=uR){uR=real;tR=performance.now()}else if(!fim&&performance.now()-tR>40000)falhou();
  v=Math.min(1,v+Math.max(0,a-v)*Math.min(1,dt*(fim?9:4))+(fim?dt*.25:0));if(fim&&v>.992)v=1;poe();anda();if(fim&&v>=1&&!m.classList.contains('bate')){m.classList.add('bate');setTimeout(()=>fim&&fim(),930)}}
let tR=performance.now();requestAnimationFrame(quadro);cl.add('carregando');
self.falhou=()=>{if($q('.er'))return;m.hidden=false;m.style.opacity=1;cl.add('carregando');const d=document.createElement('div');d.className='er';$q('.txt').style.display='none';let gl=0;try{gl=!!document.createElement('canvas').getContext('webgl2')}catch(e){}d.innerHTML='<span>'+(gl?'O celular não conseguiu terminar de montar a pista. Feche outros apps e tente de novo.':'Este navegador está sem suporte a 3D. Abra o link no Safari ou no Chrome atualizado.')+'</span><button>Tentar de novo</button>';d.lastChild.onclick=()=>location.reload();m.append(d)};
addEventListener('error',e=>{if(cl.contains('carregando')&&e.message)falhou()});addEventListener('unhandledrejection',()=>{if(cl.contains('carregando'))falhou()});
self.cargaInicio=n=>{nm.textContent=n||'Bike 360°';cl.add('carregando');m.hidden=false;m.classList.remove('bate');m.offsetWidth;m.style.opacity=1;real=v=parado=0;uR=0;fim=null;baixa=0;t0=tR=performance.now();poe();anda();if(!vivo){vivo=true;ult=0;requestAnimationFrame(quadro)}};
self.carga=x=>{real=Math.max(real,Math.min(1,x))};
self.cargaFim=()=>new Promise(ok=>{let f=0;const F=()=>{if(f)return;f=1;fim=null;vivo=false;cl.remove('carregando');m.style.opacity=0;setTimeout(()=>{if(m.style.opacity=='0'){m.hidden=true}},480);ok()};fim=F;setTimeout(F,4200)})})();
