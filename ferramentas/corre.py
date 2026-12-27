import json,subprocess,sys
base="""window.dv=(asa,ate)=>{const S=()=>g.P;let e=0,n=0,q=[],rep=0,an=0,mus=0,av=new Set(),mx=0;if(!window.cont){g.comeca();g.contagem=0}window.cont=0;const mi=performance.now();
for(;n<60*420;n++){const p=S();if(g.estado=='fim')break;if(g.estado!='replay'){g.ent.lane=0;g.piloto(p,g.ent);g.ent.y=0;if(asa&&!p.asa&&p.ar&&p.abismo&&p.s>ALVO.j.s&&p.tAr>.7)g.ent.pulo=true;
if(p.asa){const a=ALVO.aneis.find(z=>!z.ok&&z.s>p.s+2)||ALVO;const ds=Math.max(4,a.s-p.s);g.ent.x=Math.max(-1,Math.min(1,(Math.atan2(a.x-p.x,ds)-p.yaw)*4));const need=(a.y-(p.y+(a===ALVO?0:1)))/(ds/Math.max(20,p.v)),dif=need-p.vy;g.ent.y=Math.max(-1,Math.min(1,dif/12))}}else rep++;
const k=p.queda;g.simula(1/60);if(![p.x,p.y,p.v,...g.RS.map(r=>r.x+r.y)].every(isFinite))e++;if(k<=0&&p.queda>0)q.push(Math.round(p.s));if($('aviso').textContent)av.add($('aviso').textContent);mx=Math.max(mx,p.y-solo(p.x,p.s));if(ate&&ate(p)){window.cont=1;break}}
return{t:n/60,nan:e,quedas:q,rep:rep/60,aneis:ALVO.aneis.filter(a=>a.ok).length,av:[...av],alt:Math.round(mx),estado:g.estado,pts:S().pts,lib:SV.lib,saldo:SV.saldo,fim:$('fT').textContent+' / '+$('fS').textContent}}"""
n=sys.argv[1]
jobs=[["_c","window.pr=0;SV.lib=%s;SV.replay=true;carregaFase(%s).then(()=>window.pr=1)"%(int(n)+1,n)],["_w",""],["_d",base],
["_seco","SV.replay=false;return dv(false)"],
["_rep","SV.replay=true;return dv(true,p=>g.estado=='replay'&&RP.k>.45)"],["@r1",""],
["_asa","SV.replay=false;return dv(true,p=>p.asa&&p.asaT>=1&&p.tAr>2.2)"],["@r2",""],
["_alvo","return dv(true,p=>p.asa&&p.s>ALVO.s-120)"],["@r3",""],
["_fim","SV.replay=true;const r=dv(true);for(let i=0;i<100;i++)g.simula(1/60);return r"],["@r4",""]]
r=subprocess.run(['python3','t.py',sys.argv[2],sys.argv[3],json.dumps(jobs)],capture_output=True,text=True)
print('\n'.join(l[:900] for l in (r.stdout+r.stderr).split('\n') if l.strip() and 'ERR_' not in l and 'agent-proxy' not in l))
subprocess.run(f'ffmpeg -v error -y -i o_r1.jpg -i o_r2.jpg -i o_r3.jpg -i o_r4.jpg -filter_complex {"hstack=4" if int(sys.argv[2])<500 else "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack"} c{n}.jpg',shell=True)
