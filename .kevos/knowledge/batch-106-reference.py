"""Independent reference values for the KEVOS batch 106 tools.

Written from the published formulas, not from the JavaScript: numpy's eigen-solver for AHP, explicit
recursion for CPM and plain arithmetic elsewhere. Prints JSON consumed when writing the test file and
the formula registry.
"""
import json, math
import numpy as np

out = {}

# ---------------- CPM (hand network)
dur = dict(A=5, B=3, C=8, D=4, E=6, F=2, G=5, H=3)
pred = dict(A=[], B=['A'], C=['A'], D=['B'], E=['C', 'D'], F=['B'], G=['E', 'F'], H=['G'])
def es(a, memo={}):
    if a not in memo: memo[a] = max([es(p) + dur[p] for p in pred[a]], default=0)
    return memo[a]
T = max(es(a) + dur[a] for a in dur)
succ = {a: [b for b in dur if a in pred[b]] for a in dur}
def lf(a, memo={}):
    if a not in memo: memo[a] = min([lf(s) - dur[s] for s in succ[a]], default=T)
    return memo[a]
TF = {a: lf(a) - dur[a] - es(a) for a in dur}
FF = {a: (min([es(s) for s in succ[a]], default=T) - es(a) - dur[a]) for a in dur}
out['cpm'] = dict(T=T, TF=TF, FF=FF, critical=[a for a in dur if TF[a] == 0])

# ---------------- AHP
def ahp(c, scores):
    A = np.eye(4)
    idx = {'c12': (0, 1), 'c13': (0, 2), 'c14': (0, 3), 'c23': (1, 2), 'c24': (1, 3), 'c34': (2, 3)}
    for k, (i, j) in idx.items():
        A[i, j] = c[k]; A[j, i] = 1 / c[k]
    vals, vecs = np.linalg.eig(A)
    i = int(np.argmax(vals.real))
    w = np.abs(vecs[:, i].real); w = w / w.sum()
    lam = vals[i].real
    CI = (lam - 4) / 3
    totals = [float(np.dot(w, s)) for s in scores]
    return dict(w=w.tolist(), lam=lam, CI=CI, CR=CI / 0.9, totals=totals)
scores = [[8, 6, 5, 7], [6, 9, 7, 5], [7, 7, 8, 9]]
out['ahp_default'] = ahp(dict(c12=3, c13=5, c14=7, c23=3, c24=5, c34=3), scores)
out['ahp_consistent'] = ahp(dict(c12=2, c13=4, c14=8, c23=2, c24=4, c34=2), scores)

# ---------------- Voltage drop
def vd(sys, V, I, L, mat, A, T, pf, Xm, lim):
    rho, alpha = (1 / 58, 0.00393) if mat == 'cu' else (0.028264, 0.00403)
    rT = rho * (1 + alpha * (T - 20)); R = rT / A; X = Xm / 1000
    s = math.sqrt(1 - pf * pf); k = math.sqrt(3) if sys == '3ph' else 2
    z = R * pf + X * s
    d = k * I * L * z
    Vl = lim / 100 * V
    avail = Vl / (k * I * L) - X * s
    return dict(R=R, Vd=d, pct=100 * d / V, loss=(3 if sys == '3ph' else 2) * I * I * R * L,
                Lmax=Vl / (k * I * z), Amin=(rT * pf / avail) if avail > 0 else None)
out['vd_default'] = vd('3ph', 400, 32, 60, 'cu', 6, 75, 0.85, 0.1, 5)
out['vd_single'] = vd('1ph', 230, 20, 30, 'cu', 2.5, 75, 1, 0.1, 5)
out['vd_al'] = vd('3ph', 400, 100, 120, 'al', 35, 90, 0.9, 0.08, 4)

# ---------------- Power factor correction
def pfc(P, pf1, pf2, V, f, sys):
    Q1 = P * math.tan(math.acos(pf1)); Q2 = P * math.tan(math.acos(pf2)); Qc = Q1 - Q2
    S1, S2 = P / pf1, P / pf2
    Vc = V if sys in ('delta', '1ph') else V / math.sqrt(3)
    Qper = Qc / 3 if sys in ('delta', 'star') else Qc
    C = Qper * 1000 / (2 * math.pi * f * Vc ** 2) * 1e6
    I = (lambda S: S * 1000 / (math.sqrt(3) * V)) if sys != '1ph' else (lambda S: S * 1000 / V)
    return dict(Q1=Q1, Q2=Q2, Qc=Qc, S1=S1, S2=S2, C=C, I1=I(S1), I2=I(S2), saving=(S1 - S2) * 12)
out['pfc_default'] = pfc(250, 0.78, 0.95, 400, 50, 'delta')
out['pfc_star'] = pfc(250, 0.78, 0.95, 400, 50, 'star')
out['pfc_1ph'] = pfc(5, 0.7, 0.95, 230, 50, '1ph')

# ---------------- Lumen method (hand values)
L, W, H, E, lm, UF, MF = 20, 12, 3, 400, 6000, 0.6, 0.8
out['lumen'] = dict(K=L * W / (H * (L + W)), N=E * L * W / (lm * UF * MF), E35=35 * lm * UF * MF / (L * W), pd=35 * 45 / (L * W))

# ---------------- Cash conversion cycle
rev, cogs, ar, inv, ap = 12e6, 7.8e6, 2.1e6, 1.5e6, 0.9e6
DSO, DIO, DPO = ar / rev * 365, inv / cogs * 365, ap / cogs * 365
rel = rev / 365 * 10 + cogs / 365 * 7 + cogs / 365 * 5
out['ccc'] = dict(DSO=DSO, DIO=DIO, DPO=DPO, CCC=DSO + DIO - DPO, rel=rel, saving=rel * 0.08)

# ---------------- WACC
ke = 4.4 + 1.1 * 6; kd = 7 * 0.7; w = 0.6 * ke + 0.4 * kd
out['wacc'] = dict(ke=ke, kd=kd, wacc=w, hurdle=w + 2, margin=14 - (w + 2))

print(json.dumps(out, indent=1, default=float))
