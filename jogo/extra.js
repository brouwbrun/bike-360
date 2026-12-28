// Garagem, fases, placar por desafio, música e replay.
const LINK=location.protocol=='https:'&&!/claude/.test(location.hostname)?location.origin+'/':'https://claude.ai/artifact/MFdxfjzTWsxkKcwhFC2iZU';
const LOJA={
 quadro:{t:'Quadro',l:[['Grafite',0,{quadro:0x1c1e22}],['Branco gelo',3000,{quadro:0xe4e4de}],['Vermelho',6000,{quadro:0xa80f18}],['Azul-petróleo',9000,{quadro:0x0b5a66}],['Verde-limão',14000,{quadro:0x86c70c}],['Ouro',30000,{quadro:0xd39a24,metal:.95}]]},
 roda:{t:'Rodas',l:[['Vermelhas',0,{aro:0xc4101a}],['Prata',4000,{aro:0xc9ccd0}],['Laranja',7000,{aro:0xe2560c}],['Douradas',12000,{aro:0xc9962a}],['Néon verde',26000,{aro:0x1c2a08,neon:0x9dff10}],['Néon rosa',26000,{aro:0x2a0820,neon:0xff2aa0}]]},
 detalhe:{t:'Suspensão e detalhes',l:[['Vermelha',0,{detalhe:0xd8161c}],['Preta',2500,{detalhe:0x1a1b1e}],['Azul',5000,{detalhe:0x1858e0}],['Roxa',8000,{detalhe:0x6a1fc0}],['Dourada',15000,{detalhe:0xd9a12c}]]},
 manopla:{t:'Manoplas',l:[['Pretas',0,{manopla:0x1a1b1e}],['Vermelhas',1500,{manopla:0xb0141c}],['Azuis',1500,{manopla:0x1a50d8}],['Verde-limão',3000,{manopla:0x9bd514}],['Brancas',3000,{manopla:0xe8e6de}]]},
 cap:{t:'Capacete',l:[['Preto',0,{capacete:0x17181b}],['Branco',3000,{capacete:0xece9e0}],['Vermelho',5000,{capacete:0xa81018}],['Amarelo',8000,{capacete:0xe8b30c}],['Cromado',22000,{capacete:0xd8dce2,cromo:1}]]},
 roupa:{t:'Roupa',l:[['Azul',0,{camisa:0x1c49d8,camisa2:0xf4f3ee,calca:0x55555e,faixa:0x1272ff}],['Preta',4000,{camisa:0x1b1c20,camisa2:0xffd31a,calca:0x111214}],['Rosa',7000,{camisa:0xd81e74,camisa2:0xf4eeea,calca:0x1b181c}],['Brasil',12000,{camisa:0xf2c40c,camisa2:0x0b7a34,calca:0x123a9a}],['Laranja',9000,{camisa:0xe2560c,camisa2:0x17181a,calca:0x222226}],['Branca',16000,{camisa:0xe6e4dc,camisa2:0xa80f18,calca:0xd8d6cf}]]}};
const CATS=Object.keys(LOJA);
// cada categoria melhora uma coisa; vale a melhor peça que você tem, então a cor em uso é livre
const FAZ={quadro:['vel','Velocidade máxima',5],roda:['ader','Aderência nas curvas',30],detalhe:['amo','Tolerância no pouso',28],manopla:['man','Resposta da direção',18],cap:['cas','Equilíbrio nas batidas',20],roupa:['aero','Menos resistência do ar',8]};
const forca=(c,i)=>{const L=LOJA[c].l,m=Math.max(...L.map(x=>x[1]));return Math.sqrt(L[i][1]/m)},bonus=(c,i)=>Math.round(forca(c,i)*FAZ[c][2]),melhorDe=c=>SV.tem[c].reduce((a,b)=>forca(c,b)>forca(c,a)?b:a,0);
self.melhorias=()=>{const o={};for(const c of CATS)o[FAZ[c][0]]=forca(c,melhorDe(c));return o};
const SV=Object.assign({saldo:0,tem:{},usa:{},nome:guarda.ler('serra-recorde')?'BRUNO':'PILOTO',num:'7',lib:1,rec:[0,0,0,0],placar:[[],[],[],[]],fase:0,musica:true,som:true,replay:true,cam:1},guarda.ler('b360')||{});
for(const c of CATS){SV.tem[c]=(SV.tem[c]||[0]).filter(i=>LOJA[c].l[i]);SV.usa[c]=SV.usa[c]||0}
const salva=()=>guarda.por('b360',SV);
const limpa=(t,n)=>String(t).normalize('NFD').replace(/[^a-zA-Z0-9 ]/g,'').toUpperCase().trim().slice(0,n);
const visual=prova=>{const o={num:SV.num||'7',nome:SV.nome||'PILOTO',tinta:'#fff',tenis:0xf2f1ec};for(const c of CATS)Object.assign(o,LOJA[c].l[prova&&prova.c==c?prova.i:SV.usa[c]][2]);return o};
const vesteEu=prova=>{const v=visual(prova);eu.veste(v);mao.userData.veste(v)};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},pt=n=>Math.round(n).toLocaleString('pt-BR');

