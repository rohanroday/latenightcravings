"""Cuts the Stitch artwork into transparent layers for the hero animation. Run from the project root."""
import numpy as np, cv2, random
from PIL import Image, ImageFilter
OUT='design/preview/assets/'
def load(p,s=2):
    im=Image.open(p).convert('RGB'); return np.asarray(im.resize((im.width*s,im.height*s),Image.LANCZOS)).astype(np.float32)
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def save(rgb,a,name,q=86,box=None,w=None):
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype(np.uint8),'RGBA')
    if box: im=im.crop(box)
    if w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(OUT+name,quality=q,method=4); print(name,im.size)
def despill(rgb):
    o=rgb.copy(); o[...,2]=np.minimum(o[...,2],np.maximum(o[...,0],o[...,1])*0.92); return o

# hills: sky is the blue region joined to the top edge
h=load('design/screens/art-hills.png'); blue=h[...,2]-np.maximum(h[...,0],h[...,1])
m=(blue>25).astype(np.uint8); n,l=cv2.connectedComponents(m)
box=np.zeros_like(m); box[860:1340,1230:2290]=1  # prayer flags keep their blue
sky=((l==l[4,4])|((m==1)&(box==0))).astype(np.uint8); near=cv2.dilate(sky,np.ones((7,7)))
a=1-near*smooth(blue,12,90)
rgb=np.where(near[...,None]>0,despill(h),h)
save(rgb,a,'hills.webp',82)

# bowl: blue background with a soft shadow. Shadow keeps strong blue, so key on ratio
b=load('design/screens/art-bowl-cut.png'); ratio=(b[...,2]-b[...,0])/(b[...,2]+1)
m=(ratio>0.22).astype(np.uint8); n,l=cv2.connectedComponents(m)
bg=(l==l[4,4]).astype(np.uint8); near=cv2.dilate(bg,np.ones((7,7)))
a=1-near*smooth(ratio,0.10,0.34); a=cv2.GaussianBlur(a.astype(np.float32),(3,3),0)
rgb=np.where(near[...,None]>0,despill(b),b)
# lift the yolk out: fill with egg white so the moon can land there
hole=np.zeros(a.shape,np.uint8); cv2.ellipse(hole,(1008,684),(124,112),8,0,360,255,-1)
f=rgb.astype(np.uint8).copy(); ring=cv2.dilate(hole,np.ones((25,25)))-hole
ys,xs=np.where(ring>0); ok=f[ys,xs].min(axis=1)>200
A=np.c_[xs[ok],ys[ok],np.ones(ok.sum())]; coef,*_=np.linalg.lstsq(A,f[ys[ok],xs[ok]].astype(float),rcond=None)
Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]]
plane=np.dstack([X,Y,np.ones_like(X)])@coef
plane+=cv2.GaussianBlur(np.random.default_rng(1).normal(0,9,a.shape),(0,0),1.1)[...,None]
soft=cv2.GaussianBlur(hole.astype(np.float32)/255,(0,0),5)[...,None]
rgb=rgb*(1-soft)+plane*soft
save(rgb,a,'bowl.webp',88,box=(680,230,2072,1340))

