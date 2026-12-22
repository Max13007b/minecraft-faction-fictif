# Carte vue du ciel, un pixel par bloc : python carte.py ../img/carte.webp   (numpy, pillow)
import sys, math, numpy as np
from PIL import Image
R=np.random.default_rng(7); W,H=1200,800
X,Y=np.meshgrid(np.arange(W),np.arange(H))
def bruit(p):
    g=R.random((H//p+3,W//p+3)); return np.asarray(Image.fromarray((g*65535).astype('f')).resize(((W//p+3)*p,(H//p+3)*p),3))[:H,:W]/65535
def fbm(p,n=5):
    s=0;a=1;t=0
    for i in range(n): s=s+a*bruit(max(2,p>>i));t+=a;a*=.5
    return s/t
V=dict(cendre=(520,410,64),nord=(400,170,42),braise=(930,520,48),meute=(235,560,38),port=(610,655,42),est=(985,240,34))
h=fbm(200,6)*1.5-.28
d=np.hypot((X-W/2)/(W*.53),(Y-H/2)/(H*.56)); h-=np.clip(d-.62,0,9)**1.5*1.9
h+=.30*np.exp(-(((X-430)/330)**2+((Y-70)/75)**2)); h+=.22*np.exp(-(((X-1040)/70)**2+((Y-380)/110)**2))
rx=560+70*np.sin(Y/85)+28*np.sin(Y/31+1); riv=np.abs(X-rx)
h=np.where(Y>120,np.minimum(h,.30+np.clip((riv-7)/46,0,1)*.6),h)
for x,y,r in V.values():
    k=np.clip(1.7-np.hypot(X-x,Y-y)/r,0,1); k=k*k*(3-2*k); h=h*(1-k)+.45*k
cr=np.hypot(X-745,Y-330)+fbm(24,3)*14-7; k=np.clip((150-cr)/60,0,1);h=h*(1-k)+.5*k
h+=np.where(cr<62,-.16*(1-(cr/62)**2),0)+.12*np.exp(-((cr-66)/9)**2)
eau=(h<.335)&(cr>80); T=fbm(260,3)*.5+Y/H*.55; F=fbm(90,4); g=R.random((H,W))
C=np.zeros((H,W,3)); c=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],float)
def met(m,s): C[m]=c(s)
met(slice(None),'6f9a45'); aut=(X>800)&(F>.4); met(aut,'8a9143'); sec=(T>.62)&(X+(F-.5)*420<400); met(sec,'b3a255')
froid=T+F*.1<.36; met(froid,'dfe6e4'); met(h<.365,'dccb93'); met(h>.66,'8b8780'); met((h>.76)|((h>.64)&froid),'f1f3ef')
met(cr<92,'5b5048');met(cr<70,'3f3733');met((cr<46)&(F>.45),'2f2928')
v=np.floor(h*70); s=np.zeros((H,W)); s[1:,1:]=v[1:,1:]-v[:-1,:-1]; C*=(1+np.clip(s,-2,2)*.11+(g-.5)*.07)[...,None]
C[eau]=(c('2c7f8c')*(.62+np.clip(h/.335,0,1)**2*.5)[...,None])[eau]; C[eau&(np.sin(Y*.9+X*.12+F*30)>.965)]*=1.12
occ=eau|(h<.37)|(cr<100)
def px(x,y,q):
    if 0<=x<W and 0<=y<H: C[y,x]=q
def rect(x,y,w,l,q,b=.05):
    x,y=int(x),int(y); z=C[max(0,y):y+l,max(0,x):x+w]; z[:]=np.asarray(q)*(1+(R.random(z.shape[:2])[...,None]-.5)*b*2)
def ombre(x,y,w,l,n=3):
    C[int(y)+n:int(y)+l+n,int(x)+n:int(x)+w+n]*=.55
def ligne(a,b,q,e,bruitage=9):
    n=int(math.dist(a,b)); p=R.random()*6
    for i in range(n):
        t=i/n; o=math.sin(t*9+p)*bruitage*math.sin(math.pi*t); x=int(a[0]+(b[0]-a[0])*t+o); y=int(a[1]+(b[1]-a[1])*t+o)
        if cr[y,x]<75: continue
        rect(x,y,e,e,c('8a5a34') if eau[y,x] else c(q),.1); occ[max(0,y-4):y+e+4,max(0,x-4):x+e+4]=1
P={k:(x,y) for k,(x,y,r) in V.items()}
for a,b in[('cendre','nord'),('cendre','meute'),('cendre','port'),('port','braise'),('braise','est')]: ligne(P[a],P[b],'c4a873',3)
ligne(P['cendre'],(690,360),'c4a873',3);ligne((800,360),P['braise'],'c4a873',3)
for x,y,r in V.values(): # champs
    for i in range(16):
        a=R.random()*6.28;q=r*(1.2+R.random()*.6);w,l=R.integers(11,22,2);fx,fy=int(x+math.cos(a)*q-w/2),int(y+math.sin(a)*q-l/2)
        if fx<0 or fy<0 or fy+l>=H or fx+w>=W or occ[fy:fy+l,fx:fx+w].any(): continue
        z=[c('d9b545'),c('93b64a'),c('b98a45')][i%3]
        for j in range(l): rect(fx,fy+j,w,1,z*(1 if j%3 else .72))
        occ[fy-1:fy+l+1,fx-1:fx+w+1]=1
