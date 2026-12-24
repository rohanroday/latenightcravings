"""Cuts the four menu dishes and the ramen bowl out of the Stitch artwork, and makes the night version of the Gangtok photo. Run from the project root."""
import numpy as np, cv2
from PIL import Image
OUT='design/preview/assets/'
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def cut(path,x0,x1,name,w=760):
    im=Image.open(path).convert('RGB').crop((x0,0,x1,768)); b=np.asarray(im.resize((im.width*2,im.height*2),Image.LANCZOS)).astype(np.float32)
    ratio=(b[...,2]-b[...,0])/(b[...,2]+1); n,l=cv2.connectedComponents((ratio>.22).astype(np.uint8))
    near=cv2.dilate((l==l[4,4]).astype(np.uint8),np.ones((9,9)))
    a=1-near*smooth(ratio,.06,.30)
    # keep only the dish itself, not specks of shadow
    n,l,st,_=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8)); big=1+np.argmax(st[1:,4]); a*=cv2.dilate((l==big).astype(np.uint8),np.ones((5,5)))
    a=cv2.GaussianBlur(a.astype(np.float32),(3,3),0)
    d=b.copy(); d[...,2]=np.minimum(d[...,2],np.maximum(d[...,0],d[...,1])*.94); rgb=np.where(near[...,None]>0,d,b)
    ys,xs=np.where(a>.02); o=Image.fromarray(np.dstack([rgb,a*255]).clip(0,255).astype(np.uint8),'RGBA').crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    o=o.resize((w,round(o.height*w/o.width)),Image.LANCZOS); o.save(OUT+name,quality=86,method=6); print(name,o.size)
A,B,R='design/screens/art-dishes-a.png','design/screens/art-dishes-b.png','design/screens/art-bowl-cut.png'
cut(A,0,700,'dish-spicy.webp'); cut(A,700,1376,'dish-rice.webp'); cut(B,0,700,'dish-chinese.webp'); cut(B,700,1376,'dish-salads.webp'); cut(R,0,1376,'dish-ramen.webp',960)

p=np.asarray(Image.open('resources/image 1.png').convert('RGB')).astype(np.float32)/255
lum=p.max(2); H,W=lum.shape
warm=smooth(p[...,0]-p[...,2],.18,.45)*smooth(lum,.5,.85)
warm=np.maximum(warm,smooth(lum,.8,.93)*np.clip(cv2.GaussianBlur(cv2.dilate(warm.astype(np.float32),np.ones((7,7))),(0,0),2),0,1))
warm[:int(H*.31)]*=0  # the pink peaks and clouds are not lamps
g=p.mean(2,keepdims=True); base=(p*.55+g*.45)**1.35*np.array([.24,.25,.36])
glow=cv2.GaussianBlur(p*warm[...,None],(0,0),16)*np.array([1.,.62,.25])*.9+cv2.GaussianBlur(p*warm[...,None],(0,0),4)*np.array([1.,.7,.35])*.35
n=base*(1-warm[...,None])+p*np.array([1.05,.92,.7])*warm[...,None]+glow
Image.fromarray((n.clip(0,1)*255).astype(np.uint8)).save(OUT+'gangtok-night.webp',quality=82,method=6)
