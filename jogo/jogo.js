const $=i=>document.getElementById(i),TOQUE=matchMedia('(pointer:coarse)').matches,CALMO=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});ren.autoClear=false;ren.info.autoReset=true;
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.06,3000);cam.rotation.order='YXZ';cena.add(cam);cena.add(mundo);
const ceuL=new THREE.HemisphereLight(0x9fb4d0,0x5a5230,2.1),luz=new THREE.DirectionalLight(0xffcf96,3.4);luz.position.copy(SOL);luz.castShadow=true;luz.shadow.mapSize.set(1024,1024);{const c=luz.shadow.camera;c.left=c.bottom=-2.6;c.right=c.top=2.6;c.near=1;c.far=40}luz.shadow.bias=-.0012;luz.shadow.normalBias=.012;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;cena.add(luz,luz.target,ceuL);const pistaG=new THREE.Group();cena.add(pistaG);

// ---- pós-processamento ----
const tela=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),cT=new THREE.Scene(),cO=new THREE.OrthographicCamera(-1,1,1,-1,0,1);tela.frustumCulled=false;cT.add(tela);
const VQ='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',HF={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
let rM,r1,r2,r3;const passe=(m,t)=>{tela.material=m;ren.setRenderTarget(t);ren.render(cT,cO)};
const SM=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VQ,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
const mEx=SM({t:{value:null},z:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t,z;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)*px;vec3 c=min(texture2D(t,v+o).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));s+=c*max(0.,l-1.7)/max(l,.001);}float ceu=step(.99999,texture2D(z,v).x);gl_FragColor=vec4(s*.25,ceu*dot(min(texture2D(t,v).rgb,vec3(3.)),vec3(.33)));}`);
const mBl=SM({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec4 s=texture2D(t,v)*.2;float w=.2;for(int i=1;i<7;i++){float f=float(i),k=.2*exp(-f*f*.075);s+=(texture2D(t,v+d*f*1.4)+texture2D(t,v-d*f*1.4))*k;w+=2.*k;}gl_FragColor=s/w;}`);
const mRa=SM({t:{value:null},s:{value:new THREE.Vector3()},tn:{value:new THREE.Vector3()}},`uniform sampler2D t;uniform vec3 s,tn;void main(){vec2 d=(s.xy-v)/22.;vec2 p=v;float a=0.,k=1.;for(int i=0;i<22;i++){p+=d;vec4 c=texture2D(t,clamp(p,0.,1.));a+=c.a*k*step(0.,p.x)*step(p.x,1.);k*=.94;}gl_FragColor=vec4(tn*a*.017*s.z,1.);}`);
const mAO=SM({z:{value:null},pi:{value:new THREE.Matrix4()},nf:{value:new THREE.Vector2(.06,3000)},px:{value:new THREE.Vector2()},pj:{value:new THREE.Vector2()}},`uniform sampler2D z;uniform mat4 pi;uniform vec2 px,pj,nf;
float ld(vec2 u){float d=texture2D(z,u).x;return 2.*nf.x*nf.y/(nf.y+nf.x-(2.*d-1.)*(nf.y-nf.x));}
vec3 ps(vec2 u){u=(floor(u/px)+.5)*px;float d=ld(u);return vec3((u*2.-1.)/pj*d,-d);}
void main(){vec2 v0=(floor(v/px-.25)+.5)*px;vec3 P=ps(v0);float D=-P.z;if(D>260.){gl_FragColor=vec4(1.);return;}
 vec3 a=ps(v0+vec2(px.x,0.)),b=ps(v0-vec2(px.x,0.)),c=ps(v0+vec2(0.,px.y)),e=ps(v0-vec2(0.,px.y));
 vec3 dx=abs(a.z-P.z)<abs(b.z-P.z)?a-P:P-b,dy=abs(c.z-P.z)<abs(e.z-P.z)?c-P:P-e;vec3 N=normalize(cross(dx,dy));
 float R=D<1.3?.045:max(.34,D*.035);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.;
 for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,an=j+float(i)*2.4;vec2 o=vec2(cos(an),sin(an))*sqrt(f)*R*pj*.5/D;vec3 q=ps(v0+o)-P;float l=length(q);s+=max(0.,dot(q/l,N)-.12)*smoothstep(R*2.,R*.4,l);}
 float k=clamp(1.-s*.26,0.,1.);gl_FragColor=vec4(vec3(mix(pow(k,1.35),1.,smoothstep(90.,260.,D))),1.);}`);
let r4,r5;
const mCo=SM({ao:{value:null},ak:{value:0},apx:{value:new THREE.Vector2()},t:{value:null},b:{value:null},r:{value:null},z:{value:null},c:{value:new THREE.Vector2(.5,.5)},f:{value:0},m:{value:0},s:{value:new THREE.Vector3()},as:{value:1},tm:{value:0},es:{value:0},li:{value:0},bd:{value:0},ex:{value:.6},pb:{value:0},sa:{value:1.2},nf:{value:new THREE.Vector2(.06,3000)}},
`uniform sampler2D ao;uniform float ak;uniform vec2 apx;uniform sampler2D t,b,r,z;uniform vec2 c,nf;uniform vec3 s;uniform float f,as,tm,es,li,ex,pb,sa;uniform int m;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
uniform float bd;
#define VV vUv0
void main(){vec2 p0=v-.5;float r0=dot(p0,p0)*2.;vec2 lv=.5+p0*(1.-bd*(1.-r0));
#define v lv
 vec4 o=texture2D(t,v);
 if(m==2){float d=texture2D(z,v).x;d=2.*nf.x*nf.y/(nf.y+nf.x-(2.*d-1.)*(nf.y-nf.x));float k=1.-exp(-d*.0045);vec3 q=mix(vec3(.004,.018,.022),vec3(.012,.21,.165),k);q=mix(q,vec3(.56,1.,.012),step(.5,o.a));gl_FragColor=vec4(pow(q,vec3(.4545)),1.);return;}
 if(m==1){gl_FragColor=vec4(pow(clamp(o.rgb,0.,1.),vec3(.4545)),1.);return;}
 if(ak>.5){float s=0.;for(int i=0;i<4;i++)s+=texture2D(ao,v+(vec2(i<2?-1.:1.,i==0||i==2?-1.:1.))*apx).r;o.rgb*=mix(vec3(.50,.40,.36),vec3(1.),s*.25);}
 vec2 d=v-c;d.x*=as;float R=length(d);float k=f*smoothstep(.05,.9,R);
 if(o.a<.5&&k>.0015){float j=h(gl_FragCoord.xy+tm);vec4 a=vec4(o.rgb,1.);for(int i=0;i<11;i++){float q=(float(i)+j)/11.;vec4 e=texture2D(t,v-(v-c)*q*k);float w=1.-e.a;a+=vec4(min(e.rgb,vec3(6.))*w,w);}o.rgb=a.rgb/a.a;}
 vec3 x=o.rgb+texture2D(b,v).rgb*.42+texture2D(r,v).rgb;
 if(s.z>.01){vec2 e=v-s.xy;e.x*=as;float L=length(e),an=atan(e.y,e.x);float st=pow(abs(cos(an*4.)),60.)*.5+pow(abs(cos(an*4.+.39)),90.)*.28;x+=vec3(1.,.85,.62)*s.z*(st*exp(-L*7.)*1.5+exp(-L*16.)*.9);
  for(int i=0;i<5;i++){float g=.45+float(i)*.33;vec2 q=v-mix(s.xy,vec2(.5),g*1.25);q.x*=as;float rr=.012+.011*mod(float(i)*1.7,2.3);x+=(i==1||i==3?vec3(.9,.16,.05):i==2?vec3(.55,.5,.1):vec3(.8,.35,.15))*s.z*smoothstep(rr,rr*.55,length(q))*.32;}}
 if(li>.01){float an=atan(d.y,d.x)*26.,ce=floor(an),fr=fract(an)-.5,hh=h(vec2(ce,floor(tm*9.+h(vec2(ce,3.))*5.)));float cr=fract(tm*(2.2+hh)+hh*9.),rr=mix(.25,1.25,cr);float ln=step(.72,hh)*smoothstep(.16,.0,abs(fr)*(.35+R))*smoothstep(.26,.0,abs(R-rr))*smoothstep(.28,.8,R)*step(o.a,.5);x+=vec3(1.,.93,.8)*ln*li*.32;}
 x*=ex;x=aces(x);float l=dot(x,vec3(.3,.59,.11));x=max(vec3(0.),mix(vec3(l),x,mix(sa,.0,pb)));x=mix(x,x*x*(3.-2.*x),pb*.6);x=pow(x,vec3(.4545));x=mix(x,x*x*(3.-2.*x),.24);
 vec2 u=v-.5;x*=1.-dot(u,u)*.34;x*=1.-es;x+=(h(gl_FragCoord.xy*.7+tm)-.5)*.022;gl_FragColor=vec4(x,1.);}`);
let escala=TOQUE?1:1,W=1,H=1;const URL_Q=new URLSearchParams(location.search);
function tamanho(){W=innerWidth;H=innerHeight;const pr=Math.min(devicePixelRatio||1,2)*escala;ren.setPixelRatio(pr);ren.setSize(W,H,false);const w=Math.max(2,W*pr|0),h=Math.max(2,H*pr|0);
  [rM,r1,r2,r3,r4].forEach(r=>r&&r.dispose());rM=new THREE.WebGLRenderTarget(w,h,{...HF,depthBuffer:true,samples:escala>.8?4:escala>.55?2:0,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});
  const q=()=>new THREE.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),HF);r1=q();r2=q();r3=q();r4=new THREE.WebGLRenderTarget(Math.max(1,w>>1),Math.max(1,h>>1),{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
  cam.aspect=W/H;ajustaGuidao()}

// ---- objetos ----
let eu,rivais=[],mao,poeira,chegada;const LARG=.62;
function ajustaGuidao(){if(!mao)return;const a=cam.aspect;cam.fov=a<1?mix(82,72,cl((a-.45)/.55)):mix(72,64,cl((a-1)/1));cam.userData.f=cam.fov;cam.updateProjectionMatrix();
  const hw=Math.tan(cam.fov*Math.PI/360)*a,dist=Math.max(.52,.47/hw*(a<1?1:.62));mao.userData.b=[-Math.tan(cam.fov*Math.PI/360)*dist*(a<1?.64:.66),-dist]}
function criaPoeira(){const n=220,g=new THREE.BufferGeometry(),P=new Float32Array(n*3),A=new Float32Array(n*4);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('a',new THREE.BufferAttribute(A,4));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{h:{value:1},cPo:U.cPo},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
    vertexShader:'attribute vec4 a;uniform float h;varying vec2 q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(a.y*h/max(.3,-p.z),220.);q=a.xz;}',fragmentShader:'uniform vec3 cPo;varying vec2 q;void main(){float r=length(gl_PointCoord-.5)*2.;float a=q.y>.5?step(r,.8):pow(max(0.,1.-r),1.6)*.42;gl_FragColor=vec4(q.y>.5?cPo*.45:cPo,a*q.x);}'}));m.frustumCulled=false;
  const L=[];for(let i=0;i<n;i++)L.push({t:0,T:1,p:V3(),v:V3(),r:0,k:0});let c=0;m.solta=(p,v,r,T,k)=>{const o=L[c=(c+1)%n];o.p.copy(p);o.v.copy(v);o.r=r;o.t=o.T=T;o.k=k};
  m.passo=dt=>{for(let i=0;i<n;i++){const o=L[i];if(o.t>0){o.t-=dt;o.v.y-=(o.k?9.8:-.25)*dt;if(!o.k)o.v.multiplyScalar(1-2*dt);o.p.addScaledVector(o.v,dt)}P[i*3]=o.p.x;P[i*3+1]=o.p.y;P[i*3+2]=o.p.z;const u=cl(o.t/o.T);A[i*4]=o.t>0?u:0;A[i*4+1]=o.t>0?o.r*(o.k?1:1.6-u):0;A[i*4+2]=o.k}g.attributes.position.needsUpdate=g.attributes.a.needsUpdate=true};return m}
