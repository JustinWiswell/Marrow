import numpy as np,json,sys,cv2,subprocess
from PIL import Image
W,H,S=553,239,3
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
bay=np.tile(B,(H//4+1,W//4+1))[:H,:W]
N=['reef','lily','vents'];OUT=[]
CF=dict(reef=dict(fog=(.012,.045,.05),near=10,far=19,exp=1.2,bg=.62,dy=0),lily=dict(fog=(.052,.047,.058),near=11,far=19,exp=1.3,bg=.8,dy=0),vents=dict(fog=(.03,.016,.012),near=10,far=18,exp=1.35,bg=.7,dy=0))
for s,n in enumerate(N):
    if len(sys.argv)>1 and sys.argv[1]!='all' and n not in sys.argv[1:]:OUT.append(Image.open(n+'_out.png'));continue
    subprocess.run(['./g',str(s),'s.raw',str(W),str(H),str(S)],check=True);c=CF[n]
    a=np.fromfile('s.raw','f4').reshape(H*S,W*S,6);k=lambda x:x.reshape(H,S,W,S,-1).mean((1,3))
    al=k(a[...,3:4]);rgb=k(a[...,:3])/np.maximum(al,1e-3);dep=(k(a[...,4:5]*a[...,3:4])/np.maximum(al,1e-3))[...,0];on=al[...,0]>.45
    f=np.clip((dep-c['near'])/(c['far']-c['near']),0,1)[...,None]**1.3
    em=k(np.isin(a[...,5:6],(5,6,7)).astype('f4'))>.4
    rgb=np.where(em,rgb,rgb*(1-f)+np.array(c['fog'])*f);rgb=np.clip(rgb*c['exp'],0,None);rgb=np.clip(rgb/(1+.28*rgb),0,1)**.5
    # a small palette of its own, picked from what is there
    px=rgb[on];Z=cv2.cvtColor((px[None]*255).astype('u1'),cv2.COLOR_RGB2LAB)[0].astype('f4');rng=np.random.RandomState(1);_,_,C=cv2.kmeans(Z[rng.choice(len(Z),min(14000,len(Z)),0)],26,None,(3,30,.4),3,cv2.KMEANS_PP_CENTERS);
    lab=cv2.cvtColor((rgb*255).astype('u1'),cv2.COLOR_RGB2LAB).astype('f4');lab[...,0]+=bay*13
    d=((lab[:,:,None,:]-C[None,None])**2*np.array([1,1.3,1.3])).sum(-1).argmin(-1);pal=cv2.cvtColor(C[None].clip(0,255).astype('u1'),cv2.COLOR_LAB2RGB)[0];q=pal[d].astype('f4')
    # inked edges: round the outside, and wherever one part passes in front of another
    dd=np.where(on,dep,99);o=np.zeros((H,W),bool)
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
        m=np.roll(dd,(dy,dx),(0,1));o|=on&(m<dd-.55)
    q[o]*=.42;ed=~on&(cv2.dilate(on.astype('u1'),np.array([[0,1,0],[1,1,1],[0,1,0]],'u1'))>0)
    bg=np.array(Image.open(n+'_bg.png').convert('RGB')).astype('f4');fi=np.array(Image.open(n+'_fish.png').convert('RGB')).astype('f4');bed=np.array(json.load(open(n+'_bed.json')))
    y=np.arange(H)[:,None];ground=y>bed[None]+7+2.5*np.sin(np.arange(W)*.13)[None]+2*np.sin(np.arange(W)*.31+1)[None]
    r=bg*(1-.0)*c['bg']+np.array(c['fog'])**.5*255*.0
    sh=cv2.GaussianBlur(np.repeat((on.any(0)*1.)[None],H,0).astype('f4'),(0,0),14);r*=1-.55*sh[...,None]*np.clip((y-bed[None]+30)/40,0,1)[...,None]
    vis=on&~ground;r[ed&~ground]=(6,7,9);r[vis]=q[vis]
    # the fish was drawn over the same scene: put back only the pixels that are his
    m=(np.abs(fi-bg).sum(-1)>24);m=cv2.morphologyEx(m.astype('u1'),cv2.MORPH_OPEN,np.ones((3,3),'u1'));lab_n,L,st,ce=cv2.connectedComponentsWithStats(m);ok=[i for i in range(1,lab_n) if st[i,2]>38 and st[i,0]<220 and st[i,4]>250];m=np.isin(L,ok);r[m]=fi[m]
    im=Image.fromarray(r.clip(0,255).astype('u1')).resize((W*3,H*3),0);im.save(n+'_out.png');OUT.append(im)
T=Image.new('RGB',(W*3,H*9+20))
for i,x in enumerate(OUT):T.paste(x,(0,i*(H*3+10)))
T.save('/home/claude/oo.png')
