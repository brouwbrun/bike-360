// Mundo: traçado da pista, relevo, vegetação, céu. Frente da bike = -z; "s" = metros percorridos (s = -z).
const FIM=4200, S0=96, NL=FIM+S0+960, CH=24;
const SOL=new THREE.Vector3(.27,.36,-.9).normalize();
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
let _sd=7;const rnd=()=>{_sd=(_sd*1664525+1013904223)>>>0;return _sd/4294967296};
const PT=new Float32Array(65536),semeia=k=>{_sd=k;for(let i=0;i<65536;i++)PT[i]=rnd()};semeia(7);
function vn(x,y){let i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
  const a=(i&255)+((j&255)<<8),b=(i+1&255)+((j&255)<<8),c=(i&255)+((j+1&255)<<8),d=(i+1&255)+((j+1&255)<<8);
  return mix(mix(PT[a],PT[b],f),mix(PT[c],PT[d],f),g)}
const fbm=(x,y,o=4)=>{let s=0,a=.5,n=0;for(let k=0;k<o;k++){s+=a*vn(x,y);n+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return s/n};

// ---- traçado ----
const SALTOS=[],curvasF=[0,0];let FASE=null,ALVO=null;
const J=(...a)=>a.map(([s,h,d,asa])=>d?{s,h,g:1,d,asa}:{s,h});
// cada fase: traçado próprio, luz, cores e chão. tm = [mata, neve, seco, noite]
const FASES=[
 {nome:'Serra',crv:[1.05,.08],bosque:[4,5,7,4,3],sat:1.16,ceu:[.64,.10,[1.04,.98,1.0]],esp:[0,1,2,3],mt:[.55,.035],arcos:3,sub:'Mata verde ao pôr do sol',sem:7,cur:[0,0],sol:[.27,.36,-.9],saltos:J([330,2,95],[810,1.8],[1040,2],[1330,2.4,125],[1850,2],[2070,2.1],[2370,2.6,150],[2880,2],[3100,2.1],[3400,2.8,185,1]),capim:1,mata:1,tm:[1,0,0,0],
  LUZ:[3.5,2.55,1.55],cG1:[.030,.046,.012],cG2:[.150,.130,.036],cG3:[.085,.115,.020],cT1:[.165,.070,.036],cT2:[.260,.126,.068],cR1:[.035,.036,.034],cR2:[.27,.25,.205],cN1:[.300,.410,.540],cN2:[.640,.590,.510],cNS:[.26,.16,.071],cZe:[.10,.215,.43],cA1:[.24,.21,.13],cA2:[.42,.46,.54],cGl:[1,.70,.38],cM1:[.030,.060,.060],cM2:[.40,.37,.21],cNu:[1,1,1],cC1:[.040,.062,.014],cC2:[.185,.160,.040],cV1:[.026,.050,.011],cV2:[.150,.150,.026],cPo:[.62,.36,.18],ex:.64,raio:1,hemi:[0x9fb4d0,0x5a5230,2.1],luz:[0xffcf96,3.4],mus:[57,150]},
 {nome:'Cânion',crv:[1.45,.20],sat:1.14,ceu:[.72,.22,[.62,.92,1.35]],esp:[12,2,15,8],mt:[.35,.035],arcos:7,sub:'Paredões vermelhos e sol de rachar',sem:91,cur:[2.1,1.3],sol:[-.30,.55,-.78],saltos:J([240,2],[480,2.3,125],[1010,2.5,150],[1520,2.2],[1690,2],[1870,2.3],[2170,2.6,185],[2710,2.5,160],[3190,2.2],[3440,2.8,215,1]),capim:.3,mata:.75,tm:[.12,0,1,0],
  LUZ:[2.95,2.42,1.92],cG1:[.190,.058,.040],cG2:[.390,.138,.092],cG3:[.105,.110,.038],cT1:[.300,.140,.096],cT2:[.500,.285,.200],cR1:[.190,.050,.034],cR2:[.480,.172,.112],cN1:[.330,.225,.215],cN2:[.560,.360,.250],cNS:[.24,.13,.05],cZe:[.060,.185,.470],cA1:[.44,.23,.17],cA2:[.42,.46,.58],cGl:[1,.76,.46],cM1:[.240,.085,.072],cM2:[.600,.255,.170],cNu:[1,.96,.92],cC1:[.060,.075,.022],cC2:[.200,.215,.070],cV1:[.034,.050,.014],cV2:[.130,.150,.045],cPo:[.78,.44,.22],ex:.56,raio:.8,hemi:[0xa9bede,0x8a4a28,2.2],luz:[0xffdcae,3.7],mus:[52,142]},
 {nome:'Neve',crv:[1.2,.17],bosque:[4,5,4,7],sat:1.18,ceu:[.66,.28,[.80,.95,1.35]],esp:[4,5,7,4],mt:[1.25,.055],arcos:2,sub:'Gelo na trilha: a bike escorrega',sem:333,cur:[4.0,.4],sol:[.36,.27,-.89],gelo:1,saltos:J([260,1.9],[410,2.1],[690,2.4,165],[1210,1.9],[1370,2.2],[1540,2],[1720,2.3],[2010,2.6,200],[2540,2],[2690,2.3],[2870,2],[3080,2.2],[3400,2.9,230,1]),capim:.12,mata:1.1,tm:[1,1,0,0],
  LUZ:[2.75,2.05,1.65],cG1:[.250,.290,.370],cG2:[.560,.590,.650],cG3:[.420,.460,.530],cT1:[.300,.350,.440],cT2:[.500,.540,.610],cR1:[.030,.036,.048],cR2:[.210,.220,.250],cN1:[.330,.390,.490],cN2:[.540,.500,.510],cNS:[.30,.17,.12],cZe:[.130,.240,.460],cA1:[.22,.26,.36],cA2:[.36,.44,.60],cGl:[1,.70,.50],cM1:[.090,.130,.220],cM2:[.860,.820,.840],cNu:[1,.95,.98],cC1:[.080,.080,.060],cC2:[.260,.230,.160],cV1:[.010,.024,.016],cV2:[.040,.068,.040],cPo:[.86,.90,.98],ex:.55,raio:.9,hemi:[0xa8c0ea,0x8794b0,2.4],luz:[0xffd2b0,2.9],mus:[55,146]},
 {nome:'Noite',crv:[1.25,.20],bosque:[4,5,7,3],sat:1.25,ceu:[.12,.25,[1,1,1]],esp:[3,0,7,2],mt:[.75,.03],arcos:3,sub:'Lua, farol e o vale aceso lá embaixo',sem:1207,cur:[5.2,2.6],sol:[.30,.42,-.86],saltos:J([310,2.4,150],[830,2.6,190],[1390,2.2],[1560,2.4],[1800,2.7,205],[2330,2.8,225],[2870,2.6,170],[3420,3,250,1]),capim:1,mata:1,tm:[1,0,0,1],
  LUZ:[0.405,0.567,0.891],cG1:[.020,.036,.014],cG2:[.090,.105,.040],cG3:[.050,.080,.024],cT1:[.150,.075,.045],cT2:[.240,.130,.080],cR1:[.030,.032,.036],cR2:[.200,.200,.200],cN1:[.010,.017,.032],cN2:[.030,.045,.075],cNS:[.040,.055,.080],cZe:[.004,.009,.024],cA1:[0.034,0.044,0.068],cA2:[0.068,0.105,0.196],cGl:[.36,.46,.62],cM1:[.006,.010,.020],cM2:[.034,.048,.078],cNu:[.075,.095,.150],cC1:[.030,.050,.016],cC2:[.120,.125,.045],cV1:[.016,.034,.012],cV2:[.070,.085,.028],cPo:[.30,.24,.20],ex:.95,raio:.35,hemi:[0x4a6090,0x141a22,1.27],luz:[0x9db8ff,1.20],mus:[50,154]}];
const cX=new Float32Array(NL+2),cH=new Float32Array(NL+2),cM=new Float32Array(NL+2),wE=new Float32Array(NL+2),wD=new Float32Array(NL+2),cG=new Float32Array(NL+2),cB=new Float32Array(NL+2);
function tracado(){const inc=new Float32Array(NL+2);cX.fill(0);cH.fill(0);cG.fill(0);cB.fill(0);const[c0,c1]=FASE.cur;
  for(let i=0;i<=NL+1;i++){const s=i-S0;let m=-.44+.13*Math.sin(s*.009)+.05*Math.sin(s*.021+1),reto=0;
    for(const j of SALTOS){const u=s-j.s;
      if(j.g){m=mix(m,-.06,ss(-80,-45,u)*(1-ss(-3,0,u)));m=mix(m,-.62,ss(-1,3,u)*(1-ss(300,375,u)));m=mix(m,-.2,ss(320,380,u)*(1-(j.asa?ss(660,710,u):ss(400,440,u))));if(u>=1&&u<=4)m=-j.d/4;cG[i]=Math.max(cG[i],ss(-95,-45,u)*(1-ss(0,1,u)));cB[i]=Math.max(cB[i],ss(-110,-10,u)*(1-ss(330,450,u)));reto=Math.max(reto,ss(-110,-60,u)*(1-(j.asa?ss(640,700,u):ss(370,450,u))))}
      else reto=Math.max(reto,ss(-80,-40,u)*(1-ss(80,130,u)))}
    m=mix(m,-.1,ss(24,10,s));m=mix(m,-.85,ss(22,40,s)*(1-ss(130,190,s)));m=mix(m,-.04,ss(FIM-20,FIM+80,s));reto=Math.max(reto,ss(40,10,s),ss(FIM-60,FIM-20,s));
    inc[i]=m;const[k1,k2]=FASE.crv,c=((.30*Math.sin(s*.0092+.6+c0)+.17*Math.sin(s*.0205+c1))*k1+k2*Math.sin(s*.034+c0*2+.4))*(1-reto);
    if(i){cX[i]=cX[i-1]+c;cH[i]=cH[i-1]+m}
    // paredões de um lado da pista, longe dos saltos grandes
    let q=1;for(const j of SALTOS)if(j.g)q*=1-ss(-130,-90,s-j.s)*(1-ss(330,400,s-j.s));
    wE[i]=q*(ss(.60,.72,vn(s*.0085+3.3,4.5)));wD[i]=q*(ss(.62,.74,vn(s*.0085+40.7,9.5)))*(1-wE[i]);
    // fendas: paredão dos dois lados, colado na trilha
    let fd=ss(50,82,s)*(1-ss(150,190,s));for(const j of SALTOS)if(j.g&&!j.asa){const u=s-j.s;fd=Math.max(fd,ss(560,600,u)*(1-ss(690,735,u)))}fd*=q>.02?1:0;cF[i]=fd;wE[i]=Math.max(wE[i],fd*(.96+.04*vn(s*.1,2)));wD[i]=Math.max(wD[i],fd*(.96+.04*vn(s*.1,7)));cK[i]=(1-reto)*((.30*.0092*Math.cos(s*.0092+.6+c0)+.17*.0205*Math.cos(s*.0205+c1))*k1+k2*.034*Math.cos(s*.034+c0*2+.4));
  }
  let ac=0;const w=130;const ps=new Float64Array(NL+3);for(let i=0;i<=NL+1;i++)ps[i+1]=(ac+=cH[i]);
  for(let i=0;i<=NL+1;i++){const a=Math.max(0,i-w),b=Math.min(NL+1,i+w);cM[i]=(ps[b+1]-ps[a])/(b-a+1)}
}
const arr=(A,s)=>{s=cl(s+S0,0,NL);const i=s|0;return A[i]+(A[i+1]-A[i])*(s-i)};
const eixoX=s=>arr(cX,s), rumo=s=>Math.atan(eixoX(s+1.5)-eixoX(s-1.5)>0?(eixoX(s+1.5)-eixoX(s-1.5))/3:(eixoX(s+1.5)-eixoX(s-1.5))/3);
function rampa(s,a){let r=0;for(const j of SALTOS){const u=s-j.s;if(u>-12&&u<1.2){const t=(u+12)/12;r+=j.h*(u<0?t*t:1-u/1.2)*(1-ss(3.8,6,a))}}return r}
const rioA=(s,d)=>178+34*Math.sin(s*.0061+(d<0?0:2.4))+13*Math.sin(s*.0173);
const cF=new Float32Array(NL+2),cK=new Float32Array(NL+2);
function altura(x,s){
  const h=arr(cH,s),hm=arr(cM,s),d=x-eixoX(s),a=Math.abs(d),sd=d<0?0:50;
  const gz=arr(cG,s),ab=arr(cB,s),R=mix(11+5*vn(s*.018,sd+.5),4.2,gz),k=mix(.8+.45*vn(s*.03,sd+7.5),2.1,gz);
  let y=h-k*(Math.sqrt(a*a+R*R)-R);
  const sulco=vn(s*.055+a*.012,sd+21.5)-.5; y+=sulco*ss(9,40,a)*16;
  y+=(vn(x*.21,s*.21)-.5)*.75*ss(3,9,a)+(vn(x*.7,s*.7)-.5)*.2*ss(2.6,4.5,a);
  // curva inclinada: o lado de dentro fica mais baixo
  {const b=cl(arr(cK,s)*62,-.30,.30);y-=cl(d,-6,6)*b*(1-ss(7,24,a))}
  const W=arr(d<0?wE:wD,s),Fd=arr(cF,s);
  if(W>0){const pw=h+(36-8*Fd)*ss(7+2*vn(s*.09,3.3)-Fd*(2.4-1.5*vn(s*.16,sd+4)),21-Fd*7,a)+Fd*(5*vn(s*.11,sd+13)*ss(6,11,a)-2)*ss(5,8,a)+7*(fbm(x*.05,s*.05,3)-.4)*ss(8,25,a)-.75*Math.max(0,a-34);y=mix(y,Math.max(y,pw),W)}
  const f=ss(25,220,a),rio=Math.exp(-Math.pow((a-rioA(s,d))/46,2));
  let v=hm-92-78*ab-rio*9+f*(1-.93*rio)*(150*(fbm(x*.0042+5,s*.0042,4)-.42)+34*(1-Math.abs(2*vn(x*.011,s*.011+30)-1)))-Math.max(0,a-500)*.06;
  if(FASE.tm[2]&&a>40){const t=v/30,k=Math.floor(t);v=mix(v,30*(k+ss(.30,.62,t-k)),ss(40,120,a)*(1-rio))}
  const q=cl(.5+.5*(y-v)/16);y=mix(v,y,q)+16*q*(1-q);
  return y-.1*(1-ss(.2,2.2,a))+rampa(s,a)}

// ---- malha do relevo ----
const LAT=[0,.45,.9,1.4,2,2.7,3.5,4.6,6,7.8,10,12.6,15.6,19,23,28,34,41,50,61,75,92,113,140,172,212,262,325,405,510,650,840,1080];
const OFF=[...LAT.slice(1).map(v=>-v).reverse(),...LAT],NX=OFF.length,NS=NL+1;
const GH=new Float32Array(NX*NS),GS=new Float32Array(NX*NS).fill(1);
function gi(d){let a=0,b=NX-1;if(d<=OFF[0])return 0;if(d>=OFF[b])return b-1;while(b-a>1){const m=a+b>>1;OFF[m]<=d?a=m:b=m}return a}
function solo(x,s,G=GH){s=cl(s+S0,0,NS-2);const i=s|0,f=s-i;const L=r=>{const d=x-cX[r],k=gi(d),t=cl((d-OFF[k])/(OFF[k+1]-OFF[k])),o=r*NX+k;return G[o]+(G[o+1]-G[o])*t};return mix(L(i),L(i+1),f)}

// ---- GLSL comum ----
const U={uT:{value:0},uModo:{value:0},uN:{value:null},uS:{value:SOL},uP:{value:new THREE.Vector4()},uR:{value:new THREE.Vector4()},uSm:{value:null},uSM:{value:new THREE.Matrix4()},uSk:{value:0},uDs:{value:null},uTm:{value:new THREE.Vector4()},uFp:{value:new THREE.Vector4()},uFd:{value:new THREE.Vector3(0,0,-1)},uAlvo:{value:new THREE.Vector4()},tTer:{value:null},tRoc:{value:null},tGra:{value:null},tRel:{value:null},tVal:{value:null},mVal:{value:new THREE.Vector3()},mRoc:{value:new THREE.Vector3()},mTer:{value:new THREE.Vector3()},uMt:{value:new THREE.Vector2()},uCe:{value:null},uCf:{value:null},uCa:{value:new THREE.Vector4()},uPl:{value:null},tLaj:{value:null},uCt:{value:new THREE.Vector3(1,1,1)},uEsp:{value:new THREE.Vector4()}};let FVAL={};const FCEU=[];
async function carregaFotos(){const im=u=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u}),tx=(i,m)=>{const t=new THREE.Texture(i);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;if(!m){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}t.needsUpdate=true;return t};
 await Promise.all(CEUS.map(async(c,n)=>{const[a,b]=await Promise.all([im(c.c),im(c.f)]);FCEU[n]=[tx(a),tx(b)]}));U.uPl.value=tx(await im(PLANTAS),1);U.uPl.value.anisotropy=4;await Promise.all(Object.entries({tGra:'gra',tRel:'rel',val:'val',nev:'nev',tLaj:'laj',can:'can',pis:'pis',ter0:'ter',roc0:'roc'}).map(([k,n])=>new Promise(ok=>{const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=k=='tRel'?4:8;if(k!='tRel')t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;U[k]?U[k].value=t:FVAL[k]=t;ok()};i.onerror=ok;i.src=FOTOS[n]})))}