// ---- telas ----
const TELAS=['inicio','garagem','placar','ajustes','fim','pausa'],ABAS=['inicio','garagem','placar','ajustes'];
const poeSaldo=()=>{$('saldoI').textContent=pt(SV.saldo);$('nomeB').textContent=SV.nome||'PILOTO';$('numB').textContent=SV.num||'7'};
const mostra=id=>{for(const t of TELAS)$(t).hidden=t!=id;if(id)$('hud').hidden=true;const m=ABAS.includes(id);$('topo').hidden=$('tabs').hidden=!m;if(m){poeSaldo();for(const b of $('tabs').children)b.setAttribute('aria-current',b.dataset.tab==id)}};
const casa=()=>{RP=rec=null;monta(true);estado='inicio';cSuave=null;VG.a=2.45;VG.v=0;VG.t=0;VG.solto=0;vesteEu();mostra('inicio');pintaFases()};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{const d=b.dataset.tab;ligaSom();som2('aba');if(d=='garagem')return abreGaragem(b.dataset.cat);if(estado!='inicio'||prova){prova=null;casa()}if(d=='placar')abrePlacar(sel);else mostra(d)};
let sel=SV.fase<SV.lib?SV.fase:0,faseAtual=-1,volta='inicio';
const TRANCA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.500a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19.500v-8A1.500 1.500 0 0 1 5.500 10zm2.400 0h5.200V7a2.600 2.600 0 0 0-5.200 0z"/></svg>';
function pintaFases(){const L=$('fases');L.replaceChildren(...FASES.map((f,i)=>{const b=el('button',i==sel?'sel':''),tr=i>=SV.lib,x=el('div','inf');b.style.backgroundImage=`url(fase${i}.jpg)`;if(tr){b.classList.add('tr');const k=el('i','tranca');k.innerHTML=TRANCA;b.append(k)}
    x.append(el('b','',f.nome),el('span','',tr?'Vença '+FASES[i-1].nome:SV.rec[i]?'Seu melhor: '+fmt(SV.rec[i]):f.sub));b.append(x);b.setAttribute('aria-pressed',i==sel);b.onclick=()=>{if(tr){b.classList.remove('nao');b.offsetWidth;b.classList.add('nao');return}ligaSom();som2('aba');sel=i;SV.fase=i;salva();for(const[k,q]of[...L.children].entries()){q.classList.toggle('sel',k==i);q.setAttribute('aria-pressed',k==i)}$('jogarF').textContent=f.nome};return b}));$('jogarF').textContent=FASES[sel].nome;poeSaldo()}
async function carregaFase(n){estado='carga';mostra(null);cargaInicio(FASES[n].nome);await new Promise(r=>setTimeout(r,60));await criaMundo(carga,n);faseAtual=n;montaPista();monta(true);estado='inicio';cSuave=null;await aquece();simula(.016);desenha(.016);await espera();await cargaFim()}
let abrindo=0;async function jogar(n=sel){if(abrindo)return;ligaSom();sel=n;if(n!=faseAtual){abrindo=1;try{await carregaFase(n)}finally{abrindo=0}}comeca()}
$('jogar').onclick=()=>jogar();
$('denovo').onclick=()=>jogar(faseAtual);$('proxima').onclick=()=>jogar(Math.min(3,faseAtual+1));$('menu').onclick=$('menuP').onclick=casa;$('abreG2').onclick=()=>abreGaragem();

