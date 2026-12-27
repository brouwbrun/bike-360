import base64
from rig import pagina
JS=r"""async()=>{
const T=29.8,SR=48000,F=f=>f/30;AC=new OfflineAudioContext(2,SR*T,SR);
const L=AC.createDynamicsCompressor();L.threshold.value=-9;L.ratio.value=12;L.attack.value=.002;L.release.value=.12;L.connect(AC.destination);gG=AC.createGain();gG.gain.value=.8;gG.connect(L);
const b=AC.createBuffer(1,SR*2,SR),d0=b.getChannelData(0);for(let i=0;i<d0.length;i++)d0[i]=Math.random()*2-1;AC.r=b;
const g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.connect(g).connect(gG);g.gain.value=.95;mu={g,f};
const lp=(t,v)=>f.frequency.setValueAtTime(v,t);lp(0,400);
const efx=AC.createGain();efx.gain.value=.55;efx.connect(gG);
const ru=(t,d,v,tp,f0,f1,at=.01,q=.8)=>{const s=AC.createBufferSource(),k=AC.createGain(),z=AC.createBiquadFilter();s.buffer=AC.r;s.loop=true;z.type=tp;z.Q.value=q;z.frequency.setValueAtTime(f0,t);z.frequency.exponentialRampToValueAtTime(f1,t+d);k.gain.setValueAtTime(.0001,t);k.gain.linearRampToValueAtTime(v,t+at);k.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(z).connect(k).connect(efx);s.start(t,Math.random());s.stop(t+d)};
const nt=(t,fr,d,v,tp='triangle')=>{const o=AC.createOscillator(),k=AC.createGain();o.type=tp;o.frequency.value=fr;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(v,t+.01);k.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(k).connect(efx);o.start(t);o.stop(t+d)};
const baque=(t,v)=>{const o=AC.createOscillator(),k=AC.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(30,t+.5);k.gain.setValueAtTime(v,t);k.gain.exponentialRampToValueAtTime(.001,t+1.1);o.connect(k).connect(efx);o.start(t);o.stop(t+1.2);ru(t,.7,v*.55,'lowpass',2600,200)};
// abertura: terra, vento e coração; silêncio na borda
ru(0,.62,1.6,'lowpass',420,240,.02);ru(0,.7,1.6,'bandpass',900,1500,.05);
for(const t of[.62,1.1])for(const[q,fr,v]of[[0,62,1.3],[.15,50,.9]]){nt(t+q,fr,.22,v,'sine');nt(t+q,fr*2,.12,v*.4)}
ru(.75,.85,.7,'bandpass',300,5200,.75);
const D=F(48);baque(D,1.4);ru(D,2.2,.5,'highpass',3000,5200);
// música, a partir da queda
const raiz=57,d=60/150/4,FIMM=F(804);lp(D,9500);
const nivel=t=>{const q=t*30;return q<96?1:q>=528&&q<648?.45:q>=648&&q<756?.6:1};
for(let n=0;;n++){const t=D+n*d;if(t>=FIMM-.01)break;const p=n%16,bb=Math.floor(n/16),[tr,ac]=ACO[bb%4],r=raiz+tr,e=nivel(t),q=t*30;
 if(n%4==0)lp(t,e<.5?2200:e<.7?3600:10500);
 if(e>.5){if(p%4==0||p==10)bumbo(t,.95);if(p==4||p==12){chiado(t,.17,.45,'highpass',1500);voz('triangle',190,t,.1,.35,1500)}if(p%2==0)chiado(t,.035,p%4==2?.18:.09,'highpass',7500);if(e==1&&p%2)chiado(t,.02,.06,'highpass',9000)}else if(p%8==0)bumbo(t,.7);
 if([0,3,6,8,11,14].includes(p))voz('sawtooth',midi(r-24+(p==14?7:p==8?12:0)),t,d*2.2,e>.5?.36:.2,1100,4);
 voz('square',midi(r+12+ac[(p*3+bb)%4]+(p%8>5?12:0)),t,d*1.6,.095,4200,2);
 if(p==0)for(const k of[0,1,2])for(const de of[-.06,.06])voz('sawtooth',midi(r+ac[k]+de),t,d*17,.06,1800)}
// virada antes do replay e do final
for(const[a,z]of[[636,648],[792,804]])for(let q=a;q<z;q+=3)chiado(F(q),.09,.25+.35*(q-a)/(z-a),'highpass',1300);
// cortes
for(const q of[96,144,228,276,360,408,480,528,600,648,756,768,780,792]){ru(Math.max(0,F(q)-.16),.42,.42,'bandpass',500,3800,.15,1);if(![768,780,792].includes(q)){const o=.55;ru(F(q),.25,o,'lowpass',900,120)}}
// vento por cena: chão forte, ar mais agudo
for(const[a,z,fa,fz,v]of[[48,96,700,2600,.75],[96,144,900,1200,.42],[144,228,1500,900,.35],[228,276,900,1300,.45],[276,360,1500,900,.35],[360,408,900,1200,.42],[408,480,1500,900,.35],[480,528,900,1300,.45],[528,600,600,800,.4],[600,648,700,1100,.45],[648,756,700,500,.3],[756,804,1000,1800,.5]]){const s=AC.createBufferSource(),k=AC.createGain(),y=AC.createBiquadFilter();s.buffer=AC.r;s.loop=true;y.type='bandpass';y.Q.value=.6;y.frequency.setValueAtTime(fa,F(a));y.frequency.linearRampToValueAtTime(fz,F(z));k.gain.setValueAtTime(0,F(a));k.gain.linearRampToValueAtTime(v,F(a)+.06);k.gain.setValueAtTime(v,F(z)-.05);k.gain.linearRampToValueAtTime(0,F(z)+.03);s.connect(y).connect(k).connect(efx);s.start(F(a));s.stop(F(z)+.05)}
// argolas, pouso, torcida, replay
for(const q of[ANEIS]){nt(F(q),988,.14,.4);nt(F(q)+.06,1480,.3,.42)}
baque(F(600+POUSO),.8);for(let i=0;i<5;i++)ru(F(600+POUSO)+.05+i*.05,1.3,.16,'bandpass',800+i*260,1500+i*200,.2,2.5);
nt(F(648),1175,.12,.25);nt(F(648)+.09,784,.2,.25);
// final
baque(F(804),1.6);ru(F(804),2.4,.4,'highpass',3500,6000);{lp(F(804),5000);const r=57;for(const k of[-24,-12,0,3,7,12,15])for(const de of[-.05,.05])voz('sawtooth',midi(r+k+de),F(804),2.7,k<-5?.2:.07,3500);[72,76,79,84].forEach((m,i)=>nt(F(816)+i*.1,midi(m),.9,.16))}
gG.gain.setValueAtTime(.8,28.8);gG.gain.linearRampToValueAtTime(0,29.55);
const R=await AC.startRendering(),A=R.getChannelData(0),B=R.getChannelData(1);let mx=0;for(let i=0;i<A.length;i++)mx=Math.max(mx,Math.abs(A[i]));const o=new Int16Array(A.length*2);for(let i=0;i<A.length;i++){o[2*i]=A[i]/mx*30000;o[2*i+1]=B[i]/mx*30000}
const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));AC=null;return btoa(s)}"""
import sys
an=sys.argv[1];po=sys.argv[2]
with pagina(200,300) as c:
    open('trilha.raw','wb').write(base64.b64decode(c.evaluate(JS.replace('ANEIS',an).replace('POUSO',po))))
import subprocess
subprocess.run('ffmpeg -v error -y -f s16le -ar 48000 -ac 2 -i trilha.raw -af loudnorm=I=-14:TP=-1:LRA=9 -ar 48000 trilha.wav && ffmpeg -v error -y -i trilha.wav -lavfi showwavespic=s=1400x260 onda.png && ffprobe -v error -show_entries format=duration trilha.wav',shell=True)
