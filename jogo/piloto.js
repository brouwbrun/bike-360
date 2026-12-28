// Piloto: malha humana com esqueleto, pose por cinemática inversa e boneco de pano (Verlet) nos tombos.
const JN={};CORPO.nomes.forEach((n,i)=>JN[n]=i);const NJ=CORPO.nomes.length,RST=CORPO.nomes.map((n,i)=>V3(CORPO.rest[i*3],CORPO.rest[i*3+1],CORPO.rest[i*3+2]));
const _b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
const LD=['l','r'],Q=()=>new THREE.Quaternion(),RYpi=Q().setFromAxisAngle(V3(0,1,0),Math.PI),EX=V3(1,0,0),EY=V3(0,1,0),EZ=V3(0,0,1);
const dist=(a,b)=>RST[JN[a]].distanceTo(RST[JN[b]]),COMP={ua:dist('upperarm_l','lowerarm_l'),la:dist('lowerarm_l','hand_l'),th:dist('thigh_l','calf_l'),ca:dist('calf_l','foot_l')};
let GC=null;function geoCorpo(bracos){if(!GC){const g=GC=new THREE.BufferGeometry(),p=new Int16Array(_b64(CORPO.p)),n=new Int8Array(_b64(CORPO.n)),u=new Int16Array(_b64(CORPO.uv));
    g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(p,v=>v/16384),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(n,v=>v/127),3));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(u,v=>v/32767),2));
    g.setAttribute('skinIndex',new THREE.BufferAttribute(Uint16Array.from(new Uint8Array(_b64(CORPO.j))),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(Float32Array.from(new Uint8Array(_b64(CORPO.w)),v=>v/255),4));
    g.setAttribute('aT',new THREE.BufferAttribute(Float32Array.from(new Uint8Array(_b64(CORPO.t))),1));g.setIndex(new THREE.BufferAttribute(new Uint16Array(_b64(CORPO.i)),1))}
  if(!bracos)return GC;const g=new THREE.BufferGeometry();for(const k in GC.attributes)g.setAttribute(k,GC.attributes[k]);const p=GC.attributes.position,ix=GC.index.array,o=[];for(let i=0;i<ix.length;i+=3){let ok=1;for(let k=0;k<3;k++){const v=ix[i+k];if(Math.abs(p.getX(v))<.24||p.getY(v)<1.2)ok=0}if(ok)o.push(ix[i],ix[i+1],ix[i+2])}g.setIndex(o);return g}