function faixa(txt,s,cor,ct){const g=new THREE.Group(),c=document.createElement('canvas');c.width=1024;c.height=160;const q=c.getContext('2d');q.fillStyle=cor;q.fillRect(0,0,1024,160);q.fillStyle=ct;q.font='900 118px Archivo,Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,512,86);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const x=eixoX(s),pm=M(0x1a1c18,.6);for(const k of[-1,1]){const y=solo(x+k*3.4,s);g.add(tubo(V3(x+k*3.4,y-.5,-s),V3(x+k*3.4,arr(cH,s)+4.3,-s),.11,pm))}
  const f=new THREE.Mesh(new THREE.BoxGeometry(6.9,1.08,.12),M(0xffffff,.8,0,{map:t}));f.position.set(x,arr(cH,s)+3.75,-s);g.add(f);pistaG.add(g)}

// passarela de tábuas avançando sobre o vazio
function decks(){const L=[],D=new THREE.Object3D(),md=M(0xffffff,.88,0,{vertexColors:true},.5),mv=M(0x4a3422,.9,0,{},.6);for(const j of SALTOS)if(j.g){const x0=eixoX(j.s),yb=solo(x0,j.s),i0=yb-solo(x0,j.s-1.5);for(let u=-13;u<3.1;u+=.34){const s=j.s+u,x=eixoX(Math.min(s,j.s)),y=u<=0?solo(x,s):yb+u*i0/1.5,yy=u<=-.5?solo(x,s+.4)-solo(x,s-.4):i0*.53;L.push([x+(Math.random()-.5)*.22,y+.035,-s,Math.atan(yy/.8),4.9+Math.random()*.5])}
    const fy=yb+3*i0/1.5;for(const k of[-2,2]){pistaG.add(tubo(V3(x0+k,fy-.12,-j.s-2.9),V3(x0+k,yb-.25,-j.s+4),.10,mv),tubo(V3(x0+k,fy-.15,-j.s-2.6),V3(x0+k*.8,yb-7,-j.s-1.2),.09,mv))}pistaG.add(tubo(V3(x0-2.5,fy-.2,-j.s-2.6),V3(x0+2.5,fy-.2,-j.s-2.6),.09,mv))}
  const m=new THREE.InstancedMesh(peca('tabua'),md,L.length),c=new THREE.Color();L.forEach((l,i)=>{D.position.set(l[0],l[1],l[2]);D.rotation.set(l[3],(Math.random()-.5)*.03,0);D.scale.set(l[4],1,1);D.updateMatrix();m.setMatrixAt(i,D.matrix);const v=.75+Math.random()*.5;m.setColorAt(i,c.setRGB(.30*v,.19*v,.105*v))});m.frustumCulled=false;pistaG.add(m)}
