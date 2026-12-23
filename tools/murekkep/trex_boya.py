import sys,io,numpy as np
S0=r'C:\Users\gktgk\dino-atolye\trex_murekkep'  # gercekci kaynak model: trex_yedek.js
sys.path.insert(0,__import__('os').path.dirname(__file__));sys.path.insert(0,r'C:\Users\gktgk\Dropbox\Game Development\feza-dinozor\tools\trex_beden')
from trex_ortak import *
from sdf import *
import heykel,doku
from PIL import Image
from scipy import ndimage as nd
g=oku('trex_yedek',S0);g.bin=bytearray(g.bin)
body,eye=g.json['meshes'][0]['primitives']
def oz(p):
    A=p['attributes'];return A,al(g,A['POSITION']),al(g,A['NORMAL']),al(g,A['TEXCOORD_0']),al(g,p['indices']).ravel().reshape(-1,3).astype(np.int64)
A,P,N,U,I=oz(body);L=parcalar(P,I)
cnt=np.bincount(L);TUR=np.zeros(len(P),int) # 0 deri 1 dis 2 pence 3 dil 4 kapak 5 perde 6 goz kenari
cen=np.array([P[L==l].mean(0) for l in range(len(cnt))])
for l in range(len(cnt)):
    m=L==l;n=cnt[l];c=cen[l]
    TUR[m]=0 if n>5000 else 1 if n==27 else 2 if n in(53,41) else 3 if n==198 else 4 if n==150 else 5 if n==81 else 6 if n==217 else 0
GZ=heykel.GOZ.astype(float);R=np.array
B=heykel.BAKIS/np.linalg.norm(heykel.BAKIS);R0=np.cross([0,1,0],B);R0/=np.linalg.norm(R0);R1=np.cross(B,R0)
SG=1.70;RAD=heykel.GOZ_R
def gauss(Q,m,r): return np.exp(-(((Q-np.array(m))/np.array(r))**2).sum(1))
def bicim(Q,tur,parca_goz=None):
    """genel yumuşak biçim değişimi (x aynalı)"""
    Q=Q.astype(float).copy();sx=np.where(Q[:,0]<0,-1.,1.);Q[:,0]=np.abs(Q[:,0])
    # kaş: yukarı kalkık, yumuşak (ön ucu yukarıda)
    k=gauss(Q,(.30,5.19,4.30),(.22,.14,.22));Q[:,1]+=.075*k
    k=gauss(Q,(.36,5.17,3.98),(.20,.12,.20));Q[:,1]+=.015*k
    k=gauss(Q,(.15,5.17,4.34),(.13,.13,.20));Q[:,1]+=.085*k
    # tombul burun
    c=np.array([0,4.74,4.93]);d=Q-c;w=np.exp(-((np.linalg.norm(d/[1.2,1,1],axis=1))/.36)**4)*(Q[:,1]>0)
    Q+=d*(w*.13)[:,None]*np.array([1.5,.8,.5])
    # tombul yanak
    k=gauss(Q,(.38,4.68,3.95),(.20,.18,.30));Q[:,0]+=.05*k
    # gülümseyen ağız kenarı
    k=gauss(Q,(.33,4.50,3.98),(.22,.17,.34));Q[:,1]+=.14*k;Q[:,0]+=.025*k
    k=gauss(Q,(.0,4.48,5.12),(.20,.16,.30));Q[:,1]-=.035*k
    k=gauss(Q,(.40,4.73,4.22),(.20,.17,.26));Q[:,0]+=.06*k
    k=gauss(Q,(.0,5.18,4.55),(.30,.16,.30))*(Q[:,1]>4.95);Q[:,1]-=.055*k;Q[:,0]*=1-.12*k
    k=gauss(Q,(.25,4.45,4.45),(.20,.14,.25));Q[:,1]-=.018*k
    Q[:,0]*=sx;return Q,sx
def goz_buyut(Q,tur):
    Q=Q.copy()
    for s in (1,-1):
        c=GZ*[s,1,1];d=Q-c;r=np.linalg.norm(d,axis=1)
        near=(r<.42)&(Q[:,0]*s>0)
        parca=near&np.isin(tur,[4,6])&(r<.2)
        rim=near&(tur==6)&(r<.2)
        if rim.any():
            r1=R1*[1,1,1]; r1=np.array([R1[0]*s,R1[1],R1[2]])
            e=d[rim]; L0=np.linalg.norm(e,axis=1,keepdims=True); e=e+np.outer(e@r1*.16,r1); d[rim]=e/np.linalg.norm(e,axis=1,keepdims=True)*L0
        Q[parca]=c+d[parca]*SG
        deri=near&~np.isin(tur,[1,2,4,6])
        t=np.clip((r-.125)/.27,0,1);f=1-t*t*(3-2*t)
        add=RAD*(SG-1)*f*np.clip(r/.11,0,1)
        Q[deri]=c+d[deri]*(1+add/np.maximum(r,1e-4))[deri,None]
        Q[near]+= (np.array([.022*s,.04,.045])*f[near,None])
        e=Q-(c+[.022*s,.04,.045]);re=np.linalg.norm(e,axis=1)
        t2=np.clip((re-.22)/.20,0,1);f2=(1-t2*t2*(3-2*t2))*near*~np.isin(tur,[1,2])
        a=np.radians(19)*-s*f2;ca,sa=np.cos(a),np.sin(a)
        ex_=ca*e[:,0]+sa*e[:,2];ez_=-sa*e[:,0]+ca*e[:,2]
        Q[:,0]+=(ex_-e[:,0]);Q[:,2]+=(ez_-e[:,2])
    return Q