let TCOR=null;function numero(txt,nome,cor){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=cor;g.textAlign='center';g.font='900 150px Archivo,Arial';g.fillText(txt,128,212);g.font=`800 ${nome.length>7?28:38}px Archivo,Arial`;g.fillText(nome,128,64);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
const uVento={value:0};
function matPiloto(c){TCOR=TCOR||new THREE.TextureLoader().load(CORPO.cor);TCOR.flipY=false;DOB=DOB||texDobra();
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.86,map:TCOR});m.userData.lama=.07;comAr(m);const base=m.onBeforeCompile,C=v=>({value:new THREE.Color(v)}),u={c1:C(c.camisa),c2:C(c.camisa2),c3:C(c.calca),c4:C(c.tenis),uNum:{value:numero(c.num,c.nome,c.tinta)},uT:U.uT,uVento,uTp:{value:c.tipo||0}};m.userData.veste=k=>{u.uTp.value=k.tipo||0;u.c1.value.set(k.camisa);u.c2.value.set(k.camisa2);u.c3.value.set(k.calca);u.c4.value.set(k.tenis);u.uNum.value.dispose();u.uNum.value=numero(k.num,k.nome,k.tinta)};
  m.onBeforeCompile=s=>{base(s);Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aT;varying float vT;uniform float uT,uVento;').replace('vO=position;',`vO=position;vT=aT;
     {float inf=aT<.5?.004*smoothstep(1.04,.98,position.y)*step(abs(position.x),.3)+.020*smoothstep(1.02,.93,position.y)*step(abs(position.x),.3):aT<1.5?-.030*smoothstep(.80,.90,position.y):0.;float w=aT<.5?smoothstep(.02,-.10,position.z)*smoothstep(1.42,1.0,position.y)+.35*smoothstep(.22,.4,abs(position.x)):aT<1.5?.25*smoothstep(.5,.2,position.y):0.;
      if(aT<.5&&abs(position.x)<.3){float hb=smoothstep(.985,.915,position.y);transformed.y-=.050*hb;transformed.xz*=1.+.17*smoothstep(1.05,.94,position.y);}transformed+=objectNormal*(inf+w*uVento*(.016+.022*sin(uT*31.+position.y*26.+position.x*17.)+.010*sin(uT*47.+position.x*40.)));}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vT;uniform vec3 c1,c2,c3,c4;uniform float uTp;float tri_(float x){return abs(fract(x)-.5)*2.;}float af(float d){return smoothstep(.0016,-.0016,d);}').replace('#include <map_fragment>',`vec4 rp=texture2D(map,vMapUv);if(vT>1.5)rp=vec4(.5,.5,1.,1.);float ao=mix(.30,1.06,pow(rp.b,2.4));vec3 k;float ax=abs(vO.x);
     float az=vO.z,y=vO.y;
     if(vT<.5){if(vO.y<.926&&ax<.3)discard;k=c1;
       // duas faixas claras em cada braço
       float fr=step(0.,az),X=vO.x;
       if(uTp<.5){float f1=smoothstep(.0035,-.0035,abs(ax-.302)-.024),f2=smoothstep(.0035,-.0035,abs(ax-.392)-.024);k=mix(k,c2,max(f1,f2));}
       else if(uTp<1.5){ // coroa: tronco preto, mangas e laterais na cor, coroa no peito
         float rec=.012*tri_(y*9.+ax*4.);k=mix(c1,c2,af(ax-.205-rec-.35*max(y-1.30,0.)));k=mix(k,c1,af(max(y-1.045+.42*(ax-.02)*-1.,0.)-.0)*step(ax,.24)*step(y,1.045+.42*(ax-.10))*step(.06,ax));
         k=mix(k,c1,af(abs(y-1.165+.55*(ax-.17))-.010)*step(.085,ax)*step(ax,.21));
         k=mix(k,c2,af(abs(ax-.300-.012*tri_(y*14.))-.020));k=mix(k,c2,af(abs(ax-.462)-.008));k=mix(k,c2,af(abs(ax-.560+.02*tri_(y*11.))-.017));
         float Y=y-.085;float tp=1.250+.052*(1.-tri_(X/.060+.5))*(1.-.35*step(.03,ax)*0.)+.010*step(.045,ax);float co=max(ax-.062-.10*(Y-1.23),max(1.232-Y,Y-tp));co=min(co,max(ax-.060,abs(Y-1.219)-.0065));k=mix(k,c1,fr*af(co));}
       else if(uTp<2.5){ // raio: cor cheia com faixas finas e marca no peito
         k=mix(k,c2,af(abs(ax-.352)-.012));k=mix(k,c2,af(abs(ax-.505)-.009));k=mix(k,c2,af(abs(ax-.532)-.009));
         float Y=y-.080;float sx=X-(Y-1.245)*.95,r1=max(abs(Y-1.268)-.0085-.10*max(.03-abs(sx-.012),0.)*.6,abs(sx-.014)-.060),r2=max(abs(Y-1.243)-.0085,abs(sx)-.056),r3=max(abs(Y-1.218)-.0085-.05*max(.02-abs(sx+.012),0.),abs(sx+.016)-.050);float lg=max(abs(X-(Y-1.245)*1.7)-.011,abs(Y-1.243)-.030);k=mix(k,c2,fr*af(min(min(r1,min(r2,r3)),lg)));}
       else{ // montanha camuflada
         float n1=texture2D(uN,vO.xy*1.9+az*.7).r+.5*texture2D(uN,vO.xy*4.1+az).g;k=mix(c1,c1*2.6+.02,step(.74,n1));k=mix(k,c1*5.+.035,step(.86,n1));
         float m1_=1.300-1.05*ax,m2_=1.268-1.15*abs(ax-.062),topo=max(m1_,m2_);float co=max(1.205-y,y-topo);float neve=af(co);float re=.012*tri_(X*42.);k=mix(k,c2,fr*neve*max(step(topo-.032-re,y),af(abs(co+.004)-.0035)));k=mix(k,c2,af(abs(ax-.392)-.006));}
       // punho e barra de malha canelada
       float pu=smoothstep(.640,.644,ax),ba=smoothstep(.958,.954,y)*step(ax,.24),go=smoothstep(1.462,1.468,y)*step(ax,.12);
       float ri=pu>.5?sin(atan(y-1.3844,az-.015)*46.):sin(atan(vO.x,az)*74.);k*=1.-max(pu,max(ba*step(.028,ax+step(az,0.)),go))*(.20+.16*ri);
       // zíper da frente e bolsos
       float zi=step(0.,az)*step(ax,.5)*step(uTp,.5);k=mix(k,vec3(.012),zi*smoothstep(.0062,.0048,ax));k*=1.-.45*zi*smoothstep(.0022,.0012,abs(ax-.0115));
       float bo=ax-(.118-(y-1.02)*.30);k=mix(k,vec3(.012),zi*smoothstep(.0042,.0030,abs(bo))*step(1.0,y)*step(y,1.135));k*=1.-.4*zi*smoothstep(.0022,.0012,abs(abs(bo)-.0095))*step(.99,y)*step(y,1.145);
       // costuras
       float co_=min(abs(ax-.205),min(abs(y-.962)+step(.24,ax),abs(ax-.640)));k*=1.-.35*smoothstep(.0026,.0012,co_);}
     else if(vT<1.5){if(vO.y>.892)discard;k=c3;if(uTp>.5&&uTp<1.5){float re=.022*tri_(y*6.5+az*5.)+.014*tri_(y*15.);float ld=ax-.150-re+.10*smoothstep(.45,.15,y)*.35;k=mix(k,c1,step(0.,ld)*step(.14,y)*(1.-af(abs(y-.40)-.022))*(1.-af(abs(y-.66)-.016)));}
       float dy=y-.512,pj=smoothstep(.003,-.003,max(abs(dy)-.078+.10*max(ax-.1085,0.)*step(0.,dy)-.018*step(0.,dy)*cos(clamp((ax-.1085)*22.,-1.5,1.5)),-az-.012));k=mix(k,vec3(.020,.020,.022),pj);
       float bj=abs(max(abs(dy)-.078,-az-.012));k*=1.-.45*smoothstep(.0028,.0012,bj)*step(-.02,az);
       k*=1.-.40*smoothstep(.0026,.0012,abs(az+.010))*step(.13,ax)*step(y,.90);k*=1.-.40*smoothstep(.0026,.0012,abs(y-.158));k*=1.-.35*smoothstep(.0026,.0012,ax)*step(.8,y);
       k*=1.-.4*smoothstep(.0026,.0012,abs(y-.905));}
     else if(vT<2.5){k=mix(c4*.82,c4,smoothstep(.012,.02,y));}
     else{k=ax<.3?vec3(.36,.19,.12):vec3(.020,.020,.022);if(ax>.3){float un=smoothstep(.0035,-.0035,ax-.712);k=mix(k,(uTp>.5&&uTp<1.5?c2:c1*.75),un);}}
     if(vT<1.5){float lk=dot(k,vec3(.3,.5,.2));k=mix(k,vec3(lk+.02),.07);}diffuseColor.rgb*=k*ao;`).replace('#include <normal_fragment_maps>',`if(vT<1.5){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0),Tg=q1p*s0.x+q0p*s1.x,Bt=q1p*s0.y+q0p*s1.y;float dt=max(dot(Tg,Tg),dot(Bt,Bt)),es=dt==0.?0.:inversesqrt(dt);vec2 xy=(rp.rg*2.-1.)*vec2(2.1,-2.1);normal=normalize(Tg*es*xy.x+Bt*es*xy.y+normal*sqrt(max(.30,1.-min(.70,dot(xy,xy)))));if(length(s0)+length(s1)>.05*(length(q0)+length(q1))*40.)normal=normalize(cross(q0,q1));}`)};
  m.customProgramCacheKey=()=>'piloto';return m}
function capacete(mats){const g=new THREE.Group(),vc=(m,x)=>{const c=m.clone();c.userData.lama=.05;c.vertexColors=true;c.side=2;Object.assign(c,x||{});return comAr(c)},capa=vc(mats.capa),fx=vc(mats.faixa),pr=vc(mats.preto),vm=vc(mats.faixa),lcor={value:new THREE.Color(1,1,1)},le=vc(mats.lente,{metalness:.92,roughness:.05,envMapIntensity:1.6});
  // grafismo pintado no casco, com a cor da camisa
  const cf={value:fx.color},gf={value:0},ob=capa.onBeforeCompile;capa.onBeforeCompile=s=>{ob(s);s.uniforms.cFx=cf;s.uniforms.uGf=gf;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 cFx;uniform float uGf;').replace('#include <color_fragment>',`{float ax=abs(vO.x),y=vO.y,z=vO.z,e=.0010;float yb=y-.018-.05*max(z,0.);
     float f1=smoothstep(e,-e,abs(yb)-.0185)*smoothstep(-.046,-.042,z);
     float d2=y+.066-.34*(z+.02)+.6*max(z-.07,0.)*0.;float f2=smoothstep(e,-e,abs(d2)-.0175)*smoothstep(-.150,-.146,z)*smoothstep(.094,.090,z);
     if(uGf>.5){f1=smoothstep(e,-e,ax-.030-.02*max(z,0.))*step(-.045,y)*step(-.075,z);f2=smoothstep(e,-e,abs(y+.052-.30*(z+.02))-.026)*smoothstep(-.150,-.146,z)*smoothstep(.110,.106,z);f2=max(f2,smoothstep(e,-e,y+.098)*step(z,-.09));yb=9.;}diffuseColor.rgb=mix(diffuseColor.rgb,cFx,max(f1,f2));diffuseColor.rgb*=1.-.55*max(smoothstep(.0022,.0008,abs(abs(yb)-.0195))*step(-.045,z),smoothstep(.0022,.0008,abs(abs(d2)-.0185))*step(-.148,z)*step(z,.092));}
     #include <color_fragment>`)};capa.customProgramCacheKey=()=>'casco';
  // viseira espelhada: céu e linha de pinheiros refletidos
  {const o=le.onBeforeCompile;le.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     {float x=vO.x*1.6,c=floor(x*95.),f=abs(fract(x*95.)-.5)*2.,h=fract(sin(c*12.99)*437.5),l=-.004+.016*h*(1.-f)+.010*(1.-f)-.012*abs(vO.x)*9.;float ceu=smoothstep(-.0012,.0012,vO.y-.012-l);
      vec3 r=mix(vec3(.004,.006,.008),mix(vec3(.16,.20,.25),vec3(.035,.05,.075),smoothstep(.010,.055,vO.y)),ceu);r+=vec3(.35,.42,.5)*smoothstep(.006,.0,abs(vO.x-.052-vO.y*.45)-.005)*.55;
      diffuseColor.rgb*=.0;totalEmissiveRadiance+=r*uLc*(.25+.75*dot(uTc,vec3(.33)));}`).replace('#include <common>','#include <common>\nuniform vec3 uTc,uLc;');s.uniforms.uTc=U.cA2;s.uniforms.uLc=lcor};le.customProgramCacheKey=()=>'viseira'}
  g.add(pmesh('casca',capa,[1,.03]),pmesh('visor',vm),pmesh('ocul',pr),pmesh('lente',le),pmesh('tira',fx));g.children[4].visible=false;g.userData={capa,fx,gf,le:lcor,vis:vm};return g}
const _x=V3(),_yv=V3(),_z=V3(),_m1=new THREE.Matrix4(),_m2=new THREE.Matrix4(),_q1=Q();
function eixos(side,up,out){_x.copy(side).normalize();_z.crossVectors(_x,up).normalize();_yv.crossVectors(_z,_x);_m1.makeBasis(_x,_yv,_z);return out.setFromRotationMatrix(_m1)}
function mira(d0,h0,d,h,out){_x.copy(d0).normalize();_z.crossVectors(_x,h0).normalize();_yv.crossVectors(_z,_x);_m2.makeBasis(_x,_yv,_z).transpose();_x.copy(d).normalize();_z.crossVectors(_x,h).normalize();_yv.crossVectors(_z,_x);_m1.makeBasis(_x,_yv,_z).multiply(_m2);return out.setFromRotationMatrix(_m1)}
function criaPiloto(cor,bracos){const g=new THREE.Group(),bo=[],inv=[];for(let i=0;i<NJ;i++){const b=new THREE.Bone();bo.push(b);g.add(b);inv.push(new THREE.Matrix4().makeTranslation(-RST[i].x,-RST[i].y,-RST[i].z))}
  const m=new THREE.SkinnedMesh(geoCorpo(bracos),matPiloto(cor));m.frustumCulled=false;g.add(m);m.bind(new THREE.Skeleton(bo,inv),new THREE.Matrix4());
  const pos=bo.map(b=>b.position),D=bo.map(b=>b.quaternion),t=V3(),e=V3(),h=V3(),u1=V3(),u2=V3(),hg=V3(),pa=CORPO.pais;
  const seg=i=>{pos[i].copy(RST[i]).sub(RST[pa[i]]).applyQuaternion(D[pa[i]]).add(pos[pa[i]])};
  const tor=['spine_01','spine_02','spine_03','neck_01','Head','clavicle_l','clavicle_r','upperarm_l','upperarm_r','thigh_l','thigh_r'].map(n=>JN[n]);
  const dedos=CORPO.nomes.map((n,i)=>({i,m:n.match(/^(thumb|index|middle|ring|pinky)_0(\d).*_([lr])$/)})).filter(o=>o.m).map(o=>({i:o.i,pol:o.m[1]=='thumb',n:+o.m[2],k:o.m[3]=='l'?1:-1,h:JN['hand_'+o.m[3]]}));
  g.userData={pos,D,mesh:m,bo};
  g.pose=o=>{const p0=JN.pelvis;pos[0].copy(o.pel);D[0].copy(o.qP);pos[p0].copy(o.pel);D[p0].copy(o.qP);D[JN.spine_01].slerpQuaternions(o.qP,o.qC,.33);D[JN.spine_02].slerpQuaternions(o.qP,o.qC,.7);D[JN.spine_03].copy(o.qC);D[JN.neck_01].slerpQuaternions(o.qC,o.qH,.5);D[JN.Head].copy(o.qH);D[JN.clavicle_l].copy(o.qC);D[JN.clavicle_r].copy(o.qC);
    for(const i of tor)seg(i);
    for(let s=0;s<2;s++){const l=LD[s],k=s?-1:1,A=JN['upperarm_'+l],B=JN['lowerarm_'+l],H=JN['hand_'+l];if(o.omb)pos[A].copy(o.omb[s]);
      if(o.cot){e.copy(o.cot[s]);h.copy(o.mao[s])}else{h.copy(o.mao[s]);t.copy(h).sub(pos[A]);const L=t.length(),mx=COMP.ua+COMP.la-.004;if(L>mx)h.copy(pos[A]).addScaledVector(t,mx/L);junta(pos[A],h,COMP.ua,COMP.la,o.hC[s],e)}
      u1.copy(e).sub(pos[A]);u2.copy(h).sub(e);hg.crossVectors(u1,u2);if(hg.lengthSq()<1e-5)hg.set(0,-k,0).applyQuaternion(o.qC);mira(t.set(k,0,0),EZ.clone().set(0,-k,0),u1,hg,D[A]);mira(t.set(k,0,0),EZ.clone().set(0,-k,0),u2,hg,D[B]);seg(B);seg(H);
      if(o.qM)D[H].copy(o.qM[s]);else D[H].copy(D[B]);
      const T=JN['thigh_'+l],K=JN['calf_'+l],F=JN['foot_'+l];if(!o.pe)continue;if(o.joe){e.copy(o.joe[s]);h.copy(o.pe[s])}else{h.copy(o.pe[s]);t.copy(h).sub(pos[T]);const L=t.length(),mx=COMP.th+COMP.ca-.004;if(L>mx)h.copy(pos[T]).addScaledVector(t,mx/L);junta(pos[T],h,COMP.th,COMP.ca,o.hJ[s],e)}
      u1.copy(e).sub(pos[T]);u2.copy(h).sub(e);hg.crossVectors(u1,u2);if(hg.lengthSq()<1e-5)hg.set(1,0,0).applyQuaternion(o.qP);mira(t.copy(RST[K]).sub(RST[T]),EX,u1,hg,D[T]);mira(t.copy(RST[F]).sub(RST[K]),EX,u2,hg,D[K]);seg(K);seg(F);
      if(o.qF)D[F].copy(o.qF[s]);else D[F].copy(D[K]);const b=JN['ball_'+l],bl=JN['ball_leaf_'+l];D[b].copy(D[F]);D[bl].copy(D[F]);seg(b);seg(bl)}
    for(const d of dedos){const c=o.fecha??.35;_q1.setFromAxisAngle(d.pol?EX:EZ,d.pol?c*.55*d.n:-d.k*c*Math.min(d.n,3));D[d.i].copy(D[d.h]).multiply(_q1);seg(d.i)}};
  return g}

// ---- boneco de pano: 15 pontos do corpo + 5 da bike ----
const PTS=['pelvis','neck_01','Head','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r','thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r'],RAIO=[.13,.13,.15,.09,.09,.06,.06,.06,.06,.11,.11,.08,.08,.07,.07,.36,.36,.05,.05,.09];
const LIG=[[0,1],[1,2],[3,4],[1,3],[1,4],[0,3],[0,4],[9,10],[0,9],[0,10],[3,9],[4,10],[3,10],[4,9],[1,9],[1,10],[3,5],[4,6],[5,7],[6,8],[9,11],[10,12],[11,13],[12,14],[2,3],[2,4],[15,16],[15,17],[15,18],[15,19],[16,17],[16,18],[16,19],[17,18],[17,19],[18,19]];
const MIN=[[3,7,.2],[4,8,.2],[9,13,.34],[10,14,.34],[11,12,.14],[13,14,.12],[2,0,.6],[7,0,.16],[8,0,.16],[11,1,.32],[12,1,.32],[0,19,.34],[1,17,.3],[2,18,.3]];
const BK=[[0,.365,.6],[0,.365,-.62],[-.38,1.06,-.33],[.38,1.06,-.33],[0,.92,.4]].map(a=>V3(...a));
class Boneco{constructor(b){this.b=b;this.O=V3();for(const k of['x','y','z','u','v','w'])this[k]=new Float64Array(20);this.L=LIG.map(()=>0)}
  inicia(p,gol){const b=this.b,M=b.corpo.matrixWorld;b.g.updateMatrixWorld(true);this.O.set(p.x,p.y,-p.s);const vx=p.v*Math.sin(p.yaw)+p.sl,vz=-p.v*Math.cos(p.yaw),t=V3(),n=V3();
    for(let i=0;i<20;i++){t.copy(i<15?b.pil.userData.pos[JN[PTS[i]]]:BK[i-15]);if(i==2)t.y+=.08;t.applyMatrix4(M).sub(this.O);this.x[i]=t.x;this.y[i]=t.y;this.z[i]=t.z;
      // corpo voa por cima do guidão; a bike gira e escorrega
      const r=i<15?1:-.6,al=t.y-.8,f=i<15?1:.8;this.u[i]=vx*f+gol.x*(i<15?1:.4)+al*gol.r*r;this.v[i]=p.vy*.97+gol.y*(i<15?1:.55)-(t.z)*gol.w*r*.5;this.w[i]=vz*f-al*gol.w*r+(Math.random()-.5)*1.2}
    LIG.forEach(([a,c],i)=>this.L[i]=Math.hypot(this.x[a]-this.x[c],this.y[a]-this.y[c],this.z[a]-this.z[c]))}
  passo(h){const{x,y,z,u,v,w,O}=this,ox=this._x||(this._x=new Float64Array(60));
    for(let i=0;i<20;i++){ox[i*3]=x[i];ox[i*3+1]=y[i];ox[i*3+2]=z[i];v[i]-=21*h;const ar=1-h*(i<15?.18:.12);u[i]*=ar;v[i]*=ar;w[i]*=ar;x[i]+=u[i]*h;y[i]+=v[i]*h;z[i]+=w[i]*h}
    for(let it=0;it<5;it++){for(let k=0;k<LIG.length;k++){const[a,b]=LIG[k];this.puxa(a,b,this.L[k],0)}for(const[a,b,m]of MIN)this.puxa(a,b,m,1)}
    this.bate=0;for(let i=0;i<20;i++){u[i]=(x[i]-ox[i*3])/h;v[i]=(y[i]-ox[i*3+1])/h;w[i]=(z[i]-ox[i*3+2])/h;
      const X=O.x+x[i],S=-(O.z+z[i]),g=solo(X,S)+RAIO[i]-O.y;if(y[i]<g){const e=.35,nx=-(solo(X+e,S)-solo(X-e,S))/(2*e),nz=(solo(X,S+e)-solo(X,S-e))/(2*e),l=1/Math.hypot(nx,1,nz),pen=(g-y[i])*l;x[i]+=nx*l*pen;y[i]+=l*pen;z[i]+=nz*l*pen;
        const vn=(u[i]*nx+v[i]+w[i]*nz)*l;if(vn<0){const roda=i==15||i==16,re=roda?1.42:1.22,at=1-Math.min(.5,h*(roda?1.1:2.6)+Math.min(.22,-vn*.012));let tx=u[i]-vn*nx*l,ty=v[i]-vn*l,tz=w[i]-vn*nz*l;const k=1-re;u[i]=tx*at+k*vn*nx*l;v[i]=ty*at+k*vn*l;w[i]=tz*at+k*vn*nz*l;if(-vn>this.bate){this.bate=-vn;this.bi=i}}}}}
  puxa(a,b,L,so){const{x,y,z}=this,dx=x[b]-x[a],dy=y[b]-y[a],dz=z[b]-z[a],d=Math.hypot(dx,dy,dz)||1e-6;if(so&&d>L)return;const k=(d-L)/d*.5;x[a]+=dx*k;y[a]+=dy*k;z[a]+=dz*k;x[b]-=dx*k;y[b]-=dy*k;z[b]-=dz*k}
  desenha(){const b=this.b,P=i=>V3(this.x[i],this.y[i],this.z[i]),pel=P(0),nk=P(1),up=nk.clone().sub(pel),sP=P(9).sub(P(10)),sC=P(3).sub(P(4));b.g.position.copy(this.O);b.g.rotation.set(0,0,0);b.corpo.position.set(0,0,0);b.corpo.rotation.set(0,0,0);
    const qP=eixos(sP,up,Q()),qC=eixos(sC,up,Q()),qH=eixos(sC,P(2).sub(nk),Q());b.pil.pose({pel,qP,qC,qH,omb:[P(3),P(4)],cot:[P(5),P(6)],mao:[P(7),P(8)],joe:[P(11),P(12)],pe:[P(13),P(14)],fecha:.3});b.poeCab();
    const A=P(15),z=A.clone().sub(P(16)),x=P(18).sub(P(17)),y=V3().crossVectors(z,x).normalize();z.normalize();x.crossVectors(y,z);b.B.quaternion.setFromRotationMatrix(_m1.makeBasis(x,y,z));b.B.position.copy(A).sub(BK[0].clone().applyQuaternion(b.B.quaternion))}}