// bandeiras, portais de madeira e bordas brancas das rampas
function enfeites(){const D=new THREE.Object3D(),C=new THREE.Color(),F=[],V=[],CO=[],viga=(a,b,e,c)=>V.push([a,b,e,c]);
  const livre=s=>!SALTOS.some(j=>s>j.s-(j.g?2:6)&&s<j.s+(j.asa?620:j.g?150:60)),cor=[0x0fa08c,0xf2b705,0xf4f1e8,0xd8342a];
  for(const j of SALTOS)if(j.g){for(let i=0;i<5;i++)for(const k of[-1,1])F.push([j.s-9-i*10,k*4.7,i%2?1:0,1]);
    const p=(u,k,h)=>{const s=j.s+u,x=eixoX(s)+k;return V3(x,arr(cH,s)+h,-s)};const M1=0x6b4527,M2=0x54351d;
    for(const u of[-20,-16.5])for(const k of[-3.3,3.3]){const a=p(u,k,-1.2);a.y=Math.min(a.y,solo(a.x,-a.z)-.4);viga(a,p(u,k*.94,5.6),.26,M1)}
    for(const u of[-20,-16.5]){viga(p(u,-4.1,5.2),p(u,4.1,5.2),.28,M1);viga(p(u,-3.2,4.1),p(u,3.2,4.1),.18,M2)}for(const u of[-20,-16.5])for(const k of[-3.16,3.16]){const a=p(u,k,4.85),b=p(u,k*1.03,1.0);CO.push([a,p(u,k,5.6).sub(p(u,k*1.02,3))],[b,p(u,k,5.6).sub(p(u,k*1.02,3))]);CO.push([p(u,k*.98,5.2),V3(1,0,0)])}for(const k of[-3.1,3.1]){viga(p(-21,k,5.5),p(-15.5,k,5.5),.22,M2);viga(p(-20,k,1.2),p(-16.5,k,4.6),.13,M2);viga(p(-20,k,4.6),p(-16.5,k,1.2),.13,M2)}
    const yb=arr(cH,j.s),i0=yb-arr(cH,j.s-1.5);for(const k of[-2.42,2.42]){for(let u=-13;u<0;u+=2.6)viga(p(u,k,.12),p(Math.min(0,u+2.6),k,.12),.15,0xf2efe6);viga(p(0,k,.12),V3(eixoX(j.s)+k,yb+3*i0/1.5+.12,-j.s-3),.15,0xf2efe6)}}
  for(let s=70,i=0;s<FIM-20;s+=46,i++)if(livre(s)){const k=i%2?1:-1,w=arr(k<0?wE:wD,s);if(w<.3)F.push([s,k*5.1,i%4,1.0])}
  for(const s of[14,FIM])for(let i=1;i<5;i++)for(const k of[-1,1])F.push([s+(s>100?-1:1)*i*5,k*4.6,(i+(k>0))%4,1.05]);
  {const p=[],ix=[],N=12;for(let i=0;i<=N;i++){const t=i/N,y=.35+t*3.25,l=.62*Math.pow(Math.sin(Math.min(1,t*1.06+.03)*Math.PI*.5),.4)*(t>.86?1-Math.pow((t-.86)/.14,2)*.8:1),x0=Math.pow(t,5)*.32;for(const q of[0,.5,1])p.push(x0+q*l,y+(t>.9?-q*.12:0),Math.sin(q*3+t*4)*.05*q)}for(let i=0;i<N;i++)for(let q=0;q<2;q++){const a=i*3+q;ix.push(a,a+1,a+3,a+1,a+4,a+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.InstancedMesh(g,M(0xffffff,.75,0,{side:2,emissive:0xffffff,emissiveIntensity:.03}),F.length);
    F.forEach((f,i)=>{const x=eixoX(f[0])+f[1],y=solo(x,f[0]);D.position.set(x,y-.05,-f[0]);D.rotation.set(0,(f[1]>0?0:Math.PI)+(((i*37)%10)/10-.5)*.7,(f[1]>0?-1:1)*0);D.scale.setScalar(f[3]);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,C.set(cor[f[2]]));viga(V3(x,y-.2,-f[0]),V3(x,y+3.55*f[3],-f[0]),.035,0x22252a)});m.frustumCulled=false;pistaG.add(m)}
  const d=V3(),poeV=(L,g,mt)=>{const m=new THREE.InstancedMesh(g,mt,L.length);L.forEach(([a,b,e,c],i)=>{D.position.copy(a).add(b).multiplyScalar(.5);d.copy(b).sub(a);const L=d.length();D.quaternion.setFromUnitVectors(EY,d.multiplyScalar(1/L));D.scale.set(e,L,e);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,C.set(c))});m.frustumCulled=false;pistaG.add(m)},ma=v=>v[3]==0x6b4527||v[3]==0x54351d;
  poeV(V.filter(v=>!ma(v)),new THREE.BoxGeometry(1,1,1),M(0xffffff,.85,0,{},.4));poeV(V.filter(ma),peca('viga'),M(0xffffff,.9,0,{vertexColors:true},.45));
  if(CO.length){const m=new THREE.InstancedMesh(peca('corda'),M(0xb89a68,.95,0,{vertexColors:true},.3),CO.length);CO.forEach(([a,b],i)=>{D.position.copy(a);D.quaternion.setFromUnitVectors(EY,d.copy(b).normalize());D.scale.setScalar(1.12);D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.frustumCulled=false;pistaG.add(m)}}
let tTor=null;const GENTE=[];
function torcida(){const L=[];GENTE.length=0;const GR=[];const h=q=>{const v=Math.sin(q*127.1)*43758.5;return v-Math.floor(v)};let n=1;
  const grupo=(s0,s1,q,d0,d1)=>{GENTE.push((s0+s1)/2);const Q=[];GR.push([(s0+s1)/2,Q]);for(let i=0;i<q;i++){const s=s0+(s1-s0)*h(n++),k=h(n++)<.5?-1:1,d=d0+(d1-d0)*h(n++),x=eixoX(s)+k*d;if(arr(k<0?wE:wD,s)>.35||Math.abs(solo(x+.4,s)-solo(x-.4,s))>1.1)continue;L.push([x,solo(x,s)-.03,-s,h(n++)]);Q.push([...L[L.length-1],k])}};
  for(const j of SALTOS)j.g?(grupo(j.s-72,j.s-24,26,5.4,8.4),grupo(j.s+(j.asa?700:415),j.s+(j.asa?730:450),14,4.6,7.5)):grupo(j.s-12,j.s+34,11,4.4,7);grupo(18,40,16,4.3,7);grupo(FIM-45,FIM-4,30,4.4,8.5);
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.setAttribute('iT',new THREE.InstancedBufferAttribute(new Float32Array(L.flat()),4));
  if(!tTor){tTor={value:null};const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;tTor.value=t};i.src=TORCIDA}
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({tT:tTor},U),side:2,vertexShader:`attribute vec4 iT;uniform float uT;varying vec2 vU;varying vec3 vW,vD;varying float vH;void main(){float h=iT.w,ce=floor(h*8.),f=fract(h*8.);vec3 d=cameraPosition-iT.xyz;float lg=length(d);d.y=0.;d=normalize(d+vec3(.001,0.,0.));vec3 R=vec3(d.z,0.,-d.x);float pu=abs(sin(uT*(4.2+f*2.6)+h*40.))*(f>.35?.20:.04);float a=sin(uT*(3.+f*2.)+h*20.)*.07;vec2 q=vec2(position.x*1.6,position.y*2.);q.x+=q.y*a;vW=iT.xyz+R*q.x*(f>.5?1.:-1.)+vec3(0.,q.y*(.92+.12*f)+pu,0.);vU=vec2((ce+clamp(uv.x,.01,.99))/8.,uv.y);vD=d;vH=uv.y;gl_Position=lg<62.?vec4(2.,2.,2.,0.):projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader:AR+`uniform sampler2D tT;varying vec2 vU;varying vec3 vW,vD;varying float vH;void main(){vec4 t=texture2D(tT,vU);if(t.a<.45||tTsem())discard;vec3 V=normalize(vW-cameraPosition);vec3 c=t.rgb*(LUZ*(.30+.45*clamp(dot(vD,uS)*.6+.4,0.,1.)+.35*pow(max(dot(V,uS),0.),3.))+ceuAmb(.4)*.9+farol(vW,-V)*.8)*(.55+.45*smoothstep(0.,.3,vH));gl_FragColor=vec4(ar(c,vW),0.);}`.replace('||tTsem()','')}));m.frustumCulled=false;pistaG.add(m);
  const mG=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec3 color;attribute float aM;uniform float uT;varying vec3 vW,vN,vC;float h1(float x){return fract(sin(x*91.7)*4375.5);}
    void main(){float h=instanceColor.r,f=h1(h+.3);vec3 o=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 p=position;float t=uT*(4.2+f*2.6)+h*40.,al=smoothstep(1.15,1.9,p.y);p.x+=sin(t)*.10*al;p.z+=cos(t*.7)*.05*al;p.y+=al*sin(t*2.)*.03;float pu=abs(sin(t))*(f>.35?.17:.02);
     vec4 w=instanceMatrix*vec4(p,1.);w.y+=pu;if(distance(o,cameraPosition)>66.)w=vec4(o,1.);vW=w.xyz;vN=mat3(instanceMatrix)*normal;
     float a=h1(h+.1),b=h1(h+.7),c=h1(h+.5);vec3 cs=a<.2?vec3(.62,.05,.05):a<.4?vec3(.05,.16,.55):a<.55?vec3(.85,.55,.04):a<.7?vec3(.70,.70,.66):a<.85?vec3(.04,.34,.16):vec3(.75,.20,.04);vec3 cp=b<.4?vec3(.06,.09,.17):b<.7?vec3(.045):vec3(.26,.21,.14);vec3 pe=mix(vec3(.12,.055,.03),vec3(.52,.30,.20),c);vec3 ca=f<.5?vec3(.025,.017,.012):f<.75?cs.zxy:vec3(.12,.06,.025);
     vC=(aM<.5?cs*(1.-.25*step(abs(p.y-1.18),.05)*step(.5,b)):aM<1.5?cp:aM<2.5?vec3(.35,.34,.32)*(.3+a):aM<4.5?ca:pe)*color.r;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:AR+`varying vec3 vW,vN,vC;void main(){vec3 N=normalize(vN),V=normalize(vW-cameraPosition);vec3 c=vC*(LUZ*(clamp(dot(N,uS)*.85+.12,0.,1.)+.25*pow(max(dot(V,uS),0.),3.)*(1.-abs(dot(N,V))))+ceuAmb(N.y)*1.05+farol(vW,N));gl_FragColor=vec4(ar(c,vW),0.);}`}),D=new THREE.Object3D(),C=new THREE.Color();mG.defines={USE_INSTANCING_COLOR:''};
  for(const[s,Q]of GR)for(let v=0;v<3;v++){const E=Q.filter(q=>Math.floor(q[3]*997)%3==v);if(!E.length)continue;const m=new THREE.InstancedMesh(peca('gente'+(v+1)),mG,E.length);E.forEach((q,i)=>{const sp=-q[2];D.position.set(q[0],q[1],q[2]);D.rotation.set(0,Math.atan2(eixoX(sp-5)-q[0],5)+(q[3]-.5)*.6,0);D.scale.setScalar(.88+.12*q[3]);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,C.setRGB(q[3],0,0))});m.frustumCulled=false;m.userData={s,a:70,b:120,gente:1};CENAS.push(m);pistaG.add(m)}}
// ---- física ----
// rivais: visual e jeito de correr. curva/reta: ritmo; peso: força no contato; briga: quanto procura você
const TIME=[
 {nome:'PILOTO',fala:'Controle',estilo:'Equilibrado',tag:'#1b4fe6',curva:0,reta:0,vm:.5,peso:1,briga:.4,dom:{cas:.35,amo:.35,ader:.1},
  cor:{num:'7',nome:'PILOTO',tinta:'#fff',camisa:0x1c49d8,camisa2:0xf4f3ee,calca:0x55555e,faixa:0x1272ff,quadro:0x1c1e22,detalhe:0xd8161c,aro:0xc4101a,capacete:0x17181b,tenis:0xf2f1ec,manopla:0x1a1b1e}},
 {nome:'TREMBA',fala:'Curvas fechadas',tag:'#d0121b',curva:-.16,reta:.05,vm:-1,peso:1.45,briga:.75,estilo:'Agressivo',dom:{ader:.45,man:.45},
  cor:{rival:1,num:'13',nome:'TREMBA',tinta:'#fff',tipo:1,camisa:0xcf141d,camisa2:0x141416,calca:0x1b1b1f,gola:0xb01018,quadro:0x17181b,detalhe:0xd0121b,aro:0xc4101a,capacete:0x17181b,capFx:0xcf141d,visor:0x1b1c20,lente:0xff5a4a,tenis:0xe6e4de,manopla:0x1a1b1e}},
 {nome:'RAPIDÃO',fala:'Velocidade máxima',tag:'#f5c211',curva:.14,reta:-.10,vm:2.5,peso:.85,briga:.2,estilo:'Veloz',dom:{vel:.7,aero:.3},
  cor:{rival:1,num:'44',nome:'RAPIDÃO',tinta:'#111',tipo:2,camisa:0xf0b40a,camisa2:0x141416,calca:0x4d4f55,gola:0x151517,quadro:0x17181b,detalhe:0xf0b40a,aro:0x17181a,capacete:0xf0b40a,capFx:0x151619,visor:0xf0b40a,graf:1,lente:0xffd27a,tenis:0xe6e4de,manopla:0x1a1b1e}}];
// quem você escolhe corre com você; os outros dois viram rivais
const RIVAL=[TIME[1],TIME[2]];let QUEM=TIME[0];
function escala_(n){QUEM=TIME[n];RIVAL[0]=n==1?TIME[0]:TIME[1];RIVAL[1]=n==2?TIME[0]:TIME[2];if(rivais.length)RIVAL.forEach((r,i)=>{rivais[i].veste(r.cor);const e=$('tag'+i);e.firstChild.data=r.nome;e.lastChild.textContent=r.fala;e.style.background=e.style.borderColor=r.tag;e.style.color=r===TIME[2]?'#14150f':'#fff';$('pr'+i).style.background=r.tag});$('pp').style.background=QUEM.tag}
const G=9.8,GA=23,VM=58,DT=Math.PI*2;
// dificuldade por fase. as: quanto a bike acompanha a curva sozinha; bo: até onde dá para sair da trilha; mu: batida que derruba no paredão; al/fr/pu: ritmo dos rivais
const DIF=[{as:1.35,bo:8.8,mu:11,al:-6,fr:.9,pu:.16,tb:-70},{as:1.1,bo:8,mu:9.5,al:2,fr:.55,pu:.24,tb:-45},{as:1.1,bo:8.2,mu:9.5,al:6,fr:.38,pu:.29,tb:-50},{as:1.0,bo:7.8,mu:8.5,al:11,fr:.25,pu:.34,tb:-60}];
let dif=DIF[0];const FX0={},UP0={vel:0,ader:0,amo:0,man:0,cas:0,aero:0};
const novo=(s,d,ia)=>({s,x:eixoX(s)+d,y:0,vy:0,v:0,yaw:0,lean:0,st:0,gira:0,ar:false,tAr:0,queda:0,pit:0,ia,sl:0,pts:0,inv:0,tremor:0,av:[],fim:0,manob:0,
  rp:0,ry:0,wp:0,wy:0,girP:0,girY:0,tx:0,ty:0,carga:0,c:.4,vc:0,bx:0,vbx:0,bal:0,vb:0,cont:0,vac:0,piv:0,dr:1,abismo:0,asa:0,asaT:0,vn:30,rasp:0,raspT:0,perto:0,mn:0,mt:0,wh:0,ms:0,tw:0,pb:0});
let P,RS=[],R_,estado='carga',tempo=0,contagem=0,agora=0,camera=0,modo=0,mensT=0;
const ent={x:0,y:0,pulo:false,seg:false,man:false};
const MANO=['','Superman','Sem as mãos','Tailwhip','Tabletop','Nac-nac'],qualM=(x,y)=>Math.abs(x)>.5?(x<0?3:4):y<-.4?2:y>.4?5:1;
function piloto(p,o){const f=6+p.v*.55,alvo=eixoX(p.s+f)+o.lane;o.x=cl((Math.atan2(alvo-p.x,f)-p.yaw)*8,-1,1);return o}
const entD={x:0,y:0,lane:0};
const nome=(p,t,v)=>{if(v&&!p.ia&&p.up)v=Math.round(v*(1+.20*(p.up.truque||0))/5)*5;p.av.push([t,v?'+'+Math.round(v).toLocaleString('pt-BR'):'']);if(v)p.pts+=v};
const zonaAsa=p=>ALVO&&p.ar&&p.abismo&&p.s>ALVO.j.s&&p.s<ALVO.s-90;
// perto de uma rampa: 0 longe, 1 na boca
const naRampa=s=>{for(const j of SALTOS){const u=s-j.s,l=j.g?95:38;if(u>-l&&u<3)return ss(-l,-l*.42,u)}return 0};
function passo(p,e,dt,perto){
  if(p.cont>0)p.cont-=dt;
  if(p.queda>0){const q=p.b.rag;p.queda-=dt;q.passo(dt);p.x=q.O.x+q.x[0];p.y=q.O.y+q.y[0]-.5;p.s=-(q.O.z+q.z[0]);p.v=Math.hypot(q.u[0],q.v[0],q.w[0]);p.vy=q.v[0];
    if(q.bate>5&&p.cont<=0){p.cont=.16;const i=q.bi;for(let n=0;n<7;n++)poeira.solta(V3(q.O.x+q.x[i],q.O.y+q.y[i],q.O.z+q.z[i]),V3((Math.random()-.5)*5,1+Math.random()*2.5,-p.v*.3+(Math.random()-.5)*4),.4+Math.random()*.8,.9,0);if(!p.ia)som('pouso',cl(q.bate*.05,.15,.9))}
    if(p.morte&&p.queda<1.5){if(estado=='jogo')termina(1);p.queda=9;p.morte=0;return}if(!p.ia&&!p.morte&&p.queda<2.2&&e.pulo){p.queda=0;e.pulo=false}
    if(p.queda<=0||Math.abs(p.x-eixoX(p.s))>90){const s=Math.min(Math.max(p.s0,p.s),FIM-5);Object.assign(p,novo(s,0,p.ia),{up:p.up,fx:p.fx,mb:p.mb,pts:p.pts,av:p.av,cn:p.cn,v:27,inv:1.8,manob:p.manob});p.y=solo(p.x,p.s);p.yaw=rumo(p.s)}return}
  if(p.inv>0)p.inv-=dt;const kr=estado=='jogo'&&p.tAr<.14&&!p.fim?naRampa(p.s):0,ex=cl(e.x,-1,1)*(1-kr*.9),ey=cl(e.y||0,-1,1);p.st+=(ex-p.st)*Math.min(1,dt*(Math.abs(ex)<Math.abs(p.st)?16:12));
  const ch=rumo(p.s),leve=p.tAr<.14;
  const up=p.up||UP0,fx=p.fx||FX0,emp=fx.nitro>0?10:fx.turbo>0?6:0,vm=(p.ia?VM:VM*(1+.05*up.vel))+emp;if(leve){const rt=p.st*(1.75/(1+p.v*.040))*(1+.18*up.man);p.yaw+=rt*dt+(ch-p.yaw)*dt*((p.ia||VIT()?1.7:dif.as*(1+.30*up.ader))-Math.abs(p.st)*.8);p.gira+=(rt-p.gira)*dt*12;p.tx=Math.abs(ex)>.5?1:0;p.ty=Math.abs(ey)>.3?1:0}
  else{p.yaw+=p.st*.16*dt;p.gira*=1-3*dt;if(Math.abs(ex)<.4)p.tx=0;if(Math.abs(ey)<.25)p.ty=0}
  // assistência: a trilha conduz até a rampa e, no abismo, mantém a queda sobre a pista
  if(kr>0){const d0=p.x-eixoX(p.s),fo=d0-cl(d0,-1.1,1.1);p.yaw+=(ch-Math.atan2(fo,13)-p.yaw)*Math.min(1,dt*7*kr);p.sl*=1-Math.min(1,dt*5*kr);p.vb*=1-Math.min(1,dt*4*kr);const lm=mix(7,1.7,ss(.55,1,kr));if(Math.abs(d0)>lm)p.x-=(d0-Math.sign(d0)*lm)*Math.min(1,dt*5)}
  else if(p.abismo&&!p.asa&&!leve){const d0=p.x-eixoX(p.s),fo=d0-cl(d0,-2.2,2.2);p.yaw+=(ch-Math.atan2(fo,26)-p.yaw)*Math.min(1,dt*1.6);p.sl*=1-Math.min(1,dt*1.2);p.x-=fo*Math.min(1,dt*.8)}
  p.yaw=cl(p.yaw,-1.1,1.1);
  const d=p.x-eixoX(p.s),a=Math.abs(d),ds=Math.cos(p.yaw),dx=Math.sin(p.yaw),y0=solo(p.x,p.s);
  const inc=cl((solo(p.x+dx*1.2,p.s+ds*1.2)-solo(p.x-dx*.6,p.s-ds*.6))/1.8,-1.1,1.1);
  const freio=leve&&ey>.4?(ey-.4)/.6:0,agacha=leve&&ey<-.35?1:0;
  if(leve){const fora=ss(2.6,5,a);let ac=-G*inc*1.25+(p.v<15?3.6:0)-.0025*p.dr*(1-.3*p.vac)*(agacha?.72:1)*(1-.08*up.aero-.05*up.vel)*p.v*p.v*(1+fora*.35)-fora*1.5-freio*18+(emp?(p.v<vm-1?emp*1.3:0):0);if(p.fim)ac-=12;p.v=cl(p.v+ac*dt,p.fim?0:2.5,p.ia?VM-1+(p.jv||0):vm+(agacha?4:0));
    const lat=(solo(p.x+.5,p.s)-solo(p.x-.5,p.s));p.sl+=(-lat*4)*dt;p.sl*=1-Math.min(1,(FASE.gelo?1.5+.9*up.ader:3.6)*dt);if(FASE.gelo)p.sl-=p.gira*p.v*.30*(1-.35*up.ader)*dt}else{p.v-=.0003*p.v*p.v*dt;if(!p.ia&&!emp&&p.v>51)p.v-=(p.v-51)*1.1*dt;p.sl*=1-.4*dt}
  p.s+=p.v*ds*dt;p.x+=(p.v*dx+p.sl)*dt;
  const g=solo(p.x,p.s),vg=(g-y0)/dt;
  // pulo com carga: segurar comprime, soltar estica
  if(!p.ar&&e.seg)p.carga=Math.min(1,p.carga+dt*2.4);
  if(!p.ar){const salta=!e.seg&&p.carga>0;if(salta){p.vy=Math.max(p.vy,vg)+5.4+4.6*p.carga;p.carga=0;p.vc-=5;p.ar=true;p.y0=g;p.y=g+.02;p.tAr=.12;if(!p.ia)som('pulo')}
    else{const b=p.y+(p.vy-GA*dt)*dt;if(b>g+.004){p.ar=true;p.tAr=0;p.y0=p.y;p.vy-=GA*dt;p.y=b}else{p.vc+=cl(vg-p.vy,-.5,.5)*.22;p.y=g;p.vy=vg}}
    p.rp*=1-Math.min(1,9*dt);p.ry*=1-Math.min(1,8*dt);p.wp=p.wy=0;p.girP=p.girY=0}
  else{const t0=p.tAr;if(!p.asa)p.vy=Math.max(p.vy-GA*dt,-74);if(t0<.06)p.abismo=p.y-solo(p.x,p.s+22)>55?1:0;p.y+=p.vy*dt;p.tAr+=dt;if(t0<.12&&p.tAr>=.12&&p.carga>0){p.vy+=4.2*p.carga;p.carga=0;p.vc-=5;if(!p.ia)som('pulo')}
    if(p.asa){const ez=p.ia?0:ey;p.asaT=Math.min(1,p.asaT+dt*2);p.vy+=(-p.vn-(ez<0?-ez*17:-ez*Math.min(16,p.vn*.55))-p.vy)*Math.min(1,dt*2.2);p.v+=(40-ez*9-p.v)*Math.min(1,dt*.9);p.yaw+=ex*.75*dt+(ch-p.yaw)*dt*.5;p.gira=ex*.8;p.rp+=(Math.round(p.rp/DT)*DT-p.rp)*Math.min(1,dt*5);p.ry+=(Math.round(p.ry/DT)*DT-p.ry)*Math.min(1,dt*5);p.wp=p.wy=0;p.girP=p.girY=0;
      if(!p.ia){if(e.pulo){p.asa=0;p.wp=0}for(const a of ALVO.aneis)if(!a.ok&&Math.abs(p.s-a.s)<1.5){const dd=Math.hypot(p.x-a.x,p.y+1-a.y);a.ok=1;if(dd<8){nome(p,'Argola',250);som2('anel');const i=ALVO.aneis.indexOf(a);ALVO.m.setColorAt(i,new THREE.Color(.25,.3,.1));ALVO.m.instanceColor.needsUpdate=true}}}
      e.pulo=false}
    else if(!p.ia&&e.pulo&&zonaAsa(p)&&p.tAr>.6||p.ia&&zonaAsa(p)&&p.tAr>1.15&&estado=='jogo'){p.asa=1;p.asaT=0;p.vn=cl((p.y-ALVO.y-12)/Math.max(4,(ALVO.s-p.s)/40),14,48);if(!p.ia){som2('asa');dica('Lados dirigem, para cima mergulha, para baixo plana');const pa=p;setTimeout(()=>{if(pa.asa)dica('')},3000)}e.pulo=false}
    // rotação livre no ar; sem comando, o piloto procura se alinhar
    if(p.tAr>.12&&!p.asa){if(e.pulo){if(Math.abs(ex)>.5)p.girY=Math.sign(ex);else p.girP=1;if(!p.ia)som('giro')}
      const pd=(r,w)=>w+((Math.round(r/DT)*DT-r)*34-w*9)*dt;
      if(p.girP>0){p.wp+=(7.2-p.wp)*Math.min(1,dt*10);p.girP-=p.wp*dt/DT;if(p.girP<=0){p.girP=0;p.wp*=.2}}else p.wp=Math.abs(ey)>.3&&!p.ty?p.wp+(ey*8.2-p.wp)*Math.min(1,dt*6):pd(p.rp,p.wp);
      if(p.girY){const sg=Math.sign(p.girY);p.wy+=(sg*7.4-p.wy)*Math.min(1,dt*10);p.girY-=p.wy*dt/DT;if(p.girY*sg<=0){p.girY=0;p.wy*=.2}}else p.wy=Math.abs(ex)>.8&&!p.tx?p.wy+(ex*7-p.wy)*Math.min(1,dt*5):pd(p.ry,p.wy);
      p.rp+=p.wp*dt;p.ry+=p.wy*dt}
    // manobras de corpo: segurar solta o corpo da bike, soltar volta
    if(p.tAr>.2&&!p.asa&&e.man&&!p.mn&&p.y-g>2.5){p.mn=e.mdir||qualM(ex,ey);p.ms=0;p.tw=0;if(!p.ia)som('giro')}
    if(p.mn){const seg=e.man&&!p.asa;p.mt=cl(p.mt+dt*(seg?4.6:-5.4));if(p.mt>.6)p.ms+=dt;if(p.mn==3){if(seg)p.tw+=7.6*dt;else{const f=Math.ceil(p.tw/DT-.12)*DT;p.tw+=cl((f-p.tw)*9,0,13)*dt;if(f-p.tw>.35)p.mt=Math.max(p.mt,.7)}}
      if(p.mt<=0){if(p.ms>.12){const v=Math.round((250+p.ms*600)/50)*50,n=p.mn==3?Math.max(1,Math.round(p.tw/DT)):1;p.manob++;if(!p.ia)nome(p,(n>1?['','','Duplo ','Triplo '][Math.min(3,n)]:'')+MANO[p.mn]+(Math.abs(p.wp)>3?' no mortal':''),v*n)}p.mn=0;p.tw=0}}
    if(p.y<=g){const imp=vg-p.vy,tA=p.tAr,np=Math.round(p.rp/DT),ny=Math.round(p.ry/DT),rp=p.rp-np*DT,ry=p.ry-ny*DT;const vinhaAsa=p.asa;p.asa=0;if(vinhaAsa&&!p.ia){const dd=Math.hypot(p.x-ALVO.x,p.s-ALVO.s);if(dd<4)nome(p,'Na mosca',4000);else if(dd<8)nome(p,'Dentro do alvo',2000);else if(dd<16)nome(p,'Pousou no alvo',1000);dica('')}p.abismo=0;p.y=g;p.vy=vg;p.ar=false;p.tAr=0;if(p.mt>.42&&!p.ia){p.mn=0;p.mt=0;p.tw=0;return cai(p,'Não voltou para a bike',{r:2,w:4})}p.mn=0;p.mt=0;p.tw=0;p.rp=rp;p.ry=ry;p.girP=p.girY=0;
      if(tA>.28){const tol=1.05*(1+.28*up.amo);if(Math.abs(rp)>tol||Math.abs(ry)>tol)return cai(p,'Pousou torto',{r:ry*2,w:-Math.sign(rp)*5||4});
        const q=Math.abs(np)+Math.abs(ny);if(q){p.manob+=q;const v=(np?500*np*np:0)+(ny?300*ny*ny:0),pre=['','','Duplo ','Triplo '][Math.min(3,Math.abs(np||ny))]||'';nome(p,np&&ny?'Giro combinado':pre+(np>0?'Backflip':np<0?'Frontflip':'Giro '+360),v);p.v=Math.min(p.v+5*q,VM+5)}
        p.tremor=cl(imp*.03)*(1-.4*up.amo);p.vc+=Math.min(imp*.36,9);p.v*=1-.14*(Math.abs(rp)+Math.abs(ry));p.vb+=ry*3.5;
        if(tA>1.8&&!p.ia){const m=Math.round(p.y0-g);nome(p,m+' m de queda livre',m*(p.manob>(p.mb||0)?5:3));p.mb=p.manob}
        if(perto){for(let i=0;i<16;i++)poeira.solta(V3(p.x+(Math.random()-.5)*.5,g+.1,-p.s),V3((Math.random()-.5)*4,1+Math.random()*1.5,-p.v*.5+(Math.random()-.5)*3),.5+Math.random()*.7,.9,0);if(!p.ia)som('pouso',cl(imp*.04,.25,1))}}}}
  e.pulo=false;
  // limites da crista
  const wl=arr(d<0?wE:wD,p.s);
  const eu_=!p.ia&&!VIT()&&!p.fim,sd=Math.sign(d);
  if(wl>.5&&a>7.5){const bat=sd*(p.v*Math.sin(p.yaw-ch)+p.sl);p.x-=sd*(a-7.5);if(eu_&&bat>dif.mu*(1+.35*up.cas)&&p.inv<=0)return cai(p,'Bateu no paredão',{x:-sd*4,r:-sd*4,w:2});if(eu_&&bat>3&&p.cont<=0){p.cont=.4;batida(p,cl(bat/9,.3,1.1));p.v*=1-.018*bat;p.vb-=sd*bat*.42}p.yaw=mix(p.yaw,ch-sd*.05,.3);p.v*=1-.6*dt;p.vb+=-p.sl*.05;p.sl=0}
  else if(!eu_){if(!p.ar&&a>7){p.x-=sd*(a-7)*dt*2.2;p.yaw+=(ch-p.yaw)*Math.min(1,dt*2.5)}}
  // fora da trilha: chão ruim, a bike sacode e perde velocidade; mais longe, não tem volta
  if(eu_&&wl<=.5&&!p.ar&&a>4.6){const f=ss(4.6,dif.bo,a);p.tremor=Math.max(p.tremor,.10+.35*f);p.v*=1-.45*f*dt;p.vb+=(Math.random()-.5)*18*f*dt;if(!p.beira){p.beira=1;treme(18)}if(a>dif.bo&&p.inv<=0)return cai(p,'Saiu da trilha',{x:sd*2})}else p.beira=0;
  if(wl<=.5&&!p.ar&&a>18&&p.inv<=0)return cai(p,'Saiu da crista');if(p.asa){if(a>75){p.x-=sd*(a-75)*dt*3;p.yaw+=(ch-p.yaw)*dt*2}}else if(a>34&&!(p.ar&&p.abismo))return cai(p,'Saiu da crista');
  // raspão no paredão: de leve vale pontos, insistir derruba
  if(!p.ia){p.raspT-=dt;if(wl>.6&&a>5.9&&p.v>18&&!p.ar){p.rasp+=dt;if(Math.random()<dt*50)poeira.solta(V3(p.x+sd*.5,p.y+.7,-p.s),V3(-sd*2,1.5,-p.v*.6),.03,.5,1);if(p.rasp>.7){p.v*=1-.55*dt;p.vb-=sd*(p.rasp-.5)*9*dt;p.tremor=Math.max(p.tremor,.3)}if(eu_&&p.rasp>1.7*(1+.4*up.cas)&&p.inv<=0)return cai(p,'Enroscou no paredão',{x:-sd*3,r:-sd*3,w:3})}else{if(p.rasp>.22&&p.rasp<.7&&p.raspT<=0&&p.v>30){p.raspT=2.5;nome(p,'Raspou no paredão',200);p.v=Math.min(p.v+4,VM+4);p.rasp=0}p.rasp=p.rasp<.7?0:p.rasp-dt*.45}}
  // corpo com inércia: compressão das pernas, balanço lateral e equilíbrio
  const alvoC=p.asa?.12:p.ar&&p.tAr>.15?(p.girP||p.girY||Math.abs(p.wp)>3?.8:.22):.36+p.carga*.6+(agacha?.42:0);p.vc+=((alvoC-p.c)*170-p.vc*16)*dt;p.c+=p.vc*dt;if(p.c>1.1){p.c=1.1;p.vc=-Math.abs(p.vc)*.2}if(p.c<0){p.c=0;p.vc*=-.2}
  p.vbx+=((cl(p.gira*.55,-.22,.22)-p.bx)*70-p.vbx*9)*dt;p.bx+=p.vbx*dt;p.bx=cl(p.bx,-.3,.3);
  p.vb+=(-52*p.bal-5.5*p.vb)*dt;p.bal+=p.vb*dt;if(Math.abs(p.bal)>(p.ia?.85:.98*(1+.2*up.cas))&&p.inv<=0)return cai(p,'Perdeu o equilíbrio',{r:Math.sign(p.bal)*4,w:1.5});
  {const h=p.y-solo(p.x,p.s),al=p.ar&&!p.asa?ss(.25,.95,p.tAr)*ss(3,3+Math.max(4,-p.vy*.45),h):0;p.wh+=(al-p.wh)*Math.min(1,dt*(al<p.wh?7:3.2))}
  if(!p.asa&&p.asaT>0)p.asaT=Math.max(0,p.asaT-dt*3);
  const lA=p.asa?ex*.62:cl(p.gira*p.v*.056,-.80,.80);p.lean+=((p.ar&&p.tAr>.15&&!p.asa?p.lean*.5:lA)-p.lean)*Math.min(1,dt*(p.asa?3:8));
  const pa=p.asa?-.16-(p.vy+p.vn)*-.012:p.tAr>.14?Math.max(-.95,Math.atan2(p.vy,p.v)*.92):Math.atan(inc);p.pit+=(pa-p.pit)*Math.min(1,dt*(p.ar?3.5:13));p.piv+=((p.ar?1:0)-p.piv)*Math.min(1,dt*14);
  p.tremor*=1-Math.min(1,5*dt)}
function cai(p,t,gol={}){if(p.queda>0)return;
  if(!p.ia&&p.fx&&(p.fx.escudo>0||p.fx.fantasma>0&&/serra|pedra|tronco/i.test(t))){if(p.fx.escudo>0){p.fx.escudo=0;nome(p,'Escudo segurou',0);som('pouso',.8);treme(40)}p.inv=1.3;const c=eixoX(p.s),d=p.x-c;p.x=c+cl(d,-2,2);p.yaw=rumo(p.s);p.sl=p.vb=p.bal=0;p.rp=p.ry=p.wp=p.wy=0;p.v*=.85;p.rasp=0;const g=solo(p.x,p.s);if(p.y<g)p.y=g;return}p.s0=p.s;p.b.rag.inicia(p,{x:gol.x||0,y:gol.y??3,r:gol.r||0,w:gol.w??3.5});const vida=!p.ia&&p.fx&&p.fx.vida>0;if(vida){p.fx.vida--;if(p.fx.vida<=0)delete p.fx.vida}p.queda=p.ia?3:vida?1.0:3.4*(1-.35*((p.up||UP0).volta||0));p.morte=!p.ia&&MODO=='sobrev'&&!vida?1:0;p.cont=0;p.ar=false;p.inv=0;if(!p.ia){p.av.length=0;p.av.push([t,vida?'Vida extra usada':p.morte?'':'Toque em Voltar']);som('pouso',1);som('tombo')}
  for(let i=0;i<26;i++)poeira.solta(V3(p.x,p.y+.3,-p.s),V3((Math.random()-.5)*6,1+Math.random()*3,-p.v*.6+(Math.random()-.5)*5),.6+Math.random()*.9,1.1,0)}
// contato entre pilotos: empurrão lateral, roda com roda, vácuo e atropelo de quem caiu
function contato(a,b,dt){
  const qa=a.queda>0,qb=b.queda>0;if(qa&&qb)return;
  if(qa||qb){const q=(qa?a:b).b.rag,o=qa?b:a;if(o.inv>0||o.cont>0)return;for(const i of[0,2,15,16]){const x=q.O.x+q.x[i]-o.x,y=q.O.y+q.y[i]-o.y,s=-(q.O.z+q.z[i])-o.s;if(Math.abs(x)<.7&&Math.abs(s)<1.2&&y>-.4&&y<1.5){const k=Math.sign(-x)||1,f=cl((o.v-Math.hypot(q.u[i],q.w[i]))/20,.2,1.4);o.sl+=k*3*f;o.vb+=k*5.5*f;o.vc+=3;o.v*=.93;o.cont=.4;for(let n=0;n<15;n++){q.u[n]-=k*4*f;q.w[n]-=o.v*.18;q.v[n]+=3*f}batida(o,f)}}return}
  const s=b.s-a.s,x=b.x-a.x,y=b.y-a.y;if(a.inv>0||b.inv>0||Math.abs(s)>1.8||Math.abs(x)>.82||Math.abs(y)>1.35)return;
  const px=.82-Math.abs(x),ps=1.8-Math.abs(s),sg=Math.sign(x)||1;
  if(px*1.7<ps||Math.abs(s)<.9){ // lado a lado
    const va=a.v*Math.sin(a.yaw)+a.sl,vb=b.v*Math.sin(b.yaw)+b.sl,rel=(va-vb)*sg;a.x-=sg*px*.5;b.x+=sg*px*.5;
    if(rel>0){const j=rel*.74;const pe=p=>p.ia?RIVAL[p.id].peso:QUEM.peso,ra=pe(b)/pe(a);a.sl-=sg*j*ra;b.sl+=sg*j/ra;const k=Math.min(rel,9)*.62;a.vb+=sg*k*.8*ra;b.vb-=sg*k/ra;a.vbx-=sg*k*.35;b.vbx+=sg*k*.35;a.yaw-=sg*rel*.012;b.yaw+=sg*rel*.012;if(rel>1.2&&a.cont<=0){a.cont=b.cont=.22;batida(a.ia?b:a,cl(rel/6,.2,1.2),a,b)}}}
  else{const f=s>0?b:a,t=s>0?a:b,rel=t.v-f.v;t.s-=ps*.6;f.s+=ps*.4;if(rel>0){t.v-=rel*.75;f.v+=rel*.45;const k=(Math.random()<.5?-1:1);t.vb+=k*Math.min(7,1.2+rel*.45);f.vb-=k*Math.min(5,rel*.3);t.vc+=2;if(rel>1&&t.cont<=0){t.cont=f.cont=.25;batida(t.ia?f:t,cl(rel/8,.2,1.2),a,b)}}}}
function fino(a,b,dt){if(a.ia&&b.ia)return;const p=a.ia?b:a,o=a.ia?a:b;p.finoT=(p.finoT||0)-dt;if(p.queda>0||o.queda>0||p.cont>0){p.fn=null;return}const s=o.s-p.s,x=Math.abs(o.x-p.x),y=Math.abs(o.y-p.y),perto=Math.abs(s)<2.2&&x<1.75&&x>.8&&y<2;
  if(perto&&(p.ar&&p.tAr>.25||Math.abs(p.v-o.v)>1.5)){p.fn={o,t:0}}else if(p.fn&&p.fn.o===o){p.fn.t+=dt;if(p.fn.t>.12){p.fn=null;if(p.finoT<=0){p.finoT=3;nome(p,p.ar?'Fino no ar':'Tirou fino do rival',p.ar?400:200);p.v=Math.min(p.v+3,VM+4)}}}}
function batida(p,f,a,b){if(a&&b&&a.ia&&b.ia&&Math.abs(a.s-P.s)>25)return;const x=a&&b?(a.x+b.x)/2:p.x,q=a&&b?(a.s+b.s)/2:p.s;for(let i=0;i<8;i++)poeira.solta(V3(x,p.y+.5,-q),V3((Math.random()-.5)*4,1+Math.random()*2,-p.v*.7+(Math.random()-.5)*4),.03,.5,1);if(p===P){som('pouso',.25+.5*f);p.tremor=Math.max(p.tremor,.35*f)}}

const proxBorda=s=>{let m=999;for(const j of SALTOS){const d=j.s-s;if(d>-1&&d<m)m=d}return m};
function poeModelo(b,p,t,dt){if(p.queda>0){b.asa.visible=false;if(estado=='replay'){b.g.visible=false;return}b.rag.desenha();return}
  b.g.position.set(p.x,p.y,-p.s);b.g.rotation.set(0,-p.yaw,0,'YXZ');{const w=p.wh||0,k=w*(1+.7*(p.mn&&p.mn<3?p.mt||0:0));const ck=p.ar&&p.abismo?Math.sin(p.rp*.5)*Math.sin(p.rp*.5):0,cs=b===rivais[1]?-1:1;b.corpo.rotation.set(p.pit+p.rp+k*.16*Math.sin(t*1.9),-p.ry+k*.72*Math.sin(t*1.35+.6)+cs*ck*.62,-p.lean-p.bal+cs*Math.sin(p.rp)*(p.ar&&p.abismo?.46:0)+k*.50*Math.sin(t*1.7+.3)+(p.ar?0:.035*Math.sin(t*2.3)*cl(p.v/25)),'YXZ')}
  const H0=.95*p.piv,v=V3(0,-H0,0).applyEuler(b.corpo.rotation);b.corpo.position.set(v.x,v.y+H0,v.z);
  b.asa.visible=p.asaT>.02;if(b.asa.visible){const k=ss(0,1,p.asaT);b.asa.scale.set(.15+.85*k,.35+.65*k,.3+.7*k);b.asa.rotation.set(-p.pit*.25,0,-p.lean*.85+Math.sin(t*2.1)*.02)}
  b.anima(t,{v:p.v,dt,gira:-p.gira-p.bal*.5,ar:p.ar&&p.tAr>.1,ag:p.c,bx:p.bx-p.bal*.1,mn:p.mn,mt:ss(0,1,p.mt||0),tw:p.tw,ms:p.ms||0,rp:p.rp,pit:p.pit,lean:p.lean+p.bal,wp:p.wp,vy:p.vy,ab:p.abismo,asa:p.asaT||0,hs:p.y-solo(p.x,p.s),jl:proxBorda(p.s),id:p.s})}

// ---- câmera ----
const cp=V3(),co=V3(),qA=new THREE.Quaternion(),eA=new THREE.Euler(0,0,0,'YXZ');let olha=0,ts=1,cora=0,fovK=0,camY=0,cSuave=null,yS=0;
const vP=V3(),vQ=V3();let povP=0,povR=0,povY=0;
let slS=0;
function poeCamera(p,dt,t){if(RP&&(estado=='replay'||estado=='fim')){eu.g.visible=true;eu.pov(false);mao.visible=false;return cameraReplay(p)}const terceira=camera>0||estado!='jogo'&&estado!='pausa'||p.queda>0||p.asaT>.05||p.mt>.03;eu.g.visible=true;mao.visible=false;eu.pov(!terceira);
  const tr=(p.ar?.25+(p.abismo?1.5*cl((-p.vy-18)/56):.1):1)*cl(p.v/40)*1.7;
  if(!terceira){ // câmera no capacete: o corpo de verdade aparece e se mexe solto dela
    cSuave=null;eu.g.visible=true;mao.visible=false;const bal=Math.sin(t*31)*.0045*tr+Math.sin(t*47)*.003*tr,k=p.wh||0;
    olha+=((p.abismo&&p.tAr>.22?-.24:p.ar&&p.tAr>.2?-.06:0)-olha)*Math.min(1,dt*(p.abismo?3.6:6));
    const inc=p.ar&&p.tAr>.14?Math.max(p.pit*.55,-.62):p.pit*.80;povP+=(inc-povP)*Math.min(1,dt*9);povR+=((-p.lean*.42-p.bal*.5+k*.16*Math.sin(t*1.7+.3))-povR)*Math.min(1,dt*7);povY+=(p.gira*.16-povY)*Math.min(1,dt*5);
    eA.set(povP-(cam.aspect<1?.47:.60)+olha+p.rp+bal-p.tremor*.12+Math.sin(t*2.7)*.008*tr,-p.yaw-povY-p.ry-k*.22*Math.sin(t*1.35+.6),povR+Math.sin(t*19)*.003*tr);cam.quaternion.setFromEuler(eA);
    eu.g.updateMatrixWorld(true);vP.copy(eu.cab.position).applyMatrix4(eu.corpo.matrixWorld);vQ.set(0,.125,.035).applyQuaternion(cam.quaternion);cam.position.copy(vP).add(vQ);cam.position.y-=p.tremor*.07;const gy=solo(cam.position.x,-cam.position.z)+.35;if(cam.position.y<gy)cam.position.y=gy}
  else{let dist=2.75,alt=2.0,ang=0;olha+=((p.abismo?1:0)-olha)*Math.min(1,dt*(p.abismo?4.5:2.6));if(estado=='jogo'){{const o=Math.max(0,olha);alt+=o*.55;dist-=o*.72}}const baixa=camera==2&&estado=='jogo'&&p.queda<=0&&!p.asa;if(baixa){dist=p.ar&&p.abismo?2.4:1.9;alt=p.ar&&p.abismo?1.5:.62}if(p.asaT>0&&estado!='inicio'){const k=ss(0,1,p.asaT);dist=mix(dist,5.4,k);alt=mix(alt,2.3,k)}if(VIT()){VG.solto+=dt;if(!VG.pega){VG.a+=VG.v*dt;VG.v*=Math.exp(-dt*2.6);if(VG.solto>4)VG.a+=(estado=='garagem'?.42:.16)*dt*Math.min(1,VG.solto-4)*(CALMO?0:1)}ang=VG.a;dist=cam.aspect<1?(estado=='garagem'?3.0:4.5):estado=='garagem'?3.4:3.9;alt=(estado=='garagem'?1.15:.95)+VG.t}if(p.queda>0){dist=3.3;alt=1.9}if(estado=='fim'){ang=2.6+t*.08;dist=5;alt=1.4}if(cam.aspect<1)dist*=VIT()?1.18:1.04;const ab_=estado=='jogo'&&p.queda<=0&&!p.asa?cl(olha):0;
    const slA=estado=='garagem'?0:p.asa?-.35:p.ar?cl(p.vy/Math.max(p.v,8),-1.1,.4):cl((solo(p.x,p.s)-solo(p.x,p.s-3))/3,-1.1,.5),sl=slS=cSuave&&!VIT()?slS+(slA-slS)*Math.min(1,dt*(p.ar?7:14)):slA,yw=p.yaw+ang,vh=alt-(p.queda>0?-.5:sl*dist*mix(.8,.12,ab_)*Math.cos(ang)),kd=VIT()||p.queda>0?1:Math.min(1,1.06*Math.hypot(dist,alt)/Math.hypot(dist,vh));co.set(p.x-Math.sin(yw)*dist*kd,p.y+.5+(vh-.5)*kd,-p.s+Math.cos(yw)*dist*kd);const gy=solo(co.x,-co.z)+(p.queda>0?1.7:.55);if(co.y<gy)co.y=gy;
    if(!cSuave)cSuave=co.clone();if(estado=='garagem')cSuave.copy(co);cSuave.z+=(co.z-cSuave.z)*Math.min(1,dt*(p.abismo&&p.ar?34:42));cSuave.x+=(co.x-cSuave.x)*Math.min(1,dt*8);cSuave.y+=(co.y-cSuave.y)*Math.min(1,dt*20);if(!VIT()){cSuave.z=cl(cSuave.z,co.z-.75,co.z+.75);cSuave.y=cl(cSuave.y,co.y-.7,co.y+.9);cSuave.x=cl(cSuave.x,co.x-1.3,co.x+1.3)}cam.position.copy(cSuave);if(estado=='jogo'&&!p.asa&&p.queda<=0)rivais.forEach((b,i)=>{const r=RS[i];if(b.g.visible&&-cam.position.z<p.s&&r.s<p.s-.4&&Math.hypot(cam.position.x-r.x,cam.position.y-r.y-1,cam.position.z+r.s)<1.7)b.g.visible=false});
    cam.up.set(0,1,0);const af=mix(2.2,.35,ab_);cam.lookAt(p.x+Math.sin(p.yaw)*af*Math.cos(ang)*(VIT()?0:1),p.y-ab_*.02+(VIT()?(cam.aspect<1?(estado=='garagem'?-.42:innerHeight>660?.40:.3):estado=='garagem'?.6:.95):1.12+p.asaT*1.6)+sl*mix(1.5,.12,ab_),-p.s-af*Math.cos(ang)*(VIT()?0:1));if(VIT()&&cam.aspect>=1)cam.rotateY(.42);cam.rotateZ(-(p.queda>0?0:p.lean)*.22+Math.sin(t*33)*.002*tr)}
  const fv=estado=='jogo'&&!CALMO?ss(16,55,p.v)*(terceira?(p.abismo&&p.ar?0:cam.aspect<1?5:9):cam.aspect<1?15:26)+(p.abismo&&p.tAr>.1&&!p.asa?(terceira?-6:cam.aspect<1?17:22):p.ar&&p.tAr>.4?5:0):0;fovK+=(fv-fovK)*Math.min(1,dt*(p.abismo?6:3));const pv=!terceira?(cam.aspect<1?13:18):estado=='jogo'?(camera==2?-2:-12):0,fo=cam.userData.f+fovK+pv;if(Math.abs(cam.fov-fo)>.05){cam.fov=fo;cam.updateProjectionMatrix();const kk=Math.tan(cam.userData.f*Math.PI/360)/Math.tan(fo*Math.PI/360);mao.userData.kk=kk}
  if(mao.visible){const kk=mao.userData.kk||1;mao.position.z*=kk;mao.position.y*=.86+.14*kk}
  cam.updateMatrixWorld()}

// ---- som ----
let AC,gG,vento,vF,vG,terra,tG,mudo=false,cliqT=0;
function ligaSom(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();gG=AC.createGain();gG.gain.value=mudo?0:.8;gG.connect(AC.destination);const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.r=b;
  const f=(tp,q)=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;const F=AC.createBiquadFilter();F.type=tp;F.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(F).connect(g).connect(gG);s.start();return[F,g]};[vF,vG]=f('bandpass',.6);[terra,tG]=f('lowpass',.9);terra.frequency.value=240}catch(e){AC=null}}
function toc(freq,dur,vol,tp='lowpass',ate){if(!AC)return;const s=AC.createBufferSource();s.buffer=AC.r;const F=AC.createBiquadFilter();F.type=tp;F.frequency.setValueAtTime(freq,AC.currentTime);if(ate)F.frequency.exponentialRampToValueAtTime(ate,AC.currentTime+dur);const g=AC.createGain();g.gain.setValueAtTime(vol,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);s.connect(F).connect(g).connect(gG);s.start(0,Math.random());s.stop(AC.currentTime+dur)}
function nota(f,dur,vol,q=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+q;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(gG);o.start(t);o.stop(t+dur)}
function som(n,k=1){if(!AC||estado=='inicio'||estado=='garagem')return;if(n=='pouso'){toc(190,.28,1.5*k);toc(1500,.12,.25*k,'bandpass')}else if(n=='pulo')toc(500,.18,.35,'bandpass',1400);else if(n=='giro')toc(400,.7,.4,'bandpass',1800);else if(n=='tombo'){toc(900,.5,.7,'bandpass',200);toc(120,.6,1.2)}else if(n=='bip')nota(520,.16,.3);else if(n=='vai')nota(1040,.4,.35);else if(n=='ponto'){nota(784,.14,.16);nota(1175,.22,.16,.09)}else if(n=='fim')[523,659,784,1047].forEach((f,i)=>nota(f,.4,.25,i*.12))}
function coracao(dt){if(!AC||estado!='jogo'||P.queda>0)return;const j=SALTOS.find(j=>j.g&&j.s-P.s>0&&j.s-P.s<150),lento=ts<.9;cora-=dt;if((j||lento)&&cora<0){cora=lento?.55:mix(.42,.8,cl((j?j.s-P.s:0)/150));const v=lento?1:.75;for(const[q,f,g]of[[0,62,1],[.15,50,.7]]){nota(f,.2,v*g,q);nota(f*2,.1,v*g*.35,q)}}
  if(lento&&!coracao.a){coracao.a=1;toc(700,.5,.5,'bandpass',2600)}if(!lento)coracao.a=0}
function somLoop(p,dt){if(!AC)return;const c=estado=='jogo'?1:.25,t=AC.currentTime;vF.frequency.setTargetAtTime(300+Math.hypot(p.v,p.vy)*30,t,.1);vG.gain.setTargetAtTime((estado=='garagem'||estado=='replay'?.03:c)*(Math.min(1.25,.02+(p.v*p.v+p.vy*p.vy)*.00021*(p.ar?1.35:1))*(ts<.8?.12:1)),t,.12);tG.gain.setTargetAtTime(p.ar||p.queda>0?0:c*Math.min(p.v,24)*.022,t,.03);
  cliqT-=dt*p.v;if(cliqT<0&&estado=='jogo'&&p.v>14){cliqT=1.4;toc(4200,.018,.07,'highpass')}}

// ---- interface ----
const fmt=t=>{const m=t/60|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1).replace('.',',')};
const treme=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const guarda={ler(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},por(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function avisa(a,b,T=1.3){const e=$('aviso');e.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;e.append(s)}mensT=T}
function dica(t){const d=$('dica');d.textContent=t;d.style.opacity=t?1:0}
function monta(ini){dif=DIF[Math.max(0,FASES.indexOf(FASE))];P=novo(ini?20:3,.0,!!ini);P.b=eu;P.up=self.melhorias?melhorias():UP0;P.fx={};RS=[novo(ini?29:12,-1.5,true),novo(ini?14:7,1.7,true)];RS.forEach((r,i)=>{r.b=rivais[i];r.id=i;r.e={x:0,y:0,lane:0,pulo:false,seg:false};if(MODO=='tempo'&&!ini){r.off=1;r.s=-60;r.x=eixoX(-60)}});R_=RS[0];for(const p of[P,...RS]){p.y=solo(p.x,p.s);p.yaw=rumo(p.s);if(ini)p.v=14}if(ini)vitrine()}
const VG={a:2.45,v:0,t:0,pega:0,solto:0};
const VIT=()=>estado=='garagem'||estado=='inicio'||estado=='carga';
function vitrine(){P.v=0;P.s=24;P.x=eixoX(24);P.y=solo(P.x,24);P.yaw=rumo(24);P.pit=Math.atan((solo(eixoX(24.6),24.6)-solo(eixoX(23.4),23.4))/1.2);RS.forEach((r,i)=>{r.s=24-60-i*4;r.y=-999})}
const fmtMeta=()=>{const m=META[faseAtual],i=m.findIndex(q=>tempo<q);return i<0?'Sem medalha':['Ouro','Prata','Bronze'][i]};
function comeca(){itensZera();soltaRetorno();ligaSom();talvezSuba();RP=rec=melhor=null;pre=[];momentos=[];$('rep').hidden=true;mostra(null);estado='jogo';monta(false);for(const a of ALVO.aneis)a.ok=0;for(let i=0;i<7;i++)ALVO.m.setColorAt(i,new THREE.Color(2.6,1.75,.10));ALVO.m.instanceColor.needsUpdate=true;tempo=0;contagem=3.2;ultC=4;camY=P.y;cSuave=null;ent.x=ent.y=0;ent.pulo=ent.seg=false;['inicio','fim','pausa'].forEach(i=>$(i).hidden=true);$('hud').hidden=false;$('pts').textContent='';dica(TOQUE?'Arraste o dedo: lados viram, para cima agacha, para baixo freia':'Setas viram, cima agacha, baixo freia, espaço pula')}
let ultC=4;
// voltar da pausa: 3, 2, 1 com a cena parada
let retorno=0;const soltaRetorno=()=>{clearTimeout(retorno);retorno=0;$('conta').hidden=true};
function volta3(){$('pausa').hidden=true;ligaSom();ent.x=ent.y=0;ent.pulo=ent.seg=ent.man=false;let n=3;const c=$('conta'),p=()=>{if(estado!='pausa')return soltaRetorno();if(!n){soltaRetorno();return pausa(false)}c.hidden=false;c.textContent=n--;c.classList.remove('bat');c.offsetWidth;c.classList.add('bat');som('bip');retorno=setTimeout(p,620)};p()}
function pausa(v){if(v&&retorno){soltaRetorno();$('pausa').hidden=false;return}if(estado=='jogo'&&v){estado='pausa';$('pausa').hidden=false}else if(estado=='pausa'&&!v){estado='jogo';$('pausa').hidden=true;ligaSom()}if(AC)gG.gain.value=mudo||estado=='pausa'?0:.8}
$('rec').onclick=()=>comeca();$('volta').onclick=volta3;$('bPausa').onclick=()=>pausa(true);
$('bCam').onclick=()=>{camera=(camera+1)%3;avisa(['Câmera do capacete','Câmera atrás','Câmera baixa'][camera],'',1);cSuave=null;self.guardaCam&&guardaCam(camera)};
self.poeMudo=v=>{mudo=v;if(AC)gG.gain.value=mudo||estado=='pausa'?0:.8};
const bot=(id,d,u)=>{const e=$(id);e.addEventListener('pointerdown',v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(x){}e.classList.add('on');d()});for(const n of['pointerup','pointercancel'])e.addEventListener(n,()=>{e.classList.remove('on');u&&u()})};
bot('manobra',()=>{ent.mdir=qualM(ent.x,ent.y);ent.man=true},()=>ent.man=false);
bot('pular',()=>{ent.pulo=ent.seg=true},()=>ent.seg=false);
// alavanca flutuante: nasce onde o dedo toca e acompanha se ele for longe
let dedo=null,ox=0,oy=0;const cv=$('c'),anel=$('anel'),RA=54,curva2=(v,m)=>{const a=Math.abs(v);return a<m?0:Math.sign(v)*Math.pow((a-m)/(1-m),1.2)};
const solta=()=>{dedo=null;ent.x=ent.y=0;anel.hidden=true};
cv.addEventListener('pointerdown',e=>{if(dedo!==null||estado!='jogo')return;dedo=e.pointerId;ox=e.clientX;oy=e.clientY;anel.hidden=false;anel.style.left=ox+'px';anel.style.top=oy+'px';anel.firstChild.style.transform='';try{cv.setPointerCapture(dedo)}catch(x){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==dedo)return;let x=e.clientX-ox,y=e.clientY-oy;const l=Math.hypot(x,y);if(l>RA){const k=1-RA/l;ox+=x*k;oy+=y*k;x-=x*k;y-=y*k;anel.style.left=ox+'px';anel.style.top=oy+'px'}ent.x=curva2(x/RA,.06);ent.y=curva2(y/RA,.22);anel.firstChild.style.transform=`translate(${x}px,${y}px)`});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===dedo)solta()});
const tc={};const lado=()=>{ent.x=(tc.ArrowRight||tc.KeyD?1:0)-(tc.ArrowLeft||tc.KeyA?1:0);ent.y=(tc.ArrowDown||tc.KeyS?1:0)-(tc.ArrowUp||tc.KeyW?1:0)};
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;if(e.repeat){if(/Arrow|Space/.test(e.code))e.preventDefault();return}tc[e.code]=1;if(estado=='jogo'){if(/Arrow|Space/.test(e.code))e.preventDefault();lado();if(e.code=='Space')ent.pulo=ent.seg=true;if(/Shift|KeyX/.test(e.code)&&!ent.man){ent.mdir=qualM(ent.x,ent.y);ent.man=true}if(e.code=='KeyC')$('bCam').click();}if(e.code=='Escape'||e.code=='KeyP'){if(estado=='pausa'&&!retorno)volta3();else pausa(true)}});
addEventListener('keyup',e=>{tc[e.code]=0;lado();if(e.code=='Space')ent.seg=false;if(/Shift|KeyX/.test(e.code))ent.man=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa(true)});document.addEventListener('touchmove',e=>{if(!(e.target.closest&&e.target.closest('.rola,.rol,#lista,.abas,#cats,#itens')))e.preventDefault()},{passive:false});document.addEventListener('contextmenu',e=>e.preventDefault());

// ---- laço principal ----
const _pt=V3();function plaquinhas(){const on=estado=='jogo'&&P.queda<=0;for(let i=0;i<2;i++){const e=$('tag'+i),r=RS[i];let v=0,x=0,y=0,d=0;if(on&&r&&rivais[i].g.visible){d=Math.hypot(r.x-cam.position.x,r.y-cam.position.y,-r.s-cam.position.z);_pt.set(r.x,r.y+2.15+d*.012,-r.s).project(cam);x=(_pt.x*.5+.5)*innerWidth;y=(-_pt.y*.5+.5)*innerHeight;v=_pt.z<1&&Math.abs(_pt.x)<.96&&_pt.y<.9&&_pt.y>-.8&&d>3&&d<140}
  const o=v?cl((140-d)/50)*cl((d-3)/1.5):0;x=cl(x,contagem>0?72:48,innerWidth-(contagem>0?72:48));if(e._o!==o){e._o=o;e.style.opacity=o}if(o)e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${cl(1.12-d*.008,.62,1).toFixed(2)})`;const f=contagem>0;if(e._f!==f){e._f=f;e.classList.toggle('fala',f)}}}