Q,_=bicim(P,TUR);Q=goz_buyut(Q,TUR)
# dişler: küçük, yuvarlak, çoğu içeride
dislist=[l for l in range(len(cnt)) if cnt[l]==27]
dsay={}
for l in sorted(dislist,key=lambda l:(P[L==l][:,0].mean()>0,P[L==l][:,2].mean())):
    m=L==l;q=Q[m];o=P[m];J_=al(g,A['JOINTS_0']);W_=al(g,A['WEIGHTS_0']);ust=g.json['nodes'][g.json['skins'][0]['joints'][int(J_[m][0][np.argmax(W_[m][0])])]]['name']=='bas'
    y=q[:,1];root=q[y>y.max()-.02].mean(0) if ust else q[y<y.min()+.02].mean(0)
    tip=q[np.argmin(y) if ust else np.argmax(y)];ax=tip-root;ln=np.linalg.norm(ax);ax/=ln
    d=q-root;t=d@ax;rad=d-np.outer(t,ax);rn=np.linalg.norm(rad,axis=1,keepdims=True);yon=rad/np.maximum(rn,1e-6)
    key=(ust,root[0]>0);dsay[key]=dsay.get(key,0)+1;k=dsay[key]
    on=ust and root[2]>5.1
    goster=on or (4.45<root[2]<5.08 and k%2==(0 if ust else 1))
    tt=np.clip(t/ln,0,1)
    if goster:
        boy=.085 if on else (.058 if ust else .042);R_=.034 if on else (.027 if ust else .022)
        yeni_=root+np.outer(tt*boy,ax)+yon*(R_*np.sqrt(np.clip(1-tt**2.2,0,1))*(rn[:,0]>1e-4))[:,None]
        yeni_+=np.array([np.sign(root[0])*(.004 if on else -.008),(.012 if on else .022) if ust else -.008,.020 if on else 0])
        if ust:
            Jb=al(g,A['JOINTS_0']);Wb=al(g,A['WEIGHTS_0']);basj=[i for i,k in enumerate(g.json['skins'][0]['joints']) if g.json['nodes'][k]['name']=='bas'][0]
            ustd=(TUR==0)&(np.where(Jb==basj,Wb,0).sum(1)>.5);cx=yeni_[:,0].mean();cz=yeni_[:,2].mean();cy=yeni_[:,1].mean()
            sk=ustd&(np.abs(Q[:,0]-cx)<.05)&(np.abs(Q[:,2]-cz)<.045)&(np.abs(Q[:,1]-cy)<.2)
            if sk.any(): yeni_[:,1]+=(Q[sk,1].min()-(.038 if on else .024))-yeni_[:,1].min()
        Q[m]=yeni_
    else: Q[m]=root*[.6,1,1]+[0,.06 if ust else -.05,0]
# pençeler küt
for l in range(len(cnt)):
    if cnt[l] in(53,41):
        m=L==l;q=Q[m];far=np.argmax(((q-q.mean(0))**2).sum(1))
        e=q[:,2];tip=q[np.argmax(e-q[:,1])];root=q[np.argsort(((q-tip)**2).sum(1))[-10:]].mean(0)
        ax=tip-root;ln=np.linalg.norm(ax);ax/=ln;d=q-root;t=d@ax;rad=d-np.outer(t,ax)
        Q[m]=root+np.outer(t*.70,ax)+rad*(1.05+.9*np.clip(t/ln,0,1)**1.3)[:,None]
        if P[m][:,2].mean()<0: Q[m]=root+(Q[m]-root)*.08 # arka küçük pençe ayağın içinde (gri üçgen görünüyordu)
