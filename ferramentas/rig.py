from playwright.sync_api import sync_playwright
import contextlib
@contextlib.contextmanager
def pagina(w=1080,h=1920):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--no-sandbox'],env={'LIBGL_ALWAYS_SOFTWARE':'1','GALLIUM_DRIVER':'llvmpipe','PATH':'/usr/bin:/bin','HOME':'/root'})
        c=b.new_page(viewport={'width':w,'height':h});c.set_default_timeout(300000)
        c.route('**/three.min.js',lambda r:r.fulfill(path='/home/claude/three.min.js',content_type='text/javascript'));c.route('**fonts.googleapis**',lambda r:r.abort());c.add_init_script("window.TESTE=g=>window.g=g")
        c.goto('file:///home/claude/game/index.html');c.wait_for_function('window.g')
        yield c
        b.close()
