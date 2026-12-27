# Manobras animadas no Blender: controles com quadros-chave, curvas Bézier e laço contínuo
import bpy,json,math
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;N=48
CT=['pel','qP','qC','qH','peL','peR','incl','maoL','maoR','bike','peso','livre']  # peso: pés no pedal (L,R) ; livre: mão solta (L,R)
def clipe(nome,chaves,base):
    ob={}
    for c in CT:
        o=bpy.data.objects.new(nome+'_'+c,None);sc.collection.objects.link(o);ob[c]=o
    for f,ch in sorted(chaves.items()):
        for c in CT:
            if c in ch or f==0:
                v=ch.get(c,base[c]);ob[c].location=v;ob[c].keyframe_insert('location',frame=f*N)
    f0=chaves[0]
    for c in CT:ob[c].location=f0.get(c,base[c]);ob[c].keyframe_insert('location',frame=N)
    for o in ob.values():
        a=o.animation_data.action
        cv=a.fcurves if hasattr(a,'fcurves') else [f for l in a.layers for s in l.strips for b in s.channelbags for f in b.fcurves]
        for f in cv:
            for k in f.keyframe_points:k.interpolation='BEZIER';k.handle_left_type=k.handle_right_type='AUTO_CLAMPED'
            f.modifiers.new('CYCLES')
    r=[]
    for i in range(24):
        sc.frame_set(int(i*N/24),subframe=0);dg=bpy.context.evaluated_depsgraph_get();l=[]
        for c in CT:l+=[round(x,3) for x in ob[c].evaluated_get(dg).location]
        r.append(l)
    return r