# dil: kalın, yuvarlak
m=TUR==3;q=Q[m];po=P[m].astype(float);ayq=pchip(np.array(heykel.AGIZ_Z),np.array(heykel.AGIZ_Y),po[:,2]).astype(float)
f=np.clip((q[:,2]-4.0)/1.05,0,1);c0=ayq-.085
q[:,0]*=1.18+.35*np.sin(f*np.pi*.85);dy_=q[:,1]-c0;q[:,1]=c0+np.where(dy_>0,dy_*1.75,dy_*1.3);Q[m]=q
# kas sirtini yumusat (catik durmasin)
_,wl=np.unique(np.round(P,4),axis=0,return_inverse=True);wl=wl.ravel();nw=wl.max()+1
from scipy.sparse import coo_matrix,diags
tw=wl[I[L[I[:,0]]==np.argmax(cnt)]];e_=np.concatenate([tw[:,[0,1]],tw[:,[1,2]],tw[:,[2,0]]])
Am=coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),(nw,nw)).tocsr();Am.data[:]=1
deg=np.asarray(Am.sum(1)).ravel();Am=diags(1/np.maximum(deg,1))@Am
V_=np.zeros((nw,3));V_[wl]=Q;Pw=np.zeros((nw,3));Pw[wl]=Q
aQ=np.abs(Pw)*[1,0,0]+Pw*[0,1,1]
wg=np.clip(1.5*gauss(aQ,(.24,5.17,4.33),(.20,.16,.30)),0,1)*(deg>0)
rgw=np.linalg.norm(aQ-(GZ+[.022,.04,.045]),axis=1);wg*=np.clip((rgw-.205)/.04,0,1)
for it in range(14): V_+=(Am@V_-V_)*(.6*wg)[:,None]
body_=L==np.argmax(cnt);Q[body_]=V_[wl[body_]]
# normaller
def vn(V,I):
    _,w=np.unique(np.round(P,4),axis=0,return_inverse=True);w=w.ravel()
    f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]);n=np.zeros((w.max()+1,3))
    for k in range(3): np.add.at(n,w[I[:,k]],f)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12);return n[w]
N2=N+(vn(Q,I)-vn(P.astype(float),I));N2/=np.maximum(np.linalg.norm(N2,axis=1,keepdims=True),1e-9)
koy(g,A['POSITION'],Q);koy(g,A['NORMAL'],N2)
C=al(g,A['COLOR_0']);koy(g,A['COLOR_0'],np.ones_like(C))
J=al(g,A['JOINTS_0']).astype(int);W=al(g,A['WEIGHTS_0']).astype(float)
sk=g.json['skins'][0];nod=g.json['nodes'];ad={nod[k]['name']:i for i,k in enumerate(sk['joints'])}
IB=al(g,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float)
ci=ad['cene'];DK=np.array([0,4.40,4.02,1.]);t_=(IB[ci]@DK)[:3]
T_=np.eye(4);T_[:3,3]=-t_;IBd=T_@IB[ci]
nod.append({'name':'dil','translation':[float(v) for v in t_]});di=len(nod)-1;nod[sk['joints'][ci]].setdefault('children',[]).append(di);sk['joints'].append(di);dj=len(sk['joints'])-1
ib2=np.concatenate([IB,IBd[None]]).transpose(0,2,1).astype(np.float32).tobytes()
while len(g.bin)%16: g.bin.append(0)
g.json['bufferViews'].append({'buffer':0,'byteOffset':len(g.bin),'byteLength':len(ib2)});g.bin+=ib2
g.json['accessors'][sk['inverseBindMatrices']].update({'bufferView':len(g.json['bufferViews'])-1,'byteOffset':0,'count':len(sk['joints'])})
# ağız köşesi: çene ağırlığı yumuşak (yanak gerilsin)
wc=np.where(J==ci,W,0).sum(1);wv=np.zeros(nw);wv[wl]=wc
aP=np.abs(P.astype(float));bolg=np.zeros(nw);bolg[wl]=np.clip(1.6*gauss(aP,(.30,4.50,3.85),(.22,.34,.42)),0,1)*(TUR==0)
wy=wv.copy()
for it in range(12): wy+=(Am@wy-wy)*.6*bolg
wn=np.clip(wy[wl],0,1)
for i in np.where((bolg[wl]>.02)&(np.abs(wn-wc)>.01))[0]:
    diger=[(j,w) for j,w in zip(J[i],W[i]) if j!=ci and w>0]
    if sum(w for _,w in diger)<=0: diger=[(ad['bas'],1.)]
    diger=sorted(diger,key=lambda a:-a[1])[:3];top=sum(w for _,w in diger)
    yw=[(ci,wn[i])]+[(j,w/top*(1-wn[i])) for j,w in diger]
    J[i]=0;W[i]=0
    for k,(j,w) in enumerate(yw): J[i,k]=j;W[i,k]=w
for i in np.where(TUR==3)[0]:
    f=float(np.clip((P[i,2]-4.02)/.4,0,1));f=f*f*(3-2*f);J[i]=[dj,ci,0,0];W[i]=[f,1-f,0,0]