let VP=null;const sombras=(a,b)=>{const f=(u,p)=>{const h=Math.max(0,p.y-solo(p.x,p.s));u.value.set(p.x,-p.s,1+h*1.6,.72/(1+h*.35))};f(U.uP,a);f(U.uR,b);
  if(FASE.tm[3]){U.uFp.value.set(a.x+Math.sin(a.yaw)*.6,a.y+1.15,-a.s-.6*Math.cos(a.yaw),estado=='garagem'?.5:1);const q=Math.max(-.8,(a.pit||0)*.8)-.09;U.uFd.value.set(Math.sin(a.yaw)*Math.cos(q),Math.sin(q),-Math.cos(a.yaw)*Math.cos(q)).normalize();{const f=eu.g.visible?1.15:-.35;lanterna.position.set(a.x+Math.sin(a.yaw)*f,a.y+(eu.g.visible?1.1:1.7),-a.s-Math.cos(a.yaw)*f)};lanterna.target.position.copy(lanterna.position).addScaledVector(U.uFd.value,10)}else U.uFp.value.w=0};
const lanterna=new THREE.SpotLight(0xffe2b4,0,70,.52,.6,1.4);cena.add(lanterna,lanterna.target);
let acum=0,hudT=0,dRodas=0,torT=0;
function simula(dt){
  passoMusica();if(estado=='pausa'||estado=='carga')return;
  if(RP&&(estado=='replay'||estado=='fim')){agora+=dt;const c=passoReplay(dt);if(c){U.uT.value=agora;[eu,...rivais].forEach((b,i)=>{b.g.visible=true;poeModelo(b,c[i],agora+i,c.dt)});VP=c[0];poeCamera(c[0],dt,agora);uVento.value=cl(Math.hypot(VP.v,VP.vy)/45);somLoop(P,dt);sombras(VP,c[1]);return}}
  rivais.forEach(b=>b.g.visible=true);const alvoT=estado=='jogo'&&P&&P.abismo&&!P.asa&&P.tAr<.62&&P.queda<=0&&!CALMO?.34:1;ts+=(alvoT-ts)*Math.min(1,dt*(alvoT<1?14:5));const dtR=dt;dt*=ts;agora+=dt;coracao(dtR);
  let anda=!VIT();if(estado=='jogo'&&contagem>0){contagem-=dt;const c=Math.ceil(contagem-.2);if(c!=ultC&&c>=0){ultC=c;if(c>0){avisa(c,'',.8);som('bip')}else{avisa('Vai','',.7);som('vai')}}anda=contagem<=.2}
  if(anda){if(estado=='jogo')tempo+=dt;acum=Math.min(acum+dt,.12);const h=1/120;while(acum>=h){acum-=h;
      const auto=estado!='jogo';entD.lane=auto?Math.sin(P.s*.02)*.8:0;const e=auto?piloto(P,entD):ent;passo(P,e,h,true);if(!auto&&contagem<=.2)itensPasso(P,h);
      const dP=P.x-eixoX(P.s),pr=cl(P.s/FIM);
      for(const r of RS){if(r.off)continue;const gap=r.s-P.s,al=(r.id?mix(4,-7,pr):mix(9,2,pr))+dif.al*(r.id?.8:1)+(MODO=='extremo'?5:0);r.dr=auto?1:gap>al?1+cl((gap-al)*.022,0,dif.fr*(P.queda>0?.5:1)):1-cl((al-gap)*.006,0,dif.pu)-cl((-gap-35)*.004,0,.24);if(!auto){const R=RIVAL[r.id],cu=cl(Math.abs(arr(cK,r.s))*170);r.dr*=1+mix(R.reta,R.curva,cu)*.6;(r.fx=r.fx||{}).turbo=!r.ar&&gap<dif.tb&&cu<.3&&!SALTOS.some(j=>r.s>j.s-95&&r.s<j.s+5)?.3:0;r.jv=R.vm+cl((-gap-35)*.06,0,7)}
        // linha do rival: perto de você, disputa o espaço
        let ln=(r.id?1.7:-1.6)+Math.sin(r.s*.019+r.id*2)*.7;if(!auto&&P.queda<=0&&Math.abs(gap)<13){const br=Math.sin(agora*.55+r.id*2.4);if(Math.abs(gap)<3&&br>.75-1.4*RIVAL[r.id].briga)ln=dP;else if(Math.abs(gap)>=2)ln=dP+(r.x-P.x>0?1.25:-1.25)}
        if(!auto&&camera>0&&gap<-.5&&gap>-9&&Math.abs(ln-dP)<2.1)ln=dP+(r.x>P.x?2.1:-2.1);r.ln=(r.ln??ln)+(ln-(r.ln??ln))*h*(camera>0&&gap<0&&gap>-9?3.4:1.6);r.e.lane=cl(r.ln,-4.5,4.5);piloto(r,r.e);r.e.y=gap>130?1:0;
        const big=SALTOS.some(j=>j.g&&!j.asa&&r.s>j.s&&r.s<j.s+110);if(big&&r.tAr>.5&&!r.ja){r.ja=1;r.e.pulo=true;if(r.id)r.e.x=1}r.e.man=big&&r.tAr>.8&&r.tAr<(r.id?2.1:1.7)&&!r.girP&&!r.girY;r.e.mdir=r.id?(r.s>1800?4:3):(r.s>1800?5:1);if(!r.ar)r.ja=0;passo(r,r.e,P.fx.gelo>0?h*.42:h,Math.abs(gap)<40);
        if(r.s>=FIM&&!r.fim)r.fim=1}
      const T=[P,...RS];for(let i=0;i<3;i++)for(let k=i+1;k<3;k++){if(!(P.fx.fantasma>0&&i==0))contato(T[i],T[k],h);fino(T[i],T[k],h)}
      for(const p of T){let v=0;if(p.queda<=0&&!p.ar)for(const o of T)if(o!==p&&o.queda<=0){const f=o.s-p.s;if(f>1.9&&f<17&&Math.abs(o.x-p.x)<1.15)v=1}p.vac+=(v-p.vac)*h*4}
      if(estado=='jogo'&&P.s>=FIM&&P.queda<=0&&!P.ar){termina();break}
      if(estado=='inicio'&&P.s>FIM-260){monta(true);cSuave=null}}}
  plaquinhas();R_=RS.reduce((a,b)=>Math.abs(b.s-P.s)<Math.abs(a.s-P.s)?b:a);uVento.value=cl(Math.hypot(P.v,P.vy)/45);
  dRodas+=dt;if(dRodas>.028&&anda){dRodas=0;for(const p of[P,...RS])if(!p.ar&&p.queda<=0&&p.v>7&&(p!==P||camera>0||estado!='jogo')){const q=V3(p.x-Math.sin(p.yaw)*.7,p.y+.08,-p.s+.7);poeira.solta(q,V3((Math.random()-.5)*1.2,.5+Math.random()*.7,-p.v*.35),.35+Math.random()*.5,.9,0);if(Math.random()<.5)poeira.solta(q,V3((Math.random()-.5)*2.4,1.5+Math.random()*2.6,-p.v*.55),.03,.7,1)}}
  poeira.passo(dt);
  if(P.av.length&&estado=='jogo'){const[a,b]=P.av.shift();avisa(a,b);if(b)som('ponto')}P.av.length=Math.min(P.av.length,2);
  U.uT.value=agora;poeModelo(eu,P,agora,anda?dt:0);RS.forEach((r,i)=>poeModelo(rivais[i],r,agora+1.7+i,anda?dt:0));RS.forEach((r,i)=>{if(r.off)rivais[i].g.visible=false});itensDesenha(agora);poeCamera(P,dt,agora);somLoop(P,dt);
  VP=P;sombras(P,R_);if(estado=='jogo'&&anda&&contagem<=.2)grava(dt);
  if(estado=='jogo')for(const q of GENTE)if(Math.abs(q-P.s)<34&&torT<agora){torT=agora+.55;toc(900+Math.random()*500,1.1,.10,'bandpass',1500);toc(2100,.7,.05,'bandpass',2600)}
  if(mensT>0){mensT-=dt;$('aviso').style.opacity=cl(mensT*4)}
  if(estado=='jogo'&&(hudT-=dtR)<0){hudT=.08;$('kmh').textContent=Math.round((P.queda>0?P.v:P.ar?Math.hypot(P.v,P.vy):P.v/Math.cos(P.pit))*3.6);$('tempo').textContent=fmt(tempo);$('pos').firstChild.data=MODO=='tempo'?META[faseAtual]?fmtMeta():'':1+RS.filter(r=>r.s>P.s).length+'º';$('pts').textContent=P.pts?P.pts.toLocaleString('pt-BR')+' pontos':'';$('pp').style.left=cl(P.s/FIM)*100+'%';RS.forEach((r,i)=>$('pr'+i).style.left=cl(r.s/FIM)*100+'%');$('vac').style.opacity=P.vac>.5&&!P.ar?1:0;{const h=P.y-solo(P.x,P.s);$('alt').style.opacity=P.abismo&&P.ar&&h>12?1:0;if(P.abismo)$('altN').textContent=Math.round(h)}
    $('manobra').hidden=!(P.ar&&P.tAr>.2&&!P.asa&&P.queda<=0&&(P.abismo||P.mn||P.y-solo(P.x,P.s)>3));if($('manobra').hidden)ent.man=false;
    if(tempo>5&&P.s<190)dica('');$('pular').textContent=P.queda>0?'Voltar':P.asa?'Soltar asa':zonaAsa(P)&&P.tAr>.5?'Abrir asa':P.ar&&P.tAr>.18?'Girar':'Pular';
    if(tempo>3&&tempo<3.5)dica('');const j0=SALTOS[0].s;if(P.s>j0-140&&P.s<j0-10)dica('No ar, segure Manobra e solte antes do chão. Arraste para os lados, para cima ou para baixo e a manobra muda');else if(P.s>j0-10&&P.s<j0+50)dica('');else if(P.s>ALVO.j.s-170&&P.s<ALVO.j.s-6)dica('Último abismo: no ar, toque em Abrir asa e mire o alvo');else if(P.s>ALVO.j.s&&P.s<ALVO.j.s+20)dica('')}}