const CORES=['LUZ','cG1','cG2','cG3','cT1','cT2','cR1','cR2','cN1','cN2','cNS','cZe','cA1','cA2','cGl','cM1','cM2','cNu','cC1','cC2','cV1','cV2','cPo'];for(const k of CORES)U[k]={value:new THREE.Vector3()};
function aplicaTema(){for(const k of CORES)U[k].value.set(...FASE[k]);U.uTm.value.set(...FASE.tm);U.uMt.value.set(...FASE.mt);U.uCa.value.set(Math.atan2(SOL.x,-SOL.z),FASE.ceu[0],FASE.ceu[1],CEUS[FASES.indexOf(FASE)].l);U.uEsp.value.set(...FASE.esp);U.uCt.value.set(...FASE.ceu[2]);{const k=FCEU[FASES.indexOf(FASE)];if(k){U.uCe.value=k[0];U.uCf.value=k[1]}}SOL.set(...FASE.sol).normalize()}
// sombra projetada das árvores da beira da trilha: faixa de 16 m, 4 px/m, dobrada em 6 colunas
const SBW=576,SBH=2048,SB=new Float32Array(SBW*SBH);
function sbPonto(d,s,r,f){const cx=(d+8)*4,cy=s*4;for(let j=Math.floor(cy-r*8);j<=cy+r*8;j++)for(let i=Math.floor(cx-r*4);i<=cx+r*4;i++){if(i<0||i>63||j<0||j>=SBH*9)continue;const u=(i+.5-cx)/(r*4),v=(j+.5-cy)/(r*8),q=u*u+v*v;if(q<1){const o=(j%SBH)*SBW+(j/SBH|0)*64+i;SB[o]=1-(1-SB[o])*(1-f*(1-q*q))}}}
const sbLe=(d,s)=>{const i=Math.round((d+8)*4),j=Math.round(s*4);return i<0||i>63||j<0||j>=SBH*9?0:SB[(j%SBH)*SBW+(j/SBH|0)*64+i]};
const AR=`uniform float uT;uniform int uModo;uniform sampler2D uN;uniform vec3 uS;uniform vec4 uP,uR,uTm,uFp,uAlvo;uniform vec3 uFd,LUZ,cG1,cG2,cG3,cT1,cT2,cR1,cR2,cN1,cN2,cNS,cZe,cA1,cA2,cGl,cM1,cM2,cNu,cC1,cC2,cV1,cV2;
vec3 farol(vec3 w,vec3 N){if(uFp.w<=0.)return vec3(0.);vec3 d=w-uFp.xyz;float l=length(d);d/=l;return vec3(1.,.88,.68)*uFp.w*smoothstep(.72,.975,dot(d,uFd))*clamp(dot(N,-d)*.75+.32,0.,1.)*11./(1.+l*.20+l*l*.0032);}
uniform sampler2D uCf;uniform vec4 uCa;
vec3 nevoa0(vec3 r){float m=max(dot(normalize(vec3(r.x,r.y*.35,r.z)),normalize(vec3(uS.x,0.,uS.z))),0.);
 return mix(cN1,cN2,m*m)+cNS*pow(m,14.);}
vec3 nevoa(vec3 r){float u=(atan(r.x,-r.z)-uCa.x)*.159155+.5;return mix(nevoa0(r),texture2D(uCf,vec2(u,.5)).rgb*uCa.y,uCa.z);}
vec3 ar(vec3 c,vec3 w){vec3 r=w-cameraPosition;float d=length(r);float f=1.-exp(-pow(d*.00088,1.9));f*=.97;return mix(c,nevoa(r/d),f);}
vec3 ceuR(vec3 r){float mu=max(dot(r,uS),0.);vec3 c=mix(nevoa(r)*1.5,cZe,1.-exp(-max(r.y,0.)*4.2));return c+cGl*(pow(mu,5.)*.16+pow(mu,26.)*.55+pow(mu,170.)*1.6)+cGl*pow(mu,1400.)*(uTm.w>.5?3.:14.);}
vec3 ceuAmb(float y){return mix(cA1,cA2,y*.5+.5);}`;
async function texRuido(){const n=512,d=new Uint8Array(n*n*4),h=(P,x,y,s)=>PT[((x%P+P)%P)+s*37+(((y%P+P)%P)+s*11&255)*256&65535];
  const tv=(x,y,P,s)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(h(P,i,j,s),h(P,i+1,j,s),f),mix(h(P,i,j+1,s),h(P,i+1,j+1,s),f),g)};
  const F=(x,y,P,o,s)=>{let r=0,a=.5,t=0;for(let k=0;k<o;k++){r+=a*tv(x*P/n,y*P/n,P,s+k);t+=a;a*=.55;P*=2}return r/t};
  const cel=(x,y,P,s)=>{x=x*P/n;y=y*P/n;const i=Math.floor(x),j=Math.floor(y);let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=i+a+h(P,i+a,j+b,s)-x,v=j+b+h(P,i+a,j+b,s+1)-y;m=Math.min(m,u*u+v*v)}return Math.sqrt(m)};
  for(let y=0;y<n;y++){if(y%8==7){await espera();self.carga&&carga(.12*y/n)}for(let x=0;x<n;x++){const o=(y*n+x)*4;d[o]=255*cl((F(x,y,4,5,1)-.5)*1.7+.5);d[o+1]=255*cl((F(x,y,32,4,5)-.5)*1.7+.5);d[o+2]=255*cl(1-cel(x,y,24,2)*1.05);d[o+3]=255*cl((F(x,y,8,3,9)-.5)*1.8+.5)}}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}