W/=W.sum(1,keepdims=True)
koy(g,A['JOINTS_0'],J.astype(np.uint8));koy(g,A['WEIGHTS_0'],W.astype(np.float32))
# göz küreleri
eA,EP,EN,EU,EI=oz(eye);E=EP.astype(float).copy();En=EN.astype(float).copy()
for s in (1,-1):
    m=E[:,0]*s>0;c=GZ*[s,1,1]
    a=np.radians(36)*-s;ca,sa=np.cos(a),np.sin(a);M=np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]])
    E[m]=c+((E[m]-c)@M.T)*SG+[.022*s,.04,.045];En[m]=En[m]@M.T
koy(g,eA['POSITION'],E);koy(g,eA['NORMAL'],En)

# ───── doku ─────
T=2048
def raster(V3,U,I,val):
    ch=V3.shape[1];out=np.zeros((T,T,ch),np.float32);dolu=np.zeros((T,T),bool);lab=np.zeros((T,T),np.int8)
    uv=U*T
    for tri in I:
        a,b,c=uv[tri];mn=np.floor(np.minimum(np.minimum(a,b),c)-.5).astype(int);mx=np.ceil(np.maximum(np.maximum(a,b),c)+.5).astype(int)
        mn=np.clip(mn,0,T-1);mx=np.clip(mx,0,T-1)
        x,y=np.meshgrid(np.arange(mn[0],mx[0]+1)+.5,np.arange(mn[1],mx[1]+1)+.5)
        den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(den)<1e-9: continue
        w0=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den;w1=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den;w2=1-w0-w1
        k=(w0>-.02)&(w1>-.02)&(w2>-.02)
        if not k.any(): continue
        X=(x[k]-.5).astype(int);Y=(y[k]-.5).astype(int)
        out[Y,X]=w0[k,None]*V3[tri[0]]+w1[k,None]*V3[tri[1]]+w2[k,None]*V3[tri[2]];dolu[Y,X]=True;lab[Y,X]=val[tri[0]]
    return out,dolu,lab
pos,dolu,tur=raster(P.astype(np.float32),U,I,TUR)
idx=nd.distance_transform_edt(~dolu,return_distances=False,return_indices=True)
doldur=lambda a:a[idx[0],idx[1]]
pos=doldur(pos);tur=doldur(tur)
old_n=np.array(g.resim(0).convert('RGB'),np.float32)/255;orm=np.array(g.resim(1).convert('RGB'),np.float32)/255
old_n=doldur(old_n);orm=doldur(orm);AO=orm[:,:,0]
X=pos.reshape(-1,3).astype(np.float32);Xa=X.copy();Xa[:,0]=np.abs(Xa[:,0])
def parcali(fn,*a,n=400000):
    return np.concatenate([fn(Xa[i:i+n],*a) for i in range(0,len(Xa),n)])
SH=lambda a:a.reshape(T,T).astype(np.float32)
def bolge_(q):
    b=doku.bolge(q);return np.stack([b['s'],b['karin'],b['kafa'],b['bacak'],b['bacak_dis'],doku.ic_agiz(q)],1)
BB=parcali(bolge_);s,karin,kafa,bacak,bdis,ic=[SH(BB[:,i]) for i in range(6)]
x,y,z=[SH(Xa[:,i]) for i in range(3)];xs=SH(X[:,0])
n1=SH(parcali(lambda q:fbm(q,1.3,3,31)));n2=SH(parcali(lambda q:fbm(q,4.0,3,32)));n3=SH(parcali(lambda q:fbm(q,13.0,2,33)))
nL=SH(parcali(lambda q:fbm(q*np.array([1,2.6,.8],np.float32),3.2,3,41)))  # fırça
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
INK=hx('#1b1420')
C=np.zeros((T,T,3),np.float32)+hx('#f28a3c')
def boya(m,col):
    global C
    m=np.clip(m,0,1)[...,None];C=C*(1-m)+(hx(col) if isinstance(col,str) else col)*m