let cat='quadro',prova=null;
// girar a bike com o dedo, na garagem e no início
for(const id of['garagem','inicio']){let u=null;const T=$(id);T.addEventListener('pointerdown',e=>{if(e.target.closest('button,input,label'))return;u=[e.pointerId,e.clientX,e.clientY];VG.pega=1;VG.v=0;try{T.setPointerCapture(e.pointerId)}catch(_){}});
  T.addEventListener('pointermove',e=>{if(!u||u[0]!=e.pointerId)return;const dx=(e.clientX-u[1])*-.0125;VG.a+=dx;VG.v=VG.v*.6+dx*60*.4;VG.t=cl(VG.t+(e.clientY-u[2])*.006,-.55,1.5);u[1]=e.clientX;u[2]=e.clientY;VG.solto=0;if(id=='garagem')$('gira').style.opacity=0});
  for(const k of['pointerup','pointercancel'])T.addEventListener(k,e=>{if(u&&u[0]==e.pointerId){u=null;VG.pega=0;VG.solto=0}})}
const PIL='piloto',ICO={quadro:'<path d="M6 17 10 8h7l-6 9zM10 8l1 9M9 8H7m10 0-1-3h2"/>',roda:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="1.500"/><path d="M12 3.500v7M12 13.500v7M3.500 12h7M13.500 12h7M6 6l5 5M13 13l5 5M18 6l-5 5M11 13l-5 5"/>',detalhe:'<path d="M12 3v3M8 6h8L8 9.500h8L8 13h8l-8 3.500h8M12 17v4"/>',manopla:'<path d="M3 9h6l3 4 3-4h6M3 9v3.500h4.500M21 9v3.500h-4.500M12 13v5"/>',cap:'<path d="M4 14a8 8 0 0 1 16-1l-7 1v2l4 1v2.500H9A5 5 0 0 1 4 14zM20 10l2-1"/>',roupa:'<path d="M8.500 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5.500-3a3.500 3.500 0 0 1-7 0z"/>',piloto:'<rect x="4" y="5" width="16" height="14" rx="1.500"/><path d="M9 9h6l-3.500 7"/>'},CURTO={quadro:'Quadro',roda:'Rodas',detalhe:'Garfo',manopla:'Manopla',cap:'Capacete',roupa:'Roupa',piloto:'Nome'};
function abreGaragem(c){ligaSom();RP=rec=null;monta(true);if(c)cat=c;estado='garagem';cSuave=null;prova=null;VG.a=2.5;VG.v=0;VG.t=0;VG.solto=9;$('gira').style.opacity=1;mostra('garagem');$('nomeI').value=SV.nome;$('numI').value=SV.num;vesteEu();pintaLoja()}
function pintaLoja(){poeSaldo();const C=$('cats');if(!C.children.length)C.append(...[...CATS,PIL].map(c=>{const b=el('button');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ICO[c]+'</svg>';b.append(el('span','',CURTO[c]));b.dataset.c=c;b.onclick=()=>{cat=c;prova=null;vesteEu();som2('aba');pintaLoja();};return b}));for(const b of C.children){b.classList.toggle('sel',b.dataset.c==cat);b.setAttribute('aria-pressed',b.dataset.c==cat)}
  const pil=cat==PIL;$('ids').hidden=!pil;$('itens').hidden=pil;const a_=$('compra'),fz=$('efeito');fz.hidden=pil;if(pil){a_.hidden=true;return}{const at=bonus(cat,melhorDe(cat)),nv=prova?bonus(cat,prova.i):0;fz.replaceChildren(el('span','',FAZ[cat][1]),el('b','',nv>at?(at?`+${at}% → +${nv}%`:`+${nv}%`):at?`+${at}%`:'De série'));fz.classList.toggle('sobe',nv>at)}
  $('itens').replaceChildren(...LOJA[cat].l.map((it,i)=>{const tem=SV.tem[cat].includes(i),usa=SV.usa[cat]==i,b=el('button',(prova?prova.i==i:usa)?'sel':''),a=el('i'),v=it[2],h=x=>'#'+(x>>>0).toString(16).padStart(6,'0');a.style.background=cat=='roupa'?`linear-gradient(105deg,${h(v.camisa)} 62%,${h(v.camisa2)} 62%)`:h(v.neon??Object.values(v)[0]);b.append(a,el('b','',it[0]),el('span',usa?'uso':tem?'':SV.saldo>=it[1]?'preco':'preco caro',usa?'Em uso':tem?'Sua':pt(it[1])),el('em','',i?'+'+bonus(cat,i)+'%':'De série'));b.onclick=()=>{som2('aba');if(tem){SV.usa[cat]=i;prova=null;salva();vesteEu()}else{prova={c:cat,i};vesteEu(prova)}pintaLoja()};return b}));
  if(prova){const it=LOJA[prova.c].l[prova.i],da=SV.saldo>=it[1];a_.hidden=false;a_.disabled=!da;a_.textContent=da?`Comprar por ${pt(it[1])}`:`Faltam ${pt(it[1]-SV.saldo)} pontos`}else a_.hidden=true}
$('compra').onclick=()=>{if(!prova)return;const it=LOJA[prova.c].l[prova.i];if(SV.saldo<it[1])return;SV.saldo-=it[1];SV.tem[prova.c].push(prova.i);SV.usa[prova.c]=prova.i;prova=null;salva();vesteEu();som2('compra');pintaLoja()};
$('nomeI').oninput=e=>{SV.nome=limpa(e.target.value,10)||'PILOTO';salva();poeSaldo();vesteEu(prova)};$('numI').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,2);SV.num=e.target.value||'7';salva();poeSaldo();vesteEu(prova)};