const matSolo=()=>new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec2 aD;varying vec3 vW,vN;varying vec2 vD;
void main(){vW=position;vN=normal;vD=aD;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
fragmentShader:AR+`varying vec3 vW,vN;varying vec2 vD;
uniform sampler2D uSm;uniform mat4 uSM;uniform float uSk;
float smb(vec3 w){if(uSk<.5)return 1.;vec4 q=uSM*vec4(w,1.);vec3 p=q.xyz/q.w;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.49||p.z>1.)return 1.;float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec4 t=texture2D(uSm,p.xy+vec2(float(i),float(j))*.0016);float d=dot(t,vec4(1./16777216.,1./65536.,1./256.,1.)*(255./256.));s+=step(p.z-.003,d);}return s/9.;}
uniform sampler2D uDs,tTer,tRoc,tGra,tRel,tVal,tLaj;uniform vec3 mVal,mRoc,mTer;
float arvS(){float s=-vW.z,d=vD.x;if(abs(d)>7.6||s<1.||s>4600.)return 0.;float k=floor(s/512.);float y=fract(s/512.);return texture2D(uDs,vec2((k*64.+(d+8.)*4.)/576.,y)).r*smoothstep(7.6,6.,abs(d));}
float alt(vec2 p){return texture2D(tRel,p*.30).r*.075+texture2D(uN,p*.41).g*.036+texture2D(uN,p*.073).g*.16;}
float bola(vec4 b){if(b.w<=0.)return 0.;vec2 p=vW.xz-b.xy;vec2 e=normalize(-uS.xz);p-=e*b.z;float l=dot(p,e),c=dot(p,vec2(-e.y,e.x));return exp(-(l*l*1.1+c*c*7.))*b.w;}
void main(){vec3 N=normalize(vN);float dist=length(vW-cameraPosition);vec2 p=vW.xz;
 vec4 g=texture2D(uN,p*.011),m=texture2D(uN,p*.073),f=texture2D(uN,p*.41);vec2 e=uS.xz*.035;
 float near=exp(-dist*.02);
 float em=(f.g-texture2D(uN,(p+e)*.41).g)*2.4*near+(m.g-texture2D(uN,(p+e*5.)*.073).g)*1.5;
 float a=abs(vD.x),larg=2.25+(m.r-.5)*1.1+(f.r-.5)*.5;
 float tr=1.-smoothstep(larg-.28,larg+.3,a);
 float pl=smoothstep(.3,.55,N.y);tr*=pl;float pisado=pl*(1.-smoothstep(larg-.1,larg+1.1,a+(f.g-.5)*1.6));float zs=-vW.z;float ra=178.+34.*sin(zs*.0061+(vD.x<0.?0.:2.4))+13.*sin(zs*.0173);float rl=abs(a-ra)+(m.r-.5)*7.;float agua=1.-smoothstep(9.,11.,rl);float areia=(1.-smoothstep(12.,19.,rl))*(1.-agua);float estr=1.-smoothstep(2.6,3.4,abs(a-ra+34.+6.*sin(zs*.021)));
 float rk=smoothstep(.66,.5,N.y+(g.r-.5)*.3+(m.r-.5)*.16)*(1.-tr);
 vec3 gr=mix(cG1,cG2,smoothstep(.25,.8,g.r*.6+m.r*.45));gr=mix(gr,cG3,smoothstep(.46,.66,g.a+(m.g-.5)*.35)*(.6+.3*uTm.z));
 gr*=.62+.75*f.g;
 float flo=smoothstep(.42,.6,g.r*.5+m.a*.35+smoothstep(20.,90.,a)*.28-.06)*smoothstep(12.,30.,a)*(1.-rk*.6);
 {vec3 v1=texture2D(tVal,p*.0135).rgb,v2=texture2D(tVal,vec2(p.y,-p.x)*.0043+.3).rgb;vec3 va=mix(v1,v2,.35)/mVal;va=mix(vec3(dot(va,vec3(.33))),va,mix(.8,.12,uTm.z));gr=mix(gr,mix(cG1,cG2,.62)*pow(va,vec3(1.25)),smoothstep(13.,34.,a)*mix(.9,.78,uTm.x));flo*=1.-.45*smoothstep(.75,1.35,dot(v1/mVal,vec3(.33)));}
 flo*=uTm.x;vec2 q=p*.052;float cp=texture2D(uN,q).b,cs=texture2D(uN,q+uS.xz*.007).b;
 vec3 arv=mix(vec3(.006,.014,.005),vec3(.150,.150,.030),smoothstep(.25,.9,cp+(m.g-.5)*.5))*(.55+.8*m.g);
 arv=mix(arv,vec3(.30,.33,.38)*(.4+.9*smoothstep(.45,.9,cp)),uTm.y*.6);gr=mix(gr,arv,flo);
 vec3 f1=texture2D(tTer,p*.30).rgb,f2=texture2D(tTer,vec2(p.y,-p.x)*.083+.37).rgb;vec3 ft=mix(f1,f2,.38)/mTer;ft=mix(ft,vec3(dot(ft,vec3(.33))),max(uTm.y,uTm.z*.4));
 vec3 g1=texture2D(tGra,p*.24).rgb/vec3(0.3151,0.2323,0.1036),g2=texture2D(tGra,vec2(p.y,-p.x)*.061).rgb/vec3(0.3151,0.2323,0.1036);vec3 fg=mix(g1,g2,.4);float gl=dot(fg,vec3(.33));fg=mix(vec3(gl),fg,.55*(1.-uTm.y));gr*=mix(vec3(1.),pow(fg,vec3(1.35)),(1.-uTm.y*.6)*mix(1.,.45,smoothstep(40.,160.,dist)));
 vec3 terra=mix(cT1,cT2,m.r)*mix(vec3(.78+.42*f.r),pow(ft,vec3(1.25))*(.86+.25*f.r),.85);terra=mix(terra,cT1*.8,smoothstep(.35,.0,abs(a-.12-(m.a-.5)*.4))*.25);
 terra=mix(terra,cT2*1.9,smoothstep(.76,.9,texture2D(uN,p*.19).b)*.28*near);
 float ho=abs(N.x)>abs(N.z)?p.y:p.x;vec2 re=vec2(ho*.055+m.r*.05,vW.y*.016);float est=texture2D(uN,re).r*.6+texture2D(uN,vec2(ho*.16,vW.y*.07)).g*.4;
 vec2 ur=vec2(ho,vW.y);vec3 fr0=mix(texture2D(tRoc,ur*.088).rgb,texture2D(tRoc,vec2(-ur.x,ur.y)*.0237+.21).rgb,.45)/mRoc;fr0=mix(vec3(dot(fr0,vec3(.33))),fr0,.55-.3*uTm.y);float rh=texture2D(tRel,ur*.088).g*.6+texture2D(tRel,vec2(-ur.x,ur.y)*.0237+.21).g*.7;
 vec3 pd=mix(cR1,cR2,smoothstep(.12,.68,est))*mix(vec3(1.),pow(fr0,vec3(1.45)),.9);if(uTm.z>.5){float by=vW.y+(g.r-.5)*9.;float ba=texture2D(uN,vec2(.37,by*.0125)).r;pd*=mix(vec3(.62,.50,.46),vec3(1.35,1.28,1.22),smoothstep(.38,.62,ba));pd=mix(pd,vec3(.62,.44,.30),smoothstep(.70,.80,texture2D(uN,vec2(.11,by*.021)).g)*.22);}pd=mix(pd,gr*.8,smoothstep(.55,.75,g.a+.25*m.r)*.65);
 gr=mix(gr,vec3(.30,.235,.15)*(.8+.4*f.g),areia*.8);gr=mix(gr,vec3(.33,.21,.12),estr*.85);float laj=0.;if(tr>.01&&abs(vD.x)<4.&&zs>1.){float kk=floor(zs/512.);laj=texture2D(uDs,vec2((kk*64.+(vD.x+8.)*4.)/576.,fract(zs/512.))).g;laj=smoothstep(.30,.62,laj*(.62+.75*texture2D(uN,floor(vec2(vD.x*1.3,zs*1.15))*.137).r));vec3 lj=texture2D(tLaj,vec2(vD.x,zs)*.36).rgb;terra=mix(terra,mix(lj*1.75,terra*1.1,smoothstep(.55,.85,m.a*.6+f.r*.4)*.7)*mix(vec3(1.05,1.,.94),vec3(1.3,1.38,1.5),uTm.y),laj*.93);}
 vec3 c=mix(gr,mix(gr,terra,.62),pisado*.6);c=mix(c,pd,rk);c=mix(c,terra,tr);
  float a0=alt(p),nn=near*(1.-rk);vec2 gd=vec2(a0-alt(p+vec2(.035,0.)),a0-alt(p+vec2(0.,.035)))/.035;
 float sul=(a-.12)*exp(-pow((a-.12)/.3,2.))*.9*tr*sign(vD.x);
 float poca=smoothstep(46.,70.,-vW.z)*tr*smoothstep(.69,.75,m.a*.55+g.r*.45+smoothstep(.55,.0,a)*.05)*smoothstep(90.,40.,dist);
 vec3 Nd=normalize(N+vec3(gd.x*.85-sul*.5,0.,gd.y*.85)*nn*(1.-poca));
 float umi=tr*smoothstep(.56,.68,m.a*.55+g.r*.45);
 c*=1.-umi*.45;
 float som=vD.y*(1.-.86*arvS());float ndl=dot(Nd,uS);
 float em2=mix(em,(cp-cs)*3.2+em*.4,flo);if(rk>.0){float r2=texture2D(tRel,ur*.088+vec2(.004,.005)).g*.6+texture2D(tRel,vec2(-ur.x,ur.y)*.0237+.21+vec2(-.004,.005)).g*.7;em2=mix(em2,clamp((rh-r2)*3.4,-.7,.7),rk);}
 em2*=1.-tr*.75;float dif=clamp(ndl*.85+.2+em2*1.25,0.,1.25);
 float bl=min((1.-bola(uP)*.6)*(1.-bola(uR)*.6),.12+.88*smb(vW));
 vec3 V=normalize(cameraPosition-vW);float back=pow(max(dot(-V,uS),0.),5.);
 vec3 L=LUZ*dif*som*bl*(1.+back*.7*(1.-rk)*(1.-tr))+ceuAmb(N.y)*(.62+.38*bl)*(.75+em2*.6);
 if(uTm.w>.5){L+=farol(vW,Nd);float zq=-vW.z,k0=floor(zq/44.+.5),ld=mod(k0,2.)<.5?-3.6:3.6;vec2 e4=vec2(vD.x-ld,zq-k0*44.);L+=vec3(1.9,1.05,.42)*exp(-dot(e4,e4)*.045);}
 if(uAlvo.w>0.){float ra2=length(vW.xz-uAlvo.xy);if(ra2<uAlvo.w){float k2=floor(ra2/uAlvo.w*4.);c=mix(c,mod(k2,2.)<.5?vec3(.62,.02,.02):vec3(.80,.78,.74),.86);L+=vec3(.5)*uTm.w;}}
 vec3 o=c*L;
 vec3 Hh=normalize(V+uS);float rug=mix(.62,.26,umi),a2=rug*rug*rug*rug,nh=max(dot(Nd,Hh),0.),dn=nh*nh*(a2-1.)+1.;float fr=.04+.96*pow(1.-max(dot(Hh,V),0.),5.);
 o+=LUZ*som*bl*min(a2/(3.14*dn*dn),5.)*(1.-poca)*fr*.25*max(dot(Nd,uS),0.)*(tr*.9+rk*.35);
 if(poca>.01){vec3 wn=normalize(vec3((m.g-.5)*.03,1.,(f.g-.5)*.03));vec3 rf=reflect(-V,wn);rf.y=abs(rf.y);float F=.05+.95*pow(1.-max(dot(V,wn),0.),4.);o=mix(o,mix(c*L*.35,ceuR(rf)*vec3(1.05,.97,.84)*(.45+.55*som*bl),clamp(F*1.25+.12,0.,1.)),poca);}
 if(agua>.01){vec3 wn=normalize(vec3((m.g-.5)*.10,1.,(f.g-.5)*.10));vec3 rf=reflect(-V,wn);rf.y=abs(rf.y);float F=.06+.94*pow(1.-max(dot(V,wn),0.),3.);o=mix(o,mix(vec3(.030,.075,.070),ceuR(rf)*.9,clamp(F+.10,0.,1.)),agua);}
 if(uModo==1){float k=dif*.45*som+.16+.12*N.y;o=mix(vec3(k*.55),vec3(k*1.2+.05),tr);gl_FragColor=vec4(mix(o,vec3(.13),1.-exp(-dist*.0016)),0.);return;}
 gl_FragColor=vec4(ar(o,vW),0.);}`});

