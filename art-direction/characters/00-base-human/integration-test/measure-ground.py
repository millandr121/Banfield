"""How far the height the game gives people is from the ground it draws, in art pixels,
over walkable ground in the test area.  python3 measure-ground.py <work-folder>"""
import sys
import json,math,random
T=json.load(open(sys.argv[1] + '/town.json'));t=T['tiles'];e=T['elevation'];N=256;S=.08
E=lambda x,y:e[y*N+x]
def c(x,y): return (E(x-1,y-1)+E(x,y-1)+E(x-1,y)+E(x,y))*.25*S
def m(x,y):
    a,b=int(x),int(y);u,v=x-a,y-b;p,q,r,s=c(a,b),c(a+1,b),c(a,b+1),c(a+1,b+1)
    return p+(q-p)*u+(r-p)*v if u+v<=1 else s+(r-s)*(1-u)+(q-s)*(1-v)
random.seed(1);d=[]
for _ in range(60000):
    x,y=random.uniform(95,165),random.uniform(105,165)
    if t[int(y)*N+int(x)] in(0,8):continue
    d.append((E(math.floor(x+.5),math.floor(y+.5))*S-m(x,y))/.043)
a=sorted(abs(v) for v in d);n=len(a)
print('median art px %.1f p90 %.1f max %.1f share>1 %.2f >4 %.2f'%(a[n//2],a[int(n*.9)],a[-1],sum(v>1 for v in a)/n,sum(v>4 for v in a)/n))
