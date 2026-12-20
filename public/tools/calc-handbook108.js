// KEVOS® batch 108: Pareto analysis and the ranking tools that grow from it: the Pareto table with its vital few,
// the cost-weighted Pareto, before and after comparison with a rate test, ABC inventory classification and the
// customer profitability whale curve. Standard published relations only; every count, cost and cut-off is entered
// by the user.
(() => {
  const q = (value, unit, digits = 4) => {
    if (value === 0) value = 0; // no negative zero
    const formatted = value !== 0 && Math.abs(value) < 10 ** -digits
      ? fmtPrimary('engineering', value) : num(value, digits);
    return `${formatted}${unit ? ` ${unit}` : ''}`;
  };
  const aud = (x) => `${x < 0 ? '−' : ''}A\u0024${num(Math.round(Math.abs(x)), 0)}`;
  const tbl = (caption, head, rows) => ({ caption, head, rows });
  /** A unit price: whole dollars as they are, otherwise to the cent. */
  const price = (x) => (Number.isInteger(x) ? aud(x)
    : `A\u0024${new Intl.NumberFormat('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x)}`);
  function invalid(message) {
    return result('CHECK INPUTS', 'bad', message,
      [m('Calculation', 'Not evaluated'), m('Next step', 'Correct the inputs')],
      'No calculated value is reported until the input conditions are met.', {
        checks: [check('Input validity', 'fail', message)],
        actions: ['Correct the reported condition and analyse again.'],
      });
  }
  function read(tool) {
    const values = {};
    for (const f of tool.fields) {
      if (f.type === 'heading') continue;
      const override = window.WORKOS_OVERRIDE;
      const raw = override && Object.prototype.hasOwnProperty.call(override, f.key)
        ? override[f.key] : document.querySelector(`[name="${f.key}"]`)?.value;
      if (f.type === 'select') {
        if (!f.options.some((o) => o[0] === String(raw))) return { error: `${f.label}: choose a listed option.` };
        values[f.key] = String(raw);
      } else {
        const v = Number(raw);
        if (raw == null || String(raw).trim() === '' || !Number.isFinite(v)) return { error: `${f.label}: enter a finite number.` };
        if (v < f.min || v > f.max) return { error: `${f.label}: enter a value from ${f.min} to ${f.max}${f.unit ? ` ${f.unit}` : ''}.` };
        if (f.integer && !Number.isInteger(v)) return { error: `${f.label}: enter a whole number.` };
        values[f.key] = v;
      }
    }
    return { values };
  }
  /** Result with the model check always last. extra may set text, tone, checks, actions and table. */
  function output(values, label, value, metrics, summary, limit, extra = {}) {
    const finite = (x) => x === null || typeof x !== 'number' || Number.isFinite(x);
    if (!Number.isFinite(value) || !Object.values(values).every(finite)) {
      return invalid('The calculation is outside the supported numeric range. Review the inputs and units.');
    }
    const { checks = [], actions = [], ...rest } = extra;
    return result('CALCULATED', 'warn', summary, metrics, limit, {
      primary: primary(label, value, 'engineering'), values,
      checks: [...checks, check('Model and application', 'verify', limit)],
      actions: [...actions, 'Check the method, input sources and limitations below before using this result.'],
      ...rest,
    });
  }
  const EPS = 1e-9;
  const range = (n) => Array.from({ length: n }, (_, k) => k + 1);
  /** Largest first; equal values keep the order in which they were entered. */
  const byValue = (list, key) => [...list].sort((x, y) => (y[key] - x[key]) || (x.i - y.i));
  /** Running total and cumulative share (%) of an ordered list. */
  function cumulate(ordered, key, total) {
    let run = 0;
    return ordered.map((x) => { run += x[key]; return { ...x, cum: run, cumPct: 100 * run / total, pct: 100 * x[key] / total }; });
  }
  /** Smallest number of leading entries whose cumulative share reaches the cut-off (%). */
  const reach = (rows, cut) => rows.findIndex((x) => x.cumPct >= cut - EPS) + 1;
  /** Share of the total carried by the leading fraction `f` of the entries, read off the cumulative curve. */
  function shareAt(rows, f) {
    const x = f * rows.length, k = Math.floor(x + EPS);
    const at = (j) => (j <= 0 ? 0 : rows[Math.min(j, rows.length) - 1].cumPct);
    return k >= rows.length ? 100 : at(k) + (x - k) * (at(k + 1) - at(k));
  }
  /** Complementary error function, Chebyshev fit with fractional error below 1.2e-7 everywhere. */
  function erfc(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806
      + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  /**
   * Two Poisson counts c1 in exposure n1 and c2 in exposure n2. Given the total, c2 is binomial with p = n2 / (n1 + n2)
   * when the rates are equal; z is its normal approximation and p the two-sided p-value. Null when there are no events.
   */
  function rateTest(c1, n1, c2, n2) {
    const C = c1 + c2, p = n2 / (n1 + n2), varC = C * p * (1 - p);
    if (C === 0) return { z: null, p: null, varC: 0 };
    const z = (c2 - C * p) / Math.sqrt(varC);
    return { z, p: erfc(Math.abs(z) / Math.SQRT2), varC };
  }
  const Z_TWO_SIDED = { 90: 1.6448536269514722, 95: 1.959963984540054, 99: 2.5758293035489004 };
  const zText = (t) => (t.z === null ? 'no events' : `z = ${q(t.z, '', 3)}, p = ${t.p < 0.0001 ? 'below 0.0001' : q(t.p, '', 4)}`);

  const methods = {
    'pareto-analysis': (v) => {
      const items = range(v.n).map((i) => ({ i, x: v[`c${i}`], other: v.other === 'yes' && i === v.n }));
      const total = items.reduce((t, a) => t + a.x, 0);
      if (total <= 0) return invalid('Enter at least one count or amount above zero.');
      const named = byValue(items.filter((a) => !a.other), 'x'), other = items.filter((a) => a.other);
      const rows = cumulate([...named, ...other], 'x', total);
      const k = reach(rows, v.cut), vital = rows.slice(0, k), share = rows[k - 1].cumPct;
      const catShare = 100 * k / v.n, top20 = shareAt(rows, 0.2), clear = k / v.n <= 0.5 + EPS;
      const name = (a) => (a.other ? 'Other' : `Category ${a.i}`);
      const o = other[0], oPct = o ? 100 * o.x / total : 0, otherInVital = vital.some((a) => a.other);
      const table = rows.map((a, j) => [String(j + 1), name(a), q(a.x, '', 4), q(a.pct, '%', 2), q(a.cumPct, '%', 2), j < k ? 'Vital few' : 'Useful many']);
      const checks = [check('Concentration', clear ? 'pass' : 'warn', clear
        ? `${k} of ${v.n} categories (${q(catShare, '%', 1)}) carry ${q(share, '%', 2)} of the total.`
        : `${k} of ${v.n} categories are needed to reach ${q(v.cut, '%', 0)}: the problem is spread out. Try another way of grouping the data (by machine, shift, supplier or cause) before choosing a target.`)];
      if (o) {
        checks.push(check('Size of the Other category', oPct > 10 + EPS || otherInVital ? 'warn' : 'pass', oPct > 10 + EPS || otherInVital
          ? `Other holds ${q(oPct, '%', 1)} of the total${otherInVital ? ' and is part of the vital few' : ''}: split it into named categories before acting.`
          : `Other holds ${q(oPct, '%', 1)} of the total and is kept last.`));
      }
      checks.push(check('Amount of data', total < 50 ? 'warn' : 'pass', total < 50
        ? 'If these are counts, fewer than 50 events can reorder the smaller categories: collect more before deciding.'
        : `Total of ${q(total, '', 4)} in the period.`));
      return output({ total, k, share, catShare, top20, topPct: rows[0].pct, otherPct: oPct }, 'Share of the total in the vital few (%)', share,
        [m('Total', q(total, '', 4)), m('Largest category', `${name(rows[0])}, ${q(rows[0].pct, '%', 2)} of the total`), m('Vital few', `${vital.map(name).join(', ')}: ${q(share, '%', 2)} of the total`), m('Share of categories in the vital few', `${k} of ${v.n} (${q(catShare, '%', 1)})`), m('Share carried by the leading 20 % of categories', q(top20, '%', 2)), m('Pareto order', rows.map(name).join(', '))],
        `Pareto analysis of ${v.n} categories with a cut-off of ${q(v.cut, '%', 0)}.`, 'One period, one unit of measure for every category; categories that do not overlap; the 80/20 split is a pattern to look for, not a law.', {
          text: clear ? 'CLEAR VITAL FEW' : 'NO CLEAR VITAL FEW', tone: clear ? 'good' : 'warn',
          table: tbl(`Pareto table: largest first${o ? ', Other last' : ''}`, ['Rank', 'Category', 'Count or amount', 'Share', 'Cumulative share', 'Group'], table),
          checks,
          actions: [`Find the causes of ${name(rows[0])} first, then repeat the count after the change to show the effect.`],
        });
    },

    'cost-weighted-pareto': (v) => {
      const items = range(v.n).map((i) => ({ i, count: v[`k${i}`], unit: v[`u${i}`], cost: v[`k${i}`] * v[`u${i}`] }));
      const totalCount = items.reduce((t, a) => t + a.count, 0), totalCost = items.reduce((t, a) => t + a.cost, 0);
      if (totalCount <= 0 || totalCost <= 0) return invalid('Enter counts and costs that give a total count and a total cost above zero.');
      const byCount = cumulate(byValue(items, 'count'), 'count', totalCount), byCost = cumulate(byValue(items, 'cost'), 'cost', totalCost);
      const kCount = reach(byCount, v.cut), kCost = reach(byCost, v.cut);
      const vitalCount = byCount.slice(0, kCount).map((a) => a.i), vitalCost = byCost.slice(0, kCost).map((a) => a.i);
      const rankCount = {}, rankCost = {};
      byCount.forEach((a, j) => { rankCount[a.i] = j + 1; });
      byCost.forEach((a, j) => { rankCost[a.i] = j + 1; });
      const maxShift = Math.max(...items.map((a) => Math.abs(rankCount[a.i] - rankCost[a.i])));
      const vitalCostValue = byCost[kCost - 1].cum, same = byCount[0].i === byCost[0].i
        && vitalCount.length === vitalCost.length && vitalCount.every((i) => vitalCost.includes(i));
      const missed = vitalCost.filter((i) => !vitalCount.includes(i));
      const list = (ids) => ids.map((i) => `Category ${i}`).join(', ').replace(/, (?=[^,]*$)/, ' and ');
      const rows = byCost.map((a) => [`Category ${a.i}`, q(a.count, '', 4), price(a.unit), aud(a.cost), q(a.pct, '%', 2), q(a.cumPct, '%', 2), String(rankCount[a.i]), String(rankCost[a.i])]);
      return output({ totalCount, totalCost, kCount, kCost, vitalCostValue, maxShift, topCount: byCount[0].i, topCost: byCost[0].i }, 'Cost of the vital few by cost (A$)', vitalCostValue,
        [m('Total cost of the period', aud(totalCost)), m('Largest by count', `Category ${byCount[0].i}, ${q(byCount[0].pct, '%', 1)} of occurrences`), m('Largest by cost', `Category ${byCost[0].i}, ${q(byCost[0].pct, '%', 1)} of cost`), m('Vital few by count', list(vitalCount)), m('Vital few by cost', `${list(vitalCost)}: ${aud(vitalCostValue)} (${q(byCost[kCost - 1].cumPct, '%', 1)})`), m('Largest change in rank', `${maxShift} place${maxShift === 1 ? '' : 's'}`)],
        `Pareto of ${v.n} categories by count and by cost with a cut-off of ${q(v.cut, '%', 0)}.`, 'Cost per occurrence is an average for each category; costs counted once, on one basis, for the same period as the counts.', {
          text: same ? 'COUNT AND COST AGREE' : 'COST CHANGES THE PRIORITY', tone: same ? 'good' : 'warn',
          table: tbl('Categories in order of cost', ['Category', 'Occurrences', 'Cost per occurrence', 'Cost', 'Share of cost', 'Cumulative share of cost', 'Rank by count', 'Rank by cost'], rows),
          checks: [check('Agreement between the two orders', same ? 'pass' : 'warn', same
            ? 'The largest category and the vital few are the same by count and by cost.'
            : `${missed.length ? `${list(missed)} ${missed.length === 1 ? 'is' : 'are'} in the vital few by cost but not by count. ` : ''}Choose targets by cost, or by severity where safety is involved, not by frequency alone.`),
          check('Cost per occurrence', 'verify', 'Include scrap, rework labour, delays, freight and claims for each category, and use the same costing basis for all of them.')],
          actions: [`Start with Category ${byCost[0].i}, the largest cost, and confirm its cost per occurrence with finance before committing resources.`],
        });
    },

    'pareto-before-after': (v) => {
      const items = range(v.n).map((i) => ({ i, b: v[`b${i}`], a: v[`a${i}`] }));
      if (Number(v.target) > v.n) return invalid('The category targeted by the improvement must be one of the categories analysed.');
      const B = items.reduce((t, x) => t + x.b, 0), A = items.reduce((t, x) => t + x.a, 0);
      if (B + A === 0) return invalid('Enter at least one count in either period.');
      const per = (c, n) => 1000 * c / n, zc = Z_TWO_SIDED[v.level], t = Number(v.target);
      const r1 = per(B, v.n1), r2 = per(A, v.n2), change = B > 0 ? 100 * (r2 - r1) / r1 : null;
      const all = rateTest(B, v.n1, A, v.n2), tg = items[t - 1], tt = rateTest(tg.b, v.n1, tg.a, v.n2);
      const ob = B - tg.b, oa = A - tg.a, ot = rateTest(ob, v.n1, oa, v.n2);
      const down = all.z !== null && all.z <= -zc, up = all.z !== null && all.z >= zc;
      const shifted = ot.z !== null && ot.z >= zc, targetDown = tt.z !== null && tt.z <= -zc;
      const chg = (b, a) => (b > 0 ? q(100 * (per(a, v.n2) - per(b, v.n1)) / per(b, v.n1), '%', 1) : a > 0 ? 'new' : 'none');
      const rows = byValue(items, 'b').map((x) => { const s = rateTest(x.b, v.n1, x.a, v.n2); return [`Category ${x.i}${x.i === t ? ' (target)' : ''}`, q(x.b, '', 0), q(per(x.b, v.n1), '', 3), q(x.a, '', 0), q(per(x.a, v.n2), '', 3), chg(x.b, x.a), s.z === null ? 'no events' : q(s.z, '', 2)]; });
      const small = [all, tt].some((s) => s.z !== null && s.varC < 5);
      const text = down ? 'IMPROVEMENT CONFIRMED' : up ? 'RATE INCREASED' : 'NO CONFIRMED CHANGE';
      const tone = down ? (shifted ? 'warn' : 'good') : up ? 'bad' : 'warn';
      return output({ r1, r2, change, z: all.z, p: all.p, zT: tt.z, zO: ot.z }, 'Change in the overall rate (%)', change === null ? 0 : change,
        [m('Rate before', `${q(r1, '', 3)} per 1,000 units`), m('Rate after', `${q(r2, '', 3)} per 1,000 units`), m('Change in the overall rate', change === null ? 'no events before' : q(change, '%', 1)), m('Overall change test', zText(all)), m(`Targeted category ${t}`, `${chg(tg.b, tg.a)} (${zText(tt)})`), m('All other categories together', `${chg(ob, oa)} (${zText(ot)})`)],
        `Before and after Pareto of ${v.n} categories at ${v.level} % confidence.`, 'Counts of events per unit produced; each period stable within itself; units comparable between the periods; normal approximation to the conditional binomial test.', {
          text, tone,
          table: tbl('Categories in the order of the first Pareto, rates per 1,000 units', ['Category', 'Before', 'Rate before', 'After', 'Rate after', 'Change in rate', 'z'], rows),
          checks: [check('Overall rate', down ? 'pass' : up ? 'fail' : 'warn', down
            ? `The rate fell from ${q(r1, '', 3)} to ${q(r2, '', 3)} per 1,000 units; ${zText(all)}, beyond ±${q(zc, '', 3)}.`
            : up ? `The rate rose; ${zText(all)}.` : `The change is within what chance alone could give (${zText(all)}, limit ±${q(zc, '', 3)}): keep counting before claiming a result.`),
          check('Targeted category', targetDown ? 'pass' : 'warn', targetDown ? `Category ${t} fell beyond chance (${zText(tt)}).` : tt.z !== null && tt.z >= zc ? `Category ${t} rose beyond chance (${zText(tt)}): check that the change was made as intended.` : `Category ${t} has not fallen beyond chance (${zText(tt)}).`),
          check('Problem moved elsewhere', shifted ? 'warn' : 'pass', shifted ? `The other categories rose beyond chance (${zText(ot)}): the change may have moved the problem rather than removed it.` : `The other categories did not rise beyond chance (${zText(ot)}).`),
          check('Enough events for the test', small ? 'warn' : 'pass', small ? 'Fewer than about 20 events in a test: the normal approximation is rough; use an exact binomial test.' : 'Enough events for the normal approximation.')],
          actions: ['Keep the new method in place and repeat the count over another period to show the result holds.'],
        });
    },

    'abc-inventory-classification': (v) => {
      if (v.bCut <= v.aCut + EPS) return invalid('The class B cut-off must be higher than the class A cut-off.');
      const items = range(v.n).map((i) => ({ i, qty: v[`q${i}`], price: v[`p${i}`], value: v[`q${i}`] * v[`p${i}`] }));
      const total = items.reduce((t, a) => t + a.value, 0);
      if (total <= 0) return invalid('Enter usage and unit costs that give a total annual value above zero.');
      const rows = cumulate(byValue(items, 'value'), 'value', total);
      const kA = reach(rows, v.aCut), kB = Math.max(kA, reach(rows, v.bCut));
      const cls = (j) => (j < kA ? 'A' : j < kB ? 'B' : 'C');
      const sum = (c) => rows.filter((_, j) => cls(j) === c);
      const [a, b, c] = ['A', 'B', 'C'].map(sum), val = (g) => g.reduce((t, x) => t + x.value, 0);
      const aPct = 100 * val(a) / total, bPct = 100 * val(b) / total, cPct = 100 * val(c) / total, aItems = 100 * a.length / v.n;
      const clear = a.length / v.n <= 0.5 + EPS, ids = (g) => (g.length ? g.map((x) => `Item ${x.i}`).join(', ') : 'none');
      const table = rows.map((x, j) => [`Item ${x.i}`, q(x.qty, '', 4), price(x.price), aud(x.value), q(x.pct, '%', 2), q(x.cumPct, '%', 2), cls(j)]);
      return output({ total, kA, nB: b.length, nC: c.length, aPct, bPct, cPct, aItems }, 'Share of annual value in class A (%)', aPct,
        [m('Total annual usage value', aud(total)), m('Class A', `${ids(a)}: ${a.length} of ${v.n} items, ${q(aPct, '%', 2)} of value`), m('Class B', `${ids(b)}: ${b.length} items, ${q(bPct, '%', 2)} of value`), m('Class C', `${ids(c)}: ${c.length} items, ${q(cPct, '%', 2)} of value`), m('Share of items in class A', q(aItems, '%', 1))],
        `ABC classification of ${v.n} items by annual usage value at ${q(v.aCut, '%', 0)} and ${q(v.bCut, '%', 1)}.`, 'Annual usage value only; usage and unit cost for the same year; criticality, lead time and shelf life are not considered.', {
          text: clear ? 'CLEAR ABC SPLIT' : 'WEAK CONCENTRATION', tone: clear ? 'good' : 'warn',
          table: tbl('Items in order of annual usage value', ['Item', 'Annual usage', 'Unit cost', 'Annual value', 'Share of value', 'Cumulative share', 'Class'], table),
          checks: [check('Concentration of value', clear ? 'pass' : 'warn', clear
            ? `Class A holds ${q(aPct, '%', 1)} of the value in ${q(aItems, '%', 1)} of the items.`
            : `Class A needs ${q(aItems, '%', 1)} of the items: value is spread out, so ABC alone gives little focus.`),
          check('Critical items', 'verify', 'Move any item whose shortage would stop production or breach safety into the tightest control, whatever its class.')],
          actions: ['Review class A items often with tight reorder control, class B periodically and class C with simple rules such as two-bin.'],
        });
    },

    'customer-profit-whale-curve': (v) => {
      const items = range(v.n).map((i) => ({ i, rev: v[`r${i}`], cost: v[`s${i}`], profit: v[`r${i}`] - v[`s${i}`] }));
      const total = items.reduce((t, a) => t + a.profit, 0), revenue = items.reduce((t, a) => t + a.rev, 0);
      const ordered = byValue(items, 'profit');
      let run = 0;
      const rows = ordered.map((a) => { run += a.profit; return { ...a, cum: run }; });
      const peak = Math.max(...rows.map((a) => a.cum)), kPeak = rows.findIndex((a) => a.cum === peak) + 1;
      const losers = items.filter((a) => a.profit < 0), loss = -losers.reduce((t, a) => t + a.profit, 0);
      const loserRev = losers.reduce((t, a) => t + a.rev, 0), positive = total > 0;
      const peakPct = positive ? 100 * peak / total : null, loserRevPct = revenue > 0 ? 100 * loserRev / revenue : 0;
      const top2 = positive ? 100 * rows.slice(0, Math.min(2, v.n)).reduce((t, a) => t + a.profit, 0) / total : null;
      const text = !positive ? 'NO PROFIT OVERALL' : losers.length ? 'LOSS-MAKING CUSTOMERS FOUND' : 'EVERY CUSTOMER PROFITABLE';
      const tone = !positive ? 'bad' : losers.length ? 'warn' : 'good';
      const table = rows.map((a, j) => [String(j + 1), `Customer ${a.i}`, aud(a.rev), aud(a.cost), aud(a.profit), a.rev > 0 ? q(100 * a.profit / a.rev, '%', 1) : 'n/a', aud(a.cum), positive ? q(100 * a.cum / total, '%', 1) : 'n/a']);
      return output({ total, revenue, peak, kPeak, peakPct, losers: losers.length, loss, loserRevPct, top2 }, 'Peak cumulative profit (A$)', peak,
        [m('Total profit', aud(total)), m('Peak of the whale curve', `${aud(peak)} after ${kPeak} customer${kPeak === 1 ? '' : 's'}${positive ? ` (${q(peakPct, '%', 1)} of total profit)` : ''}`), m('Loss-making customers', losers.length ? `${losers.map((a) => `Customer ${a.i}`).join(', ')}: ${aud(loss)} lost on ${q(loserRevPct, '%', 1)} of revenue` : 'none'), m('Profit from the two most profitable customers', positive ? q(top2, '%', 1) : 'not defined while total profit is not positive'), m('Total revenue', aud(revenue))],
        `Customer profitability of ${v.n} customers, ranked by profit.`, 'One year of revenue and of the full cost to serve each customer; costs traced by activity, not spread in proportion to revenue.', {
          text, tone,
          table: tbl('Customers ranked by profit: the whale curve', ['Rank', 'Customer', 'Revenue', 'Cost to serve', 'Profit', 'Margin', 'Cumulative profit', 'Cumulative share of total profit'], table),
          checks: [check('Loss-making customers', losers.length ? 'warn' : 'pass', losers.length
            ? `${losers.length} customer${losers.length === 1 ? '' : 's'} lose ${aud(loss)} a year; profit peaks at ${aud(peak)} before them.`
            : 'Every customer contributes a profit.'),
          check('Overall profit', positive ? 'pass' : 'fail', positive ? `Total profit ${aud(total)}.` : 'Total profit is zero or negative, so shares of total profit are not defined.'),
          check('Cost to serve', 'verify', 'Include product cost and the costs each customer causes (orders, deliveries, returns, support, credit) traced by driver; overheads spread by revenue hide the loss-makers.')],
          actions: [losers.length ? 'For each loss-making customer, test price, minimum order, delivery terms and service level before considering ending the relationship.' : 'Protect the most profitable customers and check the cost to serve again after any change in terms.'],
        });
    },
  };
  window.GOCORE_CALC_PARTS = window.GOCORE_CALC_PARTS || [];
  window.GOCORE_CALC_PARTS.push((id) => {
    if (!Object.prototype.hasOwnProperty.call(methods, id)) return;
    const tool = window.GOCORE_TOOLS.find((t) => t.id === id);
    const inputs = read(tool);
    return inputs.error ? invalid(inputs.error) : methods[id](inputs.values, id);
  });
})();