const MONTE=[];let MT_=[];U.uMo={value:null};U.uMoL={value:0};
async function carregaMonte(n){if(!MT_[n]){if(!MONTE[n])await new Promise(ok=>{const s=document.createElement('script'),f=()=>{clearTimeout(k);ok()},k=setTimeout(f,15000);s.src='monte'+n+'.js';s.onload=s.onerror=f;document.head.append(s)});if(MONTE[n])await new Promise(ok=>{const i=new Image();i.onload=()=>{const x=new THREE.Texture(i);x.colorSpace=THREE.SRGBColorSpace;x.generateMipmaps=false;x.minFilter=THREE.LinearFilter;x.needsUpdate=true;MT_[n]=x;ok()};i.onerror=ok;i.src=MONTE[n]})}MONTE[n]=null;for(let i=0;i<4;i++)if(i!=n&&MT_[i]&&U.uMo.value===MT_[i])MT_[i].dispose();U.uMo.value=MT_[n]||null;U.uMoL.value=MT_[n]?(FASES[n].tm[3]?.42:FASES[n].tm[1]?1.12:FASES[n].tm[2]?1.0:1.35):0}
const matCeu=()=>new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 vR;void main(){vR=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
fragmentShader:AR+`varying vec3 vR;uniform sampler2D tVal,tRel;uniform vec3 mVal;uniform vec2 uMt;uniform sampler2D uCe,uMo;uniform float uMoL;uniform vec3 uCt;
void main(){vec3 r=normalize(vR);if(uModo==1){gl_FragColor=vec4(vec3(.075),0.);return;}
 float mu=max(dot(r,uS),0.),h=max(r.y,0.);vec3 n=nevoa(r);
 vec3 c=mix(n*1.5,cZe,1.-exp(-h*4.2));
 c+=cGl*(pow(mu,5.)*.16+pow(mu,26.)*.55+pow(mu,170.)*1.6)+(uTm.w>.5?vec3(.9,.95,1.)*smoothstep(.99945,.9996,mu)*(2.3-1.5*smoothstep(.45,.7,texture2D(uN,r.xy*9.).r)):vec3(1.,.9,.7)*pow(mu,2600.)*26.);
 if(uTm.w>.5&&r.y>0.){vec3 g=floor(r*190.),fr=fract(r*190.)-.5;float hs=fract(sin(dot(g,vec3(12.98,78.2,37.7)))*43758.5);c+=vec3(.8,.9,1.)*step(.9945,hs)*smoothstep(.42,.0,length(fr))*(.4+1.5*fract(hs*917.))*(.75+.25*sin(uT*3.+hs*900.))*smoothstep(0.,.2,r.y);}
 vec3 fc=texture2D(uCe,vec2((atan(r.x,-r.z)-uCa.x)*.159155+.5,clamp(1.-(1.-asin(clamp(r.y,0.,1.))*.63662)/uCa.w,.004,1.))).rgb;fc=max(vec3(0.),mix(vec3(dot(fc,vec3(.3,.55,.15))),fc,1.38));
 fc=mix(texture2D(uCf,vec2((atan(r.x,-r.z)-uCa.x)*.159155+.5,.5)).rgb,fc,smoothstep(.11,.21,r.y))*uCt;
 if(uTm.w>.5)c=c*(1.-.75*smoothstep(.10,.42,dot(fc,vec3(.33))))+fc*vec3(.16,.23,.42)*(.55+1.6*pow(mu,6.));
 else c=fc*uCa.y*(1.+.7*pow(mu,9.))+cGl*(pow(mu,40.)*.12+pow(mu,240.)*.9)+vec3(1.,.9,.7)*pow(mu,2600.)*26.;
 float an=acos(min(mu,1.));float hl=exp(-pow((an-.40)/.012,2.));c+=(vec3(.10,.03,.0)*exp(-pow((an-.392)/.01,2.))+vec3(.03,.07,.03)*exp(-pow((an-.406)/.01,2.))+vec3(.0,.03,.08)*exp(-pow((an-.42)/.012,2.)))*.55*(1.-uTm.w)*smoothstep(-.02,.1,r.y);
 float az=atan(r.x,-r.z);
 if(uMoL>0.){float um=az*.3183099+1.,hf=floor(clamp(um,0.,1.9999)),la=(asin(clamp(r.y,-1.,1.))*57.29578+30.)/59.;if(la<1.){vec4 mo=texture2D(uMo,vec2((16.+clamp(um-hf,0.,1.)*4096.)/4128.,1.-(hf+1.-clamp(la,.004,.996))*.5));float co=smoothstep(.115,.19,mo.a),vi=clamp((mo.a-.2)/.8,0.,1.);
   vec3 bru=mix(n*1.12,c,.25);c=mix(c,mix(bru,mo.rgb*uMoL,clamp(pow(vi,.42)*1.16,0.,.94)*mix(.10,1.,smoothstep(-.42,.02,r.y))),co);}}
 else{vec3 bru=mix(n*1.12,c,.25);for(int i=0;i<6;i++){float k=float(i),kn=k/5.;
  float n0=texture2D(uN,vec2(az*(.13+k*.035)+k*.31,.13+k*.17)).r-.5,n1=texture2D(uN,vec2(az*(.42+k*.10)+k*.23,.33+k*.13)).r-.5,n2=texture2D(uN,vec2(az*(1.5+k*.35)+k*.7,.41+k*.1)).r-.5,n3=texture2D(uN,vec2(az*(5.+k),.57+k*.07)).r-.5;
  float cr=1.-min(1.,abs(n1)*3.4),pic=uMt.x;float e=uMt.y+.035-k*.058+n0*(.12+pic*.14)+(cr*cr-.35)*(.03+pic*.12)*(1.-kn*.5)+n2*(.018+pic*.040)+n3*(.004+pic*.007);
  if(uTm.z>.5){float tq=e*20.+n0;e=mix(e,(floor(tq)+smoothstep(.55,.9,fract(tq))-n0)/20.+n2*.006,.9-.25*kn);}
  float d=e-r.y;if(d<=0.)continue;float px=fwidth(r.y)*1.4;
  // ravinas que descem dos picos: ruído esticado na vertical
  float q=az*(3.2+k*.9)+k*1.7+(n1*1.6+n2*1.3)*.55,dy=r.y*(1.1+k*.25);float g0=texture2D(uN,vec2(q*.40+dy*.7,dy*1.15+k*.3)).r,g1=texture2D(uN,vec2(q*.40+dy*.7+.012*sign(uS.x),dy*1.15+k*.3+.006)).r,h0=texture2D(uN,vec2(q*1.35-dy*2.1,dy*3.4)).r,h1=texture2D(uN,vec2(q*1.35-dy*2.1+.012*sign(uS.x),dy*3.4)).r;
  float lu=clamp(.42+(g0-g1)*mix(2.6,4.6,kn)+(h0-h1)*mix(.8,1.9,kn),0.,1.);vec3 ro=mix(cM1*1.1,cM2,lu);
  vec3 mt=mix(ro,mix(cG1,cG2,.35+.5*lu)*mix(.75,1.15,h0),smoothstep(.03,.11,d+(h0-.5)*.05)*uTm.x*(1.-uTm.y)*.85);
  if(uTm.y>.5){mt=mix(vec3(.26,.34,.50),vec3(.86,.86,.88),smoothstep(.15,.85,lu));mt=mix(mt,cM1*.9,smoothstep(.50,.95,(1.-lu)*.75+g0*.55)*smoothstep(.0,.04,d)*.5);}
  if(uTm.z>.5){float ba=texture2D(uN,vec2(.37,(r.y+n2*.012)*3.2+k*.2)).r;mt=mix(cM1,cM2,.25+.6*lu)*mix(.72,1.25,smoothstep(.35,.62,ba));}
  float nit=mix(.24,.82,kn*kn*.55+kn*.45)+uTm.z*.12;float pe=exp(-d*mix(9.,3.6,kn));c=mix(c,mix(bru,mt,nit*pe),smoothstep(0.,px,d));}}
 if(uTm.w>.5&&r.y>-.02){vec2 qa=r.xz/(r.y+.24);float so=0.;vec3 ca=vec3(0.);for(int i=0;i<9;i++){float t=(float(i)+fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))))/9.;vec2 w=qa*(1.+t*.34);float cu=texture2D(uN,vec2(w.x*.055+uT*.0022,.31+w.y*.011)).r+.35*texture2D(uN,vec2(w.x*.21-uT*.004,.7)).g;float fa=smoothstep(.045,.0,abs(fract(w.y*.115+cu*1.35)-.5)-.012);ca+=mix(vec3(.05,.95,.42),vec3(.55,.16,.95),t)*fa*(1.-t)*.20;}
  c+=ca*smoothstep(-.02,.16,r.y)*smoothstep(1.,.35,r.y)*(.55+.9*texture2D(uN,vec2(az*.35,uT*.004)).r)*1.35;}
 gl_FragColor=vec4(c,0.);}`});