const vS=V3();let visSol=0,lente=0;
function desenha(dt){
  if(estado=='carga'||!VP)return;U.uModo.value=modo;mCo.uniforms.ex.value=FASE.ex;mRa.uniforms.tn.value.copy(U.cGl.value).multiplyScalar(FASE.raio);const VA=VP;atualizaBlocos(-cam.position.z,estado!='jogo'?-560:0);const jogo=!CALMO;
  // sol na tela e se algo o encobre
  vS.copy(SOL).multiplyScalar(1000).add(cam.position).project(cam);let ok=vS.z<1&&Math.abs(vS.x)<1.25&&Math.abs(vS.y)<1.25?1:0;if(ok)for(let t=4;t<330;t*=1.45){const x=cam.position.x+SOL.x*t,s=-cam.position.z-SOL.z*t;if(solo(x,s)>cam.position.y+SOL.y*t){ok=0;break}}visSol+=(ok-visSol)*Math.min(1,dt*7);
  const sx=vS.x*.5+.5,sy=vS.y*.5+.5,fr=vS.z<1?1:0;
  const foco=eu.g.visible?VA:R_;luz.target.position.set(foco.x,foco.y,-foco.s);luz.target.position.y+=.7;luz.position.copy(luz.target.position).addScaledVector(SOL,18);ren.setRenderTarget(rM);ren.setClearColor(0,0);ren.clear();ren.render(cena,cam);U.uSm.value=luz.shadow.map.texture;U.uSM.value.copy(luz.shadow.matrix);U.uSk.value=1;
  if(modo==0){const w=1/rM.width,h=1/rM.height,ao=escala>.73;mCo.uniforms.ak.value=ao?1:0;if(ao){const e=cam.projectionMatrix.elements;mAO.uniforms.z.value=rM.depthTexture;mAO.uniforms.px.value.set(w,h);mAO.uniforms.pj.value.set(e[0],e[5]);passe(mAO,r4);mCo.uniforms.ao.value=r4.texture;mCo.uniforms.apx.value.set(2*w,2*h)}mEx.uniforms.t.value=rM.texture;mEx.uniforms.z.value=rM.depthTexture;mEx.uniforms.px.value.set(w,h);passe(mEx,r1);
    mRa.uniforms.t.value=r1.texture;mRa.uniforms.s.value.set(sx,sy,fr*cl(1.7-Math.hypot(vS.x,vS.y)*.7)*.85*(1-.55*Math.max(0,estado=='jogo'&&P.abismo&&P.ar?1:0)));passe(mRa,r3);
    mBl.uniforms.t.value=r1.texture;mBl.uniforms.d.value.set(4*w,0);passe(mBl,r2);mBl.uniforms.t.value=r2.texture;mBl.uniforms.d.value.set(0,4*h);passe(mBl,r1);}
  const u=mCo.uniforms;u.t.value=rM.texture;u.b.value=r1.texture;u.r.value=r3.texture;u.z.value=rM.depthTexture;u.m.value=modo;u.tm.value=agora%7;u.as.value=cam.aspect;u.s.value.set(sx,sy,visSol*.8*(FASE.tm[3]?.07:1));
  // ponto de fuga do movimento
  vS.set(Math.sin(P.yaw),P.ar?P.vy/Math.max(P.v,5):P.pit,-Math.cos(P.yaw)).normalize().multiplyScalar(60).add(cam.position).project(cam);if(vS.z<1)u.c.value.set(cl(vS.x*.5+.5,.1,.9),cl(vS.y*.5+.5,.2,.85));
  u.f.value=jogo&&(estado=='jogo'||estado=='inicio')&&!P.asa&&P.queda<=0&&Math.abs(P.wp)+Math.abs(P.wy)<2.5?P.abismo&&P.ar?.015+.27*ss(.9,2.6,P.tAr)*ts*ts:cl((P.v-6)/46)*.36+(P.ar?.03:0):0;u.li.value=jogo&&estado=='jogo'&&P.queda<=0?(P.asa?0:1)*ss(30,56,Math.hypot(P.v,P.vy*.8))*(P.abismo?ss(1.2,2.4,P.tAr):1):0;u.pb.value=0;{const a=!RP&&estado=='jogo'&&P.queda<=0&&!(P.asaT>.05)?(camera==0&&!(P.mt>.03)?.17:camera==2?.12:.05):.03;lente+=(a-lente)*.12;u.bd.value=lente}u.sa.value=FASE.sat;u.es.value=RP?0:P.queda>0?ss(.3,0,P.queda):P.inv>1.45?ss(1.45,1.8,P.inv):0;
  poeira.material.uniforms.h.value=rM.height;
  passe(mCo,null)}