def arbre(x,y,r,q):
    for a in range(-r,r+1):
        for b in range(-r,r+1):
            if a*a+b*b<=r*r+1:
                if 0<=x+a+2<W and 0<=y+b+2<H: C[y+b+2,x+a+2]*=.72
    for a in range(-r,r+1):
        for b in range(-r,r+1):
            if a*a+b*b<=r*r+1: px(x+a,y+b,q*(1.12-.13*(a+b)/r+(R.random()-.5)*.12))
ville=np.zeros((H,W),bool)
for x,y,r in V.values(): ville|=np.hypot(X-x,Y-y)<r+7
for i in range(15000):
    x,y=int(R.integers(4,W-4)),int(R.integers(4,H-4))
    if occ[y,x] or ville[y,x] or h[y,x]>.68 or R.random()>np.clip((F[y,x]-.43)*7,.05,.9): continue
    q=c('4c7a66') if froid[y,x] else c(['c4562a','d8782f','a8432a'][i%3]) if aut[y,x] else c('7f8a3a') if sec[y,x] else c(['3f7236','4d8240','356430'][i%3]); arbre(x,y,2+i%2,q)
def maison(x,y,w,l,q):
    ombre(x,y,w,l,2)
    if w>=l:
        for j in range(l): rect(x,y+j,w,1,q*(1.15 if j<l//2 else .78 if j>l//2 else 1.35))
    else:
        for j in range(w): rect(x+j,y,1,l,q*(1.15 if j<w//2 else .78 if j>w//2 else 1.35))
def tour(x,y,r,q):
    m=np.hypot(X-x-4,Y-y-4)<=r;C[m]*=.55
    m=np.hypot(X-x,Y-y)<=r;C[m]=(q*(1.05-.35*((X-x)+(Y-y))/(2*r))[...,None])[m];px(x,y,c('f05a38'))
def cite(n,q,mur):
    x,y,r=V[n];q=[c(z) for z in q];D=np.hypot(X-x,Y-y);C[D<r]=(c('b3a288')*(.93+g*.14)[...,None])[D<r]
    if mur:
        C[np.abs(np.hypot(X-x-3,Y-y-3)-r)<3]*=.6;C[np.abs(D-r)<2.6]=c('d5c6a4');C[np.abs(D-r)<.8]=c('a8987b')
    pris=[]
    for i in range(900):
        a=R.random()*6.28;z=r*(.3+.6*math.sqrt(R.random()));w,l=[(9,6),(6,9),(8,7),(12,7),(7,11)][i%5];hx,hy=int(x+math.cos(a)*z-w/2),int(y+math.sin(a)*z-l/2)
        if abs(hx+w/2-x)<w/2+2.5 or abs(hy+l/2-y)<l/2+2.5 or any(hx<e+o+3 and e<hx+w+3 and hy<f+p+3 and f<hy+l+3 for e,f,o,p in pris): continue
        if max(math.hypot(hx+u-x,hy+t-y) for u in(0,w) for t in(0,l))>r-4 or eau[hy,hx]: continue
        pris.append((hx,hy,w,l));maison(hx,hy,w,l,q[i%len(q)])
    k=max(7,r//5);ombre(x-k,y-k,2*k,2*k,6);rect(x-k,y-k,2*k,2*k,c('d5c6a4'));rect(x-k+3,y-k+3,2*k-6,2*k-6,c('97876c'));maison(x-k//2,y-k//2,k,k,q[0])
    for a in(-k,k):
        for b in(-k,k): tour(x+a,y+b,4 if r<60 else 6,q[0])
    if mur:
        for i in range(8): tour(int(x+math.cos(i*.785+.39)*r),int(y+math.sin(i*.785+.39)*r),5,q[0])
        for a,b in((0,1),(0,-1),(1,0),(-1,0)): rect(x+a*r-3,y+b*r-3,7,7,c('8a5a34'))
cite('cendre',['1f7a72','2a8d80','1b6660'],1);cite('nord',['3a4350','4a5566','2d343f'],1);cite('braise',['d5502e','e2743a','b03d24'],1);cite('meute',['7a5232','8f6540','66452b'],0);cite('port',['356f9c','4688b5','c9b48a'],0);cite('est',['b98f3c','d3a94c','8f6f30'],1)
for i in range(4): # pontons du port
    x=575+i*20;rect(x,692,3,30,c('8a5a34'));rect(x+5,704,6,14,c('e9dcc0') if i%2 else c('6b4526'))
for i in range(700): # éclats de lune
    a=R.random()*6.28;z=abs(R.normal())*34;x,y=int(745+math.cos(a)*z*1.25),int(330+math.sin(a)*z);r=1 if z>30 else 1+i%4;rect(x,y,r+1,r+1,c(['f3e2c2','e2cda0','ff8a3c','f05a28'][i%4 if z<34 else i%2]),.08)
for ix,iy,r in((850,130,30),(905,95,20),(800,85,17),(890,165,14)): # îles flottantes
    e=np.hypot((X-ix)/1.35,Y-iy)+F*12-6;o=np.hypot((X-ix-20)/1.35,Y-iy-24)+F*12-6;C[o<r]*=.55;C[e<r]=(c('7fae4c')*(.92+g*.16)[...,None])[e<r];C[(e<r)&(e>r-3)]=c('8b7558')
    for i in range(r*2):
        a=R.random()*6.28;z=R.random()*(r-8);arbre(int(ix+math.cos(a)*z*1.3),int(iy+math.sin(a)*z),2,c(['d8642f','c44f2a','4d8240'][i%3]))
    maison(ix-5,iy-3,10,7,c('1f7a72'))
Image.fromarray(np.clip(C,0,255).astype('uint8')).save(sys.argv[1],quality=88,method=5)
