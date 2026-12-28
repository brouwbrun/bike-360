from riga import pagina
from cenas import JS
from bots import JB
with pagina(160,280) as c:
    c.on('pageerror',lambda e:print('ERRO',str(e)[:300]))
    c.evaluate(JS+JB+"0");c.evaluate("SV.replay=false;SV.tickets=99;0")
    for f in range(4):
        c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr')
        for m in('classica','extremo'):
            for tp in(('forte','medio','novato','parado') if m=='classica' else ('forte','novato')):
                r=c.evaluate("()=>{MODO='%s';SV.saldo=0;const r=robo('%s',0,2);if(estado=='jogo')r.fim='PRESO';MODO='classica';return r}"%(m,tp));print(f,m,tp,r['t'],str(r['pos'])+'º',r['q'],'q',r['gp'],'m | saldo',r['sal'],'|',r['fim'],'|',r['it'],r['mot'],flush=True)
    for q in(1,2):
        c.evaluate("escolhe(%d)"%q);print('quem',q,[(x['t'],x['pos'],x['q'],x['gp']) for x in(c.evaluate("robo('%s',0,1)"%t) for t in('forte','medio'))])
