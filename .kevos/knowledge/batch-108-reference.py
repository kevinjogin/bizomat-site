"""Batch 108 independent reference: Pareto analysis, cost-weighted Pareto, before and after rate test,
ABC classification and the customer whale curve. Written separately from public/tools/calc-handbook108.js;
the expected values in tests/tools-calculators.test.ts come from this script and from hand calculation.

Run: python3 -I .kevos/knowledge/batch-108-reference.py
"""
import math


def pareto(values, cut, other_last=False):
    """Return order (1-based ids), cumulative shares (%) and the size of the vital few."""
    ids = list(range(1, len(values) + 1))
    named = ids[:-1] if other_last else ids
    order = sorted(named, key=lambda i: (-values[i - 1], i))
    if other_last:
        order.append(ids[-1])
    total = sum(values)
    cum, run = [], 0.0
    for i in order:
        run += values[i - 1]
        cum.append(100.0 * run / total)
    k = next(j + 1 for j, c in enumerate(cum) if c >= cut - 1e-9)
    return order, cum, k


def share_at(cum, f):
    x = f * len(cum)
    k = int(math.floor(x + 1e-9))
    at = lambda j: 0.0 if j <= 0 else cum[min(j, len(cum)) - 1]
    return 100.0 if k >= len(cum) else at(k) + (x - k) * (at(k + 1) - at(k))


def rate_test(c1, n1, c2, n2):
    total = c1 + c2
    p = n2 / (n1 + n2)
    z = (c2 - total * p) / math.sqrt(total * p * (1 - p))
    return z, math.erfc(abs(z) / math.sqrt(2))


print('--- pareto-analysis')
order, cum, k = pareto([148, 96, 41, 27, 18, 11, 6, 9], 80, other_last=True)
print('order', order, 'k', k, 'share', cum[k - 1], 'top20', share_at(cum, 0.2))

print('--- cost-weighted-pareto')
counts = [148, 96, 41, 27, 18, 11]
unit = [4, 35, 12, 60, 220, 25]
cost = [c * u for c, u in zip(counts, unit)]
oc, cc, kc = pareto(counts, 80)
ok, ck, kk = pareto(cost, 80)
rank_count = {i: r + 1 for r, i in enumerate(oc)}
rank_cost = {i: r + 1 for r, i in enumerate(ok)}
print('total cost', sum(cost), 'order by count', oc, 'k', kc, 'order by cost', ok, 'k', kk,
      'vital cost', sum(cost[i - 1] for i in ok[:kk]),
      'max shift', max(abs(rank_count[i] - rank_cost[i]) for i in rank_count))

print('--- pareto-before-after')
before = [148, 96, 41, 27, 18, 11]
after = [52, 90, 44, 25, 15, 12]
n1, n2 = 52000, 48000
B, A = sum(before), sum(after)
r1, r2 = 1000 * B / n1, 1000 * A / n2
print('r1', r1, 'r2', r2, 'change', 100 * (r2 - r1) / r1)
print('overall z, p', rate_test(B, n1, A, n2))
print('target z, p', rate_test(before[0], n1, after[0], n2))
print('others z, p', rate_test(B - before[0], n1, A - after[0], n2))

print('--- abc-inventory-classification')
usage = [1200, 400, 5000, 300, 2500, 150, 8000, 600]
price = [85, 210, 6.5, 48, 9, 30, 0.8, 4]
value = [u * p for u, p in zip(usage, price)]
order, cum, ka = pareto(value, 80)
kb = max(ka, next(j + 1 for j, c in enumerate(cum) if c >= 95 - 1e-9))
total = sum(value)
print('total', total, 'A', order[:ka], 'B', order[ka:kb], 'C', order[kb:],
      'A share', 100 * sum(value[i - 1] for i in order[:ka]) / total,
      'B share', 100 * sum(value[i - 1] for i in order[ka:kb]) / total)

print('--- customer-profit-whale-curve')
rev = [420000, 260000, 180000, 150000, 90000, 75000, 120000, 60000]
serve = [330000, 196000, 141000, 124000, 78000, 71000, 129000, 88000]
profit = [r - s for r, s in zip(rev, serve)]
order = sorted(range(1, 9), key=lambda i: (-profit[i - 1], i))
run, running = 0, []
for i in order:
    run += profit[i - 1]
    running.append(run)
peak = max(running)
total = sum(profit)
losers = [i for i in range(1, 9) if profit[i - 1] < 0]
print('total', total, 'peak', peak, 'after', running.index(peak) + 1, 'peak %', 100 * peak / total,
      'losers', losers, 'loss', -sum(profit[i - 1] for i in losers),
      'loser revenue %', 100 * sum(rev[i - 1] for i in losers) / sum(rev))
