"""Independent reference values for the KEVOS batch 109 tools (standard library only).

Written separately from public/tools/calc-handbook108.js. Run: python3 .kevos/knowledge/batch-108-reference.py
The printed values are the expected results asserted in tests/tools-calculators.test.ts (section "Batch 108").
The gauge study constants are rebuilt here from first principles (d2 and d3 of the range by numerical integration,
d2* from Duncan's approximation) to check the four-decimal constants the tool uses.
"""
import math


def phi(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))


def simpson(f, a, b, n=4000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3


def d2(m):
    return simpson(lambda x: 1 - phi(x) ** m - (1 - phi(x)) ** m, -8, 8)


def d3(m):
    # E[W^2] for the range of m standard normals via the joint distribution of min and max.
    def inner(x):
        return simpson(lambda y: 1 - phi(y) ** m - (1 - phi(x)) ** m + (phi(y) - phi(x)) ** m, x, 8, 400)
    ew2 = 2 * simpson(inner, -8, 8, 400)
    return math.sqrt(ew2 - d2(m) ** 2)


def d2_star(m, g):
    return math.sqrt(d2(m) ** 2 + d3(m) ** 2 / g)


def gauge(k=3, r=3, n=10, tol=0.2, rbar=(0.004, 0.005, 0.0045), xbar=(10.002, 9.999, 10.0035), rp=0.05):
    K1 = {2: 0.8862, 3: 0.5908}[r]
    K2 = {2: 0.7071, 3: 0.5231}[k]
    K3 = {2: 0.7071, 3: 0.5231, 4: 0.4467, 5: 0.4030, 6: 0.3742, 7: 0.3534, 8: 0.3375, 9: 0.3249, 10: 0.3146}[n]
    rb = sum(rbar[:k]) / k
    xd = max(xbar[:k]) - min(xbar[:k])
    ev = rb * K1
    avsq = (xd * K2) ** 2 - ev ** 2 / (n * r)
    av = math.sqrt(avsq) if avsq > 0 else 0.0
    grr = math.sqrt(ev ** 2 + av ** 2)
    pv = rp * K3
    tv = math.sqrt(grr ** 2 + pv ** 2)
    return dict(EV=ev, AV=av, GRR=grr, PV=pv, TV=tv, pGRR=100 * grr / tv, ndc=math.floor(1.41 * pv / grr), pTol=600 * grr / tol)


def clv(aov=120, freq=4, gm=40, ret=70, disc=10, years=10, cac=150, target=3):
    m = aov * freq * gm / 100
    r, d = ret / 100, disc / 100
    v = lambda rr: sum(m * rr ** (t - 1) / (1 + d) ** t for t in range(1, years + 1))
    lo, hi = 0.0, 0.999
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (lo, mid) if v(mid) >= target * cac else (mid, hi)
    return dict(m=m, clv=v(r), inf=m / (1 + d - r), ratio=v(r) / cac, payback=cac / (m / 12), need=100 * hi)


def ups(p=20, eff=92, v=384, strings=1, treq=30, c=100, h=20, k=1.2, dod=100, age=80, temp=100):
    f = dod * age * temp / 1e6
    i = p * 1000 / (eff / 100 * v)
    is_ = i / strings
    t = h * (c / (is_ * h)) ** k * f
    creq = is_ * h * ((treq / 60) / (h * f)) ** (1 / k)
    s = max(1, math.ceil(i * h / c * ((treq / 60) / (h * f)) ** (1 / k) - 1e-9))
    return dict(I=i, tmin=60 * t, tlin=60 * c * f / is_, creq=creq, strings=s)


def solar(e=6, inv=93, beff=95, psh=3.5, der=75, wp=440, vsys=51.2, days=3, dod=80, vu=12.8, ahu=200):
    edc = e / (inv / 100)
    earr = edc / (beff / 100)
    pkw = earr / (psh * der / 100)
    panels = math.ceil(pkw * 1000 / wp - 1e-9)
    kwp = panels * wp / 1000
    wh = edc * 1000 * days / (dod / 100)
    strings = math.ceil(wh / vsys / ahu - 1e-9)
    ns = round(vsys / vu)
    inst = vsys * strings * ahu / 1000
    return dict(pkw=pkw, panels=panels, margin=100 * (kwp * psh * der / 100 / earr - 1), wh=wh, ah=wh / vsys,
                strings=strings, units=ns * strings, autonomy=inst * dod / 100 / edc)


def price(p0=50, q0=2000, c=22, f=30000, e=-1.6, dp=5, model='linear'):
    if model == 'linear':
        slope = -e * q0 / p0
        icpt = q0 + slope * p0
        qf = lambda p: max(0.0, icpt - slope * p)
        popt = (icpt / slope + c) / 2
    else:
        qf = lambda p: q0 * (p / p0) ** e
        popt = c * e / (1 + e) if e < -1 else None
    prof = lambda p: (p - c) * qf(p) - f
    p1 = p0 * (1 + dp / 100)
    cm = 100 * (p0 - c) / p0
    return dict(p1=p1, q1=qf(p1), dprofit=prof(p1) - prof(p0), be=-dp / (cm + dp) * 100,
                pred=100 * (qf(p1) / q0 - 1), popt=popt, prof_opt=prof(popt) if popt else None)


def chain(safe=(10, 15, 8, 12, 20, 6), aggr=(6, 8, 5, 7, 12, 4), deadline=60, prog=40, used=6):
    s, a = sum(safe), sum(aggr)
    rse = math.sqrt(sum((x - y) ** 2 for x, y in zip(safe, aggr)))
    return dict(S=s, A=a, cp=(s - a) / 2, rse=rse, plan=a + rse, margin=deadline - a - rse, used=100 * used / rse,
                burn=100 * used / rse / prog)


def availability(subs=((2000, 12, 3, 2), (50000, 4, 1, 1), (1200, 24, 1, 1), (3000, 6, 2, 1)), hours=8760):
    def kofn(a, k, n):
        return sum(math.comb(n, j) * a ** j * (1 - a) ** (n - j) for j in range(k, n + 1))
    groups = []
    for mtbf, mttr, n, k in subs:
        a = mtbf / (mtbf + mttr)
        groups.append((kofn(a, k, n), a ** k, kofn(a, k, n + 1)))
    sysa = math.prod(g[0] for g in groups)
    weak = min(range(len(groups)), key=lambda i: groups[i][0])
    return dict(sys=100 * sysa, bare=100 * math.prod(g[1] for g in groups), down=(1 - sysa) * hours,
                improved=100 * sysa / groups[weak][0] * groups[weak][2], weakest='ABCD'[weak])


def strength(w=80, reps=6, rir=1, tr=8, trir=2, sets=4, sess=2, inc=2.5, prog=2.5):
    rf, rt = reps + rir, tr + trir
    ep = w * (1 + rf / 30) if rf > 1 else w
    br = w * 36 / (37 - rf)
    le = ep / (1 + rt / 30) if rt > 1 else ep
    lb = br * (37 - rt) / 36
    raw = (le + lb) / 2
    load = round(raw / inc) * inc
    return dict(epley=ep, brzycki=br, one=(ep + br) / 2, raw=raw, load=load, weekly=sets * sess,
                volume=sets * tr * load * sess, next=round(load * (1 + prog / 100) / inc) * inc)


if __name__ == '__main__':
    print('gauge constants from d2 and d3 (should match 0.8862 0.5908 0.7071 0.5231 0.4467 0.4030 0.3742 0.3534 0.3375 0.3249 0.3146):')
    print('  K1', [round(1 / d2(m), 4) for m in (2, 3)])
    print('  K2,K3', [round(1 / d2_star(m, 1), 4) for m in range(2, 11)])
    print('gauge', gauge())
    print('gauge two operators, two trials, five parts', gauge(k=2, r=2, n=5))
    print('clv', clv())
    print('clv retention 50', clv(ret=50))
    print('ups', ups())
    print('ups 60 minutes', ups(treq=60, strings=1), ups(treq=60, strings=2))
    print('solar', solar())
    print('price linear', price())
    print('price constant', price(model='constant'))
    print('price cut 10', price(dp=-10))
    print('chain', chain())
    print('availability', availability())
    print('strength', strength())
