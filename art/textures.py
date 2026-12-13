import numpy as np,random
from PIL import Image,ImageDraw
np.random.seed(5);random.seed(6)
n=1024
y,x=np.indices((n,n))/n
def noise(k,h=None):
 a=np.random.randn(h or k,k).astype('f')
 return np.array(Image.fromarray(a).resize((n,n),Image.Resampling.BICUBIC))
def fb():
 return sum(noise(2**i)*.86**(i-2) for i in range(2,11))
def save(name,c):
 Image.fromarray(np.clip(c,0,255).astype('uint8')).save('public/'+name+'.jpg',quality=91)
def col(c):return np.array(c)[:,None,None]
def rgb(c):return c.transpose(1,2,0)
def gap(a,k):
 return abs((a*k+.5)%1-.5)
f=fb();g=fb();streak=noise(200,6)+noise(46,4)
for name,base in [('wall',[167,165,145]),('floor',[109,121,116]),('steel',[128,138,130]),('gown',[206,201,177]),('skin',[173,159,142]),('roof',[125,124,111])]:
 c=col(base)+f*6+noise(990)*7
 if name=='wall':
  c=np.where(y>.54,col([61,105,100])+g*8,c)
  c=np.where((y>.51)&(y<.533),col([41,58,53]),c)
  c-=np.clip(1-np.minimum(y,1-y)*6,0,1)*68
  c-=(np.minimum(gap(x,12),gap(y-.54,12))<.009)*(y>.54)*38
  c-=(streak*8+14)*np.maximum(0,f*.6+.5)
  c=np.where(g+noise(30)*.6>2.1,col([95,86,74])+f*12+noise(890)*23,c)
  c-=((g>1.87)&(g<2.1))*55
 if name in ['roof','floor']:
  k=6 if name=='roof' else 8
  a=np.minimum(gap(x,k),gap(y,k))
  c+=noise(500)*6+np.array(Image.fromarray(np.random.randn(k,k).astype('f')).resize((n,n),0))*14
  c-=np.exp(-a*18)*30+(a<.011)*45
  c+=((a>.011)&(a<.019))*25
  c-=np.maximum(0,g)*10
 if name=='steel':c=np.where(g+noise(200)*.45>1.15,col([85,48,31])+f*9+noise(900)*13,c)
 if name in ['skin','gown']:
  c-=np.maximum(g,0)*col([15,23,21])
  c=np.where(f+streak*.38>2.9,col([86,38,29])+noise(800)*14,c)
  if name=='gown':c+=noise(80,4)*10
 save(name,rgb(c))
