"""Independent reference implementation for the KEVOS® batch 107 tools.

Written separately from public/tools/calc-handbook107.js to check its results. Run: python3 batch-107-reference.py
Every value printed here is copied into tests/tools-calculators.test.ts with a tolerance and into
docs/reados/batch-107-validation.md. Standard library only (cmath, math).
"""
import cmath
import math


def pareto(counts, costs, threshold=80.0):
    n = len(counts)
    names = 'ABCDEFGH'[:n]
    out = {}
    for label, vals in (('count', counts), ('cost', [c * k for c, k in zip(counts, costs)])):
        total = sum(vals)
        order = sorted(range(n), key=lambda i: (-vals[i], i))
        cum, vital = 0.0, []
        for i in order:
            before = cum
            cum += vals[i] / total * 100
            if before < threshold - 1e-9:
                vital.append(names[i])
        out[label] = {'total': total, 'order': [names[i] for i in order], 'vital': vital,
                      'share': sum(vals['ABCDEFGH'.index(v)] for v in vital) / total * 100}
    return out


def cpm(dur, pred):
    acts = list(dur)
    es, ef = {}, {}
    done = set()
    while len(done) < len(acts):
        for a in acts:
            if a in done or any(p not in done for p in pred[a]):
                continue
            es[a] = max([ef[p] for p in pred[a]], default=0)
            ef[a] = es[a] + dur[a]
            done.add(a)
    T = max(ef.values())
    succ = {a: [b for b in acts if a in pred[b]] for a in acts}
    lf, ls = {}, {}
    done = set()
    while len(done) < len(acts):
        for a in reversed(acts):
            if a in done or any(s not in done for s in succ[a]):
                continue
            lf[a] = min([ls[s] for s in succ[a]], default=T)
            ls[a] = lf[a] - dur[a]
            done.add(a)
    return es, ls, T, succ


def histogram(start, dur, res, T):
    h = [0.0] * T
    for a in start:
        for d in range(start[a], start[a] + dur[a]):
            h[d] += res[a]
    return h


def level(dur, pred, res):
    """Exact levelling inside the float: every combination of whole-day starts between early and late start that
    keeps the logic, ranked by peak, then sum of squares, then total shift, then the start vector in letter order."""
    import itertools
    es, ls, T, succ = cpm(dur, pred)
    acts = sorted(dur)
    best = None
    for starts in itertools.product(*[range(es[a], ls[a] + 1) for a in acts]):
        st = dict(zip(acts, starts))
        if any(st[a] < st[p] + dur[p] for a in acts for p in pred[a]):
            continue
        h = histogram(st, dur, res, T)
        key = (max(h), sum(x * x for x in h), sum(st[a] - es[a] for a in acts), starts)
        if best is None or key < best[0]:
            best = (key, st)
    return es, best[1], T


def fault(V=400, Ssc=250e6, xr_s=10, St=1000e3, uk=5.0, xr_t=6, L=50, r=0.0754, x=0.08, n=2, c=1.05):
    def split(z, xr):
        R = z / math.sqrt(1 + xr * xr)
        return complex(R, R * xr)
    Zs = split(c * V * V / Ssc, xr_s)
    Zt = split(uk / 100 * V * V / St, xr_t)
    Zc = complex(r * L / 1000 / n, x * L / 1000 / n)
    res = {}
    for name, Z in (('tx', Zs + Zt), ('end', Zs + Zt + Zc)):
        Ik = c * V / (math.sqrt(3) * abs(Z))
        kappa = 1.02 + 0.98 * math.exp(-3 * Z.real / Z.imag)
        res[name] = {'Ik': Ik, 'kappa': kappa, 'ip': kappa * math.sqrt(2) * Ik, 'XR': Z.imag / Z.real}
    return res


def motor_start(V=400, Ssc=15e6, xr_s=5, L=80, r=0.193, x=0.08, P=75e3, eff=0.945, pf=0.86, k=7.0, pfst=0.3,
                method='dol', tap=0.65, limit=3.5, lrt=220, load=50):
    flc = P / (math.sqrt(3) * V * eff * pf)
    factor = {'dol': 1.0, 'sd': 1 / 3, 'at': tap * tap, 'soft': limit / k}[method]
    Ist = k * flc
    zm = V / (math.sqrt(3) * Ist)
    Zm = cmath.rect(zm, math.acos(pfst)) / factor
    zsrc = V * V / Ssc
    Rs = zsrc / math.sqrt(1 + xr_s ** 2)
    Zs = complex(Rs, Rs * xr_s)
    Zc = complex(r * L / 1000, x * L / 1000)
    Zt = Zs + Zc + Zm
    I = V / math.sqrt(3) / abs(Zt)
    vb = abs(Zc + Zm) / abs(Zt)
    vm = abs(Zm) / abs(Zt)
    torque_factor = factor if method in ('dol', 'sd', 'at') else factor * factor
    T = lrt * torque_factor * vm * vm
    return {'flc': flc, 'I': I, 'dip_board': (1 - vb) * 100, 'vm': vm * 100, 'T': T, 'margin': T - load}