// ---- capim ----
function geoCapim(){const p=[],n=[],ix=[];for(let b=0;b<7;b++){const a=b*2.4+.3,r=.05+.17*((b*.618)%1),w=.016+.012*((b*.37)%1),h=.6+.5*((b*.73)%1),cx=Math.cos(a)*r,cz=Math.sin(a)*r,tx=-Math.sin(a*1.7),tz=Math.cos(a*1.7),lx=Math.cos(a)*.42,lz=Math.sin(a)*.42,o=p.length/3;
  [[-1,0],[1,0],[-.75,.5],[.75,.5],[0,1]].forEach(([u,v])=>{p.push(cx+tx*w*u+lx*v*v*h,v*h,cz+tz*w*u+lz*v*v*h);n.push(b/8)});ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
  return{p:new THREE.Float32BufferAttribute(p,3),n:new THREE.Float32BufferAttribute(n,1),ix}}
const matCapim=()=>new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:AR+`attribute float aB;attribute vec4 iP,iR;varying vec3 vC,vW;varying float vH;
void main(){float dc=distance(iP.xyz,cameraPosition);float k=iP.w*(1.-smoothstep(110.,165.,dc));vec3 p=position;float c=cos(iR.x),s=sin(iR.x);p.xz=mat2(c,-s,s,c)*p.xz;vH=position.y;
 p.xz*=1.+smoothstep(10.,80.,dc)*1.4;p*=vec3(k*1.25,k,k*1.25);float wv=sin(uT*2.6+iP.x*.35+iP.z*.22)+.5*sin(uT*5.3+iP.x*1.3);p.xz+=vec2(.8,.35)*wv*.07*vH*vH*k;
 vec3 w=iP.xyz+p;vW=w;vec4 t=texture2D(uN,iP.xz*.011);
 vec3 b=mix(cC1,cC2,clamp(smoothstep(.2,.8,t.r)*.7+iR.y*.5-.1,0.,1.));
 vec3 pt=b*1.9+vec3(.02,.018,.006);if(iR.z>.5&&aB<.5)pt=iR.z>1.5?vec3(.62,.38,.85):vec3(1.1,1.,.82);
 vec3 V=normalize(w-cameraPosition);float back=pow(max(dot(V,uS),0.),3.);
 vec3 al=mix(b*.3,pt,smoothstep(.1,1.,vH));
 vC=al*(LUZ*iR.w*(.34+.95*back)*(.35+.65*vH)+ceuAmb(.6)*(.35+.5*vH)+farol(w,vec3(0.,.6,.6))*(.3+.6*vH));
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:AR+`varying vec3 vC,vW;varying float vH;void main(){gl_FragColor=vec4(ar(vC,vW),0.);}`});

// ---- árvores ----
function geoArvore(){return{p:new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3),n:new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3),uv:new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2),ix:[0,1,2,0,2,3]}}
// iR.y<1: árvore da fase; iR.y>=1: planta da célula floor(iR.y)-1
const matArv=()=>new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,extensions:{derivatives:true},vertexShader:AR+`attribute vec4 iP,iR;uniform vec4 uEsp;varying vec2 vU,vQ;varying vec3 vW,vI,vD;
void main(){float ce,H,h=fract(iR.y);vec3 d=cameraPosition-iP.xyz;float dc=length(d);d.y=0.;d=normalize(d+vec3(.0001,0.,0.));
 if(iR.y<1.){float k=floor(h*3.999);ce=k<.5?uEsp.x:k<1.5?uEsp.y:k<2.5?uEsp.z:uEsp.w;H=iP.w*iR.z*(ce>7.5?2.0:ce>3.5?4.6:ce>2.5?3.9:3.3);h=fract(h*7.31);}else{ce=floor(iR.y)-1.;H=iP.w*(iP.w>5.?1.:1.-smoothstep(75.,110.,dc));}
 vec3 R=vec3(d.z,0.,-d.x);float an=(h-.5)*.7;R=normalize(R+d*an);float fl=fract(h*13.7)<.5?-1.:1.;
 float v=position.y;vec3 p=R*position.x*fl*H+vec3(0.,v*H,0.);p.xz+=vec2(.8,.35)*(sin(uT*1.3+iP.x)+.4*sin(uT*3.1+iP.z))*.012*v*v*H;
 vW=iP.xyz+p;vD=d;vQ=uv;vU=(vec2(mod(ce,4.),3.-floor(ce/4.+.01))+clamp(uv,.004,.996))*.25;vI=vec3(h,iR.w,H);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
fragmentShader:AR+`uniform sampler2D uPl;varying vec2 vU,vQ;varying vec3 vW,vI,vD;void main(){vec4 t=texture2D(uPl,vU);float l=max(0.,log2(max(length(dFdx(vU)),length(dFdy(vU)))*2048.));if(t.a*(1.+l*.32)<.42)discard;
 vec3 V=normalize(vW-cameraPosition),R=normalize(vec3(vD.z,0.,-vD.x));vec3 N=normalize(R*(vQ.x-.5)*2.2*sign(dot(dFdx(vW),R)*dFdx(vQ.x)+1e-9)+vec3(0.,(vQ.y-.45)*1.7,0.)+vD*.55);
 vec3 c=t.rgb*1.75*mix(vec3(.80,.92,.80),vec3(1.22,1.05,.86),vI.x);float ac=texture2D(uPl,vU+vec2(0.,.0035)).a;
 float nv=uTm.y*clamp(smoothstep(.75,.15,ac)+smoothstep(.02,.10,t.g)*.55+smoothstep(.5,1.,vQ.y)*.15,0.,1.)*step(1.5,vI.z);c=mix(c,vec3(.56,.60,.67),nv*.85);
 float d=clamp(dot(N,uS)*.7+.34,0.,1.1),b=pow(max(dot(V,uS),0.),3.);float oc=smoothstep(.0,.62,vQ.y)*.6+.4;
 vec3 o=c*(LUZ*vI.y*(d+b*.8)*oc+ceuAmb(N.y)*(.55+.45*oc)+farol(vW,-V)*.34);gl_FragColor=vec4(ar(o,vW),0.);}`});