def adim(f,e=.008): return np.clip(f/e+.5,0,1)
# turuncu gövde: temiz, düzenli tonlar
boya(adim(s-.60-.05*np.sin(z*2.3)-.02*n1,.05)*.75,'#e8742c')
boya(adim(.44+.04*np.sin(z*3.1)+.02*n1-s,.07)*(z<3.6),'#ffa352')
boya(adim(n1*.7+nL*.5-.42,.02)*.45,'#ffab5c')
# sırt: turkuaz-lacivert
s2=s+.055*n1+.035*n2
koyu=(1-bdis)*(tur==0)
kk=np.clip((z-3.35)/.55,0,1)*np.clip((y-4.3)/.3,0,1)
ust=adim((s2-(.79+.02*np.sin(z*3)))*(1-kk)+(y+.05*n2+.03*n1-(5.13-.02*(z-4.0)))*kk,.006)*koyu*(1-adim(z-4.95,.05))
faz=pchip([-7.4,-5,-3,-1,1,3,3.6],[0,5.2,8.4,10.6,12.8,15.4,16.6],z)+.20*n1+.08*n2+.55*(s-.8)*np.sign(1)
f=np.abs(faz-np.round(faz));alt=.46+.10*n1
gen=.27*np.clip((s2-alt)/(.82-alt),0,1)**.7
serit=adim(gen-f,.02)*(z<3.0)*(z>-7.0)*koyu*(kafa<.5)
sirt=np.maximum(ust,serit)
ax_=np.abs(x)
zon=4.22+.11*np.abs(np.cos(ax_*np.pi/.17))-.9*np.clip(ax_-.17,0,1)
percem=adim(np.minimum((zon-z)*1.0,(y-(5.02+.25*np.clip(ax_-.2,0,1)))),.006)*(tur==0)
hk=np.clip((z-3.55)/.35,0,1)*(y>4.6)
sirt=sirt*(1-hk)+percem*hk
sirt=nd.gaussian_filter((sirt>.5).astype(np.float32),.8)
boya(sirt,'#2b6f8f');boya(sirt*adim(s2-.93-.015*np.sin(z*5),.02),'#3b8fa6');boya(sirt*adim(gen-f-.17,.02)*(serit>0.5)*adim(.9-s2,.02),'#3fb0b4')
# karın, çene altı krem
ay=doku.heykel.agiz_y(z)
f1_=np.where((z>-6.6)&(z<3.9),.27+.04*n1+.02*n2-s,-.2);f2_=np.where(z>3.3,(ay-.052+.008*n2-y)*.6,-.2)
mx_=np.clip((z-3.2)/.7,0,1)
krem=adim(np.where(mx_<=0,f1_,np.where(mx_>=1,f2_,np.maximum(f1_,f2_))),.006)*(1-bdis*(1-mx_))*(tur==0)
boya(krem,'#ffe6b8');boya(krem*adim(.08-s,.07)*(kafa<.5),'#f8d29c');boya(krem*adim(s-.19,.05)*(kafa<.5),'#fff1cf')
# kol-bacak uçları
boya(adim(.66+.05*n2-y,.22)*(tur==0)*(x>.15),'#e8692f')
# yuvarlak benekler
rng=np.random.RandomState(7);ben=np.zeros((T,T),np.float32);halka=ben.copy()
cand=Xa[(~(karin.ravel()>.1))&(dolu.ravel())&(tur.ravel()==0)&(z.ravel()<3.2)&(s.ravel()>.45)&(s.ravel()<.78)]
pts=[]
for p in cand[rng.permutation(len(cand))]:
    if all(np.linalg.norm(p-q)>.42 for q in pts): pts.append(p)
    if len(pts)>=55: break
for p in pts:
    r=rng.uniform(.045,.10);d=SH(np.linalg.norm(Xa-p.astype(np.float32),axis=1))+.012*n3
    ben=np.maximum(ben,adim(r-d,.006));halka=np.maximum(halka,adim(r+.014-d,.006))
ben*= (tur==0)*(1-sirt);halka*=(tur==0)*(1-sirt)
boya(ben,'#c9472f');
# yanak allığı, gözlük halkası açık ton, göz kapağı
dy=lambda m,r:SH(np.sqrt((((Xa-np.array(m,np.float32))/np.array(r,np.float32))**2).sum(1)))
al_=np.clip((1.3-dy((.43,4.69,4.24),(.19,.15,.28)))/.55,0,1)*(tur==0)*(kafa>.5)
boya(al_*.72,'#ff5f6e')
rg=SH(np.linalg.norm(Xa-GZ.astype(np.float32),axis=1))
goz_cev=adim(.215+.012*n2-rg,.006)*(tur==0)
boya(goz_cev,'#ffc070')
boya((tur==4)*1.0,'#ffa04c')
import parca
_,_,tk=parca.kapak_yuk(Xa);tk=SH(tk)
boya((tur==4)*adim(tk-.45,.3)*.8,'#ffc070');boya((tur==4)*adim(tk-.95,.02)*.8,'#a04a30')
# ağız içi, diş eti, dil
nor,_,_=raster(N.astype(np.float32),U,I,TUR);nor=doldur(nor)
ic=ic*(z<5.12)
iy_=np.where(y<ay,nor[:,:,1],-nor[:,:,1]);ix_=-nor[:,:,0]*np.sign(xs)
ickapi=np.maximum(adim(iy_-.25,.2),adim(ix_-.55,.2)*adim(.11-np.abs(y-ay),.02))
ic=ic*ickapi
agz=np.maximum(ic*(tur==0),(tur==5)*1.0)
boya(agz,'#96304f')
boya(agz*adim(.055-np.abs(y-ay),.012),'#e9728a')
boya(agz*adim(4.35-z,.25),'#6a1c3a')
boya(agz*adim(y-ay-.075,.02)*adim(.05-x,.03),'#b04a66')
boya((tur==3)*1.0,'#ff7890')
boya((tur==3)*adim(4.35-z,.3),'#d8506e')
boya((tur==3)*adim(.014-np.abs(xs),.006)*adim(5.0-z,.1),'#c23f62')
boya((tur==3)*adim(1-np.hypot((x-.055)/.035,(z-4.72)/.16),.15),'#ffb4c0')
boya((tur==1)*1.0,'#fffaf0');boya((tur==2)*1.0,'#fff0cc')
boya((tur==6)*1.0,'#7a3428')
boya(adim(.085-y,.015)*(tur==0)*(x>.15),'#b9542e')
# ───── mürekkep ─────
def sinir(mask,w):
    m=mask>.5;e=(m!=nd.binary_erosion(m))|(m!=nd.binary_dilation(m))
    d=nd.distance_transform_edt(~e);return np.clip(w-d+.5,0,1).astype(np.float32)