let ult=0,lentos=0,med=16,nq=0;
function quadro(t){requestAnimationFrame(quadro);const dt=Math.min((t-ult)/1000||.016,.05);const real=t-ult;ult=t;if(document.hidden||estado=='carga'){if(!document.hidden)passoMusica();return}
  simula(dt);detalhe();desenha(dt);
  if(estado=='jogo'||estado=='inicio')mede(real)}
// qualidade: desce quando o aparelho não acompanha, lembra o nível e tenta subir de novo na corrida seguinte
const NIV=[[1,1],[.86,.8],[.74,.62],[.62,.45],[.5,.35]];let nivel=0,amo=[],antes=0,espN=40,trava=0,folga=0,piso=0;
function poeNivel(n){nivel=n;[escala,densidade]=NIV[n];amo=[];espN=40;if(rM)tamanho();self.guardaNivel&&guardaNivel(n)}
function mede(real){if(real>180||real<4){return}if(espN>0){espN--;return}amo.push(real);if(amo.length<75)return;const m=amo.sort((a,b)=>a-b)[45];amo=[];
  // descer não ajudou: o limite é da tela ou da economia de bateria, então volta a imagem melhor
  if(antes&&m>antes*.93&&nivel>0){const v=nivel-1;antes=0;trava=m*1.12;return poeNivel(v)}antes=0;
  if(m>Math.max(21.5,trava)&&nivel<NIV.length-1){antes=m;folga=0;piso=Math.max(piso,nivel+1);poeNivel(nivel+1)}else if(m<18)folga++}
