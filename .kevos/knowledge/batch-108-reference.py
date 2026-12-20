"""KEVOS® batch 108: independent reference calculations for the athletics tools.

Written separately from public/tools/calc-handbook108.js so the browser code can be checked against a second
implementation. Run with: python3 -I .kevos/knowledge/batch-108-reference.py
Published checks: World Athletics 400 m standard track marking plan staggers (lanes 2 to 4), and two combined-events
totals that are part of the public record (decathlon 9045, heptathlon 7291).
"""
import math

G = 9.81


# 1. Track lane staggers ---------------------------------------------------------------------------------------
def staggers(R=36.5, S=84.39, w=1.22, d1=0.30, dn=0.20, lanes=8, bends=2, cut=False):
    r1 = R + d1
    rows = []
    for n in range(1, lanes + 1):
        rn = r1 if n == 1 else R + (n - 1) * w + dn
        dr = rn - r1
        st = bends * math.pi * dr + ((math.hypot(S, dr) - S) if cut else 0.0)
        rows.append((n, rn, 2 * math.pi * rn + 2 * S, st))
    return rows


def ceil_mm(x):
    return math.ceil(round(x * 1000, 6)) / 1000


# 2. Track surface quantities ----------------------------------------------------------------------------------
def surface(R=36.5, S=84.39, lanes=8, w=1.22, extra=0.0, line=0.05, t_mm=13.0, rate=95.0, mrate=4.5, cont=10.0):
    W = lanes * w
    oval = 2 * S * W + math.pi * ((R + W) ** 2 - R ** 2)
    area = oval + extra
    lines = sum(2 * S + 2 * math.pi * (R + k * w - line / 2) for k in range(1, lanes + 1))
    vol = area * t_mm / 1000
    cost = (area * rate + lines * mrate) * (1 + cont / 100)
    return dict(W=W, oval=oval, area=area, lines=lines, vol=vol, cost=cost, L=S + 2 * (R + W), B=2 * (R + W))


# 3. Projectile range ------------------------------------------------------------------------------------------
def throw(v=13.5, deg=37.0, h=2.1, hl=0.0, g=G):
    th = math.radians(deg)
    dh = h - hl
    vx, vy = v * math.cos(th), v * math.sin(th)
    disc = vy * vy + 2 * g * dh
    t = (vy + math.sqrt(disc)) / g
    rng = vx * t
    peak = h + vy * vy / (2 * g) if vy > 0 else h
    opt = math.degrees(math.asin(v / math.sqrt(2 * v * v + 2 * g * dh)))
    rmax = v / g * math.sqrt(v * v + 2 * g * dh)
    return dict(R=rng, t=t, peak=peak, opt=opt, Rmax=rmax, lost=rmax - rng)


# 4. Jump energy -----------------------------------------------------------------------------------------------
def jump(event='pv', v=9.5, vz=4.5, h0=1.05, eta=0.9, push=0.3, margin=0.1, bar=5.5, g=G):
    if event == 'pv':
        rise = eta * v * v / (2 * g)
        peak = h0 + rise + push
        need = math.sqrt(2 * g * max(0.0, bar + margin - h0 - push) / eta)
    else:
        rise = vz * vz / (2 * g)
        peak = h0 + rise
        need = math.sqrt(2 * g * max(0.0, bar + margin - h0))
    return dict(rise=rise, peak=peak, clear=peak - margin, need=need)


# 5. Sprint drag -----------------------------------------------------------------------------------------------
def drag(v=10.0, w=2.0, cda=0.23, H=0.0, rho0=1.184):
    rho = rho0 * math.exp(-0.000125 * H)
    rel = v - w
    F = 0.5 * rho * cda * rel * abs(rel)
    F0 = 0.5 * rho * cda * v * v
    return dict(rho=rho, F=F, P=F * v, F0=F0, P0=F0 * v, change=100 * (F - F0) / F0)


# 6. Combined events -------------------------------------------------------------------------------------------
DEC = [  # (name, A, B, C, kind) kind: 't' time s, 'j' jump cm (input m), 'w' throw m
    ('100 m', 25.4347, 18, 1.81, 't'), ('Long jump', 0.14354, 220, 1.4, 'j'), ('Shot put', 51.39, 1.5, 1.05, 'w'),
    ('High jump', 0.8465, 75, 1.42, 'j'), ('400 m', 1.53775, 82, 1.81, 't'), ('110 m hurdles', 5.74352, 28.5, 1.92, 't'),
    ('Discus', 12.91, 4, 1.1, 'w'), ('Pole vault', 0.2797, 100, 1.35, 'j'), ('Javelin', 10.14, 7, 1.08, 'w'),
    ('1500 m', 0.03768, 480, 1.85, 't')]