// ---- pedras ----
function geoPedra(dt){const g=new THREE.IcosahedronGeometry(1,dt),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+.55*vn(x*1.7+9,y*1.7+z*2.1+20);p.setXYZ(i,x*k,y*k*.75,z*k)}g.computeVertexNormals();return g}
const matPedra=()=>new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 vW,vN;varying float vS;void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(instanceMatrix)*normal;vS=position.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:AR+`uniform sampler2D tRoc;uniform vec3 mRoc;varying vec3 vW,vN;varying float vS;void main(){vec3 N=normalize(vN);float t=texture2D(uN,vW.xz*.5+vW.y*.4).g,u=texture2D(uN,vW.xy*.9).g;vec3 fo=texture2D(tRoc,(abs(N.x)>abs(N.z)?vW.zy:vW.xy)*.33).rgb/mRoc;fo=mix(vec3(dot(fo,vec3(.33))),fo,.5*(1.-uTm.y));vec3 c=mix(cR1*1.6,cR2*1.35,t)*pow(fo,vec3(1.3));c=mix(c,mix(cG2,vec3(.6,.64,.7),uTm.y),smoothstep(.35,.9,N.y+t*.5-.35)*.45);
 vec3 o=c*(LUZ*clamp(dot(N,uS)*.9+.12,0.,1.)+ceuAmb(N.y)*.75+farol(vW,N))*smoothstep(-.5,.25,vS);if(uModo==1)o=vec3(.12+.2*clamp(dot(N,uS),0.,1.));gl_FragColor=vec4(ar(o,vW),0.);}`});