function talvezSuba(){if(nivel>piso&&folga>5){folga=0;poeNivel(nivel-1)}}
// peças pequenas dos rivais somem de longe
function detalhe(){for(let i=0;i<2;i++){const b=rivais[i],p=RS[i];if(!p)continue;const L=b.miudo||(b.miudo=(()=>{const a=[];b.g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh){o.geometry.boundingSphere||o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<.125)a.push(o)}});return a})());const d=Math.hypot(p.s-cp.z*-1,p.y-cp.y),v=d<26;if(b.mv!==v){b.mv=v;for(const o of L)o.layers.set(v?0:9)}}}
addEventListener('resize',()=>{if(rM)tamanho()});
let pmG=null,ceE=null,envA=null;
function montaPista(){pistaG.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose()}});pistaG.clear();faixa('BIKE 360°',14,'#10203c','#ffffff');faixa('CHEGADA',FIM,'#c4121d','#ffffff');decks();enfeites();torcida();montaItens();
  const mb=M(0xffd31a,.7,0,{side:2,emissive:0xffd31a,emissiveIntensity:FASE.tm[3]?1.6:0}),mh=M(0x22241c,.7);for(const j of SALTOS)for(const k of[-1,1])for(const u of[-12,-1]){const x=eixoX(j.s+u)+k*3.6,y=solo(x,j.s+u);pistaG.add(tubo(V3(x,y-.2,-j.s-u),V3(x,y+1.5,-j.s-u),.018,mh));const f=new THREE.Mesh(new THREE.PlaneGeometry(.42,.6),mb);f.position.set(x+k*.22,y+1.2,-j.s-u);pistaG.add(f)}
  // luz geral da fase
  luz.color.set(FASE.luz[0]);luz.intensity=FASE.luz[1];ceuL.color.set(FASE.hemi[0]);ceuL.groundColor.set(FASE.hemi[1]);ceuL.intensity=FASE.hemi[2];lanterna.intensity=FASE.tm[3]?90:0;for(const b of[eu,...rivais])b.luzes(FASE.tm[3]);
  if(!pmG){pmG=new THREE.PMREMGenerator(ren);ceE=new THREE.Scene();ceE.add(new THREE.Mesh(mundo.ceuG,new THREE.ShaderMaterial({uniforms:{S:{value:SOL},a:U.cN2,z:U.cZe,g:U.cG2,s:U.cGl},side:2,vertexShader:'varying vec3 r;void main(){r=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 S,a,z,g,s;varying vec3 r;void main(){vec3 d=normalize(r);float m=max(dot(d,S),0.);vec3 c=d.y>0.?mix(a*1.4,z,pow(d.y,.5)):mix(a*1.1,g*.8,min(1.,-d.y*3.));gl_FragColor=vec4(c+s*(pow(m,8.)*.8+pow(m,120.)*9.),1.);}'})))}
  if(envA)envA.dispose();envA=pmG.fromScene(ceE,0,.1,50);cena.environment=envA.texture}
