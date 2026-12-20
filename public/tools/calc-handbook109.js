// KEVOS® batch 109: gauge repeatability and reproducibility, customer lifetime value, UPS battery runtime, off-grid
// solar and battery sizing, price elasticity and profit, critical chain buffers, system availability with redundancy
// and strength training loads. Standard published relations only; no source tables or recommended values are
// reproduced beyond the published study constants of the average and range method. Every result is checked against
// an independent Python implementation (.kevos/knowledge/batch-109-reference.py).
(() => {
  const q = (value, unit, digits = 4) => {
    if (value === 0) value = 0; // no negative zero
    const formatted = value !== 0 && Math.abs(value) < 10 ** -digits
      ? fmtPrimary('engineering', value) : num(value, digits);
    return `${formatted}${unit ? ` ${unit}` : ''}`;
  };
  const aud = (x) => `${x < 0 ? '−' : ''}A\u0024${num(Math.round(Math.abs(x)), 0)}`;
  const aud2 = (x) => `${x < 0 ? '−' : ''}A\u0024${new Intl.NumberFormat('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(x))}`;
  const tbl = (caption, head, rows) => ({ caption, head, rows });
  const sum = (a) => a.reduce((s, x) => s + x, 0);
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
    const finite = (x) => typeof x !== 'number' || Number.isFinite(x);
    if (!Number.isFinite(value) || !Object.values(values).every(finite)) {
      return invalid('The calculation is outside the supported numeric range. Review the inputs and units.');
    }
    const { checks = [], actions = [], fmt = 'engineering', ...rest } = extra;
    return result('CALCULATED', 'warn', summary, metrics, limit, {
      primary: primary(label, value, fmt), values,
      checks: [...checks, check('Model and application', 'verify', limit)],
      actions: [...actions, 'Check the method, input sources and limitations below before using this result.'],
      ...rest,
    });
  }
  const EPS = 1e-9;
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  /** Average and range method constants (1/d2*), as published for gauge studies. */
  const K1 = { 2: 0.8862, 3: 0.5908 };
  const K2 = { 2: 0.7071, 3: 0.5231 };
  const K3 = { 2: 0.7071, 3: 0.5231, 4: 0.4467, 5: 0.4030, 6: 0.3742, 7: 0.3534, 8: 0.3375, 9: 0.3249, 10: 0.3146 };
  const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
  /** Availability of a k-out-of-n group of identical, independently repaired units of availability a. */
  const kOfN = (a, k, n) => { let s = 0; for (let j = k; j <= n; j++) s += choose(n, j) * a ** j * (1 - a) ** (n - j); return s; };
  /** Present value of a customer's margin: active in year 1, retained each later year with probability r. */
  const clvSum = (marg, r, d, years) => { let s = 0; for (let t = 1; t <= years; t++) s += (marg * r ** (t - 1)) / (1 + d) ** t; return s; };
  const roundTo = (x, step) => Math.round(x / step + 1e-9) * step;
  /** Hours, or minutes when under six minutes, so small downtimes stay readable. */
  const hrs = (x) => (x < 0.1 ? q(x * 60, 'minutes', 1) : q(x, 'hours', 1));
  /** Wording for the volume change a price change can absorb. */
  const absorb = (be) => (be < 0 ? `volume can fall by up to ${q(-be, '%', 2)}` : `volume must rise by at least ${q(be, '%', 2)}`);

  const methods = {
    'gauge-rr-study': (v) => {
      const k = Number(v.k), r = Number(v.r), n = v.n;
      const ops = LETTERS.slice(0, k);
      const rbar = ops.map((o) => v[`rb${o}`]), xbar = ops.map((o) => v[`xb${o}`]);
      const Rbb = sum(rbar) / k, xdiff = Math.max(...xbar) - Math.min(...xbar);
      const EV = Rbb * K1[r];
      const avSq = (xdiff * K2[k]) ** 2 - (EV * EV) / (n * r);
      const AV = avSq > 0 ? Math.sqrt(avSq) : 0;
      const GRR = Math.hypot(EV, AV), PV = v.rp * K3[n], TV = Math.hypot(GRR, PV);
      if (GRR <= 0) return invalid('Every range and operator average agrees exactly. A gauge study needs readings that vary: check that the gauge resolution is fine enough for the parts.');
      if (PV <= 0) return invalid('Enter the range of the part averages. A gauge study needs parts that differ, chosen to cover the process spread.');
      const pct = (x) => (x / TV) * 100;
      const pGRR = pct(GRR), ndc = Math.floor((1.41 * PV) / GRR + 1e-9);
      const pTol = v.tol > 0 ? (600 * GRR) / v.tol : null;
      const verdict = pGRR <= 10 + EPS ? 'ACCEPTABLE GAUGE' : pGRR <= 30 + EPS ? 'MARGINAL GAUGE' : 'GAUGE NOT ACCEPTABLE';
      const tolCell = (x) => (pTol === null ? '–' : q((600 * x) / v.tol, '%', 1));
      const rows = [['Repeatability (equipment variation, EV)', q(EV, '', 6), q(pct(EV), '%', 1), tolCell(EV)],
        ['Reproducibility (appraiser variation, AV)', q(AV, '', 6), q(pct(AV), '%', 1), tolCell(AV)],
        ['Gauge R&R (GRR)', q(GRR, '', 6), q(pGRR, '%', 1), tolCell(GRR)],
        ['Part variation (PV)', q(PV, '', 6), q(pct(PV), '%', 1), tolCell(PV)],
        ['Total variation (TV)', q(TV, '', 6), '100 %', tolCell(TV)]];
      const main = EV >= AV ? 'repeatability' : 'reproducibility';
      return output({ Rbb, xdiff, EV, AV, GRR, PV, TV, pEV: pct(EV), pAV: pct(AV), pGRR, pPV: pct(PV), ndc, pTol: pTol ?? 0 },
        'Gauge R&R as a share of total variation (%)', pGRR,
        [m('Gauge R&R: share of total variation', q(pGRR, '%', 1)),
          m('Gauge R&R: share of tolerance (6 standard deviations)', pTol === null ? 'No tolerance entered' : q(pTol, '%', 1)),
          m('Number of distinct categories', String(ndc)),
          m('Repeatability / reproducibility (standard deviations)', `${q(EV, '', 6)} / ${q(AV, '', 6)}`),
          m('Larger source of measurement variation', main === 'repeatability' ? 'Repeatability: the gauge, fixture or method within one person' : 'Reproducibility: differences between operators')],
        `Average and range gauge study: ${k} operators, ${n} parts, ${r} trials.`, 'Average and range method with the published constants; normal measurement error, parts chosen to cover the process spread, the same gauge and conditions throughout, and no interaction between operator and part assumed.', {
          fmt: 'pct', text: verdict, tone: verdict === 'ACCEPTABLE GAUGE' && ndc >= 5 ? 'good' : verdict === 'GAUGE NOT ACCEPTABLE' ? 'bad' : 'warn',
          table: tbl('Variance components as standard deviations and shares', ['Source', 'Standard deviation', 'Share of total variation', 'Share of tolerance'], rows),
          checks: [check('Share of total variation', pGRR <= 10 + EPS ? 'pass' : pGRR <= 30 + EPS ? 'warn' : 'fail', `${q(pGRR, '%', 1)}: up to 10 % is generally acceptable, 10 to 30 % may be acceptable for the application and cost, above 30 % needs improvement.`),
            check('Distinct categories', ndc >= 5 ? 'pass' : 'fail', ndc >= 5 ? `${ndc} categories: the gauge can separate the parts into at least five groups.` : `${ndc} categories: fewer than five, so the gauge cannot reliably tell the parts apart for process control.`),
            check('Share of tolerance', pTol === null ? 'verify' : pTol <= 10 + EPS ? 'pass' : pTol <= 30 + EPS ? 'warn' : 'fail', pTol === null ? 'Enter the tolerance to judge the gauge for inspection against the limits.' : `${q(pTol, '%', 1)} of the tolerance is taken by measurement variation.`),
            check('Reproducibility estimate', avSq > 0 ? 'pass' : 'warn', avSq > 0 ? 'The operator averages differ by more than repeatability alone explains.' : 'The operator differences are within repeatability, so AV is set to zero.')],
          actions: [main === 'repeatability' ? 'Look first at the gauge, its fixture, the part location and the measuring method before retraining operators.' : 'Look first at how each operator holds, locates and reads the part; agree one method and train to it.'],
        });
    },

    'customer-lifetime-value': (v) => {
      const marg = v.aov * v.freq * (v.gm / 100), r = v.ret / 100, d = v.disc / 100, N = v.years;
      if (marg <= 0) return invalid('Enter an order value, order frequency and gross margin above zero.');
      const clv = clvSum(marg, r, d, N), clvInf = marg / (1 + d - r), life = 1 / (1 - r);
      const ratio = v.cac > 0 ? clv / v.cac : null, payback = v.cac / (marg / 12);
      let cum = 0, beYear = null;
      const rows = [];
      for (let t = 1; t <= N; t++) {
        const pv = (marg * r ** (t - 1)) / (1 + d) ** t;
        cum += pv;
        if (beYear === null && cum >= v.cac - EPS) beYear = t;
        rows.push([`Year ${t}`, q(r ** (t - 1) * 100, '%', 1), aud2(marg * r ** (t - 1)), aud2(pv), aud2(cum), aud2(cum - v.cac)]);
      }
      // Retention that gives the target value to cost ratio within the horizon (bisection; value rises with retention).
      let need = null;
      if (v.cac > 0) {
        const goal = v.target * v.cac;
        if (clvSum(marg, 0, d, N) >= goal) need = 0;
        else if (clvSum(marg, 0.999, d, N) >= goal) {
          let lo = 0, hi = 0.999;
          for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (clvSum(marg, mid, d, N) >= goal) hi = mid; else lo = mid; }
          need = hi * 100;
        }
      }
      const text = ratio === null ? 'NO ACQUISITION COST ENTERED' : ratio >= v.target - EPS ? 'CUSTOMERS PAY BACK WELL' : ratio >= 1 ? 'THIN RETURN ON ACQUISITION' : 'ACQUISITION COSTS MORE THAN VALUE';
      return output({ marg, clv, clvInf, life, ratio: ratio ?? 0, payback, beYear: beYear ?? 0, need: need ?? -1 },
        'Customer lifetime value over the horizon (AUD)', clv,
        [m('Gross margin from one active customer a year', aud2(marg)),
          m(`Lifetime value over ${N} year${N === 1 ? '' : 's'} (discounted)`, aud2(clv)),
          m('Lifetime value with no horizon (discounted)', aud2(clvInf)),
          m('Lifetime value to acquisition cost', ratio === null ? 'No acquisition cost entered' : `${q(ratio, '', 2)} to 1`),
          m('Simple payback of the acquisition cost', v.cac > 0 ? q(payback, 'months', 1) : 'No acquisition cost entered'),
          m('Expected customer life', q(life, 'years', 2)),
          m(`Retention needed for ${q(v.target, '', 1)} to 1`, v.cac <= 0 ? 'No acquisition cost entered' : need === null ? 'Not reachable within the horizon' : q(need, '%', 1))],
        `Customer worth ${aud2(marg)} a year in margin, ${q(v.ret, '%', 1)} retention, ${q(v.disc, '%', 1)} discount rate.`, 'Average customer with a constant margin and a constant retention rate; margin received at the end of each year and the customer active in year 1; acquisition cost spent at the start.', {
          fmt: 'money', text, tone: text === 'CUSTOMERS PAY BACK WELL' ? 'good' : text === 'ACQUISITION COSTS MORE THAN VALUE' ? 'bad' : 'warn',
          table: tbl('Year by year value of one acquired customer', ['Year', 'Share still a customer', 'Expected margin', 'Present value', 'Cumulative present value', 'Cumulative after acquisition cost'], rows),
          checks: [check('Value against acquisition cost', ratio === null ? 'verify' : ratio >= v.target - EPS ? 'pass' : ratio >= 1 ? 'warn' : 'fail', ratio === null ? 'Enter what it costs to win one customer to judge the return.' : `Each customer returns ${q(ratio, '', 2)} times what it cost to win them.`),
            check('Payback within the horizon', v.cac <= 0 ? 'pass' : beYear === null ? 'fail' : 'pass', v.cac <= 0 ? 'No acquisition cost to recover.' : beYear === null ? 'The discounted margin does not recover the acquisition cost within the horizon.' : `The discounted margin recovers the acquisition cost in year ${beYear}.`),
            check('Horizon', clv >= 0.95 * clvInf ? 'pass' : 'warn', clv >= 0.95 * clvInf ? 'The horizon captures at least 95 % of the value with no horizon.' : `The horizon captures ${q((clv / clvInf) * 100, '%', 0)} of the value with no horizon; later years still matter.`),
            check('Retention data', 'verify', 'Measure retention on whole cohorts of customers acquired in the same period; an average across all customers overstates it when long-standing customers dominate.')],
          actions: [ratio !== null && ratio < v.target ? 'Test which lever moves the ratio most: retention, order frequency, margin or a cheaper acquisition channel.' : 'Use the value as a ceiling on what to spend winning a customer, and track retention by cohort.'],
        });
    },

    'ups-battery-runtime': (v) => {
      const f = (v.dod / 100) * (v.age / 100) * (v.temp / 100);
      const I = (v.p * 1000) / ((v.eff / 100) * v.v), Is = I / v.strings;
      const th = v.h * (v.c / (Is * v.h)) ** v.k * f, tmin = th * 60;
      const tLin = (v.c * f) / Is * 60;
      const treqH = v.treq / 60;
      const cReq = Is * v.h * (treqH / (v.h * f)) ** (1 / v.k);
      const sNeed = Math.max(1, Math.ceil((I * v.h / v.c) * (treqH / (v.h * f)) ** (1 / v.k) - 1e-9));
      const rate = Is / v.c, energy = (v.v * v.c * v.strings * f) / 1000;
      const ok = tmin >= v.treq - EPS, extrap = th < 1 || th > v.h;
      return output({ I, Is, th, tmin, tLin, cReq, sNeed, rate, energy },
        'Runtime at this load (minutes)', tmin,
        [m('Battery current: total / per string', `${q(I, 'A', 1)} / ${q(Is, 'A', 1)}`),
          m('Runtime with Peukert’s law and the derating factors', q(tmin, 'minutes', 1)),
          m('Runtime if capacity did not fall with current', q(tLin, 'minutes', 1)),
          m('Capacity per string needed for the required autonomy', q(cReq, 'Ah', 1)),
          m('Parallel strings needed for the required autonomy', `${sNeed} (${v.strings} installed)`),
          m('Usable energy after derating', q(energy, 'kWh', 2))],
        `UPS battery runtime for ${q(v.p, 'kW', 2)} through a ${q(v.eff, '%', 1)} efficient inverter from ${v.strings} string${v.strings === 1 ? '' : 's'} at ${q(v.v, 'V', 1)}.`, 'Peukert’s law with your exponent and rated capacity, constant power drawn at the nominal battery voltage, and capacity scaled by the usable share, end-of-life and temperature factors; a preliminary estimate, not a replacement for the manufacturer’s constant-power discharge tables.', {
          fmt: 'minutes', text: ok ? 'AUTONOMY MET' : 'AUTONOMY SHORT', tone: ok ? 'good' : 'bad',
          checks: [check('Required autonomy', ok ? 'pass' : 'fail', ok ? `${q(tmin, 'minutes', 1)} meets the required ${q(v.treq, 'minutes', 0)}.` : `${q(tmin, 'minutes', 1)} is short of the required ${q(v.treq, 'minutes', 0)}; ${sNeed} strings would be needed.`),
            check('Range of Peukert’s law', extrap ? 'warn' : 'pass', extrap ? `The discharge lasts ${q(th, 'h', 2)}, outside 1 hour to the ${q(v.h, 'h', 1)} rated time; at UPS rates use the manufacturer’s constant-power (watts per cell) table to confirm.` : 'The discharge time lies between 1 hour and the rated time.'),
            check('Discharge rate', rate <= 1 + EPS ? 'pass' : 'warn', `Each string discharges at ${q(rate, 'C', 2)} (current divided by rated capacity). ${rate <= 1 + EPS ? '' : 'Above 1 C, check the battery’s maximum discharge current and terminal voltage drop.'}`.trim()),
            check('End-of-life factor', v.age <= 80 + EPS ? 'pass' : 'warn', v.age <= 80 + EPS ? 'Capacity is taken at or below 80 % of rated, the usual end-of-life point for stationary batteries.' : 'Sizing above 80 % of rated capacity leaves no margin for ageing; the autonomy will fall short late in the battery’s life.')],
          actions: ['Confirm the runtime with the battery maker’s constant-power table at the final voltage of the UPS, and test it when the system is commissioned.'],
        });
    },

    'off-grid-solar-sizing': (v) => {
      const series = v.vsys / v.vu;
      if (Math.abs(series - Math.round(series)) > 1e-6) return invalid(`The system voltage (${q(v.vsys, 'V', 2)}) must be a whole number of battery units (${q(v.vu, 'V', 2)} each) in series.`);
      const nS = Math.round(series);
      const edc = v.e / (v.inv / 100), earr = edc / (v.beff / 100);
      const pkw = earr / (v.psh * (v.der / 100)), panels = Math.ceil((pkw * 1000) / v.wp - 1e-9);
      const kwp = (panels * v.wp) / 1000, yieldDay = kwp * v.psh * (v.der / 100), margin = (yieldDay / earr - 1) * 100;
      const wh = (edc * 1000 * v.days) / (v.dod / 100), ah = wh / v.vsys;
      const strings = Math.ceil(ah / v.ahu - 1e-9), units = nS * strings;
      const instAh = strings * v.ahu, instKwh = (v.vsys * instAh) / 1000;
      const autonomy = (instKwh * 1000 * (v.dod / 100)) / (edc * 1000), cycle = (edc / instKwh) * 100;
      const chargeA = (kwp * 1000) / v.vsys, cRate = chargeA / instAh;
      return output({ edc, earr, pkw, panels, kwp, yieldDay, margin, wh, ah, nS, strings, units, instAh, instKwh, autonomy, cycle, chargeA, cRate },
        'Array size needed (kWp)', pkw,
        [m('Array size needed / installed', `${q(pkw, 'kWp', 3)} / ${q(kwp, 'kWp', 3)} (${panels} panels)`),
          m('Daily energy the array must deliver', q(earr, 'kWh', 2)),
          m('Daily yield in the design month and margin', `${q(yieldDay, 'kWh', 2)} (${margin >= 0 ? '+' : ''}${q(margin, '%', 1)})`),
          m('Battery capacity needed', `${q(wh / 1000, 'kWh', 2)} (${q(ah, 'Ah', 0)} at ${q(v.vsys, 'V', 1)})`),
          m('Battery bank', `${units} units: ${nS} in series × ${strings} parallel string${strings === 1 ? '' : 's'}, ${q(instAh, 'Ah', 0)}, ${q(instKwh, 'kWh', 2)}`),
          m('Days of autonomy installed', q(autonomy, 'days', 2))],
        `Stand-alone solar system for ${q(v.e, 'kWh', 2)} a day with ${q(v.psh, 'peak sun hours', 2)} in the design month.`, 'Daily energy balance for the design month with one overall derating factor, all energy passing through the battery, and battery capacity for the days of autonomy at the maximum depth of discharge; preliminary sizing, to be confirmed against AS/NZS 4509.2 and the equipment data by a qualified designer.', {
          text: margin >= -EPS ? 'ARRAY AND BATTERY SIZED' : 'CHECK THE ARRAY', tone: margin >= -EPS && autonomy >= v.days - EPS ? 'good' : 'warn',
          table: tbl('Daily energy balance and battery bank', ['Item', 'Value'], [
            ['AC energy used a day', q(v.e, 'kWh', 2)], ['DC energy after the inverter loss', q(edc, 'kWh', 2)], ['Energy the array must deliver (battery loss included)', q(earr, 'kWh', 2)],
            ['Array power needed', q(pkw, 'kWp', 3)], ['Panels installed', `${panels} × ${q(v.wp, 'W', 0)}`], ['Battery energy for the autonomy', q(wh / 1000, 'kWh', 2)],
            ['Units in series × parallel strings', `${nS} × ${strings}`], ['Charging current at full array output', q(chargeA, 'A', 1)]]),
          checks: [check('Array margin', margin >= -EPS ? (margin < 10 ? 'warn' : 'pass') : 'fail', margin >= -EPS ? `The installed array gives ${q(margin, '%', 1)} more than needed in the design month${margin < 10 ? '; under 10 % leaves little room for a poor month or load growth' : ''}.` : 'The installed array gives less than the daily need.'),
            check('Daily cycling', cycle <= 30 + EPS ? 'pass' : 'warn', `An average day uses ${q(cycle, '%', 1)} of the installed battery. ${cycle <= 30 + EPS ? '' : 'Deep daily cycling shortens battery life; check the cycle life at this depth.'}`.trim()),
            check('Charge rate', cRate <= 0.5 + EPS ? 'pass' : 'warn', `Full array output charges at ${q(cRate, 'C', 2)}; check it against the battery’s maximum charge current and the charge controller rating.`),
            check('Design month', 'verify', 'Use peak sun hours for the worst month you need to cover, on the panel tilt and orientation, from Bureau of Meteorology solar exposure data or a design tool.')],
          actions: ['Add a generator or a larger array if the worst month or the days of autonomy cannot be met economically.'],
        });
    },

    'price-elasticity-profit': (v) => {
      const lin = v.model === 'linear';
      const b = -v.e * v.q0 / v.p0, a = v.q0 + b * v.p0;
      const Q = (P) => (lin ? Math.max(0, a - b * P) : v.q0 * (P / v.p0) ** v.e);
      const profit = (P) => (P - v.c) * Q(P) - v.f;
      const p1 = v.p0 * (1 + v.dp / 100), q1 = Q(p1);
      const pr0 = profit(v.p0), pr1 = profit(p1), dPr = pr1 - pr0;
      const cm0 = ((v.p0 - v.c) / v.p0) * 100;
      const beQ = cm0 + v.dp > EPS ? (-v.dp / (cm0 + v.dp)) * 100 : null;
      const predQ = (q1 / v.q0 - 1) * 100;
      let pOpt = null;
      if (lin) pOpt = Math.max(v.c, (a / b + v.c) / 2);
      else if (v.e < -1 - EPS) pOpt = (v.c * v.e) / (1 + v.e);
      const prOpt = pOpt === null ? null : profit(pOpt);
      const rows = [-20, -15, -10, -5, 0, 5, 10, 15, 20].map((s) => {
        const P = v.p0 * (1 + s / 100);
        return [`${s > 0 ? '+' : ''}${s} %`, aud2(P), q(Q(P), 'units', 0), aud(P * Q(P)), aud(profit(P))];
      });
      if (pOpt !== null) rows.push(['Best price in the model', aud2(pOpt), q(Q(pOpt), 'units', 0), aud(pOpt * Q(pOpt)), aud(prOpt)]);
      const text = Math.abs(dPr) < 0.005 ? 'PROFIT UNCHANGED' : dPr > 0 ? 'PRICE CHANGE RAISES PROFIT' : 'PRICE CHANGE LOWERS PROFIT';
      return output({ a: lin ? a : 0, b: lin ? b : 0, p1, q1, pr0, pr1, dPr, cm0, beQ: beQ ?? 0, predQ, pOpt: pOpt ?? 0, prOpt: prOpt ?? 0 },
        'Change in profit from the proposed price (AUD per period)', dPr,
        [m('Proposed price and volume', `${aud2(p1)}, ${q(q1, 'units', 0)} a period`),
          m('Profit a period: now / at the proposed price', `${aud(pr0)} / ${aud(pr1)}`),
          m('Break-even volume change for the new price', beQ === null ? 'Not defined: the price would not cover the variable cost' : `${beQ >= 0 ? '+' : '−'}${q(Math.abs(beQ), '%', 2)} (${absorb(beQ)})`),
          m('Volume change predicted by the elasticity', `${predQ >= 0 ? '+' : '−'}${q(Math.abs(predQ), '%', 2)}`),
          m('Most profitable price in the model', pOpt === null ? 'None: demand is inelastic, so the model has no profit peak' : `${aud2(pOpt)} (profit ${aud(prOpt)} a period)`)],
        `${lin ? 'Straight-line' : 'Constant-elasticity'} demand through ${q(v.q0, 'units', 0)} at ${aud2(v.p0)} with elasticity −${q(-v.e, '', 2)}.`, 'Demand curve fitted through the current price and volume with your elasticity, variable cost constant per unit, fixed cost unchanged and competitors not reacting; the further the price moves from today’s, the less reliable the result.', {
          fmt: 'money', text, tone: text === 'PRICE CHANGE LOWERS PROFIT' ? 'bad' : text === 'PRICE CHANGE RAISES PROFIT' ? 'good' : 'warn',
          table: tbl('Volume, revenue and profit for a range of prices', ['Price change', 'Price', 'Volume', 'Revenue', 'Profit'], rows),
          checks: [check('Break-even volume test', beQ === null ? 'fail' : predQ >= beQ - EPS ? 'pass' : 'warn', beQ === null ? 'At the new price the contribution per unit is not positive.' : `To keep the same contribution, ${absorb(beQ)}; the elasticity predicts ${predQ >= 0 ? 'a rise' : 'a fall'} of ${q(Math.abs(predQ), '%', 2)}.`),
            check('Size of the move', Math.abs(v.dp) <= 10 + EPS ? 'pass' : 'warn', Math.abs(v.dp) <= 10 + EPS ? 'The change is within 10 % of today’s price, where a measured elasticity is most reliable.' : 'A change of more than 10 % takes the demand curve well beyond what the elasticity was measured on; test it before relying on it.'),
            check('Contribution margin', v.p0 > v.c ? 'pass' : 'fail', v.p0 > v.c ? `Today’s price leaves ${q(cm0, '%', 1)} of each sale as contribution.` : 'Today’s price does not cover the variable cost.'),
            check('Elasticity source', 'verify', 'Estimate the elasticity from your own price tests or sales history at different prices; published averages for an industry can be far from a single product’s demand.')],
          actions: ['Trial the price on part of the market or for a limited time and measure the volume change before changing it everywhere.'],
        });
    },

    'critical-chain-buffers': (v) => {
      const acts = LETTERS.slice(0, v.n);
      for (const t of acts) {
        if (v[`a${t}`] <= 0) return invalid(`Task ${t}: enter an aggressive duration above zero.`);
        if (v[`a${t}`] > v[`s${t}`] + EPS) return invalid(`Task ${t}: the aggressive duration cannot be longer than the safe duration.`);
      }
      const S = sum(acts.map((t) => v[`s${t}`])), A = sum(acts.map((t) => v[`a${t}`]));
      const removed = S - A, cp = removed / 2, rse = Math.sqrt(sum(acts.map((t) => (v[`s${t}`] - v[`a${t}`]) ** 2)));
      const buffer = v.method === 'rse' ? rse : cp, plan = A + buffer, margin = v.deadline - plan;
      const used = buffer > 0 ? (v.used / buffer) * 100 : (v.used > 0 ? Infinity : 0);
      if (buffer <= 0 && v.used > 0) return invalid('The safe and aggressive durations are equal, so there is no buffer to consume.');
      const zone = used <= 100 / 3 + EPS ? 'GREEN' : used <= 200 / 3 + EPS ? 'YELLOW' : 'RED';
      const burn = v.prog > 0 ? used / v.prog : null;
      const rows = acts.map((t) => [`Task ${t}`, q(v[`s${t}`], 'days', 1), q(v[`a${t}`], 'days', 1), q(v[`s${t}`] - v[`a${t}`], 'days', 1), q((v[`s${t}`] - v[`a${t}`]) ** 2, '', 2)]);
      rows.push(['Total', q(S, 'days', 1), q(A, 'days', 1), q(removed, 'days', 1), q(removed > 0 ? rse ** 2 : 0, '', 2)]);
      return output({ S, A, removed, cp, rse, buffer, plan, margin, used, burn: burn ?? 0 },
        'Project buffer (days)', buffer,
        [m('Critical chain at aggressive durations', q(A, 'days', 1)),
          m('Project buffer: root square / cut and paste', `${q(rse, 'days', 2)} / ${q(cp, 'days', 2)}`),
          m('Planned duration with the buffer', `${q(plan, 'days', 2)} (sum of safe durations ${q(S, 'days', 1)})`),
          m('Margin to the deadline', `${margin >= 0 ? '' : '−'}${q(Math.abs(margin), 'days', 2)}`),
          m('Buffer consumed and chain complete', `${q(used, '%', 1)} of the buffer, ${q(v.prog, '%', 1)} of the chain (${zone.toLowerCase()} zone)`),
          m('Buffer burn ratio', burn === null ? 'Not defined until the chain has progress' : q(burn, '', 2))],
        `Critical chain of ${v.n} tasks with a ${v.method === 'rse' ? 'root square' : 'cut and paste'} project buffer.`, 'Each task’s safe and aggressive durations from the people doing the work, tasks on the chain in sequence with resource conflicts already removed, and independent task uncertainty for the root square method; buffer zones by thirds.', {
          text: `BUFFER IN THE ${zone} ZONE`, tone: zone === 'GREEN' ? 'good' : zone === 'YELLOW' ? 'warn' : 'bad',
          table: tbl('Safety removed from each task', ['Task', 'Safe duration', 'Aggressive duration', 'Safety removed', 'Safety squared'], rows),
          checks: [check('Deadline', margin >= -EPS ? 'pass' : 'fail', margin >= -EPS ? `The planned duration leaves ${q(margin, 'days', 2)} before the deadline.` : `The planned duration is ${q(-margin, 'days', 2)} past the deadline: cut scope, add resources to the chain or agree a new date.`),
            check('Buffer consumption', zone === 'GREEN' ? 'pass' : zone === 'YELLOW' ? 'warn' : 'fail', zone === 'GREEN' ? 'Less than a third of the buffer is used: no action.' : zone === 'YELLOW' ? 'Between a third and two thirds of the buffer is used: plan a recovery action now.' : 'More than two thirds of the buffer is used: carry out the recovery plan.'),
            check('Burn against progress', burn === null ? 'verify' : burn <= 1 + EPS ? 'pass' : 'warn', burn === null ? 'Record chain progress to compare it with buffer use.' : burn <= 1 + EPS ? 'The buffer is being used no faster than the chain is completed.' : 'The buffer is being used faster than the chain is completed; at this rate it runs out before the end.'),
            check('Chain length', v.n >= 5 ? 'pass' : 'warn', v.n >= 5 ? 'Five or more tasks: pooling the safety is effective.' : 'With few tasks the root square buffer gives little saving; consider the cut and paste buffer.')],
          actions: ['Report the buffer used against chain completed every week, and act on the zone rather than on individual task dates.'],
        });
    },

    'system-availability-redundancy': (v) => {
      const subs = LETTERS.slice(0, v.n), res = [];
      for (const s of subs) {
        const mtbf = v[`f${s}`], mttr = v[`r${s}`], n = v[`u${s}`], k = v[`k${s}`];
        if (k > n) return invalid(`Subsystem ${s}: the units needed (${k}) cannot exceed the units installed (${n}).`);
        const a = mtbf / (mtbf + mttr);
        res.push({ s, a, n, k, A: kOfN(a, k, n), Abare: a ** k, plus: kOfN(a, k, n + 1) });
      }
      const sys = res.reduce((p, x) => p * x.A, 1), bare = res.reduce((p, x) => p * x.Abare, 1);
      const down = (1 - sys) * v.hours, nines = sys < 1 ? -Math.log10(1 - sys) : Infinity;
      const weak = res.reduce((w, x) => (x.A < w.A ? x : w), res[0]);
      const improved = (sys / weak.A) * weak.plus, ok = sys * 100 >= v.target - EPS;
      return output({ sys: sys * 100, bare: bare * 100, down, nines: Number.isFinite(nines) ? nines : 99, improved: improved * 100 },
        'System availability (%)', sys * 100,
        [m('System availability', q(sys * 100, '%', 4)),
          m('Expected downtime a year', hrs(down)),
          m('Availability with no redundancy (only the units needed)', q(bare * 100, '%', 4)),
          m('Weakest subsystem', `${weak.s} (${q(weak.A * 100, '%', 4)}, ${weak.k} of ${weak.n})`),
          m(`With one more unit in subsystem ${weak.s}`, q(improved * 100, '%', 4))],
        `${v.n} subsystem${v.n === 1 ? '' : 's'} in series, each a k-out-of-n group of repairable units.`, 'Steady-state availability MTBF ÷ (MTBF + MTTR) for each unit, independent failures and repairs (a repairer for every failed unit), identical units within a subsystem and perfect switching; common-cause failures and planned shutdowns are not included.', {
          fmt: 'pct', text: ok ? 'TARGET AVAILABILITY MET' : 'BELOW TARGET AVAILABILITY', tone: ok ? 'good' : 'bad',
          table: tbl('Availability of each subsystem', ['Subsystem', 'Unit availability', 'Units needed of installed', 'Subsystem availability', 'Downtime a year if alone'], res.map((x) => [x.s, q(x.a * 100, '%', 4), `${x.k} of ${x.n}`, q(x.A * 100, '%', 4), hrs((1 - x.A) * v.hours)])),
          checks: [check('Target', ok ? 'pass' : 'fail', ok ? `${q(sys * 100, '%', 4)} meets the ${q(v.target, '%', 4)} target.` : `${q(sys * 100, '%', 4)} is below the ${q(v.target, '%', 4)} target; improve subsystem ${weak.s} first.`),
            check('Value of redundancy', sys > bare + EPS ? 'pass' : 'verify', sys > bare + EPS ? `Redundancy cuts expected downtime from ${hrs((1 - bare) * v.hours)} to ${hrs(down)} a year.` : 'No subsystem has spare units, so the system is only as available as its units in series.'),
            check('Independence of failures', 'verify', 'Redundant units sharing a power supply, control signal, operator or environment can fail together; a common-cause failure removes much of the benefit calculated here.'),
            check('Repair resources', 'verify', 'The model assumes each failed unit is repaired at once; one fitter shared by several units gives lower availability.')],
          actions: [`Look at subsystem ${weak.s} first: a shorter repair time, a more reliable unit or one more unit each raise its availability.`],
        });
    },

    'strength-training-load': (v) => {
      const rf = v.reps + v.rir, rt = v.tr + v.trir;
      if (rf > 15) return invalid('Reps completed plus reps in reserve is more than 15; maximum estimates from such long sets are unreliable. Use a heavier set of 15 or fewer.');
      if (rt > 15) return invalid('Target reps plus target reps in reserve is more than 15; choose a heavier target of 15 or fewer.');
      const ep1 = rf === 1 ? v.w : v.w * (1 + rf / 30), br1 = (v.w * 36) / (37 - rf);
      const epPct = (r) => (r === 1 ? 1 : 1 / (1 + r / 30)), brPct = (r) => (37 - r) / 36;
      const loadE = ep1 * epPct(rt), loadB = br1 * brPct(rt);
      const one = v.formula === 'epley' ? ep1 : v.formula === 'brzycki' ? br1 : (ep1 + br1) / 2;
      const raw = v.formula === 'epley' ? loadE : v.formula === 'brzycki' ? loadB : (loadE + loadB) / 2;
      const load = Math.max(v.inc, roundTo(raw, v.inc)), pct1 = (load / one) * 100;
      const weekly = v.sets * v.sess, volume = v.sets * v.tr * load * v.sess;
      const next = Math.max(v.inc, roundTo(load * (1 + v.prog / 100), v.inc));
      const pctFor = (r) => (v.formula === 'epley' ? epPct(r) : v.formula === 'brzycki' ? brPct(r) : (epPct(r) + brPct(r)) / 2);
      const rows = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15].map((r) => [String(r), q(pctFor(r) * 100, '%', 1), q(one * pctFor(r), 'kg', 1)]);
      const volTone = weekly < 10 ? 'warn' : weekly <= 20 ? 'pass' : 'warn';
      return output({ ep1, br1, one, raw, load, pct1, weekly, volume, next, rf, rt },
        'Training load for the target sets (kg)', load,
        [m('Estimated one-repetition maximum', `${q(one, 'kg', 1)} (Epley ${q(ep1, 'kg', 1)}, Brzycki ${q(br1, 'kg', 1)})`),
          m('Load for the target sets, rounded to the step', `${q(load, 'kg', 2)} (${q(pct1, '%', 1)} of the estimated maximum)`),
          m('Hard sets a week for this muscle group', String(weekly)),
          m('Weekly volume load (sets × reps × load)', q(volume, 'kg', 0)),
          m('Next step up in load', q(next, 'kg', 2))],
        `Estimate from ${q(v.w, 'kg', 2)} for ${v.reps} reps with ${v.rir} in reserve; target ${v.tr} reps with ${v.trir} in reserve.`, 'Epley and Brzycki repetition relations for sets of 15 or fewer reps to failure, honest reps-in-reserve ratings and good technique; general fitness information, not medical advice or an individual programme.', {
          text: 'LOADS SET FROM YOUR ESTIMATED MAXIMUM', tone: 'good',
          table: tbl('Share of the estimated maximum for reps to failure', ['Reps to failure', 'Share of maximum', 'Load'], rows),
          checks: [check('Estimate accuracy', rf <= 10 ? 'pass' : 'warn', rf <= 10 ? `${rf} reps to failure: within the range where the formulas agree closely.` : `${rf} reps to failure: the formulas diverge above about 10 reps, so treat the maximum as rough.`),
            check('Weekly sets', volTone, weekly < 10 ? `${weekly} hard sets a week: below the 10 or more that studies link with the largest muscle growth, and fine for beginners, strength focus or maintenance.` : weekly <= 20 ? `${weekly} hard sets a week: within the range most studies of muscle growth use.` : `${weekly} hard sets a week: above 20, recovery often limits progress; increase only if you are recovering well between sessions.`),
            check('Reps in reserve', v.trir >= 1 ? 'pass' : 'warn', v.trir >= 1 ? 'Stopping one or more reps short of failure keeps technique and recovery in hand.' : 'Training every set to failure raises fatigue and injury risk; keep it for the last set or single-joint exercises.'),
            check('Health', 'verify', 'See a doctor before starting if you have a heart, lung, joint or other medical condition, are pregnant, or feel chest pain, dizziness or sharp joint pain while training. Learn new lifts with a qualified coach.')],
          actions: ['Use the load as a starting point: adjust it in the session so the last rep of each set matches your target reps in reserve.'],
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
