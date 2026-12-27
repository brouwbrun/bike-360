import subprocess
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);i=0
    for w,h in((390,844),(844,390)):
        c=b.new_page(viewport={'width':w,'height':h});c.on('pageerror',lambda e:print('ERRO',e));html=open('/home/claude/game/index.html').read();import re
        html=re.sub(r'<script src="(?!espera)[^"]*"></script>','',html);open('/home/claude/game/_t.html','w').write(html);c.goto('file:///home/claude/game/_t.html');c.wait_for_timeout(600)
        def f():
            global i;c.screenshot(path=f'/tmp/a{i}.jpg',type='jpeg',quality=90);i+=1
        c.evaluate("carga(.4)");c.wait_for_timeout(700);f();c.evaluate("cargaInicio('Cânion');carga(.9)");c.wait_for_timeout(900);f()
        c.evaluate("()=>{document.getElementById('mini').classList.add('bate');document.getAnimations().forEach(a=>{a.pause()})}")
        for t in(170,420,760):
            c.evaluate("t=>document.getAnimations().forEach(a=>{if(/sal|fp|cl|rec/.test(a.animationName))a.currentTime=t})",t);f()
        c.close()
subprocess.run("ffmpeg -v error -y -i /tmp/a%d.jpg -vf scale=360:-1,tile=5x1 -frames:v 1 t1.jpg; ffmpeg -v error -y -start_number 5 -i /tmp/a%d.jpg -vf scale=900:-1,tile=2x2 -frames:v 1 t2.jpg; ffmpeg -v error -y -i t1.jpg -i t2.jpg -filter_complex vstack t3.jpg; rm game/_t.html",shell=True)