def transformer(S=1000, P0=1.4, Pcu=10.5, uk=5.0, periods=((8, 750, 0.9), (8, 450, 0.88), (8, 150, 0.85)), price=0.25):
    out_e = loss_e = 0.0
    peak = max(p[1] for p in periods)
    rows = []
    for h, kva, pf in periods:
        xl = kva / S
        P = kva * pf
        loss = P0 + Pcu * xl * xl
        rows.append(P / (P + loss))
        out_e += P * h
        loss_e += loss * h
    hours = sum(p[0] for p in periods)
    R = Pcu / S * 100
    X = math.sqrt(uk * uk - R * R)
    hpk = max(periods, key=lambda p: p[1])
    xl, pf = hpk[1] / S, hpk[2]
    sin = math.sqrt(1 - pf * pf)
    reg = xl * (R * pf + X * sin) + (xl * (X * pf - R * sin)) ** 2 / 200
    loss_day = loss_e + P0 * (24 - hours)  # energised at no load for the rest of the day
    return {'eta': rows, 'allday': out_e / (out_e + loss_day), 'xmax': math.sqrt(P0 / Pcu) * S,
            'loss_kwh_day': loss_day, 'cost_year': loss_day * 365 * price,
            'reg': reg, 'R': R, 'X': X}


def abc_xyz(usage, cost, cv, a=80, b=95, x=25, y=50):
    val = [u * c for u, c in zip(usage, cost)]
    total = sum(val)
    order = sorted(range(len(val)), key=lambda i: (-val[i], i))
    cum, rows = 0.0, []
    for i in order:
        before = cum
        cum += val[i] / total * 100
        abc = 'A' if before < a - 1e-9 else 'B' if before < b - 1e-9 else 'C'
        xyz = 'X' if cv[i] <= x else 'Y' if cv[i] <= y else 'Z'
        rows.append(('ABCDEFGH'[i], val[i], cum, abc + xyz))
    return total, rows


def earned_schedule(pv, at, ev, ac):
    n = len(pv)
    bac = pv[-1]
    c = sum(1 for p in pv if p <= ev + 1e-9)
    if c >= n:
        es = n
    else:
        prev = pv[c - 1] if c > 0 else 0.0
        es = c + (ev - prev) / (pv[c] - prev)
    pv_at = pv[at - 1] if at <= n else bac
    spit = es / at
    return {'ES': es, 'SPIt': spit, 'SVt': es - at, 'IEACt': n / spit, 'SPI': ev / pv_at, 'CPI': ev / ac,
            'EAC': bac / (ev / ac), 'TSPI': (n - es) / (n - at) if n > at else None}


def running(d1=10, t1=55, d2=21.0975, b=1.06, age=40, rest=60, hrmax=0, adj=0, cadence=170):
    t2 = t1 * (d2 / d1) ** b
    hm = hrmax if hrmax > 0 else 208 - 0.7 * age
    hrr = hm - rest
    zones = [(rest + lo * hrr, rest + hi * hrr) for lo, hi in ((0.5, 0.6), (0.6, 0.7), (0.7, 0.8), (0.8, 0.9), (0.9, 1.0))]
    maf = 180 - age + adj
    pace2 = t2 / d2
    stride = (d2 * 1000 / t2) / cadence
    return {'t2': t2, 'pace1': t1 / d1, 'pace2': pace2, 'hm': hm, 'zones': zones, 'maf': maf, 'stride': stride}


if __name__ == '__main__':
    print('pareto', pareto([48, 31, 22, 9, 6, 3, 12, 5], [35, 20, 8, 260, 150, 900, 60, 45]))
    dur = {'A': 2, 'B': 2, 'C': 4, 'D': 2, 'E': 3, 'F': 5, 'G': 2, 'H': 2}
    pred = {'A': [], 'B': ['A'], 'C': ['A'], 'D': ['A'], 'E': ['B'], 'F': ['C'], 'G': ['D', 'E'], 'H': ['F', 'G']}
    res = {'A': 3, 'B': 3, 'C': 3, 'D': 3, 'E': 2, 'F': 3, 'G': 2, 'H': 3}
    es, start, T = level(dur, pred, res)
    h0, h1 = histogram(es, dur, res, T), histogram(start, dur, res, T)
    print('level T', T, 'es', es, 'levelled', start)
    print(' before', h0, max(h0), sum(x * x for x in h0))
    print(' after ', h1, max(h1), sum(x * x for x in h1))
    print('fault', fault())
    for m in ('dol', 'sd', 'at', 'soft'):
        print('motor', m, motor_start(method=m))
    print('transformer', transformer())
    print('abc', abc_xyz([12000, 800, 5000, 20000, 1500, 400, 8000, 2500],
                         [1.5, 120, 2.4, 0.25, 6, 310, 0.25, 1.6], [15, 60, 35, 12, 80, 40, 28, 55]))
    print('es', earned_schedule([50e3, 130e3, 250e3, 400e3, 560e3, 720e3, 870e3, 1000e3, 1110e3, 1200e3], 6, 480e3, 530e3))
    print('run', running())