W=np.clip(2.6+3.2*(n2+.6*n3),1.0,5.0)
ink=np.zeros((T,T),np.float32)
def cizgi(a,k=1.0):
    global ink
    ink=np.maximum(ink,a*k)
cizgi(sinir(sirt,W*.85)*(tur==0),.95)
cizgi(sinir(krem,W*.6)*(tur==0)*(ic<.3)*(1-((z>3.0)&(z<4.1))*.75),.75)
cizgi(sinir(halka*(1-ben),W*.1)*(ben<.5)*0)
cizgi(sinir(ben,W*.55),.75)
# karın boğumları: elle çizilmiş kesik yaylar
yolz=np.where(z<2,z,2+(z-2)*.64+(y-2.3)*.77*np.clip((y-1.9)/.4,0,1))
lev=yolz*3.6+.16*n2+.1*n1;f=np.abs(lev-np.round(lev))/3.6
cizgi(np.clip((.006+.010*np.clip(n3+n2+.2,0,1)-f)/.003,0,1)*krem*(n2>-.28)*(kafa<.5),.75)
# temiz pul düzeni: sıra sıra yarım daireler
pm_=SH(parcali(lambda q:fbm(q,1.15,2,55)))
def pul(u,v,w,h):
    row=np.floor(v/h);du=np.mod(u/w+.5*np.mod(row,2),1)-.5;dv=np.mod(v/h,1)-.5
    r_=np.hypot(du,(dv-.18)*.85);return np.clip((.075-np.abs(r_-.45))/.03,0,1)*(dv<.12)
govde_=(tur==0)*(1-krem)*(kafa<.4)*(rg>.3)*(ic<.3)*(y>.5)
yan_=pul(z+.02*n2,y+.015*n1,.19,.125)*govde_*(1-sirt)*adim(pm_-.02,.04)*adim(s-.34,.05)*(1-halka)
C=C*(1-yan_[...,None]*np.array([.20,.34,.38],np.float32))
ust_=pul(z+.02*n2,xs,.20,.14)*govde_*sirt*adim(pm_+.12,.05)
C=C*(1-ust_[...,None]*.55)+hx('#62c4c8')*ust_[...,None]*.55
fk_=(z*.95+y*.62+.02*np.sin(y*11))/.21;ff_=np.abs(fk_-np.round(fk_))*.21
cizgi(np.clip((.007-ff_)/.003,0,1)*(z>2.75)*(z<3.45)*(y<4.05)*(tur==0)*(kafa<.5)*adim(np.sin(y*7+np.round(fk_)*2.3)-.1,.1),.7)
ay_f=(z*1.0-y*.6)/.11;fa_=np.abs(ay_f-np.round(ay_f))*.11
cizgi(np.clip((.006-fa_)/.003,0,1)*(y<.42)*(y>.1)*(x>.15)*(tur==0)*(z>.1),.75)
# gölgede tarama
yn=SH(parcali(lambda q:np.zeros(len(q))))
faz_=(y*1.0+z*.75+x*.35)/.075+.6*n3
tar=np.clip((.13-np.abs(faz_-np.round(faz_)))/.05,0,1)
golge=np.clip((.78-AO)/.2,0,1)
altk=np.clip((.20+.05*n2-s)/.08,0,1)*(kafa<.5)*(z<3.2)*(z>-6)
# ağız çizgisi (gülümseme), burun delikleri, göz kenarı
dm_=(z>3.93)*(z<5.2)*(kafa>.5)*(1-np.clip(agz,0,1))*(tur==0)
ady=np.abs(y-ay)
boya(adim(.028-ady,.004)*dm_,'#d0625a')
cizgi(np.clip((.0055-np.abs(ady-.030))/.003,0,1)*dm_,.95)
cizgi(adim(.245+.006*n3-rg,.004)*adim(rg-.222,.004)*(y>5.0)*(tur==0),.0)
cizgi(sinir(goz_cev,W*.7)*(y>4.97)*(tur==0),.85)
cizgi((tur==6)*1.0,.45)
# onden okunan gulumseme: burnun altinda U
sm=4.548+2.6*x*x
cizgi(np.clip((.009*np.clip((.17-x)/.06,.2,1)-np.abs(y-sm))/.005,0,1)*(z>4.8)*(x<.17)*(tur==0),.8)
ex=x-GZ[0];ey=y-GZ[1];ez=z-GZ[2];u_=ex*R0[0]+ey*R0[1]+ez*R0[2];v_=ex*R1[0]+ey*R1[1]+ez*R1[2];rr_=np.sqrt(ex*ex+ey*ey+ez*ez)
th=np.degrees(np.arctan2(v_,u_))
for a_,uz in((22,.305),(43,.325),(64,.30)):
    t_=np.clip((rr_-.19)/(uz-.19),0,1);mer=a_+14*t_*t_
    dist=np.abs(th-mer)*np.pi/180*np.hypot(u_,v_)
    cizgi(np.clip((.017*(1-.8*t_)-dist)/.004,0,1)*(rr_>.18)*(rr_<uz)*(tur==0)*(x>.15),1)