// ---- placar por desafio ----
const conf=t=>{let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))%46656;return h.toString(36)};
const codigo=(f,t,p,n)=>{const b=[f,Math.round(t*10).toString(36),Math.round(p).toString(36),limpa(n,10).replace(/ /g,'')||'PILOTO'].join('-').toLowerCase();return b+'-'+conf(b)};
function leCodigo(x){const m=String(x).toLowerCase().match(/([0-3])-([0-9a-z]{2,4})-([0-9a-z]{1,5})-([a-z0-9]{1,10})-([0-9a-z]{1,3})(?![a-z0-9])/);if(!m||conf([m[1],m[2],m[3],m[4]].join('-'))!=m[5])return null;return{f:+m[1],t:parseInt(m[2],36)/10,p:parseInt(m[3],36),n:m[4].toUpperCase()}}
function recebe(d){const L=SV.placar[d.f],a=L.find(q=>q.n==d.n);if(a){if(d.t<a.t){a.t=d.t;a.p=d.p}}else L.push({n:d.n,t:d.t,p:d.p});L.sort((a,b)=>a.t-b.t);L.length=Math.min(L.length,40);salva()}
let fP=0,modoP='mundo';const API=location.protocol=='https:'&&!/claude/.test(location.hostname)||self.API_TESTE?'/api/ranking':null,ON={};
if(!API)modoP='amigos';
if(!/^[a-z0-9]{16,40}$/.test(SV.uid||'')){SV.uid=[...crypto.getRandomValues(new Uint8Array(14))].map(x=>x.toString(36).padStart(2,'0')).join('').slice(0,28)}
async function pede(op){const c=new AbortController(),k=setTimeout(()=>c.abort(),9000);try{const r=await fetch(API+(op.q||''),{method:op.b?'POST':'GET',body:op.b?JSON.stringify(op.b):undefined,signal:c.signal}),j=await r.json();if(!r.ok)throw Object.assign(new Error(j.erro||'erro'),{erro:j.erro});return j}finally{clearTimeout(k)}}
// só vai para o ranking do mundo quem escolheu aparecer
async function publica(f){if(!API||!SV.online||!SV.rec[f])return null;const j=await pede({b:{f,t:SV.rec[f],p:(SV.recP||[])[f]||0,n:SV.nome,id:SV.uid}});ON[f]={lista:j.lista,pos:j.pos,h:Date.now()};SV.env=SV.env||{};SV.env[f]=SV.nome+SV.rec[f];salva();return j}
function linhaP(q,i,tira){const l=el('li',q.eu?'eu':'');l.append(el('span','',i+1+'º'),el('b','',q.n),el('span','',fmt(q.t)),el('span','',pt(q.p)));if(tira&&!q.eu){const x=el('button','','Tirar');x.onclick=tira;l.append(x)}else if(tira)l.append(el('span'));return l}
const msgP=(t='')=>{$('msgP').textContent=t};
function abrePlacar(f){fP=f;mostra('placar');msgP();$('abas').replaceChildren(...FASES.map((q,i)=>{const b=el('button',i==f?'sel':'',q.nome);b.onclick=()=>abrePlacar(i);return b}));
  $('modos').hidden=!API;for(const b of $('modos').children){b.setAttribute('aria-pressed',b.dataset.m==modoP);b.classList.toggle('sel',b.dataset.m==modoP)}$('placar').classList.toggle('mundo',modoP=='mundo');$('desa').hidden=modoP=='mundo';modoP=='mundo'?pintaMundo(f):pintaAmigos(f)}