const TRO=[],bosque=s=>SALTOS.some(j=>s>j.s-(j.g?90:16)&&s<j.s+(j.asa?640:j.g?420:44))||arr(cF,s)>.1?0:ss(.36,.5,vn(s*.011+5.5,FASE.sem*.1));
const ARCOS=[],CENAS=[];
const OBST=[];   // obstáculos na pista {s,x,r,h,tipo}
const parede=s=>SALTOS.some(j=>j.g&&s>j.s-3&&s<j.s+7);
const blocos=[]; // {solo,capim,arv,s}
const mundo=new THREE.Group();
// devolve a tela ao minijogo sempre que o trabalho passa da fatia de tempo do quadro
let _t0=0,_iv=16,_ua=0;const quadroLivre=()=>new Promise(r=>{let f=0;const g=()=>{if(!f){f=1;_t0=performance.now();r()}};requestAnimationFrame(q=>{if(_ua)_iv+=(Math.min(q-_ua,40)-_iv)*.1;_ua=q;setTimeout(g)});setTimeout(g,120)});
const espera=async()=>{if(performance.now()-_t0>Math.max(11,_iv*.62)){_ua=0;await quadroLivre()}};
let MT=null;
async function criaMundo(prog,n){FASE=FASES[n];_ua=0;
  mundo.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry!==mundo.ceuG)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});mundo.clear();blocos.length=0;CENAS.length=0;TRO.length=0;SB.fill(0);GS.fill(1);aplicaTema();
  if(!U.uN.value){await carregaFotos();semeia(7);U.uN.value=await texRuido();aplicaTema()}prog(.10);await carregaMonte(n);prog(.14);await espera();semeia(FASE.sem);SALTOS.length=0;SALTOS.push(...FASE.saltos);tracado();U.tRoc.value=FASE.tm[2]?FVAL.can:FVAL.roc0;U.tTer.value=FASE.tm[1]?FVAL.pis:FVAL.ter0;if(FASE.tm[2])U.mRoc.value.set(0.2103,0.0903,0.0334);else U.mRoc.value.set(.2297,.1436,.0824);if(FASE.tm[1])U.mTer.value.set(0.3765,0.3760,0.3864);else U.mTer.value.set(.1298,.0490,.0277);U.tVal.value=FASE.tm[1]?FVAL.nev:FVAL.val;U.mVal.value.set(0.1699,0.1204,0.0504);if(FASE.tm[1])U.mVal.value.set(0.2558,0.2551,0.3111);
  MT=MT||{ms:matSolo(),mc:matCapim(),ma:matArv(),gc:geoCapim(),ga:geoArvore(),mp:matPedra(),mceu:matCeu()};
  for(let r=0;r<NS;r++){const s=r-S0;for(let k=0;k<NX;k++)GH[r*NX+k]=altura(cX[r]+OFF[k],s);if(r%6==5){prog(.12+.38*r/NS);await espera()}}
  // sombra do sol calculada uma vez
  for(let r=0;r<NS;r++){const s=r-S0;for(let k=0;k<NX;k++){const o=r*NX+k,x=cX[r]+OFF[k],y=GH[o]+.25;let m=1;
      for(let t=2.5;t<260;t*=1.62){const q=s-SOL.z*t;if(q>NL-S0-2)break;const dh=y+SOL.y*t-solo(x+SOL.x*t,q);m=Math.min(m,dh/(t*.05+.3)+.6);if(m<=0)break}
      GS[o]=cl(m)}if(r%6==5){prog(.5+.2*r/NS);await espera()}}
  const N=new Float32Array(NX*NS*3);
  for(let r=0;r<NS;r++)for(let k=0;k<NX;k++){const o=r*NX+k,k0=Math.max(0,k-1),k1=Math.min(NX-1,k+1),r0=Math.max(0,r-1),r1=Math.min(NS-1,r+1);
    const dx=(GH[r*NX+k1]-GH[r*NX+k0])/(OFF[k1]-OFF[k0]),dsk=(GH[r1*NX+k]-GH[r0*NX+k])/(r1-r0),cs=(cX[r1]-cX[r0])/(r1-r0),ds=dsk-dx*cs;const l=1/Math.hypot(dx,1,ds);N[o*3]=-dx*l;N[o*3+1]=l;N[o*3+2]=ds*l}
  prog(.75);await espera();
  const ix=[];for(let r=0;r<CH;r++)for(let k=0;k<NX-1;k++){const a=r*NX+k,b=a+1,c=a+NX,d=c+1;ix.push(a,b,c,b,d,c)}
  const il=[];for(let r=0;r<CH;r+=2)for(let k=0;k<NX-1;k++){const a=r*NX+k,b=a+1,c=a+NX*2,d=c+1;il.push(a,b,c,b,d,c)}const IL=new THREE.BufferAttribute(new Uint16Array(il),1);const IX=new THREE.BufferAttribute(new Uint16Array(ix),1),{ms,mc,ma,gc,ga}=MT;
  const nb=Math.floor((NS-1)/CH);
  const BEIRA=[];for(let s=40;s<FIM-30;s+=(10+rnd()*30)*(FASE.mata<.5?2.4:1)){if(SALTOS.some(j=>s>j.s-(j.g?75:24)&&s<j.s+(j.g?60:26)))continue;const k=1+(rnd()*2.4|0);for(let n=0;n<k;n++){const ld=rnd()<.8?1:-1,d=ld*(5.6+rnd()*4),q=s+n*(2+rnd()*2),x=eixoX(q)+d;if(Math.abs(solo(x+.6,q)-solo(x-.6,q))>1.7)continue;const e=1.35+rnd()*1.15,y=solo(x,q);BEIRA.push([x,y,q,e,rnd()*6.28,rnd(),.95+rnd()*.35]);
      for(let b=0;b<125;b++){const tronco=b<12,a=rnd()*6.28,rr=tronco?0:Math.sqrt(rnd())*1.05*e,h=tronco?b/12*1.2*e:(.55+rnd()*1.55)*e,bx=x+Math.cos(a)*rr,bs=q+Math.sin(a)*rr;let t=0;for(;t<40;t+=.25)if(solo(bx-SOL.x*t,bs+SOL.z*t)>=y+h-SOL.y*t)break;const ss_=bs+SOL.z*t;sbPonto(bx-SOL.x*t-eixoX(ss_),ss_,tronco?.16*e:(.09+rnd()*.12)*e,tronco?.85:.8)}}}
  if(FASE.bosque)for(let s=30;s<FIM-30;s+=1.1){const b=bosque(s);if(b>.1)for(let q=0;q<4;q++)if(rnd()<b*.8)sbPonto((rnd()-.5)*13,s+rnd()*2,.35+rnd()*.95,.45+rnd()*.3)}
  ARCOS.length=0;for(let s=170,k=0;s<FIM-120&&k<FASE.arcos;s+=9){if(SALTOS.some(j=>s>j.s-(j.g?115:45)&&s<j.s+(j.asa?760:j.g?440:135)))continue;let w=0;for(let u=-22;u<=22;u+=11)w=Math.max(w,arr(wE,s+u),arr(wD,s+u));if(w>.25||rnd()<.35)continue;const x=eixoX(s),y=arr(cH,s),R=11+rnd()*4,H=10+rnd()*5,ti=(rnd()-.5)*.5;ARCOS.push({s,x,y,R,H,ti});k++;
    for(let i=0;i<=120;i++){const a=i/120*Math.PI,px=x+Math.cos(a)*R,h=y-3+Math.sin(a)*(H+3),bs=s+Math.cos(a)*ti*R;for(let q=0;q<2;q++){let t=0,hh=h+(rnd()-.5)*3;for(;t<60;t+=.4)if(solo(px-SOL.x*t,bs+SOL.z*t)>=hh-SOL.y*t)break;const z=bs+SOL.z*t+(rnd()-.5)*2;sbPonto(px-SOL.x*t-eixoX(z),z,1.0+rnd()*.7,.75)}}s+=170}
  {const d=new Uint8Array(SBW*SBH*4);for(let i=0;i<SB.length;i++){d[i*4]=SB[i]*255;d[i*4+3]=255}
   const calca=(a,b)=>{for(let j=Math.floor(a*4);j<b*4;j++)for(let i=0;i<64;i++){if(j<0||j>=SBH*9)continue;const t=j/4,o=((j%SBH)*SBW+(j/SBH|0)*64+i)*4+1,q=ss(a,a+7,t)*(1-ss(b-7,b,t));d[o]=Math.max(d[o],q*255)}};for(const A of ARCOS)calca(A.s-20,A.s+20);for(const j of SALTOS)if(j.g)calca(j.s-34,j.s+8);if(U.uDs.value)U.uDs.value.dispose();const t=new THREE.DataTexture(d,SBW,SBH);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;U.uDs.value=t}
  // obstáculos
  for(let s=1e9;s<FIM-60;s+=36+rnd()*44){if(SALTOS.some(j=>s>j.s-32&&s<j.s+(j.g?135:52)))continue;const tr=rnd()<.24,d=(rnd()-.5)*(tr?1.6:2.5);OBST.push({s,x:eixoX(s)+d,r:tr?1.5:.3+rnd()*.22,h:tr?.34:.42,tronco:tr,a:(rnd()-.5)*.5})}
  const gP=[peca('rocha1'),peca('rocha2')],gM=geoPedra(0),mP=MT.mp,D=new THREE.Object3D(),pd=(L,G)=>{const q=new THREE.InstancedMesh(G,mP,L.length);L.forEach(([x,s,r,dy],i)=>{D.position.set(x,solo(x,s)+dy*r,-s);D.rotation.set(rnd()*.5,rnd()*6,rnd()*.5);D.scale.setScalar(r);D.updateMatrix();q.setMatrixAt(i,D.matrix)});q.frustumCulled=false;mundo.add(q);return q};
  for(let i=0;i<nb;i++){
    const r0=i*CH,s0=r0-S0,nv=NX*(CH+1),P=new Float32Array(nv*3),A=new Float32Array(nv*2);
    for(let r=0;r<=CH;r++)for(let k=0;k<NX;k++){const o=r*NX+k,g=(r0+r)*NX+k;P[o*3]=cX[r0+r]+OFF[k];P[o*3+1]=GH[g];P[o*3+2]=-(s0+r);A[o*2]=OFF[k];A[o*2+1]=GS[g]}
    const g=new THREE.BufferGeometry();g.setIndex(IX);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N.slice(r0*NX*3,(r0*NX+nv)*3),3));g.setAttribute('aD',new THREE.BufferAttribute(A,2));g.computeBoundingSphere();
    const b={s:s0,solo:new THREE.Mesh(g,ms),iP:IX,iL:IL};
    const cy=GH[(r0+12)*NX+(NX>>1)],cx=cX[r0+12];
    const inst=(G,mat,ip,ir,raio)=>{const q=new THREE.InstancedBufferGeometry();q.setIndex(G.ix);q.setAttribute('position',G.p);if(G.uv){q.setAttribute('normal',G.n);q.setAttribute('uv',G.uv)}else q.setAttribute('aB',G.n);q.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(ip),4));q.setAttribute('iR',new THREE.InstancedBufferAttribute(new Float32Array(ir),4));q.instanceCount=ip.length/4;q.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,cy,-(s0+12)),raio);const m=new THREE.Mesh(q,mat);m.userData.n=ip.length/4;return m};
    if(s0<FIM+140){let ip=[],ir=[];for(let n=0;n<3400*FASE.capim;n++){const s=s0+rnd()*CH,sd=rnd()<.5?-1:1,a=2.05+Math.pow(rnd(),1.9)*21,x=eixoX(s)+sd*a;if(rampa(s,a)>.05||parede(s))continue;const y=solo(x,s),f=rnd();
        if(Math.abs(solo(x+.6,s)-solo(x-.6,s))>1.9)continue;ip.push(x,y-.03,-s,(.13+.19*rnd())*(1+ss(2.4,7,a)*1.15)*(rnd()<.05?1.7:1));ir.push(rnd()*6.28,rnd(),f>.955?2:f>.9?1:0,solo(x,s,GS)*(1-.85*sbLe(sd*a,s)))}
      b.capim=inst(gc,mc,ip,ir,30);const p=b.capim.geometry,l=new THREE.InstancedBufferGeometry();l.setIndex(gc.longe||(gc.longe=new THREE.BufferAttribute(new Uint16Array([0,1,4,10,11,14,20,21,24,25,26,29,5,6,9]),1)));for(const k in p.attributes)l.setAttribute(k,p.attributes[k]);l.boundingSphere=p.boundingSphere;b.gP=p;b.gL=l}
    let ip=[],ir=[];for(let n=0;n<330*FASE.mata;n++){const s=s0+rnd()*CH,sd=rnd()<.5?-1:1,a=9+Math.pow(rnd(),1.35)*215,x=eixoX(s)+sd*a;const W=arr(sd<0?wE:wD,s);if(W<.4&&a<13||parede(s)||Math.abs(a-rioA(s,sd))<24)continue;
        if(vn(x*.045+80,s*.045)+(W>.4?.16:0)+ss(20,70,a)*.16<.50)continue;const inc=Math.abs(solo(x+.7,s)-solo(x-.7,s));if(inc>2.6)continue;const y=solo(x,s)-inc*.42,pq=a<22?.55:1;ip.push(x,y-.25,-s,(1+1.7*rnd()*rnd()+ss(20,80,a)*1.1)*pq);ir.push(rnd()*6.28,rnd(),.85+rnd()*.6,solo(x,s,GS)*.85+.15)}
    for(const t of BEIRA)if(t[2]>=s0&&t[2]<s0+CH){ip.push(t[0],t[1]-.1,-t[2],t[3]);ir.push(t[4],t[5],t[6],1)}
    if(s0<FIM+100){const bom=(s,a)=>!parede(s)&&rampa(s,a)<.05&&Math.abs(solo(eixoX(s)+a+.5,s)-solo(eixoX(s)+a-.5,s))<1.5,pl=(s,a,h,c)=>{const x=eixoX(s)+a;ip.push(x,solo(x,s)-h*.03,-s,h);ir.push(0,c+1+rnd()*.98,1,solo(x,s,GS)*(1-.8*sbLe(a,s))*.85+.15)};
      if(!FASE.tm[1]&&!FASE.tm[2])for(let n=0;n<7;n++){const s1=s0+rnd()*CH,sd=rnd()<.5?-1:1,a1=2.5+rnd()*rnd()*6,q=5+rnd()*13;for(let i=0;i<q;i++){const s=s1+(rnd()-.5)*3.4,a=sd*Math.max(2.05,a1+(rnd()-.5)*2.4);if(bom(s,a))pl(s,a,.34+rnd()*.30,rnd()<.8?9:10)}}
      for(let n=0;n<(FASE.tm[1]?3:FASE.tm[2]?46:14);n++){const s=s0+rnd()*CH,a=(rnd()<.5?-1:1)*(3+Math.pow(rnd(),1.25)*(FASE.tm[2]?30:18));if(bom(s,a))pl(s,a,(.6+rnd()*.9)*(FASE.tm[2]?.9+Math.min(1,Math.abs(a)/16):1),[11,12,15,12][rnd()*4|0])}}
    // mata fechada colada na trilha
    if(FASE.bosque)for(let s=s0;s<s0+CH;s+=2.6){if(s>FIM-40||bosque(s)<=0)continue;for(const k of[-1,1]){if(rnd()>.72*bosque(s))continue;const a=k*(4.7+Math.pow(rnd(),1.6)*9),q=s+rnd()*2.4,x=eixoX(q)+a;if(arr(k<0?wE:wD,q)>.35||Math.abs(solo(x+.6,q)-solo(x-.6,q))>2.1)continue;const H=10+rnd()*7,y=solo(x,q);ip.push(x,y-.3,-q,H);ir.push(0,FASE.bosque[rnd()*FASE.bosque.length|0]+1+rnd()*.98,1,.35+.65*solo(x,q,GS));TRO.push([x,y-.5,-q,H*.52,.13+H*.012+rnd()*.05])}}
    if(ip.length)b.arv=inst(ga,ma,ip,ir,175);
    const pedras=OBST.filter(o=>!o.tronco&&o.s>=s0&&o.s<s0+CH).map(o=>[o.x,o.s,o.r*1.1,-.05]);if(s0<FIM+100)for(let n=0;n<9;n++){const s=s0+rnd()*CH,sd=rnd()<.5?-1:1,a=3.8+rnd()*rnd()*15;if(rampa(s,0)<.05&&!parede(s))pedras.push([eixoX(s)+sd*a,s,.1+rnd()*rnd()*(a>4?.8:.22),-.1])}
    if(pedras.length)b.pedra=pd(pedras,gP[Math.round(s0/CH)&1]);if(s0<FIM+60){const L=[];for(let n=0;n<130;n++){const s=s0+rnd()*CH,a=(rnd()<.5?-1:1)*(.35+Math.sqrt(rnd())*1.5);L.push([eixoX(s)+a,s,.012+rnd()*rnd()*.05,.1])}b.seixo=pd(L,gM)}
    mundo.add(b.solo);if(b.capim)mundo.add(b.capim);if(b.arv)mundo.add(b.arv);blocos.push(b);
    prog(.75+.22*i/nb);await espera()}
  mundo.ceuG=mundo.ceuG||new THREE.SphereGeometry(10,32,24);const ceu=new THREE.Mesh(mundo.ceuG,MT.mceu);ceu.frustumCulled=false;ceu.renderOrder=-1;mundo.add(ceu);mundo.ceu=ceu;
  // pássaros
  const gb=new THREE.InstancedBufferGeometry();gb.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.3,0,0,.3,1,0,.05,0,0,-.3,0,0,.3,-1,0,.05],3));const bp=[];
  for(const j of SALTOS)for(let n=0;n<(j.g?46:9);n++){const s=j.s+(j.g?90:70)+rnd()*90;bp.push(eixoX(j.s)+(rnd()-.5)*110-12,arr(cH,j.s)+(j.g?(n%5<3?-75:10):20)+rnd()*34,-s,rnd()*6.28)}
  gb.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(bp),4));
  const av=new THREE.Mesh(gb,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`uniform float uT;attribute vec4 iP;varying vec3 vW;void main(){vec3 p=position*.62;float f=sin(uT*9.+iP.w*7.);p.y+=abs(position.x)*f*.42;float a=uT*.16+iP.w;float c=cos(a*.7),s=sin(a*.7);p.xz=mat2(c,-s,s,c)*p.xz;vW=iP.xyz+p+vec3(sin(a)*16.,sin(a*1.7)*3.,cos(a)*12.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,fragmentShader:AR+`varying vec3 vW;void main(){gl_FragColor=vec4(ar(vec3(.015),vW),0.);}`}));av.frustumCulled=false;mundo.add(av);mundo.aves=av;
  // casas, igrejinha e nuvens no fundo do abismo: dão a escala da altura
  {const cs=[],nv=[];for(const j of SALTOS)if(j.g){for(let n=0;n<240&&cs.length<400;n++){const sd=n%3?1:-1,s=j.s+20+rnd()*340,ra=rioA(s,sd),a=ra+(rnd()<.6?-1:1)*(24+rnd()*rnd()*48),x=eixoX(s)+sd*a;if(Math.abs(solo(x+4,s)-solo(x-4,s))>3.2||vn(s*.021+j.s,sd*9+3)<.45)continue;cs.push([x,solo(x,s),-s,rnd()*6.28,.8+rnd()*.5,rnd()])}
      const y0=arr(cH,j.s);for(let n=0;n<20;n++)nv.push(eixoX(j.s)+(rnd()-.5)*230,y0-j.d*(.35+.75*rnd()),-(j.s+34+rnd()*300),22+rnd()*34)}
    const corpo=new THREE.BoxGeometry(6,3.4,8);corpo.translate(0,1.2,0);const te=new THREE.CylinderGeometry(.01,5.2,2.4,4,1);te.rotateY(Math.PI/4);te.scale(.98,1,1.25);te.translate(0,4.1,0);const D2=new THREE.Object3D();
    const mk=(G,cor)=>{const m=new THREE.InstancedMesh(G,new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vW,vN,vC;void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(instanceMatrix)*normal;vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:AR+'varying vec3 vW,vN,vC;void main(){vec3 N=normalize(vN);gl_FragColor=vec4(ar(vC*(LUZ*clamp(dot(N,uS)*.8+.2,0.,1.)+ceuAmb(N.y)*.9)+uTm.w*vec3(2.6,1.35,.42)*step(.4,vC.g)*(.35+.65*fract(vC.r*91.)),vW),0.);}'}),cs.length);cs.forEach((c,i)=>{D2.position.set(c[0],c[1],c[2]);D2.rotation.y=c[3];D2.scale.setScalar(c[4]);D2.updateMatrix();m.setMatrixAt(i,D2.matrix);m.setColorAt(i,cor(c[5]))});m.frustumCulled=false;mundo.add(m)};
    const C=new THREE.Color();mk(corpo,r=>C.setRGB(.80+.15*r,.76+.14*r,.66+.2*((r*7)%1)));mk(te,r=>C.setRGB(.50+.14*r,.15+.05*r,.07));
    const gn=new THREE.InstancedBufferGeometry();gn.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));gn.setIndex([0,1,2,0,2,3]);gn.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(nv),4));
    const mn=new THREE.Mesh(gn,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,vertexShader:'attribute vec4 iP;varying vec2 q;varying float vA;varying vec3 vW;uniform float uT;void main(){vec3 c=iP.xyz;c.x+=sin(uT*.05+iP.w)*6.;vec4 m=viewMatrix*vec4(c,1.);float d=-m.z;vA=smoothstep(6.,45.,d)*(1.-smoothstep(420.,620.,d));m.xy+=position.xy*vec2(iP.w*1.5,iP.w*.62);q=position.xy;vW=c;gl_Position=projectionMatrix*m;}',fragmentShader:AR+'varying vec2 q;varying float vA;varying vec3 vW;void main(){float r=length(q);if(r>1.||uModo>0)discard;vec2 u=q*vec2(.16,.09)+vW.xz*.013;float n=texture2D(uN,u).r*.65+texture2D(uN,u*3.1).a*.35;float a=smoothstep(.36,.78,n+(1.-r)*.42-.22)*smoothstep(1.,.5,r)*vA*.62;gl_FragColor=vec4(mix(vec3(.50,.46,.42),vec3(1.05,.86,.62),clamp(q.y*.5+.5,0.,1.))*cNu*(uTm.w>.5?.7:1.),a);}'}));mn.frustumCulled=false;mn.renderOrder=5;mundo.add(mn)}
  prog(.98);await espera();criaCenario();
  // alvo de pouso da asa e argolas no caminho
  {const j=SALTOS.find(j=>j.asa),s=j.s+575,x=eixoX(s),y0=solo(eixoX(j.s),j.s);ALVO={s,x,y:solo(x,s),j,aneis:[]};U.uAlvo.value.set(x,-s,16,16);
    const m=new THREE.InstancedMesh(new THREE.TorusGeometry(7.5,.32,10,48),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vC,vW;void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:AR+'varying vec3 vC,vW;void main(){gl_FragColor=vec4(ar(vC,vW),0.);}'}),7),D=new THREE.Object3D(),C=new THREE.Color();
    for(let i=0;i<7;i++){const t=i/7,q=mix(j.s+125,s,t),a={s:q,x:eixoX(q)+Math.sin(i*1.9+1)*15*(1-t),y:mix(y0-72,ALVO.y+6,t),ok:0};ALVO.aneis.push(a);D.position.set(a.x,a.y,-a.s);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,C.setRGB(2.6,1.75,.10))}m.frustumCulled=false;mundo.add(m);ALVO.m=m}
  if(FASE.tm[1]){const n=1500,g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=rnd();g.setAttribute('position',new THREE.BufferAttribute(a,3));
    const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,vertexShader:'uniform float uT;varying float a;void main(){vec3 b=vec3(26.,20.,26.);vec3 p=position*b;p.y-=uT*2.2;p.x+=sin(uT*.8+position.z*40.)*.8;p=mod(p-cameraPosition,b)-b*.5;vec4 v=viewMatrix*vec4(p+cameraPosition,1.);gl_Position=projectionMatrix*v;a=smoothstep(.6,2.,-v.z)*smoothstep(13.,8.,-v.z);gl_PointSize=min(34./max(.5,-v.z),16.)*(.5+position.x);}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.15,1.12,1.12),a*smoothstep(.5,.1,r)*.8);}'}));m.frustumCulled=false;m.renderOrder=6;mundo.add(m)}
  if(FASE.tm[3]){const L=[];for(let s=44;s<FIM+40;s+=44){if(SALTOS.some(j=>s>j.s-18&&s<j.s+(j.g?30:14)))continue;const x=eixoX(s)+(Math.round(s/44)%2?3.6:-3.6);L.push([x,solo(x,s),-s])}const D=new THREE.Object3D(),g=new THREE.CylinderGeometry(.045,.06,2.3,8),b=new THREE.SphereGeometry(.17,14,10);
    const mk=(G,cor,dy)=>{const m=new THREE.InstancedMesh(G,new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vW;void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:AR+`varying vec3 vW;void main(){gl_FragColor=vec4(ar(${cor},vW),0.);}`}),L.length);L.forEach((l,i)=>{D.position.set(l[0],l[1]+dy,l[2]);D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.frustumCulled=false;mundo.add(m)};mk(g,'vec3(.05,.035,.02)',1.1);mk(b,'vec3(9.,5.,1.9)',2.35)}
  prog(1)}
let densidade=1;
function atualizaBlocos(s,tras=0){for(const c of CENAS){const d=c.userData.s-s;c.visible=d>-(c.userData.a??420)+tras&&d<(c.userData.b??1050)&&U.uModo.value!=1}for(const b of blocos){const d=b.s-s;b.solo.visible=d>-60+tras&&d<860;{const I=d>190?b.iL:b.iP;if(b.solo.geometry.index!==I)b.solo.geometry.setIndex(I)}if(b.arv)b.arv.visible=d>-70+tras&&d<(densidade<.6?380:520)&&U.uModo.value!=1;if(b.pedra)b.pedra.visible=d>-40+tras&&d<260;if(b.seixo)b.seixo.visible=d>-26&&d<45;if(b.capim){b.capim.visible=d>-30+(tras?-110:0)&&d<165&&U.uModo.value!=1;const G=d>15?b.gL:b.gP;if(b.capim.geometry!==G)b.capim.geometry=G;G.instanceCount=(b.capim.userData.n*densidade*(d>90?.55:1))|0}}}