cizgi((tur==4)*sinir(tur==4,W*.45),.25)
bur=dy((.14,5.01,5.09),(.045,.036,.065))
# burun parlaması ve ağız kenarı gamzesi
boya(np.clip((1.1-dy((.0,5.06,4.95),(.10,.09,.13)))/.3,0,1)*(tur==0)*.4,'#ffc884')
zz_=z-3.93;yy_=y-(4.50+1.9*np.maximum(3.99-z,0)**1.25)
cizgi(np.clip((.020*np.clip((z-3.74)/.18,.25,1)-np.abs(yy_))/.005,0,1)*(z>3.77)*(z<4.02)*(x>.2)*(tur==0),1)
cizgi(np.clip((1.15-bur)/.15,0,1)*(tur==0),1)
cizgi(sinir(tur==2,2.2)*(tur==2),.8);cizgi(sinir(tur==1,1.2)*(tur==1),.35);cizgi(sinir(tur==3,2.5)*(tur==3),.6)
C=C*(1-ink[...,None])+INK*ink[...,None]
# hafif pişmiş gölge: mor
sh=np.clip((.9-AO)/.45,0,1)[...,None]*((tur!=1)&(tur!=2))[...,None]
sh=sh*(1-.55*krem[...,None])
C=C*(1-sh*.4)+C*hx('#8a5aa8')*sh*.4
def resim(a): return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
resim(C).save(S0+r'\renk.png');g.resim_koy(2,resim(C),kalite=88)
# normal: yumuşak
nv=nd.gaussian_filter(old_n*2-1,(4,4,0));nv[:,:,:2]*=.55;nv/=np.linalg.norm(nv,axis=2,keepdims=True)
g.resim_koy(0,resim(nv*.5+.5).resize((1024,1024),Image.LANCZOS),kalite=90)
o2=np.zeros((T,T,3),np.float32);o2[:,:,0]=1-(1-nd.gaussian_filter(AO,3))*.45;o2[:,:,1]=.88-.62*np.clip((tur==3)*1.0+agz+(tur==1)*.6,0,1);o2[:,:,2]=0
o2[:,:,0]=np.where((tur==1)|(tur==2),1.0,o2[:,:,0])
g.resim_koy(1,resim(o2).resize((1024,1024),Image.LANCZOS),kalite=86)
# göz: ak, iri bal rengi iris, koca bebek, iki parıltı
M=1024;yy,xx=(np.mgrid[0:M,0:M]+.5)/M-.5;r=np.hypot(xx,yy)
G=np.zeros((M,M,3),np.float32)+hx('#fffaf0')
def gb(m,col):
    global G
    m=np.clip(m,0,1)[...,None];G=G*(1-m)+(hx(col) if isinstance(col,str) else col)*m
ad=lambda f:np.clip(f*M/1.5+.5,0,1)
gb(np.clip((r-.17)/.13,0,1)*.55,'#c9c4e8')
IR=.19
gb(ad(IR+.012-r),'#3a1c1c');gb(ad(IR-r),'#b8601c')
gb(ad(IR-.016-r)*np.clip((yy+.06)/.18,0,1),'#ffb52e');gb(ad(IR-.016-r)*np.clip((yy-.04)/.1,0,1),'#ffd45a')
th_=np.arctan2(yy,xx)
gb(ad(IR-.02-r)*ad(r-.135)*np.clip((np.sin(th_*23)+.5*np.sin(th_*37+1)-.35)*2,0,1)*.55,'#ffe58a')
gb(ad(.132-r)*ad(r-.118),'#7a3a10')
gb(ad(.12-r),'#160e16')
def par(cx,cy,rr): gb(ad(rr-np.hypot(xx-cx,yy-cy)),'#ffffff')
EUV=(EU[:,0],EU[:,1])
par(.0,-.075,.001)
tmp=G.copy()
resim(tmp).save(S0+r'\goz_ham.png')
# parıltılar: her gözde dünya yukarısı/öne doğru aynı yana düşsün
def uvof(s,daz,delv):
    a=np.radians(36)*-s;ca,sa=np.cos(a),np.sin(a);Mm=np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]])
    m=EP[:,0]*s>0;c=GZ*[s,1,1];d=(EP[m]-c)@Mm.T;d/=np.linalg.norm(d,axis=1,keepdims=True)
    cdir=Mm@((EP[m][np.argmin(((EU[m]-.5)**2).sum(1))]-c));cdir/=np.linalg.norm(cdir)
    r0=np.cross([0,1,0],cdir);r0/=np.linalg.norm(r0);r1=np.cross(cdir,r0)
    t=cdir+r0*np.tan(np.radians(daz))+r1*np.tan(np.radians(delv));t/=np.linalg.norm(t)
    return EU[m][np.argmax(d@t)]-.5