for(const b of $('modos').children)b.onclick=()=>{modoP=b.dataset.m;som2('aba');abrePlacar(fP)};
function pintaAmigos(f){const eus=SV.rec[f],L=SV.placar[f].map(q=>({...q}));$('sair').hidden=true;$('lista').classList.remove('curta');if(eus)L.push({n:SV.nome,t:eus,p:(SV.recP||[])[f]||0,eu:1});L.sort((a,b)=>a.t-b.t);
  $('lista').replaceChildren(...(L.length?L.map((q,i)=>linhaP(q,i,()=>{SV.placar[f]=SV.placar[f].filter(z=>z.n!=q.n);salva();abrePlacar(f)})):[el('li','vazio','Ainda sem tempos nesta fase. Termine uma descida ou cole o desafio de um amigo.')]));
  const c=$('copia');c.hidden=false;c.disabled=!eus;c.textContent=eus?'Copiar meu desafio':'Termine esta fase para desafiar';c.onclick=()=>copiaTexto(f,SV.rec[f],(SV.recP||[])[f]||0,c)}
async function pintaMundo(f){const c=$('copia'),eus=SV.rec[f],LI=$('lista');LI.classList.add('curta');$('sair').hidden=!SV.online;
  const bt=()=>{c.hidden=!!SV.online&&!!eus;c.disabled=!eus;c.textContent=eus?'Entrar no ranking':'Termine esta fase para entrar';if(SV.online&&eus)msgP('Seus próximos recordes entram sozinhos.');else if(eus)msgP(`Seu nome (${SV.nome}) e seu tempo ficam visíveis para todos.`)};bt();
  c.onclick=async()=>{if(SV.nome=='PILOTO'||SV.nome.length<2){msgP('Escolha seu nome primeiro.');abreGaragem(PIL);$('nomeI').focus();return}SV.online=true;salva();c.disabled=true;c.textContent='Enviando';let er='';for(let i=0;i<4;i++)if(SV.rec[i])try{await publica(i)}catch(e){er=e.erro||'rede'}if(er){SV.online=er=='nome'?false:SV.online;salva()}if(fP==f&&modoP=='mundo'&&estado=='inicio'&&!$('placar').hidden){abrePlacar(f);if(er)msgP(er=='nome'?'Esse nome não pode ir para o ranking. Troque na garagem.':'Sem conexão com o ranking agora. O jogo tenta de novo na próxima corrida.')}};
  const poe=L=>{let m=0;LI.replaceChildren(...(L.length?L.map((q,i)=>{const eu=SV.online&&!m&&q.n==limpa(SV.nome,10)&&Math.abs(q.t-eus)<.011;if(eu)m=1;return linhaP({...q,eu},i)}):[el('li','vazio','Ninguém entrou nesta fase ainda. Seja o primeiro.')]));if(SV.online&&eus&&!m&&L.length)LI.append(linhaP({n:SV.nome,t:eus,p:(SV.recP||[])[f]||0,eu:1},L.filter(q=>q.t<eus).length));const e=LI.querySelector('.eu');if(e)e.scrollIntoView({block:'nearest'})};
  if(ON[f])poe(ON[f].lista);else LI.replaceChildren(el('li','vazio','Buscando os tempos'));
  if(ON[f]&&Date.now()-ON[f].h<20000)return;const vale=()=>fP==f&&modoP=='mundo'&&!$('placar').hidden;
  try{const j=SV.online&&eus&&(SV.env||{})[f]!=SV.nome+eus?await publica(f):await pede({q:'?f='+f});ON[f]={lista:j.lista,h:Date.now()};if(vale())poe(j.lista)}catch(e){if(vale()&&!ON[f])LI.replaceChildren(el('li','vazio','Sem conexão com o ranking agora. Seus tempos continuam salvos aqui.'))}}