b0=dict(pel=(0,1.12,.40),qP=(.55,0,0),qC=(.80,0,0),qH=(.10,0,0),peL=(-.135,.45,.23),peR=(.135,.45,.23),incl=(.1,.1,0),maoL=(-.6,1.5,0),maoR=(.6,1.5,0),bike=(0,0,0),peso=(1,1,0),livre=(0,0,0))
C={}
# Superman: corpo esticado, pernas em tesoura, a bike balança presa só pelas mãos; numa passada solta uma mão
s=dict(b0,peso=(0,0,0))
C['superman']=clipe('superman',{
 0:dict(pel=(.08,1.44,.60),qP=(1.60,.06,.16),qC=(1.44,.05,.12),qH=(.45,.10,0),peL=(-.24,1.64,1.42),peR=(.20,1.42,1.46),incl=(1.9,1.6,0),bike=(.12,.18,.14)),
 .22:dict(pel=(-.06,1.52,.56),qP=(1.76,-.08,-.22),qC=(1.52,-.08,-.18),qH=(.60,-.12,0),peL=(-.42,1.84,1.30),peR=(.12,1.50,1.46),incl=(2.2,1.7,0),bike=(-.46,-.20,-.38),livre=(0,0,0)),
 .48:dict(pel=(-.12,1.40,.60),qP=(1.55,-.14,-.34),qC=(1.38,-.30,-.42),qH=(.40,-.35,0),peL=(-.12,1.34,1.46),peR=(.36,1.72,1.36),incl=(1.5,2.1,0),bike=(.30,.42,-.52),livre=(1,0,0),maoL=(-.62,1.42,.55)),
 .62:dict(livre=(1,0,0),maoL=(-.70,1.66,.42)),
 .78:dict(pel=(.05,1.46,.58),qP=(1.66,.04,.10),qC=(1.46,.02,.08),qH=(.52,0,0),peL=(-.30,1.56,1.44),peR=(.30,1.60,1.42),incl=(1.8,1.8,0),bike=(.05,.10,.42),livre=(0,0,0)),
},dict(s,livre=(0,0,0)))
# Sem as mãos: joelhos prendem o banco, braços abrem, sobem e vão para trás
C['semmaos']=clipe('semmaos',{
 0:dict(pel=(0,1.05,.36),qP=(.24,0,0),qC=(-.06,0,.05),qH=(-.10,.12,0),livre=(1,1,0),maoL=(-.80,1.78,.26),maoR=(.80,1.90,.22),bike=(.05,.06,.04)),
 .3:dict(pel=(.02,1.07,.34),qC=(-.20,.10,-.08),qH=(-.25,.20,0),livre=(1,1,0),maoL=(-.66,2.06,.30),maoR=(.70,2.10,.24),bike=(-.10,-.07,-.05)),
 .62:dict(pel=(-.02,1.04,.38),qC=(.04,-.12,.10),qH=(0,-.18,0),livre=(1,1,0),maoL=(-.84,1.50,.62),maoR=(.84,1.60,.60),bike=(.10,.09,.07)),
},b0)
# Tailwhip: a bike dá a volta no guidão; o corpo sobe, encolhe as pernas e contrabalança
C['tailwhip']=clipe('tailwhip',{
 0:dict(pel=(0,1.34,.36),qP=(.95,0,0),qC=(.82,0,0),qH=(.05,0,0),peL=(-.17,1.00,.44),peR=(.17,1.00,.44),incl=(.4,.4,0)),
 .25:dict(pel=(-.10,1.46,.34),qP=(1.05,.18,.16),qC=(.86,.12,.10),qH=(.10,-.25,0),peL=(-.24,1.18,.52),peR=(.10,1.10,.60),incl=(.7,.9,0)),
 .5:dict(pel=(0,1.50,.32),qP=(1.10,0,0),qC=(.90,0,0),qH=(.15,0,0),peL=(-.20,1.20,.62),peR=(.20,1.20,.62),incl=(1.,1.,0)),
 .75:dict(pel=(.10,1.46,.34),qP=(1.05,-.18,-.16),qC=(.86,-.12,-.10),qH=(.10,.25,0),peL=(-.10,1.10,.60),peR=(.24,1.18,.52),incl=(.9,.7,0)),
},dict(b0,peso=(0,0,0)))
# Tabletop: deita a bike de lado, quase na horizontal, com os pés nos pedais
C['tabletop']=clipe('tabletop',{
 0:dict(pel=(.30,1.22,.26),qP=(.70,-.30,.42),qC=(.72,-.20,.10),qH=(.02,.18,-.10),bike=(.22,.50,1.12)),
 .5:dict(pel=(.34,1.26,.22),qP=(.76,-.36,.50),qC=(.78,-.26,.16),qH=(.06,.26,-.06),bike=(.30,.62,1.34)),
},b0)
# Nac-nac: uma perna passa por cima da roda de trás e abre do outro lado
C['nacnac']=clipe('nacnac',{
 0:dict(pel=(-.14,1.20,.42),qP=(.62,.42,-.20),qC=(.78,.16,-.06),qH=(.05,-.15,0),peR=(-.62,.86,.78),incl=(.1,.9,0),peso=(1,0,0),bike=(.10,-.26,-.30)),
 .35:dict(pel=(-.18,1.26,.44),qP=(.70,.52,-.26),qC=(.84,.22,-.10),qH=(.12,-.30,0),peR=(-.82,1.10,.74),incl=(.1,1.2,0),peso=(1,0,0),bike=(.18,-.36,-.42)),
 .7:dict(pel=(-.12,1.18,.40),qP=(.60,.36,-.16),qC=(.74,.10,-.02),qH=(.0,-.08,0),peR=(-.56,.78,.92),incl=(.1,.7,0),peso=(1,0,0),bike=(.04,-.20,-.24)),
},b0)
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/bl/manobras.blend')
open('../game/clipes.js','w').write('// Manobras animadas no Blender (curvas amostradas em 24 quadros por volta). Gerado de bl/clipes.py.\nconst CLIPES='+json.dumps(C,separators=(',',':'))+';\n')
print({k:len(v[0]) for k,v in C.items()})
