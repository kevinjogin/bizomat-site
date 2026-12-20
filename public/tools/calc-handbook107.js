// KEVOS® batch 107: Pareto analysis, resource levelling, prospective fault current, motor starting voltage dip,
// transformer loading and losses, ABC and XYZ inventory classification, earned schedule and running race prediction.
// Standard published relations only; no source tables, ratings or recommended values are reproduced. Impedances,
// losses, limits and factors are entered by the user. Every result is checked against an independent Python
// implementation (.kevos/knowledge/batch-107-reference.py).
(() => {
  const q = (value, unit, digits = 4) => {
    if (value === 0) value = 0; // no negative zero
    const formatted = value !== 0 && Math.abs(value) < 10 ** -digits
      ? fmtPrimary('engineering', value) : num(value, digits);
    return `${formatted}${unit ? ` ${unit}` : ''}`;
  };
  const aud = (x) => `${x < 0 ? '−' : ''}A\u0024${num(Math.round(Math.abs(x)), 0)}`;
  const tbl = (caption, head, rows) => ({ caption, head, rows });
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  /** Minutes as h:mm:ss, rounded to the second. */
  const hms = (min) => {
    const t = Math.round(min * 60), h = Math.floor(t / 3600), mm = Math.floor((t % 3600) / 60), ss = t % 60;
    return `${h}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  };
  /** Minutes per kilometre as m:ss per km. */
  const pace = (mpk) => {
    const t = Math.round(mpk * 60);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} per km`;
  };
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
  /** Rank values largest first (earlier letter on a tie); the vital few are the leading entries whose cumulative
   * share before them is still below the cut-off, so the entry that crosses the cut-off is included. */
  function paretoRank(vals, threshold) {
    const total = sum(vals);
    const order = vals.map((x, i) => i).sort((i, j) => vals[j] - vals[i] || i - j);
    let cum = 0;
    const rows = order.map((i, r) => {
      const before = cum;
      cum += total > 0 ? (vals[i] / total) * 100 : 0;
      return { i, rank: r + 1, share: total > 0 ? (vals[i] / total) * 100 : 0, cum, vital: total > 0 && before < threshold - EPS };
    });
    return { total, rows, byIndex: Object.fromEntries(rows.map((r) => [r.i, r])) };
  }
  /** Network of finish-to-start links from the duration and predecessor fields; error text or the schedule. */
  function network(v) {
    const acts = LETTERS.slice(0, v.n), dur = {}, pred = {}, succ = {};
    for (const a of acts) {
      dur[a] = v[`d${a}`];
      const ps = [...new Set([v[`p${a}1`], v[`p${a}2`]].filter((p) => p !== '-'))];
      for (const p of ps) {
        if (p === a) return { error: `Activity ${a} cannot be its own predecessor.` };
        if (!acts.includes(p)) return { error: `Activity ${a}: predecessor ${p} is not one of the ${v.n} activities in use.` };
      }
      pred[a] = ps; succ[a] = [];
    }
    for (const a of acts) for (const p of pred[a]) succ[p].push(a);
    const indeg = Object.fromEntries(acts.map((a) => [a, pred[a].length])), order = [];
    const ready = acts.filter((a) => indeg[a] === 0);
    while (ready.length) {
      ready.sort();
      const a = ready.shift();
      order.push(a);
      for (const s of succ[a]) if (--indeg[s] === 0) ready.push(s);
    }
    if (order.length < acts.length) return { error: `The predecessors form a loop among activities ${acts.filter((a) => !order.includes(a)).join(', ')}.` };
    const ES = {}, EF = {}, LS = {}, LF = {};
    for (const a of order) { ES[a] = Math.max(0, ...pred[a].map((p) => EF[p])); EF[a] = ES[a] + dur[a]; }
    const T = Math.max(...acts.map((a) => EF[a]));
    for (const a of [...order].reverse()) { LF[a] = Math.min(T, ...succ[a].map((s) => LS[s])); LS[a] = LF[a] - dur[a]; }
    return { acts, dur, pred, succ, order, ES, LS, T };
  }
  const histogram = (acts, start, dur, res, T) => {
    const h = new Array(T).fill(0);
    for (const a of acts) for (let d = start[a]; d < start[a] + dur[a]; d++) h[d] += res[a];
    return h;
  };
  const sumSq = (h) => h.reduce((s, x) => s + x * x, 0);
  /** Complex helpers for impedance work: [re, im]. */
  const cx = { add: (...zs) => zs.reduce((s, z) => [s[0] + z[0], s[1] + z[1]], [0, 0]), abs: (z) => Math.hypot(z[0], z[1]) };
  const fromXR = (z, xr) => { const R = z / Math.sqrt(1 + xr * xr); return [R, R * xr]; };

  const methods = {
    'pareto-analysis': (v) => {
      const cats = LETTERS.slice(0, v.n);
      const cnt = cats.map((c) => v[`c${c}`]), cost = cats.map((c, i) => cnt[i] * v[`k${c}`]);
      const byCount = paretoRank(cnt, v.thr);
      if (byCount.total <= 0) return invalid('Enter at least one occurrence in one category.');
      const byCost = sum(cost) > 0 ? paretoRank(cost, v.thr) : null;
      const vitalC = byCount.rows.filter((r) => r.vital), vitalK = byCost ? byCost.rows.filter((r) => r.vital) : [];
      const shareC = sum(vitalC.map((r) => r.share)), shareK = sum(vitalK.map((r) => r.share));
      const names = (rows) => rows.map((r) => cats[r.i]).join(', ');
      const topC = cats[byCount.rows[0].i], topK = byCost ? cats[byCost.rows[0].i] : null;
      const differs = byCost && topC !== topK, flat = vitalC.length > 0.6 * v.n;
      const rows = byCount.rows.map((r) => {
        const k = byCost ? byCost.byIndex[r.i] : null;
        return [String(r.rank), `Category ${cats[r.i]}`, q(cnt[r.i], '', 0), q(r.share, '%', 1), q(r.cum, '%', 1), r.vital ? 'Yes' : 'No',
          aud(cost[r.i]), k ? q(k.share, '%', 1) : '–', k ? String(k.rank) : '–', k && k.vital ? 'Yes' : 'No'];
      });
      return output({ total: byCount.total, cost: byCost ? byCost.total : 0, nVital: vitalC.length, shareC, nVitalCost: vitalK.length, shareK },
        'Share of occurrences in the vital few (%)', shareC,
        [m('Vital few by occurrences', `${names(vitalC)} (${vitalC.length} of ${v.n} categories, ${q(shareC, '%', 1)} of occurrences)`),
          m('Vital few by cost', byCost ? `${names(vitalK)} (${vitalK.length} of ${v.n} categories, ${q(shareK, '%', 1)} of cost)` : 'No costs entered'),
          m('Total occurrences', q(byCount.total, '', 0)), m('Total cost of the occurrences', byCost ? aud(byCost.total) : aud(0)),
          m('Largest category: by occurrences / by cost', `${topC} / ${topK ?? '–'}`)],
        `Pareto analysis of ${v.n} categories with a ${q(v.thr, '%', 1)} cut-off.`, 'Counts and costs for one period and one definition of each category; categories assumed independent and not double counted.', {
          fmt: 'pct',
          text: differs ? 'COST RANKING DIFFERS' : flat ? 'NO STRONG PARETO EFFECT' : 'CLEAR VITAL FEW',
          tone: differs || flat ? 'warn' : 'good',
          table: tbl('Categories ranked by occurrences, with their cost ranking', ['Rank', 'Category', 'Occurrences', 'Share', 'Cumulative share', 'Vital few (count)', 'Cost', 'Share of cost', 'Cost rank', 'Vital few (cost)'], rows),
          checks: [check('Count and cost agree', differs ? 'warn' : 'pass', differs ? `The most frequent category (${topC}) is not the most costly (${topK}). Decide which matters for this improvement before choosing a project.` : 'The largest category is the same by occurrences and by cost.'),
            check('Strength of the Pareto effect', flat ? 'warn' : 'pass', flat ? `${vitalC.length} of ${v.n} categories are needed to reach the cut-off: the problem is spread out, so look for a common cause or split the categories differently.` : `${vitalC.length} of ${v.n} categories reach the cut-off.`),
            check('Amount of data', byCount.total >= 30 ? 'pass' : 'warn', byCount.total >= 30 ? `${q(byCount.total, '', 0)} occurrences.` : 'Fewer than 30 occurrences: a few more events could change the order.')],
          actions: ['Confirm the vital few with the people who record the data, then analyse the causes of the first category before acting.'],
        });
    },

    'resource-levelling': (v) => {
      const net = network(v);
      if (net.error) return invalid(net.error);
      const { acts, dur, pred, order, ES, LS, T } = net;
      if (T <= 0) return invalid('Give at least one activity a duration of one day or more.');
      if (T > 120) return invalid(`The network lasts ${T} days; this tool levels schedules of up to 120 days. Use weeks as the time unit for longer projects.`);
      const res = Object.fromEntries(acts.map((a) => [a, v[`r${a}`]]));
      // Exact search of whole-day starts between early and late start, in topological order, keeping the logic.
      // Ranking: lowest peak, then smallest sum of squares, then least total shift, then starts in letter order.
      const h = new Array(T).fill(0), start = {}, LIMIT = 2000000;
      let best = null, nodes = 0, capped = false;
      const better = (peak, ss, shift) => {
        if (!best) return true;
        if (peak !== best.peak) return peak < best.peak - EPS;
        if (Math.abs(ss - best.ss) > EPS) return ss < best.ss;
        if (shift !== best.shift) return shift < best.shift;
        for (const a of acts) if (start[a] !== best.start[a]) return start[a] < best.start[a];
        return false;
      };
      const dfs = (k, peak) => {
        if (best && peak > best.peak + EPS) return;
        if (++nodes > LIMIT) { capped = true; return; }
        if (k === order.length) {
          const ss = sumSq(h), shift = sum(acts.map((a) => start[a] - ES[a]));
          if (better(peak, ss, shift)) best = { peak, ss, shift, start: { ...start } };
          return;
        }
        const a = order[k];
        const lo = Math.max(0, ...pred[a].map((p) => start[p] + dur[p]));
        const hi = dur[a] === 0 ? lo : LS[a];
        for (let s = lo; s <= hi && !capped; s++) {
          start[a] = s;
          let pk = peak;
          for (let d = s; d < s + dur[a]; d++) { h[d] += res[a]; if (h[d] > pk) pk = h[d]; }
          dfs(k + 1, pk);
          for (let d = s; d < s + dur[a]; d++) h[d] -= res[a];
        }
      };
      dfs(0, 0);
      const h0 = histogram(acts, ES, dur, res, T), h1 = histogram(acts, best.start, dur, res, T);
      const peak0 = Math.max(...h0), peak1 = Math.max(...h1), ss0 = sumSq(h0), ss1 = sumSq(h1);
      const over0 = h0.filter((x) => x > v.cap + EPS).length, over1 = h1.filter((x) => x > v.cap + EPS).length;
      const total = sum(h0), avg = total / T;
      const moved = acts.filter((a) => best.start[a] !== ES[a]).map((a) => `${a} +${best.start[a] - ES[a]} day${best.start[a] - ES[a] === 1 ? '' : 's'}`);
      const rows = h1.map((x, d) => [`Day ${d + 1}`, q(h0[d], '', 2), q(x, '', 2), acts.filter((a) => best.start[a] <= d && d < best.start[a] + dur[a]).join(', ') || '–', x > v.cap + EPS ? 'Over' : 'Within']);
      const ok = peak1 <= v.cap + EPS;
      return output({ T, peak0, peak1, ss0, ss1, over0, over1, total, avg, nodes },
        'Peak daily resource after levelling (people)', peak1,
        [m('Project duration (unchanged)', q(T, 'days', 0)), m('Peak at early start', q(peak0, 'people', 2)), m('Peak after levelling', q(peak1, 'people', 2)),
          m('Days over the limit: early start / levelled', `${over0} / ${over1}`), m('Activities moved within their float', moved.length ? moved.join(', ') : 'none'),
          m('Average daily resource (no schedule can peak lower)', q(avg, 'people', 2)), m('Sum of squares of daily resource: before / after', `${q(ss0, '', 2)} / ${q(ss1, '', 2)}`)],
        `Resource levelling of ${v.n} activities over ${T} days.`, 'Finish-to-start links, whole-day starts, constant resource on every working day of an activity, no splitting, and the critical path duration kept.', {
          text: ok ? (over0 ? 'LEVELLING MEETS THE LIMIT' : 'WITHIN THE LIMIT AT EARLY START') : 'LIMIT NOT MET WITHIN FLOAT', tone: ok ? 'good' : 'bad',
          table: tbl('Daily resource: early start and levelled schedules', ['Day', 'Early start', 'Levelled', 'Activities working (levelled)', 'Against the limit'], rows),
          checks: [check('Resource limit', ok ? 'pass' : 'fail', ok ? `The levelled peak of ${q(peak1, 'people', 2)} is within the ${q(v.cap, 'people', 2)} available.` : `Even the best schedule inside the float needs ${q(peak1, 'people', 2)} on its busiest day. Add resource, split work or accept a later finish (resource-constrained scheduling).`),
            check('Search', capped ? 'warn' : 'pass', capped ? 'The search stopped at its limit; the schedule shown is the best found, not proven the best.' : `Every feasible combination of starts was examined (${q(nodes, '', 0)} search steps).`),
            check('Float used', moved.length ? 'warn' : 'pass', moved.length ? 'Moved activities have less float left: a delay to them now affects the finish date sooner.' : 'No activity was moved.')],
          actions: ['Agree the moved start dates with the crews and suppliers, and watch the activities that have used their float.'],
        });
    },

    'prospective-fault-current': (v) => {
      const Zs = fromXR((v.c * v.V * v.V) / (v.Ssc * 1e6), v.xrs);
      const Zt = fromXR((v.uk / 100) * (v.V * v.V) / (v.St * 1e3), v.xrt);
      const Zc = [(v.r * v.L) / 1000 / v.np, (v.x * v.L) / 1000 / v.np];
      const at = (Z) => {
        const Ik = (v.c * v.V) / (Math.sqrt(3) * cx.abs(Z)), XR = Z[1] / Z[0];
        const kappa = 1.02 + 0.98 * Math.exp(-3 / XR);
        return { Ik: Ik / 1000, XR, kappa, ip: (kappa * Math.SQRT2 * Ik) / 1000, Z };
      };
      const t = at(cx.add(Zs, Zt)), e = at(cx.add(Zs, Zt, Zc));
      const ok1 = v.b1 >= t.Ik - EPS, ok2 = v.b2 >= e.Ik - EPS;
      const mo = (z) => q(cx.abs(z) * 1000, 'mΩ', 3);
      const row = (name, f, dev, ok) => [name, q(f.Z[0] * 1000, '', 3), q(f.Z[1] * 1000, '', 3), q(cx.abs(f.Z) * 1000, '', 3), q(f.XR, '', 2), q(f.Ik, '', 2), q(f.kappa, '', 3), q(f.ip, '', 2), q(dev, '', 1), ok ? 'Rated' : 'Exceeded'];
      return output({ Ik1: t.Ik, ip1: t.ip, k1: t.kappa, XR1: t.XR, Ik2: e.Ik, ip2: e.ip, k2: e.kappa, XR2: e.XR, Zs: cx.abs(Zs) * 1000, Zt: cx.abs(Zt) * 1000, Zc: cx.abs(Zc) * 1000 },
        'Fault current at the switchboard (kA)', e.Ik,
        [m('Fault current at the transformer terminals', q(t.Ik, 'kA', 2)), m('Peak current at the transformer terminals', q(t.ip, 'kA', 2)), m('Fault current at the switchboard', q(e.Ik, 'kA', 2)), m('Peak current at the switchboard', q(e.ip, 'kA', 2)),
          m('Impedance: upstream / transformer / cable', `${mo(Zs)} / ${mo(Zt)} / ${mo(Zc)}`), m('X/R ratio: transformer terminals / switchboard', `${q(t.XR, '', 2)} / ${q(e.XR, '', 2)}`)],
        'Initial symmetrical three-phase fault current by the impedance method.', 'Balanced three-phase bolted fault; motor contribution, arc resistance and cable heating ignored; impedances and the voltage factor as entered (IEC 60909 method in outline). Single-phase faults need the earth path and are not calculated.', {
          text: ok1 && ok2 ? 'DEVICES RATED FOR THE FAULT' : 'BREAKING CAPACITY EXCEEDED', tone: ok1 && ok2 ? 'good' : 'bad',
          table: tbl('Fault current at each point (resistance, reactance and impedance in mΩ; currents in kA)', ['Location', 'R', 'X', 'Z', 'X/R', 'Fault current', 'Peak factor κ', 'Peak current', 'Device rating', 'Device'], [row('Transformer terminals', t, v.b1, ok1), row('Switchboard', e, v.b2, ok2)]),
          checks: [check('Device at the transformer terminals', ok1 ? 'pass' : 'fail', `${q(t.Ik, 'kA', 2)} against a breaking capacity of ${q(v.b1, 'kA', 1)}.`),
            check('Device at the switchboard', ok2 ? 'pass' : 'fail', `${q(e.Ik, 'kA', 2)} against a breaking capacity of ${q(v.b2, 'kA', 1)}.`),
            check('Peak current and making capacity', 'verify', `Compare the peak currents (${q(t.ip, 'kA', 2)} and ${q(e.ip, 'kA', 2)}) with each device’s making capacity and the switchboard’s rated peak withstand current.`),
            check('Network data', 'verify', 'Ask the network operator for the maximum fault level and X/R at the supply point, and use the transformer test certificate for its impedance.')],
          actions: ['Have a licensed electrical engineer confirm fault levels and protective device ratings to AS/NZS 3000 and the network operator’s rules before purchase.'],
        });
    },

    'motor-starting-voltage-dip': (v) => {
      if (v.method === 'soft' && v.limit > v.k + EPS) return invalid('The soft starter current limit cannot exceed the locked-rotor current: set it at or below the locked-rotor multiple.');
      const flc = (v.P * 1000) / (Math.sqrt(3) * v.V * (v.eff / 100) * v.pf), IstD = v.k * flc;
      const zm = v.V / (Math.sqrt(3) * IstD), phi = Math.acos(v.pfst);
      const zsrc = (v.V * v.V) / (v.Ssc * 1e6);
      const Zs = fromXR(zsrc, v.xrs), Zc = [(v.r * v.L) / 1000, (v.x * v.L) / 1000];
      const one = (method) => {
        const factor = { dol: 1, sd: 1 / 3, at: (v.tap / 100) ** 2, soft: Math.min(v.limit, v.k) / v.k }[method];
        const Zm = [(zm * Math.cos(phi)) / factor, (zm * Math.sin(phi)) / factor];
        const Zt = cx.add(Zs, Zc, Zm);
        const I = v.V / Math.sqrt(3) / cx.abs(Zt);
        const vb = cx.abs(cx.add(Zc, Zm)) / cx.abs(Zt), vm = cx.abs(Zm) / cx.abs(Zt);
        const tf = method === 'soft' ? factor * factor : factor;
        const T = v.lrt * tf * vm * vm;
        return { I, dip: (1 - vb) * 100, vm: vm * 100, T, margin: T - v.load };
      };
      const NAMES = { dol: 'Direct on line', sd: 'Star-delta', at: `Autotransformer at ${q(v.tap, '%', 0)}`, soft: `Soft starter at ${q(v.limit, '×', 2)} full-load current` };
      const all = Object.fromEntries(Object.keys(NAMES).map((k) => [k, one(k)]));
      const r = all[v.method];
      const dipOk = r.dip <= v.dipmax + EPS, vOk = r.vm >= v.vmin - EPS, tOk = r.margin >= 10 - EPS, tPos = r.margin >= -EPS;
      const rows = Object.keys(NAMES).map((k) => [NAMES[k] + (k === v.method ? ' (chosen)' : ''), q(all[k].I, 'A', 0), q(all[k].dip, '%', 2), q(all[k].vm, '%', 1), q(all[k].T, '%', 0), q(all[k].margin, 'points', 1)]);
      const text = !dipOk || !vOk ? 'VOLTAGE DIP TOO LARGE' : !tPos ? 'NOT ENOUGH STARTING TORQUE' : !tOk ? 'STARTS WITH LITTLE TORQUE MARGIN' : 'STARTS WITHIN THE LIMITS';
      return output({ flc, Ist: IstD, I: r.I, dip: r.dip, vm: r.vm, T: r.T, margin: r.margin },
        'Voltage dip at the switchboard (%)', r.dip,
        [m('Full-load current', q(flc, 'A', 1)), m('Starting current drawn', q(r.I, 'A', 0)), m('Voltage dip at the switchboard', q(r.dip, '%', 2)),
          m('Voltage at the motor starter during the start', q(r.vm, '% of nominal', 1)), m('Starting torque', q(r.T, '% of full-load torque', 0)), m('Torque margin over the load', q(r.margin, 'percentage points', 1))],
        `${NAMES[v.method]} start of a ${q(v.P, 'kW', 1)} induction motor.`, 'Stalled motor as a constant impedance at its locked-rotor power factor; supply as a fixed source behind its fault-level impedance; no other load or voltage regulation; torque proportional to the square of voltage (and to the starter’s current reduction). Run-up time is not calculated.', {
          fmt: 'pct', text, tone: text === 'STARTS WITHIN THE LIMITS' ? 'good' : text === 'STARTS WITH LITTLE TORQUE MARGIN' ? 'warn' : 'bad',
          table: tbl('Starting methods compared (current, dip, starter voltage, torque as % of full-load torque)', ['Method', 'Starting current', 'Dip at the switchboard', 'Starter voltage', 'Starting torque', 'Margin over the load'], rows),
          checks: [check('Dip at the switchboard', dipOk ? 'pass' : 'fail', `${q(r.dip, '%', 2)} against an allowed ${q(v.dipmax, '%', 1)}.`),
            check('Motor voltage during the start', vOk ? 'pass' : 'fail', `${q(r.vm, '%', 1)} against a lowest allowed ${q(v.vmin, '%', 0)}.`),
            check('Starting torque', tOk ? 'pass' : tPos ? 'warn' : 'fail', tPos ? `Starting torque ${q(r.T, '%', 0)} against a load of ${q(v.load, '%', 0)} of full-load torque.` : 'The motor cannot break away under this load at the reduced voltage. Choose another starting method or reduce the load at start.'),
            check('Supply operator’s rules', 'verify', 'Network operators limit voltage fluctuation at the point of supply; confirm the allowed dip and starting frequency with yours.')],
          actions: ['Check the motor’s speed–torque curve against the load curve through the whole run-up, not only at standstill.'],
        });
    },

    'transformer-loading-efficiency': (v) => {
      const periods = [1, 2, 3, 4].map((i) => ({ i, h: v[`t${i}`], s: v[`s${i}`], pf: v[`f${i}`] })).filter((p) => p.h > 0);
      const hours = sum(periods.map((p) => p.h));
      if (!periods.length) return invalid('Give at least one load period some hours.');
      if (hours > 24 + EPS) return invalid(`The load periods add up to ${q(hours, 'hours', 2)}; a day has 24.`);
      const R = (v.Pcu / v.S) * 100;
      if (R >= v.uk - EPS) return invalid('The load loss implies a resistance at least equal to the impedance voltage. Check the load loss and the impedance voltage.');
      const X = Math.sqrt(v.uk * v.uk - R * R);
      let outE = 0, lossE = 0;
      const rows = periods.map((p) => {
        const x = p.s / v.S, P = p.s * p.pf, loss = v.P0 + v.Pcu * x * x, eta = P + loss > 0 ? P / (P + loss) : 0;
        outE += P * p.h; lossE += loss * p.h;
        return { ...p, x, P, loss, eta };
      });
      const lossDay = lossE + v.P0 * (24 - hours), allday = outE + lossDay > 0 ? (outE / (outE + lossDay)) * 100 : 0;
      const pk = rows.reduce((a, b) => (b.s > a.s ? b : a)), peak = pk.x * 100;
      const sin = Math.sqrt(1 - pk.pf * pk.pf);
      const reg = pk.x * (R * pk.pf + X * sin) + (pk.x * (X * pk.pf - R * sin)) ** 2 / 200;
      const xmax = Math.sqrt(v.P0 / v.Pcu) * v.S, cost = lossDay * 365 * v.price;
      const text = peak > 100 + EPS ? 'OVERLOADED AT PEAK' : peak > 90 + EPS ? 'HEAVILY LOADED AT PEAK' : 'WITHIN RATING';
      return output({ peak, allday, xmax, lossDay, cost, reg, R, X, ...Object.fromEntries(rows.map((r) => [`eta${r.i}`, r.eta * 100])) },
        'All-day efficiency (%)', allday,
        [m('Peak loading', q(peak, '% of rating', 1)), m('All-day energy efficiency', q(allday, '%', 2)), m('Load of maximum efficiency', `${q(xmax, 'kVA', 0)} (${q((xmax / v.S) * 100, '% of rating', 1)})`),
          m('Loss energy each day', q(lossDay, 'kWh', 1)), m('Cost of losses each year', aud(cost)), m('Voltage regulation at the peak period', q(reg, '%', 2))],
        `Daily loading and losses of a ${q(v.S, 'kVA', 0)} transformer.`, 'Load loss proportional to the square of load at the reference temperature, constant no-load loss whenever energised, lagging loads, and the approximate regulation formula; no harmonic or temperature correction.', {
          fmt: 'pct', text, tone: text === 'WITHIN RATING' ? 'good' : text === 'OVERLOADED AT PEAK' ? 'bad' : 'warn',
          table: tbl('Load periods', ['Period', 'Hours', 'Load', 'Loading', 'Output', 'Losses', 'Efficiency'], rows.map((r) => [String(r.i), q(r.h, 'h', 2), q(r.s, 'kVA', 0), q(r.x * 100, '%', 1), q(r.P, 'kW', 1), q(r.loss, 'kW', 2), q(r.eta * 100, '%', 2)])),
          checks: [check('Peak loading', peak <= 100 + EPS ? (peak > 90 + EPS ? 'warn' : 'pass') : 'fail', `${q(peak, '%', 1)} of the rating at the peak period.`),
            check('Loading against best efficiency', 'verify', `Maximum efficiency occurs at ${q((xmax / v.S) * 100, '%', 1)} load, where load loss equals no-load loss. A transformer that runs mostly near that load wastes least energy.`),
            check('Loss data', 'verify', 'Use the measured losses from the transformer test report; nameplate or catalogue values may be maximums.')],
          actions: ['When comparing transformers to buy, capitalise each one’s losses over its life with the same energy price and load profile.'],
        });
    },

    'abc-xyz-classification': (v) => {
      if (v.b <= v.a + EPS) return invalid('The A and B limit must be larger than the A limit.');
      if (v.y <= v.x + EPS) return invalid('The Y limit must be larger than the X limit.');
      const items = LETTERS.slice(0, v.n);
      const value = items.map((x) => v[`u${x}`] * v[`c${x}`]);
      const total = sum(value);
      if (total <= 0) return invalid('Enter an annual usage and unit cost for at least one item.');
      const order = value.map((x, i) => i).sort((i, j) => value[j] - value[i] || i - j);
      const POLICY = {
        AX: 'Tight control; frequent review; low safety stock; suits kanban or scheduled delivery',
        AY: 'Tight control; frequent review; safety stock from measured demand variation',
        AZ: 'Closest attention; buy to order or hold planned strategic stock; review demand with sales',
        BX: 'Periodic review; standard reorder point',
        BY: 'Periodic review; reorder point with safety stock',
        BZ: 'Review the demand pattern; order to demand or carry more safety stock',
        CX: 'Simple rules; larger, less frequent orders',
        CY: 'Simple rules; two-bin or min–max',
        CZ: 'Stock only on demand, or consider removing from the range',
      };
      let cum = 0;
      const cls = {}, rows = order.map((i, r) => {
        const before = cum;
        cum += (value[i] / total) * 100;
        const a = before < v.a - EPS ? 'A' : before < v.b - EPS ? 'B' : 'C';
        const cv = v[`v${items[i]}`], x = cv <= v.x + EPS ? 'X' : cv <= v.y + EPS ? 'Y' : 'Z';
        cls[items[i]] = a + x;
        return [String(r + 1), `Item ${items[i]}`, aud(value[i]), q((value[i] / total) * 100, '%', 1), q(cum, '%', 1), a, x, a + x, POLICY[a + x]];
      });
      const count = (c) => items.filter((it) => cls[it][0] === c).length;
      const share = (c) => (sum(items.map((it, i) => (cls[it][0] === c ? value[i] : 0))) / total) * 100;
      const nA = count('A'), nB = count('B'), nC = count('C'), nZ = items.filter((it) => cls[it][1] === 'Z').length;
      const az = items.filter((it) => cls[it] === 'AZ');
      return output({ total, nA, nB, nC, shareA: share('A'), shareB: share('B'), shareC: share('C'), nZ },
        'Share of annual usage value in class A (%)', share('A'),
        [m('Total annual usage value', aud(total)), m('Class A', `${nA} item${nA === 1 ? '' : 's'}, ${q(share('A'), '%', 1)} of value`), m('Class B', `${nB} item${nB === 1 ? '' : 's'}, ${q(share('B'), '%', 1)} of value`),
          m('Class C', `${nC} item${nC === 1 ? '' : 's'}, ${q(share('C'), '%', 1)} of value`), m('Items with erratic demand (Z)', String(nZ)), m('Combined classes', items.map((it) => `${it} ${cls[it]}`).join(', '))],
        `ABC and XYZ classification of ${v.n} items.`, 'Annual usage value as usage × unit cost; ABC by cumulative value with the item that crosses each limit kept in the higher class; XYZ by the coefficient of variation of period demand that you enter.', {
          fmt: 'pct', text: `${nA} A, ${nB} B AND ${nC} C ITEMS`, tone: az.length ? 'warn' : 'good',
          table: tbl('Items ranked by annual usage value', ['Rank', 'Item', 'Annual value', 'Share', 'Cumulative share', 'ABC', 'XYZ', 'Class', 'Suggested policy'], rows),
          checks: [check('High value with erratic demand', az.length ? 'warn' : 'pass', az.length ? `${az.join(', ')} ${az.length === 1 ? 'is' : 'are'} AZ: most money and least predictable demand. Plan these with the people who create the demand.` : 'No item is both class A and erratic.'),
            check('Demand variation data', 'verify', 'Work out each coefficient of variation from at least 12 periods of actual demand (standard deviation ÷ mean), in the same period length for every item.'),
            check('Other reasons to control an item', 'verify', 'Classify critical spares, long-lead or safety items by criticality as well; a low-value item can stop a line.')],
          actions: ['Review the classes at least once a year, and whenever prices or demand change markedly.'],
        });
    },

    'earned-schedule-forecast': (v) => {
      const n = v.n, pv = Array.from({ length: n }, (_, i) => v[`pv${i + 1}`]);
      for (let i = 1; i < n; i++) if (pv[i] < pv[i - 1] - EPS) return invalid(`Cumulative planned value cannot fall: period ${i + 1} is below period ${i}.`);
      const bac = pv[n - 1];
      if (bac <= 0) return invalid('The planned value at the last period (the budget at completion) must be above zero.');
      if (v.ev > bac + EPS) return invalid('Earned value cannot exceed the budget at completion.');
      if (v.ev <= 0) return invalid('No value has been earned yet; earned schedule needs some measured progress.');
      const C = pv.filter((p) => p <= v.ev + EPS).length;
      const es = C >= n ? n : C + (v.ev - (C > 0 ? pv[C - 1] : 0)) / (pv[C] - (C > 0 ? pv[C - 1] : 0));
      const pvAt = v.at <= n ? pv[v.at - 1] : bac;
      const spit = es / v.at, svt = es - v.at, ieac = n / spit, late = ieac - n;
      const spi = pvAt > 0 ? v.ev / pvAt : null, cpi = v.ev / v.ac, eac = bac / cpi;
      const tspi = v.at < n ? (n - es) / (n - v.at) : null;
      const ahead = svt >= -EPS;
      const rows = pv.map((p, i) => [`Period ${i + 1}`, aud(p), q((p / bac) * 100, '%', 1), [i + 1 === v.at ? 'Status date' : '', es > i && es <= i + 1 + EPS ? 'Earned schedule falls here' : ''].filter(Boolean).join('; ') || '–']);
      return output({ es, spit, svt, ieac, late, spi, cpi, eac, tspi, bac },
        'Earned schedule (periods)', es,
        [m('Earned schedule', q(es, 'periods', 2)), m('Schedule performance index in time, SPI(t)', q(spit, '', 3)), m('Schedule variance in time, SV(t)', q(svt, 'periods', 2)),
          m('Forecast duration at the current pace, IEAC(t)', `${q(ieac, 'periods', 2)} (${late >= 0 ? `${q(late, 'periods', 2)} late` : `${q(-late, 'periods', 2)} early`})`),
          m('Efficiency needed to finish on time, TSPI(t)', tspi === null ? 'Planned duration has passed' : q(tspi, '', 3)),
          m('Cost-based SPI for comparison', spi === null ? '–' : q(spi, '', 3)), m('Cost performance index and estimate at completion', `${q(cpi, '', 3)}; ${aud(eac)}`)],
        `Earned schedule at period ${v.at} of a ${n}-period plan.`, 'Linear interpolation of the planned value curve between period ends; forecast assumes the schedule efficiency to date continues; work done out of sequence earns value that may not advance the critical path.', {
          text: ahead ? 'ON OR AHEAD OF SCHEDULE' : 'BEHIND SCHEDULE', tone: ahead ? 'good' : 'bad',
          table: tbl('Cumulative planned value', ['Period', 'Planned value', 'Share of budget', 'Note'], rows),
          checks: [check('Schedule position', ahead ? 'pass' : 'fail', ahead ? `Work earned so far was planned to be done by period ${q(es, '', 2)}.` : `The work done so far was planned to be finished by period ${q(es, '', 2)}, ${q(-svt, 'periods', 2)} ago.`),
            check('Recovery effort', tspi === null ? 'warn' : tspi > 1.1 ? 'warn' : 'pass', tspi === null ? 'The planned finish has passed; set a new forecast date.' : tspi > 1.1 ? `The rest of the work must go ${q((tspi - 1) * 100, '%', 0)} faster than planned to finish on time; few projects recover that much without a change.` : 'Finishing on time needs no more than 10% better schedule efficiency than planned.'),
            check('Critical path', 'verify', 'Check that earned value is coming from critical activities; value earned on non-critical work can hide a late critical path.')],
          actions: ['Report SV(t) in periods beside the cost-based indices; it keeps its meaning near the end of the project, where the cost-based SPI drifts back towards 1.'],
        });
    },

    'running-pace-heart-rate': (v) => {
      const t2 = v.t1 * (v.d2 / v.d1) ** v.b;
      const measured = v.hrmax > 0, hm = measured ? v.hrmax : 208 - 0.7 * v.age;
      if (hm <= v.rest + EPS) return invalid(`The maximum heart rate (${q(hm, 'beats a minute', 0)}) must be above the resting heart rate.`);
      const hrr = hm - v.rest;
      const ZONES = [['1 Recovery', 0.5, 0.6], ['2 Easy aerobic', 0.6, 0.7], ['3 Steady', 0.7, 0.8], ['4 Threshold', 0.8, 0.9], ['5 Maximal', 0.9, 1.0]];
      const zones = ZONES.map(([name, lo, hi]) => ({ name, lo, hi, a: v.rest + lo * hrr, b: v.rest + hi * hrr }));
      const maf = 180 - v.age + Number(v.adj), mafPct = ((maf - v.rest) / hrr) * 100;
      const p1 = v.t1 / v.d1, p2 = t2 / v.d2, stride = (v.d2 * 1000) / t2 / v.cad;
      const inRange = v.t1 >= 3.5 - EPS && v.t1 <= 230 + EPS && t2 >= 3.5 - EPS && t2 <= 230 + EPS;
      const ratio = Math.max(v.d2 / v.d1, v.d1 / v.d2);
      return output({ t2, p1, p2, hm, hrr, maf, mafLo: maf - 10, mafPct, stride },
        'Predicted race time (minutes)', t2,
        [m('Predicted time for the target race', hms(t2)), m('Pace: recent race / target race', `${pace(p1)} / ${pace(p2)}`),
          m(`Maximum heart rate (${measured ? 'measured' : 'estimated as 208 − 0.7 × age'})`, q(hm, 'beats a minute', 0)),
          m('180-formula aerobic ceiling and range', `${q(maf, 'beats a minute', 0)} (range ${q(maf - 10, '', 0)} to ${q(maf, '', 0)}, ${q(mafPct, '%', 0)} of heart rate reserve)`),
          m('Stride length needed at the target pace', q(stride, 'm per step', 2))],
        `Race prediction from ${q(v.d1, 'km', 2)} to ${q(v.d2, 'km', 2)}.`, 'Riegel’s endurance relation with your fatigue exponent; equal training for both distances; heart rate zones as fractions of heart rate reserve; general fitness information, not medical advice.', {
          fmt: 'minutes', text: inRange && ratio <= 4.3 ? 'PREDICTION WITHIN THE TESTED RANGE' : 'PREDICTION OUTSIDE THE TESTED RANGE', tone: inRange && ratio <= 4.3 ? 'good' : 'warn',
          table: tbl('Heart rate zones from the heart rate reserve (beats a minute)', ['Zone', 'Share of reserve', 'From', 'To'], zones.map((z) => [z.name, `${q(z.lo * 100, '%', 0)} to ${q(z.hi * 100, '%', 0)}`, q(z.a, '', 0), q(z.b, '', 0)])),
          checks: [check('Range of the formula', inRange ? 'pass' : 'warn', inRange ? 'Both race times lie between 3.5 and 230 minutes, the range the formula was fitted to.' : 'A race time is outside 3.5 to 230 minutes; treat the prediction as a rough guide.'),
            check('Distance ratio', ratio <= 4.3 ? 'pass' : 'warn', ratio <= 4.3 ? 'The two distances are within about four times of each other.' : 'Predicting across more than about four times the distance assumes endurance training you may not have done; expect to be slower.'),
            check('Maximum heart rate', measured ? 'pass' : 'warn', measured ? 'Measured maximum used.' : 'The age formula can be wrong by 10 beats a minute or more for an individual; zones are approximate.'),
            check('Health', 'verify', 'See a doctor before starting hard training if you have a heart, lung or other medical condition, take medicine that affects heart rate, or feel chest pain, faintness or unusual breathlessness.')],
          actions: ['Run most training at an easy, conversational effort and test the prediction with a shorter race before committing to a target pace.'],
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
