"""Generate three original, deterministic film stills for Mikro."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1]/'Site/art'
W,H=1440,1200
y,x=np.mgrid[0:H,0:W]; x=x/W;y=y/H
def color(h):return np.array(list(bytes.fromhex(h)),float)
def mix(a,b,t):return a+(b-a)*np.clip(t,0,1)[...,None]
for seed,(sky,light,haze,far,near,sun) in enumerate([
('c74635','ffad56','ffe2a1','cc502c','1e1724','fff6c6'),
('384f88','bd9bd9','ffd1ad','79669a','141b3e','fff5cf'),
('14758a','80c6bb','fff1cc','498f8b','082d38','fffbdd')]):
 r=np.random.default_rng(625+seed)
 def noise(n,m):
  return np.asarray(Image.fromarray(r.standard_normal((m,n)).astype('f')).resize((W,H),Image.Resampling.BICUBIC))
 sx,sy=[(.62,.365),(.38,.31),(.59,.32)][seed]
 d=np.hypot((x-sx)*W/H,y-sy)
 img=mix(color(sky),color(light),y*2.35)
 img=mix(img,color(haze),np.exp(-d*4.8)*.89+y*.25)
 cloud=noise(5,48)*.6+noise(17,140)*.28+noise(4,8)*.38
 img=mix(img,color(haze),np.clip(cloud-.36,0,1)*.21)
 img=mix(img,color(sun),np.clip((.106-d)*1200,0,1))
 for j in range(7):
  ridge=np.zeros(W)
  for n in [5,11,23,49,102,212,413,830]:
   ridge+=np.interp(x[0],np.linspace(0,1,n),r.normal(size=n))*.17/n**.68
  side=x[0] if j%2 else 1-x[0]
  edge=.52+j*.041+ridge-(side**(2+j*.25))*(.21+.023*j)
  tone=mix(color(far),color(near),np.array((j/6)**.95))
  mountain=mix(tone,color(light),np.maximum(y-edge,0)*(.9-j*.12)+np.exp(-d*6)*.43)
  img=np.where((y>edge)[...,None],mountain,img)
 line=int(H*.704)
 rows=np.arange(H-line)[:,None]
 wave=noise(20,480)[line:]+.5*noise(100,820)[line:]
 refl=img[np.clip((line-1-rows*.76+wave*(2+rows*.08)).astype(int),0,line-1),np.arange(W)]
 img[line:]=mix(refl,color(near),.21+rows/H*.97)+wave[...,None]*5
 sparkle=np.exp(-((x[line:]-sx)/(.034+rows/H*.26))**2)*np.maximum(0,wave-.15)
 img[line:]+=sparkle[...,None]*color(light)*.79
 img+=r.normal(0,3.8,(H,W,1))
 im=Image.fromarray(np.uint8(img.clip(0,255))); draw=ImageDraw.Draw(im)
 for i in range(6):
  bx=int((.24+seed*.12+r.random()*.19)*W);by=int((.2+r.random()*.13)*H);b=r.integers(6,17)
  draw.line([(bx-b,by-3),(bx-b//2,by-3),(bx,by),(bx+b//2,by-6),(bx+b,by-7)],fill='#402d38',width=2)
 im.save(root/f'{seed}.jpg',quality=91,optimize=True)
