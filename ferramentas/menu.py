import sys
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]);o=sys.argv[3]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    x=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=1);c=x.new_page();c.on('pageerror',lambda e:print('ERR',e))
    c.on('console',lambda m:print('LOG',m.text[:300]) if m.type=='error' and 'ERR_' not in m.text else 0)
    c.route('**/three.min.js',lambda r:r.fulfill(path='/home/claude/three.min.js',content_type='text/javascript'));c.route('**fonts.googleapis**',lambda r:r.abort())
    c.add_init_script("window.TESTE=g=>window.g=g");n=[0]
    def f(nome):c.screenshot(path=f'/home/claude/m_{o}_{nome}.jpg',type='jpeg',quality=88)
    c.goto('file:///home/claude/game/index.html',wait_until='commit')
    c.wait_for_timeout(900);f('c1');c.wait_for_function("+document.querySelector('.num span').textContent>55",timeout=100000);f('c2')
    c.wait_for_function('window.g',timeout=100000);
    for i in range(60):
        c.wait_for_timeout(60)
        if i in(2,):f('c3')
        if not c.evaluate("document.documentElement.classList.contains('carregando')"):break
    c.wait_for_timeout(700);R=lambda:c.evaluate("()=>{for(let i=0;i<5;i++)g.simula(1/60);g.desenha(1)}")
    c.evaluate("()=>{SV.saldo=24500;SV.lib=2;SV.rec[0]=100.4;SV.nome='BRUNO';salva();pintaFases()}");R();c.wait_for_timeout(300);f('ini')
    c.tap('#tabs [data-tab=garagem]');R();c.wait_for_timeout(400);c.tap('#cats button:nth-child(2)');c.wait_for_timeout(300);c.tap('#itens button:nth-child(3)');R();c.wait_for_timeout(400);f('gar');a0=c.evaluate('VG.a');c.evaluate("()=>{const T=$('garagem'),E=(k,x)=>T.dispatchEvent(new PointerEvent(k,{pointerId:5,clientX:x,clientY:200,bubbles:true}));E('pointerdown',60);for(let x=60;x<=320;x+=20)E('pointermove',x);E('pointerup',320)}");R();c.wait_for_timeout(500);f('gir');print('giro',c.evaluate('VG.a')-a0)
    c.evaluate("()=>{recebe({f:0,t:98.4,p:7200,n:'MARIA'});recebe({f:0,t:103.1,p:5100,n:'TIAGO'})}")
    c.tap('#tabs [data-tab=placar]');c.wait_for_timeout(400);f('ran');c.tap('#tabs [data-tab=ajustes]');c.wait_for_timeout(400);f('aju')
    c.tap('#tabs [data-tab=inicio]');c.wait_for_timeout(300);c.tap('#fases button:nth-child(1)');c.wait_for_timeout(300);c.tap('#jogar');c.evaluate("()=>{g.contagem=0;for(let i=0;i<120;i++){g.ent.lane=0;g.piloto(g.P,g.ent);g.simula(1/60)}g.desenha(1)}");f('jog');c.tap('#bPausa');c.wait_for_timeout(300);f('pau');c.tap('#volta')
    c.evaluate("()=>{const P=g.P;for(let i=0;i<60*140&&g.estado=='jogo';i++){g.ent.lane=0;g.piloto(g.P,g.ent);g.simula(1/60)}}");print(c.evaluate('[g.estado,fila.map(r=>[r.nome,r.dur,r.q.length]),momentos.length]'));c.evaluate('()=>{for(let i=0;i<150;i++)g.simula(1/60);g.desenha(1)}');f('rep');c.tap('#repP');c.wait_for_timeout(1700);R();f('fim');print(c.evaluate("[g.estado,document.documentElement.scrollWidth]"))
    c.tap('#menu');c.wait_for_timeout(300);print(c.evaluate("[g.estado,$('inicio').hidden,$('tabs').hidden]"))