// prepara texturas e shaders aos poucos, para a tela não congelar no primeiro quadro
async function aquece(){for(const k in U){const t=U[k].value;if(t&&t.isTexture&&t.image&&!t.isRenderTargetTexture){ren.initTexture(t);await espera()}}
  try{const q=ren.getRenderTarget();ren.setRenderTarget(rM);const c=ren.compileAsync(cena,cam);ren.setRenderTarget(q);await Promise.race([c,new Promise(r=>setTimeout(r,9000))])}catch(e){}await espera()}
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();self.falhou&&falhou()});
async function partida(){
  tamanho();lerLink();if(sel>=SV.lib)sel=0;await criaMundo(carga,sel);faseAtual=sel;
  eu=criaBike(visual());rivais=RIVAL.map(r=>criaBike(r.cor));mao=criaGuidao(visual());cam.add(mao);for(const b of[eu,...rivais]){b.rag=new Boneco(b);cena.add(b.g)}escala_(SV.quem|0);vesteEu();
  poeira=criaPoeira();cena.add(poeira);montaPista();
  for(const b of[eu,...rivais])b.g.traverse(o=>{if(o.isMesh){o.receiveShadow=true;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.castShadow=o.isSkinnedMesh||o.geometry.boundingSphere.radius>.09}});
  monta(true);estado='inicio';ajustaGuidao();pintaFases();
  await aquece();simula(.016);desenha(.016);await espera();mostra('inicio');cargaFim();
  if(self.TESTE)self.TESTE({ren,get P(){return P},get R(){return RS[0]},get RS(){return RS},simula,desenha,comeca,cam,ent,termina,cai,set modo(v){modo=v},set camera(v){camera=v;cSuave=null},get estado(){return estado},set contagem(v){contagem=v},eu,rivais,mao,piloto,passo,poeModelo,poeCamera});else requestAnimationFrame(quadro)
}