$('sair').onclick=async()=>{const b=$('sair');b.disabled=true;try{await pede({b:{sai:1,id:SV.uid}});SV.online=false;SV.env={};salva();for(const k in ON)delete ON[k];abrePlacar(fP);msgP('Seu nome saiu do ranking do mundo.')}catch(e){msgP('Não deu para tirar agora. Tente de novo com internet.')}b.disabled=false};
async function copiaTexto(f,t,p,b){const x=`Desci ${FASES[f].nome} em ${fmt(t)} no Bike 360°. Duvido você bater: ${LINK}#d-${codigo(f,t,p,SV.nome)}`;let ok=1;try{await navigator.clipboard.writeText(x)}catch(e){ok=0;const a=$('codI');a.value=x;if($('placar').hidden||modoP=='mundo'){modoP='amigos';abrePlacar(f)}a.focus();a.select()}const v=b.textContent;b.textContent=ok?'Copiado, mande para um amigo':'Copie o texto do campo abaixo';setTimeout(()=>b.textContent=v,2600)}
$('poe').onclick=()=>{const d=leCodigo($('codI').value);if(!d){$('msgP').textContent='Não achei um desafio válido nesse texto.';return}recebe(d);$('codI').value='';abrePlacar(d.f);msgP(`${d.n} entrou no placar com ${fmt(d.t)}.`)};
function lerLink(){const d=location.hash.startsWith('#d-')&&leCodigo(location.hash.slice(3));if(d&&!(d.n==limpa(SV.nome,10).replace(/ /g,'')&&d.t==Math.round(SV.rec[d.f]*10)/10)){recebe(d);$('txt').hidden=false;$('txt').textContent=`${d.n} desafiou você: ${fmt(d.t)} na fase ${FASES[d.f].nome}`;if(d.f<SV.lib)sel=d.f}}

// ---- fim de corrida ----
function termina(){estado='fim';const f=faseAtual,pos=1+RS.filter(r=>r.s>P.s).length,ant=SV.rec[f]||0,novoR=!ant||tempo<ant,bonus=[1500,600,0][pos-1],tot=P.pts+bonus;if(novoR){SV.rec[f]=tempo;SV.recP=SV.recP||[];SV.recP[f]=P.pts}SV.saldo+=tot;let lib=false;if(pos==1&&SV.lib<f+2&&f<3){SV.lib=f+2;lib=true}salva();$('fM').hidden=true;if(novoR&&API&&SV.online)publica(f).then(j=>{if(j&&j.pos&&faseAtual==f){$('fM').hidden=false;$('fM').textContent=`${j.pos}º no ranking do mundo`}}).catch(()=>{});
  $('fT').textContent=['Você venceu','Segundo lugar','Terceiro lugar'][pos-1];const prox=SV.placar[f].filter(q=>q.t<tempo).pop();
  $('fS').textContent=lib?`Fase ${FASES[f+1].nome} liberada.`:prox?`Faltaram ${(tempo-prox.t).toFixed(1).replace('.',',')} s para passar ${prox.n}.`:pos>1&&f<3&&SV.lib<f+2?`Vença para liberar ${FASES[f+1].nome}.`:'';
  $('fP').textContent=pos+'º';$('fP').dataset.p=pos;$('fD').replaceChildren(...[['Tempo',fmt(tempo)],['Seu melhor',fmt(SV.rec[f])],['Manobras',P.manob]].map(([a,b],i)=>{const d=el('div');d.append(el('dt','',a),el('dd','',b));if(i==1&&novoR&&ant)d.append(el('em','','Recorde'));return d}));ganhou=tot;
  $('proxima').hidden=!(f<3&&SV.lib>f+1);$('acFim').classList.toggle('so',$('proxima').hidden);$('desafia').onclick=e=>copiaTexto(f,SV.rec[f],SV.recP[f]||0,e.currentTarget);P.fim=1;const M=SV.replay?momentos.sort((a,b)=>b.nota-a.nota).slice(0,3).sort((a,b)=>a.ord-b.ord):[];if(M.length){estado='replay';mostra(null);$('hud').hidden=true;$('rep').hidden=false;$('repB').replaceChildren(...M.map(()=>el('i')));fila=M;filaI=-1;proxMomento()}else abreFim()}
let ganhou=0,momentos=[],fila=[],filaI=0;
function abreFim(){RP=null;$('rep').hidden=true;estado='fim';mostra('fim');cSuave=null;if(melhor)RP={r:melhor,u:0,laco:1};som('fim');const t0=performance.now(),n=$('fG'),v=()=>{const k=CALMO?1:cl((performance.now()-t0-350)/900);n.textContent='+'+pt(ganhou*(1-(1-k)*(1-k)));if(k<1&&estado=='fim')requestAnimationFrame(v)};v()}
function proxMomento(){const B=$('repB').children;if(B[filaI])B[filaI].style.setProperty('--k',1);filaI++;if(filaI>=fila.length)return abreFim();RP={r:fila[filaI],u:0};cSuave=null;$('repN').textContent=fila[filaI].nome}

