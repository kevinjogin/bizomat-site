"""Independent reference implementation for the KEVOS® batch 107 tools, third set.

Written separately from public/tools/calc-handbook107c.js, from the published relations, to check its results.
Run: python3 .kevos/knowledge/batch-107c-reference.py  (standard library only)
"""
import math

G, R_AIR = 9.80665, 287.05


def running_power(m=70, v=12, grade=0, wind=0, ecor=1.0, cda=0.24, T=15, p=1013.25, dist=10):
    rho = p * 100 / (R_AIR * (T + 273.15))
    u, w = v / 3.6, wind / 3.6
    pr = ecor * m * u                                  # kJ/kg/km is J/kg/m
    pa = 0.5 * rho * cda * (u + w) * abs(u + w) * u
    pc = m * G * u * math.sin(math.atan(grade / 100))
    P = pr + pa + pc
    # equivalent flat, still-air speed: Newton's method on ecor*m*x + 0.5*rho*cda*x^3 = P
    x = 3.0
    for _ in range(100):
        x -= (ecor * m * x + 0.5 * rho * cda * x ** 3 - P) / (ecor * m + 1.5 * rho * cda * x ** 2)
    return dict(rho=rho, Pr=pr, Pa=pa, Pc=pc, P=P, wkg=P / m, uFlat=x * 3.6, time=dist / v * 3600)


def critical_power(x1, t1, x2, t2, distance=False):
    (xs, ts), (xl, tl) = sorted([(x1, t1 * 60), (x2, t2 * 60)], key=lambda r: r[1])
    ws, wl = (xs, xl) if distance else (xs * ts, xl * tl)
    # least squares through two points of work against time is the line through them
    cp = (wl - ws) / (tl - ts)
    return dict(CP=cp, Wp=ws - cp * ts)


def interval_target(CP=267, Wp=13.2, n=6, tw=120, tr=120, Pr=150, reserve=10):
    W, keep = Wp * 1000, reserve / 100 * Wp * 1000
    tau = 546 * math.exp(-0.01 * (CP - Pr)) + 316

    def lowest(P):
        w, low = W, W
        for i in range(n):
            w -= (P - CP) * tw
            low = min(low, w)
            if i < n - 1:
                w = W - (W - w) * math.exp(-tr / tau) if Pr < CP else w - (Pr - CP) * tr
        return low
    lo, hi = CP, CP + (W - keep) / tw
    for _ in range(200):
        mid = (lo + hi) / 2
        if lowest(mid) < keep:
            hi = mid
        else:
            lo = mid
    return dict(P=(lo + hi) / 2, tau=tau, Pmax1=CP + (W - keep) / tw)


if __name__ == '__main__':
    print('running power default', running_power())
    print('running power uphill 4 %, 10 km/h headwind', running_power(grade=4, wind=10))
    print('running power 65 kg', running_power(m=65))
    print('critical power default', critical_power(340, 3, 285, 12))
    print('critical speed', critical_power(1000, 3.5, 3000, 12, distance=True))
    print('interval default', interval_target())
    print('interval no reserve, 8 x 60 s, 60 s recovery at 120 W', interval_target(reserve=0, n=8, tw=60, tr=60, Pr=120))
    print('interval, recoveries at 280 W', interval_target(Pr=280), 'standing', interval_target(Pr=0))
    print('interval 10 x 60 s', interval_target(n=10, tw=60, tr=60), '5 x 180 s', interval_target(n=5, tw=180), 'no reserve', interval_target(reserve=0))