# chopsticks and lifted noodles from the first bowl picture
c=load('design/screens/art-bowl.jpg'); lum=c.max(axis=2)
H,W=lum.shape
def poly(pts): z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.array(pts,np.int32)*2],1); return z
warm=c[...,0]-c[...,2]
st=poly([(786,250),(1376,66),(1376,152),(800,284)])*smooth(lum,48,78)*smooth(warm,8,20)
nz=poly([(815,228),(945,228),(945,470),(812,470)])
nd=nz*np.maximum(smooth(lum,120,170),0)
nd=np.maximum(nd,nz*cv2.morphologyEx((nd>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))).astype(np.float32)*smooth(lum,60,110))
# extend the sticks past the picture edge so wide screens never see the cut end
EX=1400; sticks=np.zeros((H+0,W+EX,4),np.float32); sticks[:,:W,:3]=c; sticks[:,:W,3]=st
col=W-6; ys=np.where(st[:,col]>.5)[0]; splits=np.split(ys,np.where(np.diff(ys)>6)[0]+1)
splits=[s for s in splits if len(s)>12]; print('stick strips',[(s[0],s[-1]) for s in splits])
pad=900; big=np.zeros((H+pad,W+EX,4),np.float32); big[pad:]=sticks
for si,s in enumerate(splits):
    y0,y1=s[0],s[-1]; ref=W-406; r=np.where(st[:,ref]>.5)[0]; rs=[q for q in np.split(r,np.where(np.diff(r)>6)[0]+1) if len(q)>10]
    q=rs[si] if len(rs)==len(splits) else None
    k0=(y0-q[0])/400; k1=(y1-q[-1])/400
    strip=c[y0:y1+1,col-4:col+1].mean(axis=1)
    for x in range(col,W+EX):
        d=x-col; a0=y0+k0*d; a1=y1+k1*d; yy=np.arange(int(np.floor(a0))-1,int(np.ceil(a1))+2)
        t=np.clip((yy-a0)/(a1-a0),0,1)*(len(strip)-1); al=np.clip(np.minimum(yy-a0+.5,a1-yy+.5),0,1)
        i=np.floor(t).astype(int); j=np.minimum(i+1,len(strip)-1); fr=(t-i)[:,None]
        vis=(yy+pad>=0); big[yy[vis]+pad,x,:3]=(strip[i]*(1-fr)+strip[j]*fr)[vis]; big[yy[vis]+pad,x,3]=al[vis]
save(big[...,:3],big[...,3],'sticks.webp',84,box=(1570,0,W+EX,pad+580))
save(c,nd,'noodles.webp',86,box=(1620,450,1896,940))

# the moon: same paper as the yolk
N=700; yy,xx=np.mgrid[0:N,0:N]; r=np.hypot(xx-N/2,yy-N/2)
g=np.random.default_rng(3); grain=cv2.GaussianBlur(g.normal(0,1,(N,N)),(0,0),1.6); grain/=grain.std()
base=np.array([247,190,52],float)+grain[...,None]*4+((yy-N/2)/N*-14)[...,None]
save(base,np.clip(N/2-4-r,0,1),'moon.webp',88)
cr=np.zeros((N,N),np.float32)
for x,y,rx,ry,t in [(235,220,88,70,20),(455,300,58,50,0),(300,430,110,78,-15),(500,480,44,36,10),(420,150,30,26,0),(170,370,28,24,0),(420,580,40,28,0)]:
    lay=np.zeros((N,N),np.float32); cv2.ellipse(lay,(x,y),(rx,ry),t,0,360,1,-1,cv2.LINE_AA); cr=np.maximum(cr,lay)
save(np.array([222,154,30],float)+grain[...,None]*4,cr*np.clip(N/2-10-r,0,1),'craters.webp',86)
g=np.random.default_rng(5).normal(128,26,(220,220)).clip(0,255).astype(np.uint8)
Image.fromarray(np.dstack([np.zeros((220,220,3),np.uint8),np.where(g>140,(g-140)//3,0).astype(np.uint8)]),'RGBA').save(OUT+'grain.png')

# photos
import shutil
for n in ['mini','veg','special','pack','family']: shutil.copy(f'resources/instagram/{n}.jpg',OUT+f'combo-{n}.jpg')
shutil.copy('resources/instagram/logo.jpg',OUT+'logo.jpg')
R='resources/instagram/'; S='resources/Screenshot 2026-12-24 120608.png'
for n,p,box in [('rice',R+'special.jpg',(35,412,235,562)),('spicy',S,(695,48,958,204)),('chinese',R+'mini.jpg',(0,330,262,478)),('ramen',R+'thukpa.jpg',(8,300,440,505)),('salads',R+'veg.jpg',(388,424,556,520))]:
    im=Image.open(p).convert('RGB').crop(box); k=640/im.width; im.resize((640,round(im.height*k)),Image.LANCZOS).save(OUT+f'photo-{n}.jpg',quality=86)
# torn paper edge
random.seed(4); pts=[]; x=0
while x<1600: pts.append(f'{x},{random.choice([4,7,9,12,15,18])+random.random()*4:.1f}'); x+=random.randint(9,30)
open(OUT+'torn.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 30" preserveAspectRatio="none"><path fill="#FFF3E2" d="M0,30 L{" L".join(pts)} L1600,10 L1600,30Z"/></svg>')