// ---- replay ----
const CAM=['x','y','s','yaw','pit','rp','ry','lean','bal','c','bx','gira','v','vy','ar','tAr','asa','asaT','piv','queda','mn','mt','tw','wh','wp','ms'];
const foto=p=>{const o={};for(const k of CAM)o[k]=p[k];return o};
let pre=[],rec=null,RP=null,melhor=null,fimRec=0;
function guardaMomento(r){const q=r.asa&&r.dur>8;if(q){let d=0,i=r.q.length;while(i>1&&d<6.5)d+=r.q[--i].dt;r.q=r.q.slice(i);r.dur=d}const g=P.pts-r.pts0,mb=P.manob-r.man0,a=Math.round(r.alt);r.ord=momentos.length;r.nota=g+r.alt*4+mb*900;r.nome=r.asa?(g>=4000?'Pouso na mosca':'Voo de asa'):mb>1?`${mb} manobras em um salto`:mb?`Manobra a ${a} m de altura`:`Salto de ${a} m`;momentos.push(r);if(!melhor||r.nota>melhor.nota)melhor=r}
function grava(dt){if(estado!='jogo')return;const q={dt,c:[P,...RS].map(foto)};if(rec){rec.q.push(q);if(rec.q.length>2200)rec.q.length=2200;rec.dur+=dt;rec.alt=Math.max(rec.alt,P.y-solo(P.x,P.s));if(P.asa)rec.asa=1;if(P.queda>0){rec=null;pre=[];return}
    if(!P.ar&&!P.abismo){fimRec+=dt;if(fimRec>.55){const r=rec;rec=null;pre=[];guardaMomento(r)}}else fimRec=0}
  else{pre.push(q);if(pre.length>26)pre.shift();if(P.abismo&&P.ar){rec={q:pre.slice(),dur:pre.reduce((a,b)=>a+b.dt,0),alt:0,pts0:P.pts,man0:P.manob};fimRec=0}}}
const mixS=(a,b,t)=>{const o={};for(const k of CAM)o[k]=typeof a[k]=='number'?(k=='s'&&Math.abs(a[k]-b[k])>30?b[k]:a[k]+(b[k]-a[k])*t):b[k];return o};
function passoReplay(dt){const r=RP.r,alvo=RP.laco?7.5:5.2,vel=cl(r.dur/alvo,.5,3);RP.u+=dt*vel;if(RP.u>=r.dur-.02){if(RP.laco){RP.u=0;cSuave=null}else{proxMomento();return null}}
  let a=0,i=0;while(i<r.q.length-2&&a+r.q[i+1].dt<RP.u){a+=r.q[++i].dt}const A=r.q[i],B=r.q[Math.min(i+1,r.q.length-1)],t=cl((RP.u-a)/Math.max(.001,B.dt)),c=A.c.map((p,k)=>mixS(p,B.c[k],t));RP.k=RP.u/r.dur;if(!RP.laco&&estado=='replay'){const b=$('repB').children[filaI];if(b)b.style.setProperty('--k',RP.k)}c.dt=dt*vel;return c}
function cameraReplay(p){const k=RP.k,a=-2.55+3.7*ss(0,1,k),d=(p.asaT>.3?6.2:3.7)+1.6*Math.sin(k*3.14),h=1.2+2*Math.sin(k*3.14)*(1-k*.5);const x=p.x+Math.sin(a+p.yaw)*d,z=-p.s+Math.cos(a-p.yaw)*d;let y=p.y+h;y=Math.max(y,solo(x,-z)+1.1);cam.position.set(x,y,z);cam.up.set(0,1,0);cam.lookAt(p.x,p.y+(p.asaT>.3?2.3:.9),-p.s);const f=cam.aspect<1?52:44;if(cam.fov!=f){cam.fov=f;cam.updateProjectionMatrix();fovK=0}cam.updateMatrixWorld()}
$('rep').addEventListener('pointerdown',e=>{if(e.target.closest('#repP'))return;e.preventDefault();if(estado=='replay')proxMomento()});$('repP').onclick=()=>{if(estado=='replay')abreFim()};

// ---- opções ----
const CHV=[...document.querySelectorAll('[data-k]')],poeCH=()=>{for(const b of CHV)b.setAttribute('aria-checked',!!SV[b.dataset.k]);poeMudo(!SV.som)};for(const b of CHV)b.onclick=()=>{const k=b.dataset.k;SV[k]=!SV[k];salva();poeCH()};poeCH();

