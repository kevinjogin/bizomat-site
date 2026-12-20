// KEVOS® batch 106: critical path, pairwise-weighted decisions, FMEA, voltage drop, power factor correction,
// lumen method lighting, cash conversion cycle and cost of capital. Standard published relations only; no source
// tables, ratings or recommended values are reproduced. Factors, limits and properties are entered by the user,
// except the conductor resistivities and temperature coefficients at 20 °C, which are physical constants.
(() => {
  const q = (value, unit, digits = 4) => {
    if (value === 0) value = 0; // no negative zero
    const formatted = value !== 0 && Math.abs(value) < 10 ** -digits
      ? fmtPrimary('engineering', value) : num(value, digits);
    return `${formatted}${unit ? ` ${unit}` : ''}`;
  };
  const aud = (x) => `${x < 0 ? '−' : ''}A\u0024${num(Math.round(Math.abs(x)), 0)}`;
  const tbl = (caption, head, rows) => ({ caption, head, rows });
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
    const { checks = [], actions = [], ...rest } = extra;
    return result('CALCULATED', 'warn', summary, metrics, limit, {
      primary: primary(label, value, 'engineering'), values,
      checks: [...checks, check('Model and application', 'verify', limit)],
      actions: [...actions, 'Check the method, input sources and limitations below before using this result.'],
      ...rest,
    });
  }
  const EPS = 1e-9;
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const fraction = (s) => { const [a, b] = s.split('/').map(Number); return b ? a / b : a; };
  // Conductor resistivity (Ω·mm²/m) and temperature coefficient (1/K) at 20 °C: annealed copper at 100 % IACS
  // (1/58) and hard-drawn aluminium at 61 % IACS.
  const CONDUCTOR = { cu: { rho: 1 / 58, alpha: 0.00393, name: 'copper' }, al: { rho: 0.028264, alpha: 0.00403, name: 'aluminium' } };

  const methods = {
    'cpm-network-schedule': (v) => {
      const acts = LETTERS.slice(0, v.n), dur = {}, pred = {}, succ = {};
      for (const a of acts) {
        dur[a] = v[`d${a}`];
        const ps = [...new Set([v[`p${a}1`], v[`p${a}2`]].filter((p) => p !== '-'))];
        for (const p of ps) {
          if (p === a) return invalid(`Activity ${a} cannot be its own predecessor.`);
          if (!acts.includes(p)) return invalid(`Activity ${a}: predecessor ${p} is not one of the ${v.n} activities in use.`);
        }
        pred[a] = ps; succ[a] = [];
      }
      for (const a of acts) for (const p of pred[a]) succ[p].push(a);
      // Topological order (Kahn's method, alphabetical among ready activities); a remainder means a loop.
      const indeg = Object.fromEntries(acts.map((a) => [a, pred[a].length])), order = [];
      const ready = acts.filter((a) => indeg[a] === 0);
      while (ready.length) {
        ready.sort();
        const a = ready.shift();
        order.push(a);
        for (const s of succ[a]) if (--indeg[s] === 0) ready.push(s);
      }
      if (order.length < acts.length) return invalid(`The predecessors form a loop among activities ${acts.filter((a) => !order.includes(a)).join(', ')}. Each chain of predecessors must lead back to a start.`);
      const ES = {}, EF = {}, LS = {}, LF = {};
      for (const a of order) { ES[a] = Math.max(0, ...pred[a].map((p) => EF[p])); EF[a] = ES[a] + dur[a]; }
      const T = Math.max(...acts.map((a) => EF[a]));
      for (const a of [...order].reverse()) { LF[a] = Math.min(T, ...succ[a].map((s) => LS[s])); LS[a] = LF[a] - dur[a]; }
      const TF = {}, FF = {};
      for (const a of acts) { TF[a] = LS[a] - ES[a]; FF[a] = (succ[a].length ? Math.min(...succ[a].map((s) => ES[s])) : T) - EF[a]; }
      const crit = acts.filter((a) => Math.abs(TF[a]) < EPS).sort((x, y) => ES[x] - ES[y] || (x < y ? -1 : 1));
      const near = acts.filter((a) => TF[a] >= EPS && TF[a] <= 0.1 * T + EPS);
      const margin = v.dl - T, ok = margin >= -EPS, maxTF = Math.max(...acts.map((a) => TF[a]));
      const rows = acts.map((a) => [a, q(dur[a], '', 2), q(ES[a], '', 2), q(EF[a], '', 2), q(LS[a], '', 2), q(LF[a], '', 2), q(TF[a], '', 2), q(FF[a], '', 2), Math.abs(TF[a]) < EPS ? 'Yes' : 'No']);
      return output({ T, margin, nCrit: crit.length, maxTF }, 'Project duration (days)', T,
        [m('Project duration', q(T, 'days', 2)), m('Critical activities', crit.join(', ')), m('Margin to the deadline', q(margin, 'days', 2)), m('Largest total float', q(maxTF, 'days', 2)), m('Near-critical activities (float within 10% of the duration)', near.length ? near.join(', ') : 'none')],
        `Critical path schedule of ${v.n} activities.`, 'Finish-to-start links with no lag; fixed durations; no resource or calendar limits.', {
          text: ok ? 'FINISHES BY THE DEADLINE' : 'DEADLINE MISSED', tone: ok ? 'good' : 'bad',
          table: tbl('Forward and backward pass (days from the start)', ['Activity', 'Duration', 'Earliest start', 'Earliest finish', 'Latest start', 'Latest finish', 'Total float', 'Float (free)', 'Critical'], rows),
          checks: [check('Deadline', ok ? 'pass' : 'fail', ok ? `Finishes ${q(margin, 'days', 2)} before the deadline.` : `Finishes ${q(-margin, 'days', 2)} after the deadline: shorten a critical activity or overlap work.`),
            check('Near-critical paths', near.length ? 'warn' : 'pass', near.length ? `${near.join(', ')} could become critical with a small delay.` : 'No activity has float within 10% of the project duration.')],
          actions: ['Confirm every logical dependency with the people doing the work before committing to the date.'],
        });
    },

    'ahp-decision-matrix': (v) => {
      const a = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
      const pairs = { c12: [0, 1], c13: [0, 2], c14: [0, 3], c23: [1, 2], c24: [1, 3], c34: [2, 3] };
      for (const [k, [i, j]] of Object.entries(pairs)) { a[i][j] = fraction(v[k]); a[j][i] = 1 / a[i][j]; }
      // Principal eigenvector by power iteration, normalised to sum 1.
      let w = [0.25, 0.25, 0.25, 0.25];
      for (let it = 0; it < 1000; it++) {
        const next = a.map((row) => row.reduce((s, x, j) => s + x * w[j], 0));
        const sum = next.reduce((s, x) => s + x, 0), nw = next.map((x) => x / sum);
        const diff = Math.max(...nw.map((x, i) => Math.abs(x - w[i])));
        w = nw;
        if (diff < 1e-15) break;
      }
      const Aw = a.map((row) => row.reduce((s, x, j) => s + x * w[j], 0));
      const lambda = Aw.reduce((s, x, i) => s + x / w[i], 0) / 4, CI = Math.max(0, (lambda - 4) / 3), RI = 0.9, CR = CI / RI;
      const opts = ['A', 'B', 'C'].map((name, o) => {
        const s = [1, 2, 3, 4].map((k) => v[`s${o + 1}${k}`]);
        return { name, s, total: s.reduce((t, x, k) => t + x * w[k], 0) };
      });
      const ranked = [...opts].sort((x, y) => y.total - x.total || (x.name < y.name ? -1 : 1));
      const lead = ranked[0].total - ranked[1].total, consistent = CR <= v.crMax + EPS, close = lead < 0.5 - EPS;
      const rows = opts.map((o) => [`Option ${o.name}`, ...o.s.map((x) => q(x, '', 2)), q(o.total, '', 3), String(ranked.indexOf(o) + 1)]);
      return output({ w1: w[0], w2: w[1], w3: w[2], w4: w[3], lambda, CI, CR, best: ranked[0].total, lead }, 'Weighted score of the first-ranked option (points of 10)', ranked[0].total,
        [m('Criteria weights 1 / 2 / 3 / 4', w.map((x) => q(x * 100, '%', 1)).join(' / ')), m('Principal eigenvalue λmax', q(lambda, '', 4)), m('Consistency index / consistency ratio', `${q(CI, '', 4)} / ${q(CR, '', 3)}`), m('First-ranked option', `Option ${ranked[0].name}, ${q(ranked[0].total, 'points', 3)}`), m('Lead over the second option', `${q(lead, 'points', 3)} over Option ${ranked[1].name}`)],
        'Weighted decision matrix with pairwise criteria weights.', 'Four criteria; reciprocal comparisons; random index 0.90 for four criteria; scores on one 0 to 10 scale.', {
          text: consistent ? `OPTION ${ranked[0].name} RANKS FIRST` : 'REVIEW THE COMPARISONS', tone: consistent && !close ? 'good' : 'warn',
          table: tbl('Scores and weighted totals', ['Option', 'Criterion 1', 'Criterion 2', 'Criterion 3', 'Criterion 4', 'Weighted score', 'Rank'], rows),
          checks: [check('Consistency of the comparisons', consistent ? 'pass' : 'fail', `Consistency ratio ${q(CR, '', 3)} against ${q(v.crMax, '', 2)}${consistent ? '.' : ': revisit the comparison that contradicts the others.'}`),
            check('Margin between the first two options', close ? 'warn' : 'pass', close ? `A lead of ${q(lead, 'points', 3)} is within half a point: test the weights and scores before choosing.` : `A lead of ${q(lead, 'points', 3)}.`)],
          actions: ['Record the evidence behind each score so the decision can be reviewed.'],
        });
    },

    'fmea-risk-priority': (v) => {
      const modes = [];
      for (let i = 1; i <= v.n; i++) {
        const s = v[`s${i}`], o = v[`o${i}`], d = v[`d${i}`], rpn = s * o * d, sevFlag = s >= v.sevMax, rpnFlag = rpn >= v.rpnMax;
        modes.push({ i, s, o, d, rpn, so: s * o, sevFlag, rpnFlag });
      }
      const ranked = [...modes].sort((x, y) => (y.sevFlag - x.sevFlag) || (y.rpn - x.rpn) || (y.s - x.s) || (y.o - x.o) || (x.i - y.i));
      const flagged = modes.filter((x) => x.sevFlag || x.rpnFlag), top = [...modes].sort((x, y) => y.rpn - x.rpn || x.i - y.i)[0];
      const action = (x) => x.sevFlag && x.rpnFlag ? 'Severity and RPN' : x.sevFlag ? 'Severity review' : x.rpnFlag ? 'RPN action' : 'Monitor';
      const rows = ranked.map((x, k) => [String(k + 1), `Mode ${x.i}`, String(x.s), String(x.o), String(x.d), String(x.rpn), String(x.so), action(x)]);
      const maxS = Math.max(...modes.map((x) => x.s));
      return output({ top: top.rpn, flagged: flagged.length, maxS, total: modes.reduce((t, x) => t + x.rpn, 0) }, 'Highest risk priority number', top.rpn,
        [m('Highest risk priority number', `${top.rpn} (mode ${top.i})`), m('First in the action order', `Mode ${ranked[0].i}`), m('Modes needing action', `${flagged.length} of ${v.n}`), m('Highest severity', String(maxS)), m('Action order', ranked.map((x) => `Mode ${x.i}`).join(', '))],
        `FMEA risk priority of ${v.n} failure modes.`, 'Ordinal 1 to 10 ratings from one rating scale; RPN ranks within this analysis only.', {
          text: flagged.length ? 'ACTION REQUIRED' : 'NO MODE ABOVE THE LIMITS', tone: flagged.length ? 'bad' : 'good',
          table: tbl('Action order: severity flags first, then RPN, severity and occurrence', ['Rank', 'Failure mode', 'Severity', 'Occurrence', 'Detection', 'RPN', 'S × O', 'Action'], rows),
          checks: [check('Severity review', modes.some((x) => x.sevFlag) ? 'fail' : 'pass', modes.some((x) => x.sevFlag) ? `Modes ${modes.filter((x) => x.sevFlag).map((x) => x.i).join(', ')} reach severity ${v.sevMax} or more and need review whatever their RPN.` : `No mode reaches severity ${v.sevMax}.`),
            check('RPN threshold', modes.some((x) => x.rpnFlag) ? 'fail' : 'pass', modes.some((x) => x.rpnFlag) ? `Modes ${modes.filter((x) => x.rpnFlag).map((x) => x.i).join(', ')} reach an RPN of ${v.rpnMax} or more.` : `No RPN reaches ${v.rpnMax}.`)],
          actions: ['Assign an owner and a date to each action, then re-rate the mode once the action is proved.'],
        });
    },

    'voltage-drop-check': (v) => {
      const c = CONDUCTOR[v.mat], three = v.sys === '3ph', k = three ? Math.sqrt(3) : 2;
      const rhoT = c.rho * (1 + c.alpha * (v.T - 20));
      if (rhoT <= 0) return invalid('The conductor temperature is below the range of the linear resistance model.');
      const R = rhoT / v.A, X = v.X / 1000, sin = Math.sqrt(Math.max(0, 1 - v.pf * v.pf)), z = R * v.pf + X * sin;
      const Vd = k * v.I * v.L * z, pct = 100 * Vd / v.V, mVAm = k * z * 1000, loss = (three ? 3 : 2) * v.I * v.I * R * v.L;
      const Vlim = v.lim / 100 * v.V, Lmax = Vlim / (k * v.I * z), avail = Vlim / (k * v.I * v.L) - X * sin;
      const Amin = avail > 0 ? rhoT * v.pf / avail : null, ok = pct <= v.lim + EPS;
      return output({ R, z, Vd, pct, mVAm, loss, Lmax, Amin }, 'Voltage drop (%)', pct,
        [m('Conductor resistance at temperature', q(R * 1000, 'mΩ/m', 4)), m('Voltage drop per ampere per metre', q(mVAm, 'mV/A·m', 4)), m('Voltage drop', `${q(Vd, 'V', 3)} (${q(pct, '%', 2)})`), m('Voltage at the load', q(v.V - Vd, 'V', 2)), m('Power lost in the conductors', q(loss, 'W', 1)), m('Longest run within the allowed drop', q(Lmax, 'm', 1)), m('Smallest cross-section for the allowed drop', Amin === null ? 'not reachable: reactance alone uses the allowed drop' : q(Amin, 'mm²', 3))],
        `Voltage drop in a ${three ? 'balanced three-phase' : 'single-phase'} ${c.name} circuit.`, 'Steady load at one end; linear resistance with temperature; the reactance entered for the cable; no skin or proximity effect.', {
          text: ok ? 'WITHIN THE ALLOWED DROP' : 'DROP TOO HIGH', tone: ok ? 'good' : 'bad',
          checks: [check('Voltage drop', ok ? 'pass' : 'fail', `${q(pct, '%', 2)} against ${q(v.lim, '%', 2)} allowed${ok ? '.' : ': use a larger conductor, a shorter route or a higher voltage.'}`),
            check('Current-carrying capacity and protection', 'verify', 'Voltage drop is only one test. Check current rating for the installation method, the protective device and the fault loop impedance under AS/NZS 3000 and AS/NZS 3008.1.1.'),
            check('Allowance for the whole installation', 'verify', 'The allowed drop applies from the point of supply to the load; subtract the drop already used upstream.')],
          actions: ['Have the design checked and the installation carried out by a licensed electrician.'],
        });
    },

    'power-factor-correction': (v) => {
      if (v.pf2 <= v.pf1 + EPS) return invalid('The target power factor must be higher than the existing power factor.');
      const tan = (pf) => Math.sqrt(1 - pf * pf) / pf;
      const Q1 = v.P * tan(v.pf1), Q2 = v.P * tan(v.pf2), Qc = Q1 - Q2, S1 = v.P / v.pf1, S2 = v.P / v.pf2, w = 2 * Math.PI * v.f;
      const three = v.sys !== '1ph', I = (S) => S * 1000 / (three ? Math.sqrt(3) * v.V : v.V);
      const I1 = I(S1), I2 = I(S2), Cuf = (v.sys === 'delta' ? Qc / 3 : Qc) * 1000 / (w * v.V * v.V) * 1e6;
      const Icap = v.sys === 'delta' ? Qc / 3 * 1000 / v.V : v.sys === 'star' ? Qc * 1000 / (Math.sqrt(3) * v.V) : Qc * 1000 / v.V;
      const lossCut = (1 - (I2 / I1) ** 2) * 100, saving = (S1 - S2) * v.tariff, high = v.pf2 > 0.98 + EPS;
      const conn = v.sys === 'delta' ? 'each of three delta capacitors at line voltage' : v.sys === 'star' ? 'each of three star capacitors at phase voltage' : 'the capacitor';
      return output({ Q1, Q2, Qc, S1, S2, I1, I2, Cuf, Icap, lossCut, saving }, 'Capacitor bank rating (kvar)', Qc,
        [m('Reactive power before / after', `${q(Q1, 'kvar', 2)} / ${q(Q2, 'kvar', 2)}`), m('Capacitor bank rating', q(Qc, 'kvar', 2)), m(`Capacitance of ${conn}`, q(Cuf, 'µF', 1)), m('Current in each capacitor', q(Icap, 'A', 1)), m('Apparent power before / after', `${q(S1, 'kVA', 1)} / ${q(S2, 'kVA', 1)}`), m('Line current before / after', `${q(I1, 'A', 1)} / ${q(I2, 'A', 1)}`), m('Reduction in conductor losses', q(lossCut, '%', 1)), m('Demand charge saving', `${aud(saving)} a month`)],
        'Power factor correction.', 'Sinusoidal supply; steady load; capacitors at their rated voltage and frequency; no harmonic distortion.', {
          text: 'CORRECTION SIZED', tone: high ? 'warn' : 'good',
          checks: [check('Risk of over-correction', high ? 'warn' : 'pass', high ? 'A target above 0.98 can push a lightly loaded site to a leading power factor; use stepped, automatically switched capacitors.' : 'A target at or below 0.98 leaves room for load changes.'),
            check('Harmonics and resonance', 'verify', 'Measure harmonic distortion before installing capacitors; with variable speed drives or other non-linear loads, detuned (reactor) banks may be needed.'),
            check('Supplier and network requirements', 'verify', 'Check the tariff and the network operator’s requirements for power factor and for connecting capacitor banks.')],
          actions: ['Size the bank from a power quality log over a representative period, then have a licensed electrician specify and install it.'],
        });
    },

    'lumen-method-lighting': (v) => {
      const area = v.Lr * v.Wr, K = area / (v.Hm * (v.Lr + v.Wr)), per = v.lm * v.UF * v.MF;
      const Nexact = v.E * area / per, need = Math.max(1, Math.ceil(Nexact - EPS));
      const c0 = Math.max(1, Math.round(Math.sqrt(need * v.Lr / v.Wr)));
      // Candidate grids near the room's proportions. Prefer grids whose two spacings differ by no more than
      // 1.5 times; among those, the fewest luminaires, then the closest spacings, then fewer columns.
      const grids = [];
      for (const cols of [c0 - 1, c0, c0 + 1]) {
        if (cols < 1) continue;
        const rows = Math.ceil(need / cols), sxx = v.Lr / cols, syy = v.Wr / rows;
        grids.push({ cols, rows, count: rows * cols, mis: Math.abs(sxx - syy), even: Math.max(sxx, syy) / Math.min(sxx, syy) <= 1.5 + EPS });
      }
      const pool = need > 1 && grids.some((g) => g.even) ? grids.filter((g) => g.even) : grids;
      const best = pool.sort((x, y) => x.count - y.count || x.mis - y.mis || x.cols - y.cols)[0];
      const Eavg = best.count * per / area, sx = v.Lr / best.cols, sy = v.Wr / best.rows, shr = Math.max(sx, sy) / v.Hm;
      const P = best.count * v.W, pd = P / area, pd100 = pd / (Eavg / 100), ok = shr <= v.shr + EPS, kOut = K < 0.6 || K > 5;
      return output({ K, Nexact, count: best.count, Eavg, sx, sy, shr, P, pd, pd100 }, 'Luminaires in the layout', best.count,
        [m('Room index K', q(K, '', 2)), m('Luminaires needed (exact)', q(Nexact, '', 2)), m('Layout', `${best.rows} rows × ${best.cols} luminaires along the length = ${best.count}`), m('Maintained illuminance of the layout', q(Eavg, 'lx', 0)), m('Spacing along the length / across the width', `${q(sx, 'm', 2)} / ${q(sy, 'm', 2)}`), m('Spacing-to-height ratio', q(shr, '', 2)), m('Installed power / power density', `${q(P, 'W', 0)} / ${q(pd, 'W/m²', 2)}`), m('Power density per 100 lx', q(pd100, 'W/m² per 100 lx', 2))],
        'Lumen method lighting layout.', 'Average maintained illuminance on the working plane; uniform grid; utilisation factor for this room index from the luminaire data.', {
          text: ok ? 'LAYOUT MEETS THE TARGET' : 'SPACING TOO WIDE', tone: ok ? 'good' : 'warn',
          checks: [check('Spacing-to-height ratio', ok ? 'pass' : 'fail', `${q(shr, '', 2)} against ${q(v.shr, '', 2)} accepted${ok ? '.' : ': add rows or columns, or lower the luminaires, for even light.'}`),
            check('Room index in the usual table range', kOut ? 'warn' : 'pass', kOut ? `K = ${q(K, '', 2)} is outside 0.6 to 5; confirm the manufacturer gives a utilisation factor for it.` : `K = ${q(K, '', 2)}: read the utilisation factor at this room index.`),
            check('Uniformity, glare and task requirements', 'verify', 'The lumen method gives the average only. Check uniformity, glare and the task illuminance against AS/NZS 1680 with a point-by-point calculation.')],
          actions: ['Read the utilisation factor from the chosen luminaire’s photometric data for this room index and these surface reflectances.'],
        });
    },

    'cash-conversion-cycle': (v) => {
      const DSO = v.ar / v.rev * v.days, DIO = v.inv / v.cogs * v.days, DPO = v.ap / v.cogs * v.days, CCC = DSO + DIO - DPO;
      if (v.dDSO > DSO + EPS) return invalid(`The reduction in days sales outstanding exceeds the current ${q(DSO, 'days', 1)}.`);
      if (v.dDIO > DIO + EPS) return invalid(`The reduction in days inventory outstanding exceeds the current ${q(DIO, 'days', 1)}.`);
      const nwc = v.ar + v.inv - v.ap, rel = v.rev / v.days * v.dDSO + v.cogs / v.days * (v.dDIO + v.dDPO), saving = rel * v.rate / 100;
      const after = CCC - v.dDSO - v.dDIO - v.dDPO, ok = CCC <= v.target + EPS, okAfter = after <= v.target + EPS;
      return output({ DSO, DIO, DPO, CCC, nwc, rel, saving, after }, 'Cash conversion cycle (days)', CCC,
        [m('Days sales outstanding', q(DSO, 'days', 1)), m('Days inventory outstanding', q(DIO, 'days', 1)), m('Days payables outstanding', q(DPO, 'days', 1)), m('Cash conversion cycle now / after the improvements', `${q(CCC, 'days', 1)} / ${q(after, 'days', 1)}`), m('Trade working capital', aud(nwc)), m('Cash released by the improvements', aud(rel)), m('Yearly funding cost saved', aud(saving))],
        'Cash conversion cycle.', 'Average balances over the period; payables days measured against cost of goods sold as a proxy for purchases; steady trading.', {
          text: ok ? 'WITHIN TARGET' : 'ABOVE TARGET', tone: ok ? 'good' : 'warn',
          checks: [check('Cycle against the target', ok ? 'pass' : 'fail', `${q(CCC, 'days', 1)} against a target of ${q(v.target, 'days', 1)}${ok ? '.' : okAfter ? '; the improvement case reaches it.' : '; the improvement case does not reach it.'}`),
            check('Supplier terms', v.dDPO > 0 ? 'verify' : 'pass', v.dDPO > 0 ? 'Longer payment days must be agreed with suppliers; paying late without agreement damages supply and may breach payment-times obligations.' : 'No change to supplier payment days.'),
            check('Seasonality', 'verify', 'Use averages of month-end balances; a single year-end balance can misstate the cycle of a seasonal business.')],
          actions: ['Check the released cash against the cost of achieving it, such as early-payment discounts or lost sales from lower stock.'],
        });
    },

    'wacc-hurdle-rate': (v) => {
      const V = v.E + v.D;
      if (V <= 0) return invalid('Enter a market value of equity, debt or both.');
      const ke = v.rf + v.beta * v.mrp, kdA = v.kd * (1 - v.tax / 100), we = v.E / V, wd = v.D / V;
      const wacc = we * ke + wd * kdA, hurdle = wacc + v.adj, margin = v.irr - hurdle, ok = margin >= -EPS;
      return output({ ke, kdA, we, wd, wacc, hurdle, margin }, 'Weighted average cost of capital (%)', wacc,
        [m('Cost of equity (CAPM)', q(ke, '%', 2)), m('After-tax cost of debt', q(kdA, '%', 2)), m('Weights: equity / debt', `${q(we * 100, '%', 1)} / ${q(wd * 100, '%', 1)}`), m('Weighted average cost of capital', q(wacc, '%', 2)), m('Hurdle rate for this project', q(hurdle, '%', 2)), m('Project return less the hurdle', q(margin, 'percentage points', 2))],
        'Weighted average cost of capital and hurdle rate.', 'Market-value weights; CAPM cost of equity; classical tax deduction for interest with no allowance for imputation credits.', {
          text: ok ? 'PROJECT CLEARS THE HURDLE' : 'PROJECT BELOW THE HURDLE', tone: ok ? 'good' : 'bad',
          checks: [check('Project return', ok ? 'pass' : 'fail', `${q(v.irr, '%', 2)} against a hurdle of ${q(hurdle, '%', 2)}.`),
            check('Inputs on one basis', 'verify', 'Use nominal rates throughout with nominal cash flows (or real with real), and a beta measured against the same market as the excess market return.'),
            check('Capital structure', 'verify', 'Use target or market weights, not book values, and re-lever the beta if the project’s gearing differs from the firm’s.')],
          actions: ['Test the decision with the hurdle 2 percentage points higher and lower before committing capital.'],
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