HEP = [
    ('100 m hurdles', 9.23076, 26.7, 1.835, 't'), ('High jump', 1.84523, 75, 1.348, 'j'), ('Shot put', 56.0211, 1.5, 1.05, 'w'),
    ('200 m', 4.99087, 42.5, 1.81, 't'), ('Long jump', 0.188807, 210, 1.41, 'j'), ('Javelin', 15.9803, 3.8, 1.04, 'w'),
    ('800 m', 0.11193, 254, 1.88, 't')]


def points(table, perf):
    out = []
    for (name, A, B, C, k), p in zip(table, perf):
        x = (B - p) if k == 't' else ((p * 100 - B) if k == 'j' else (p - B))
        out.append(math.floor(A * x ** C + 1e-9) if x > 0 else 0)
    return out


# 7. Heats ------------------------------------------------------------------------------------------------------
def heats(N=27, L=8, A=16, race=2.0, turn=4.0):
    h = math.ceil(N / L)
    seeds = [[] for _ in range(h)]
    for s in range(1, N + 1):
        rnd, pos = divmod(s - 1, h)
        heat = pos if rnd % 2 == 0 else h - 1 - pos
        seeds[heat].append(s)
    sizes = [len(x) for x in seeds]
    Q = min(A // h, min(sizes))
    q = A - Q * h
    return dict(h=h, sizes=sizes, Q=Q, q=q, minutes=h * (race + turn), seeds=seeds)


# 8. Pace and splits --------------------------------------------------------------------------------------------
def pace(D=1500, T=240.0, lap=400, neg=0.0, D2=5000, k=1.06):
    # Even pace if neg = 0; otherwise the second half is neg per cent faster than the first, same total.
    half = D / 2
    # T = half/v1 + half/(v1*(1+neg/100))  ->  v1 = half*(1 + 1/(1+n))/T
    n = neg / 100
    v1 = half * (1 + 1 / (1 + n)) / T
    v2 = v1 * (1 + n)
    first = D - lap * math.floor((D - 1e-9) / lap) if D % lap else lap
    marks = []
    d = first
    while d <= D + 1e-9:
        marks.append(d)
        d += lap
    def at(d):
        return d / v1 if d <= half else half / v1 + (d - half) / v2
    return dict(v=D / T, km=1000 * T / D, perlap=lap * T / D, splits=[(m, at(m)) for m in marks], T2=T * (D2 / D) ** k)


if __name__ == '__main__':
    print('1. Staggers (exact; marking value rounded up to the millimetre)')
    pub = {('400', 2): 7.038, ('400', 3): 14.704, ('400', 4): 22.370, ('200', 2): 3.519, ('200', 3): 7.352,
           ('200', 4): 11.185, ('800', 2): 3.526, ('800', 3): 7.384, ('800', 4): 11.260, ('4x400', 2): 10.564,
           ('4x400', 3): 22.088, ('4x400', 4): 33.630}
    cfg = {'200': (1, False), '400': (2, False), '800': (1, True), '4x400': (3, True)}
    for ev, (b, c) in cfg.items():
        rows = staggers(bends=b, cut=c)
        for n, rn, lap, st in rows[1:4]:
            print(f'  {ev:6} lane {n}: {st:.6f} ceil {ceil_mm(st):.3f}  published {pub[(ev, n)]:.3f}  diff {st - pub[(ev, n)]:+.4f}')
    print('  lane 1 lap', staggers()[0][2], ' lane 8 stagger 400', staggers()[7][3])
    print('2.', surface())
    print('3.', throw())
    print('4. pv', jump('pv'), ' hj', jump('hj', h0=1.2, bar=2.2))
    print('5.', drag(), drag(w=-2.0), drag(H=2240))
    dec = points(DEC, [10.50, 7.50, 15.00, 2.05, 47.50, 14.00, 45.00, 5.00, 65.00, 270.0])
    print('6. decathlon default', dec, sum(dec))
    eaton = points(DEC, [10.23, 7.88, 14.52, 2.01, 45.00, 13.69, 43.34, 5.20, 63.63, 257.52])
    print('   Eaton 2015', eaton, sum(eaton), '(published total 9045)')
    hep = points(HEP, [13.20, 1.85, 14.50, 23.50, 6.50, 50.00, 130.0])
    print('   heptathlon default', hep, sum(hep))
    jjk = points(HEP, [12.69, 1.86, 15.80, 22.56, 7.27, 45.66, 128.51])
    print('   Joyner-Kersee 1988', jjk, sum(jjk), '(published total 7291)')
    print('7.', heats())
    p = pace()
    print('8.', {k: v for k, v in p.items() if k != 'splits'}, [(m, round(t, 4)) for m, t in p['splits']])
    p2 = pace(neg=2.0)
    print('   neg 2%', [(m, round(t, 4)) for m, t in p2['splits']])
