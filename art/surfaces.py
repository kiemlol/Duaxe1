import numpy as np
from PIL import Image
np.random.seed(102)
N=1024
v,u=np.indices((N,N))/N
def noise(x,y=None):
 return np.asarray(Image.fromarray(np.random.normal(size=(y or x,x)).astype('f')).resize((N,N),Image.Resampling.BICUBIC))
def fb():
 return sum(.84**(i-2)*noise(2**i) for i in range(2,11))
def save(name,c):
 Image.fromarray(np.clip(c.transpose(1,2,0),0,255).astype('uint8')).save('public/'+name+'.jpg',quality=94)
def rgb(*k):return np.array(k)[:,None,None]
f,g=fb(),fb()
# Pores, melanin, fragmented fine creases
c=rgb(182,121,93)+f*5+g*rgb(1,4,5)+noise(N)*6
c-=np.maximum(noise(340)-1,0)*15
c-=np.exp(-abs(noise(27,47)) *14)*13
c-=np.exp(-abs(noise(7,9))*36)*rgb(18,9,4)
save('palm',c)
c=rgb(191,190,170)+f*7+noise(120,6)*9+noise(N)*7+np.sin(v*3080)*3+np.cos(u*2810)*3
edge=(v**9+(1-v)**10)
dirt=np.maximum(g*.38+edge*1.9-.32,0)
c-=dirt*rgb(34,38,38)
# collar stain and thin tear-shaped runoff down the skirt
pool=np.exp(-((u-.49)/.141)**2-(v/.143)**2)
run=pool*1.4+.56*g+.55*noise(160,8)+edge*1.42+.8*np.exp(-((u-.52)/.044)**2-((v-.22)/.19)**2)
strength=np.clip((run-1.35)*.88,0,1)
c=c*(1-strength)+strength*(rgb(73,22,15)+f*8)
save('shroud',c)
save('lacquer',rgb(97,36,17)+noise(11,62)*11+noise(6,178)*9+noise(512)*4)