// ---- música: tocada nota por nota, muda de tom e ritmo em cada fase ----
let mu=null;const midi=n=>440*Math.pow(2,(n-69)/12);
function preparaMusica(){if(mu||!AC)return;const g=AC.createGain(),f=AC.createBiquadFilter(),c=AC.createDynamicsCompressor();g.gain.value=0;f.type='lowpass';f.frequency.value=900;f.connect(c).connect(g).connect(gG);mu={g,f,t:AC.currentTime+.1,n:0,cai:0}}
const voz=(tipo,fr,t,d,v,co,q=1)=>{const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();o.type=tipo;o.frequency.value=fr;f.type='lowpass';f.Q.value=q;f.frequency.setValueAtTime(co,t);f.frequency.exponentialRampToValueAtTime(Math.max(80,co*.35),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(f).connect(g).connect(mu.f);o.start(t);o.stop(t+d+.02);return o};
const chiado=(t,d,v,tp,fr)=>{const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=AC.r;f.type=tp;f.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(mu.f);s.start(t,Math.random());s.stop(t+d)};
const bumbo=(t,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);o.connect(g).connect(mu.f);o.start(t);o.stop(t+.28)};
const ACO=[[0,[0,3,7,12]],[-4,[0,4,7,12]],[3,[0,4,7,12]],[-2,[0,4,7,10]]];
function passoMusica(){if(!AC||!FASE)return;preparaMusica();const a=AC.currentTime,[raiz,bpm]=FASE.mus,d=60/bpm/4,jogo=estado=='jogo'||estado=='replay',lento=estado=='jogo'&&ts<.85,vz=jogo?cl((Math.abs(P.v)-12)/34):0,ab=estado=='jogo'&&P.abismo&&P.ar;
  const nv=!SV.musica||estado=='carga'?0:lento?0:jogo?.30+.16*vz:.17;mu.g.gain.setTargetAtTime(nv,a,lento?.05:.12);mu.f.frequency.setTargetAtTime(lento?120:jogo?900+9000*vz*vz+(ab?6000:0):1300,a,lento?.05:.3);
  if(ab&&!lento&&!mu.cai&&P.tAr>.62){mu.cai=1;mu.t=a+.02;mu.n=0;chiado(a+.02,1.6,.5,'highpass',3000);bumbo(a+.02,1.4);voz('sawtooth',midi(raiz-24),a+.02,1.8,.5,900)}if(!P.ar)mu.cai=0;
  if(mu.t<a-.3)mu.t=a+.05;while(mu.t<a+.16){const t=mu.t,n=mu.n,p=n%16,b=Math.floor(n/16),[tr,ac]=ACO[b%4],r=raiz+tr;
    if(jogo){if(p==0||p==10||(vz>.7&&p==7&&b%2))bumbo(t,.95);if(p==4||p==12){chiado(t,.17,.42,'highpass',1500);voz('triangle',190,t,.1,.35,1500)}if(vz>.25&&p%2==0)chiado(t,.035,p%4==2?.17:.09,'highpass',7500);if(vz>.6&&p%2)chiado(t,.02,.06,'highpass',9000);
      if([0,3,6,8,11,14].includes(p))voz('sawtooth',midi(r-24+(p==14?7:p==8?12:0)),t,d*2.2,.34,260+900*vz,4);
      if(vz>.35)voz('square',midi(r+12+ac[(p*3+b)%4]+(p%8>5?12:0)),t,d*1.6,.055+.05*vz,1200+3200*vz,2)}
    else if(p%2==0)voz('triangle',midi(r+ac[(p/2*3+b)%4]+12),t,d*5,.13,1500);
    if(p==0)for(const k of[0,1,2])for(const de of[-.06,.06])voz('sawtooth',midi(r+ac[k]+de),t,d*17,.05,jogo?700+1100*vz:620);
    if(jogo&&b%8==7&&p==0)chiado(t,d*16,.10,'bandpass',2600);mu.t+=d;mu.n++}}
function som2(n){if(!AC)return;if(n=='compra')[659,880,1319].forEach((f,i)=>nota(f,.22,.25,i*.08));else if(n=='anel'){nota(988,.12,.2);nota(1480,.25,.22,.06)}else if(n=='aba')toc(1700,.05,.18,'bandpass',900);else if(n=='asa')toc(300,.5,.8,'bandpass',900)}
if(SV.nivel>0&&SV.nivel<5){poeNivel(SV.nivel|0);folga=6}self.guardaNivel=n=>{SV.nivel=n;salva()};camera=SV.cam3??1;self.guardaCam=c=>{SV.cam3=c;salva()};
partida();
// contador de visitas da Vercel, só no site publicado
if(API&&!self.API_TESTE){const s=document.createElement('script');s.defer=true;s.src='/_vercel/insights/script.js';document.head.append(s)}
