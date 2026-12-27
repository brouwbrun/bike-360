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
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.86,map:TCOR});m.userData.lama=.24;comAr(m);const base=m.onBeforeCompile,C=v=>({value:new THREE.Color(v)}),u={c1:C(c.camisa),c2:C(c.camisa2),c3:C(c.calca),c4:C(c.tenis),uNum:{value:numero(c.num,c.nome,c.tinta)},uT:U.uT,uVento};m.userData.veste=k=>{u.c1.value.set(k.camisa);u.c2.value.set(k.camisa2);u.c3.value.set(k.calca);u.c4.value.set(k.tenis);u.uNum.value.dispose();u.uNum.value=numero(k.num,k.nome,k.tinta)};
  m.onBeforeCompile=s=>{base(s);Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aT;varying float vT;uniform float uT,uVento;').replace('vO=position;',`vO=position;vT=aT;
     {float inf=aT<.5?.004*smoothstep(1.0,.90,position.y):aT<1.5?-.016*smoothstep(.84,.93,position.y):0.;float w=aT<.5?smoothstep(.02,-.10,position.z)*smoothstep(1.42,1.0,position.y)+.35*smoothstep(.22,.4,abs(position.x)):aT<1.5?.25*smoothstep(.5,.2,position.y):0.;
      transformed+=objectNormal*(inf+w*uVento*(.016+.022*sin(uT*31.+position.y*26.+position.x*17.)+.010*sin(uT*47.+position.x*40.)));}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vT;uniform vec3 c1,c2,c3,c4;uniform sampler2D uNum;').replace('#include <map_fragment>',`vec4 rp=texture2D(map,vMapUv);if(vT>1.5)rp=vec4(.5,.5,1.,1.);float ao=mix(.30,1.06,pow(rp.b,2.4));vec3 k;float ax=abs(vO.x);
     if(vT<.5){k=c1+vec3(.010,.022,.03);float yk=smoothstep(.004,-.004,abs(vO.y-1.375+ax*.12)-.016)*step(ax,.3);k=mix(k,c2,yk);k=mix(k,c2,step(.47,ax)*step(ax,.53));k=mix(k,c1*.32,step(.655,ax));k=mix(k,c1*.32,step(vO.y,.905));
       if(vO.z<.03&&ax<.15&&vO.y>1.03&&vO.y<1.33){float n=texture2D(uNum,vec2(.5-vO.x/.30,(vO.y-1.03)/.30)).a;k=mix(k,c2,n);}}
     else if(vT<1.5){k=c3*1.7+.006;k=mix(k,c1*.8,step(.115,ax)*step(ax,.2)*step(.62,vO.y)*step(vO.y,.9)*step(abs(vO.z),.02));k=mix(k,c3*.45,smoothstep(.035,.03,abs(vO.y-.5))*step(-.02,vO.z));}
     else if(vT<2.5){k=mix(vec3(.02),c4,smoothstep(.012,.02,vO.y));k=mix(k,c1,step(.05,vO.y)*step(vO.z,-.055));}
     else{k=ax<.3?vec3(.36,.19,.12):vec3(.022,.023,.026);if(ax>.3){k=mix(k,c1*1.15,step(.79,ax)*step(ax,.835)*step(1.392,vO.y));k=mix(k,c1*1.1,step(ax,.725));}}
     if(vT<1.5){float lk=dot(k,vec3(.3,.5,.2));k=mix(k,vec3(lk+.05),.24);}diffuseColor.rgb*=k*ao;`).replace('#include <normal_fragment_maps>',`if(vT<1.5){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0),Tg=q1p*s0.x+q0p*s1.x,Bt=q1p*s0.y+q0p*s1.y;float dt=max(dot(Tg,Tg),dot(Bt,Bt)),es=dt==0.?0.:inversesqrt(dt);vec2 xy=(rp.rg*2.-1.)*vec2(2.1,-2.1);normal=normalize(Tg*es*xy.x+Bt*es*xy.y+normal*sqrt(max(.08,1.-min(.92,dot(xy,xy)))));}`)};
  m.customProgramCacheKey=()=>'piloto';return m}
function capacete(mats){const g=new THREE.Group(),vc=(m,x)=>{const c=m.clone();c.vertexColors=true;c.side=2;Object.assign(c,x||{});return comAr(c)},capa=vc(mats.capa),fx=vc(mats.faixa),pr=vc(mats.preto),le=vc(mats.lente,{metalness:.55,roughness:.06});
  // grafismo pintado no casco, com a cor da camisa
  const cf={value:fx.color},ob=capa.onBeforeCompile;capa.onBeforeCompile=s=>{ob(s);s.uniforms.cFx=cf;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 cFx;').replace('#include <color_fragment>',`{float ax=abs(vO.x),y=vO.y,z=vO.z,e=.0012;float f1=smoothstep(e,-e,abs(y+.078-.16*(z+.02))-.017)*step(-.13,z);float f3=smoothstep(e,-e,abs(ax-.026-.10*max(z,0.))-.009)*step(.10,y);float f4=smoothstep(e,-e,y+.112)*step(z,-.05);
     diffuseColor.rgb=mix(diffuseColor.rgb,cFx,max(f1,max(f3,f4)));}
     #include <color_fragment>`)};capa.customProgramCacheKey=()=>'casco';
  g.add(pmesh('casca',capa,[1,.03]),pmesh('visor',fx),pmesh('ocul',pr),pmesh('lente',le),pmesh('tira',fx));g.userData={capa,fx};return g}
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
