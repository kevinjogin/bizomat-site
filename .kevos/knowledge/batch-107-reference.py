# Independent reference calculations for batch 107 (written separately from the JavaScript).
import math
def brentq(f,a,b):
    fa=f(a)
    for _ in range(300):
        m=(a+b)/2; fm=f(m)
        if (fm>0)==(fa>0): a,fa=m,fm
        else: b=m
    return (a+b)/2
print("--- race predictor")
T1=45*60; b=1.06
T2=T1*(42.195/10)**b; print("T2",T2, T2/60)
bp=math.log(6000/T1)/math.log(21.0975/10); print("b personal",bp, "marathon", T1*(4.2195)**bp, "per doubling", (T1/10)*(2**(1.06-1)-1))
print("--- vdot")
cost=lambda v:-4.6+0.182258*v+0.000104*v*v
F=lambda t:0.8+0.1894393*math.exp(-0.012778*t)+0.2989558*math.exp(-0.1932605*t)
t=45.0; v=10000/t; vd=cost(v)/F(t); print("vdot",vd,cost(v),F(t))
def speed(vo2): return brentq(lambda s: cost(s)-vo2, 1, 2000)
def race(d): return brentq(lambda tt: cost(d/tt)/F(tt)-vd, 0.5, 2000)
for d in [1500,1609.344,3000,5000,10000,21097.5,42195]: print(d, race(d)*60)
print("E", 60000/speed(0.74*vd), 60000/speed(0.59*vd), "T", 60000/speed(vd*F(60)), "I", 60000/speed(vd), "R", race(1609.344)*60/1.609344, "M", race(42195)*60/42.195)
print("--- hr zones")
mx=208-0.7*45; hrr=mx-55; print(mx,hrr,[55+f*hrr for f in (0.5,0.6,0.7,0.8,0.9,1.0)], [f*190 for f in (.5,.6)])
print("--- step test")
A=[600,558,522,489,461]; B=[572,534,501,471,447]; hr=[140,150,160,170,180]; d=2400
sA=[d/x for x in A]; sB=[d/x for x in B]
print("gain",[ (b_-a)/a*100 for a,b_ in zip(sA,sB)], sum((b_-a)/a*100 for a,b_ in zip(sA,sB))/5)
import numpy as np
print("hr needed in B for A speeds", [float(np.interp(s, sB, hr, left=np.nan, right=np.nan)) for s in sA])
print("speed at 172.5 in B", np.interp(172.5, hr, sB), 1000/np.interp(172.5, hr, sB))
print("--- load")
loads=[0,240,135,420,0,120,600]; L=sum(loads); mean=L/7; sd=np.std(loads); print(L,mean,sd,mean/sd,L*mean/sd, L/((1450+1350+1300)/3), L/((L+1450+1350+1300)/4))
print("--- gap")
C=lambda i:155.4*i**5-30.4*i**4-43.3*i**3+46.3*i**2+19.5*i+3.6
segs=[(3,0),(2,150),(1.5,-120),(4,40),(2.5,-70),(2,0)]; flat=330
tot=sum(dd*flat*C(h/(dd*1000))/3.6 for dd,h in segs); eq=sum(dd*C(h/(dd*1000))/3.6 for dd,h in segs); print(tot, tot/60, eq, [C(h/(dd*1000))/3.6 for dd,h in segs])
print("--- sweat")
loss=70-69.1+0.5; rate=loss/1.25; intake=rate-0.02*70/3.5; print(loss,rate,intake,intake*3.5,intake*1000*0.06, rate*900)
print("--- block")
cur,peak,W,inc,every,cut,tap,red,share,cap=50,70,18,8,4,25,2,50,30,32
build=W-tap; lvl=cur; vols=[]; reached=None
for k in range(1,build+1):
    if every and k%every==0 and k!=build: vols.append(lvl*(1-cut/100))
    else:
        lvl=min(peak,lvl*(1+inc/100)); vols.append(lvl)
        if lvl>=peak and reached is None: reached=k
for j in range(1,tap+1): vols.append(lvl*(1-red/100*j/tap))
print(reached, [round(x,3) for x in vols], sum(vols))