# iki göz tek dokuyu paylaşır: parıltı yukarı-ortada
u1=uvof(1,0,0)
up=uvof(1,0,22)-u1;rt=uvof(1,22,0)-u1;up/=np.linalg.norm(up);rt/=np.linalg.norm(rt)
p1=up*.078+rt*.062;p2=-up*.068-rt*.072
par(p1[0],p1[1],.050);par(p2[0],p2[1],.023)
g.resim_koy(3,resim(G).resize((512,512),Image.LANCZOS),kalite=92)
resim(G).resize((512,512)).save(S0+r'\goz.png')
print('boyut',yaz(g,'trex'))

# --- iPad gölgesi için sade index: aynı köşeler (iskelet aynı), konuma göre kaynaklı yarım-kenar sadeleştirme
def sade_golge(pos,idx,at,hedef=12000):
    import numpy as np,heapq
    _,ilk,ters=np.unique(np.round(pos,4),axis=0,return_index=True,return_inverse=True)
    V=pos[ilk].astype(np.float64);F=ters.ravel()[idx.reshape(-1,3)]
    F=F[~at[idx.reshape(-1,3)].all(1)]
    F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    yuz=[list(map(int,f)) for f in F];komsu=[set() for _ in V]
    Q_=np.zeros((len(V),4,4))
    for i,f in enumerate(yuz):
        a,b,c=V[f];n=np.cross(b-a,c-a);l=np.linalg.norm(n)
        if l>1e-12:
            p=np.append(n/l,-np.dot(n/l,a));K=np.outer(p,p)*l
            for v in f: Q_[v]+=K
        for v in f: komsu[v].add(i)
    def bedel(a,b):
        h=np.append(V[b],1.0);return float(h@(Q_[a]+Q_[b])@h)+1e-6*float(((V[a]-V[b])**2).sum())
    def kom(v): return {u for i in komsu[v] for u in yuz[i] if u!=v}
    sur=[0]*len(V);H=[]
    def ekle(a):
        for b in kom(a): heapq.heappush(H,(bedel(a,b),a,b,sur[a],sur[b]))
    for v in range(len(V)):
        if komsu[v]: ekle(v)
    say=len(yuz);olu=[False]*len(V)
    while H and say>hedef:
        _,a,b,sa,sb=heapq.heappop(H)
        if olu[a] or olu[b] or sa!=sur[a] or sb!=sur[b]: continue
        ortak=komsu[a]&komsu[b]
        if not ortak: continue
        ters_=False
        for i in komsu[a]-ortak:
            f=yuz[i];x,y,z=V[f];n0=np.cross(y-x,z-x)
            x,y,z=V[[b if v==a else v for v in f]];n1=np.cross(y-x,z-x)
            if np.dot(n0,n1)<=.2*np.linalg.norm(n0)*np.linalg.norm(n1): ters_=True;break
        if ters_: continue
        for i in list(ortak):
            for v in yuz[i]: komsu[v].discard(i)
            yuz[i]=None;say-=1
        for i in list(komsu[a]):
            yuz[i]=[b if v==a else v for v in yuz[i]];komsu[b].add(i)
        komsu[a]=set();olu[a]=True;Q_[b]+=Q_[a];sur[b]+=1
        for u in kom(b)|{b}: ekle(u)
    return ilk[np.array([f for f in yuz if f is not None])].astype(np.uint16).ravel()

import base64,os,glb
_h=sade_golge(Q.astype(np.float32),I.ravel(),np.isin(TUR,[1,3,4,5,6]))
open(os.path.join(glb.KOK,'trex.js'),'a',encoding='utf-8').write('\nwindow.DV_TREX_GOLGE="%s"; // iPad golge ucgenleri: base64 Uint16, govde koseleri\n'%base64.b64encode(_h.tobytes()).decode())
print('golge ucgen',len(_h)//3,'asil',len(I))
