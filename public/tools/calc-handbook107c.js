// KEVOS® batch 107, third set: running power, critical power from two tests and interval targets with a W′ balance.
// Published relations only; no source tables, zone systems or recommended values are reproduced. The runner's data are
// entered by the user; the built-in constants are standard gravity, the gas constant of dry air and the published
// coefficients of the W′ recovery time constant (named in the guide).
(() => {
  const q = (value, unit, digits = 4) => {
    if (value === 0) value = 0; // no negative zero
    const formatted = value !== 0 && Math.abs(value) < 10 ** -digits
      ? fmtPrimary('engineering', value) : num(value, digits);
    return `${formatted}${unit ? ` ${unit}` : ''}`;
  };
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
  const G = 9.80665; // standard gravity, m/s²
  const R_AIR = 287.05; // specific gas constant of dry air, J/(kg·K)
  /** Clock time from seconds: h:mm:ss, or m:ss under an hour. */
  const clock = (s) => {
    const t = Math.round(s), h = Math.floor(t / 3600), mi = Math.floor((t % 3600) / 60), se = t % 60;
    const two = (x) => String(x).padStart(2, '0');
    return h > 0 ? `${h}:${two(mi)}:${two(se)}` : `${mi}:${two(se)}`;
  };
  const pace = (secondsPerKm) => `${clock(secondsPerKm)} /km`;
  /** Bisection for an increasing function f on [lo, hi]: the x where f(x) = 0. */
  const solveUp = (f, lo, hi) => {
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; }
    return (lo + hi) / 2;
  };
  /** Skiba (2012) time constant of W′ recovery, in seconds, at a recovery power `dcp` watts below CP. */
  const tauW = (dcp) => 546 * Math.exp(-0.01 * dcp) + 316;

  const methods = {
    'running-power-model': (v) => {
      const rho = v.p * 100 / (R_AIR * (v.T + 273.15)), u = v.v / 3.6, w = v.wind / 3.6, theta = Math.atan(v.grade / 100);
      const air = u + w, Pr = v.ecor * v.m * u, Pa = 0.5 * rho * v.cda * air * Math.abs(air) * u, Pc = v.m * G * u * Math.sin(theta);
      const P = Pr + Pa + Pc, wkg = P / v.m, airShare = P > EPS ? 100 * Pa / P : null, time = v.dist / v.v * 3600;
      const flat = (x) => v.ecor * v.m * x + 0.5 * rho * v.cda * x ** 3 - P;
      const uFlat = P > EPS ? solveUp(flat, 0, 50) * 3.6 : null, energy = P > EPS ? P * time / 1000 : null;
      const steepDown = v.grade < -3 - EPS, strongAir = airShare !== null && airShare > 10 + EPS;
      if (P <= EPS) {
        return output({ rho, Pr, Pa, Pc, P, wkg }, 'Running power (W)', P,
          [m('Power on the flat', q(Pr, 'W', 1)), m('Power against the air', q(Pa, 'W', 1)), m('Power to climb (negative downhill)', q(Pc, 'W', 1)), m('Total running power', q(P, 'W', 1))],
          'Running power by the three-part model.', 'The model gives no positive power for this descent or tailwind.', {
            text: 'NO POSITIVE POWER', tone: 'warn',
            checks: [check('Descent or tailwind', 'warn', 'The gravity or wind term exceeds the cost of running. Real runners still spend energy braking downhill; the model does not apply here.')],
          });
      }
      return output({ rho, Pr, Pa, Pc, P, wkg, airShare, uFlat, time, energy }, 'Running power (W)', P,
        [m('Air density', q(rho, 'kg/m³', 4)), m('Power on the flat (energy cost × mass × speed)', q(Pr, 'W', 1)), m('Power against the air', q(Pa, 'W', 1)), m('Power to climb (negative downhill)', q(Pc, 'W', 1)), m('Total running power', q(P, 'W', 1)), m('Power per kilogram', q(wkg, 'W/kg', 2)), m('Share of power against the air', q(airShare, '%', 1)), m('Same power on a flat, still day', `${q(uFlat, 'km/h', 2)} (${pace(3600 / uFlat)})`), m(`Time for ${q(v.dist, 'km', 3)} at ${q(v.v, 'km/h', 2)}`, `${clock(time)} (${pace(3600 / v.v)})`), m('Mechanical work over the distance', q(energy, 'kJ', 0))],
        'Running power by the three-part model: running on the flat, air resistance and climbing.', 'Steady running; energy cost on the flat proportional to speed; drag area and air density as entered; the full change in potential energy counted on gradients.', {
          text: 'RUNNING POWER ESTIMATED', tone: 'good',
          checks: [check('Gradient', steepDown ? 'warn' : 'pass', steepDown ? 'On descents steeper than about 3 per cent runners brake and do not recover all of the potential energy, so real power is higher than the model shows.' : 'Level or uphill running, where the climbing term is reliable.'),
            check('Air resistance', strongAir ? 'warn' : 'pass', strongAir ? `${q(airShare, '%', 1)} of the power goes into the air: drafting behind other runners would save a large part of it.` : `${q(airShare, '%', 1)} of the power goes into the air.`),
            check('Energy cost on the flat', 'verify', 'The cost varies between runners and between power meters. Calibrate it from a steady run on a flat, calm course: measured power ÷ (mass × speed in m/s).')],
          actions: ['Compare the model with your own power meter on a flat, calm run before relying on it for hills or wind.'],
        });
    },

    'critical-power-two-tests': (v) => {
      if (Math.abs(v.t1 - v.t2) < EPS) return invalid('The two tests must have different durations.');
      const dist = v.mode === 'distance', [s, l] = v.t1 < v.t2 ? [[v.x1, v.t1 * 60], [v.x2, v.t2 * 60]] : [[v.x2, v.t2 * 60], [v.x1, v.t1 * 60]];
      const work = (x, t) => dist ? x : x * t; // distance in metres, or work in joules
      const CP = (work(l[0], l[1]) - work(s[0], s[1])) / (l[1] - s[1]), Wp = work(s[0], s[1]) - CP * s[1];
      if (dist ? !(s[0] / s[1] > l[0] / l[1] + EPS) : !(s[0] > l[0] + EPS)) return invalid(dist ? 'The shorter test must have the higher average speed.' : 'The shorter test must have the higher average power.');
      if (CP <= EPS) return invalid('The tests give a critical value of zero or less; check the entries.');
      const at = (t) => CP + Wp / (t * 60), ratio = l[1] / s[1];
      const inRange = [s[1], l[1]].every((t) => t >= 120 - EPS && t <= 1200 + EPS), qOk = v.tq >= 2 - EPS && v.tq <= 30 + EPS;
      const durations = [3, 5, 10, 20, 30, 60];
      const rows = durations.map((t) => dist
        ? [`${t} min`, q(at(t) * 3.6, 'km/h', 2), pace(1000 / at(t)), q(at(t) * t * 60 / 1000, 'km', 3)]
        : [`${t} min`, q(at(t), 'W', 1), q(at(t) / v.m, 'W/kg', 2), q(100 * at(t) / CP, '%', 1)]);
      const Pq = at(v.tq), wkg = dist ? null : CP / v.m;
      const metrics = dist
        ? [m('Critical speed', `${q(CP, 'm/s', 4)} (${q(CP * 3.6, 'km/h', 2)}, ${pace(1000 / CP)})`), m('Distance capacity above critical speed (D′)', q(Wp, 'm', 1)), m(`Speed sustainable for ${q(v.tq, 'min', 2)}`, `${q(Pq * 3.6, 'km/h', 2)} (${pace(1000 / Pq)})`), m('Ratio of test durations', q(ratio, '', 2))]
        : [m('Critical power (CP)', q(CP, 'W', 1)), m('Work capacity above CP (W′)', q(Wp / 1000, 'kJ', 2)), m('Critical power per kilogram', q(wkg, 'W/kg', 2)), m(`Power sustainable for ${q(v.tq, 'min', 2)}`, `${q(Pq, 'W', 1)} (${q(100 * Pq / CP, '%', 1)} of CP)`), m('Ratio of test durations', q(ratio, '', 2))];
      return output({ CP, Wp, wkg, Pq, ratio }, dist ? 'Critical speed (m/s)' : 'Critical power (W)', CP, metrics,
        `Two-parameter critical ${dist ? 'speed' : 'power'} model from two maximal tests.`, 'Linear work–time (or distance–time) relationship through the two tests; maximal, evenly paced efforts on similar ground in similar conditions.', {
          text: dist ? 'CRITICAL SPEED FOUND' : 'CRITICAL POWER FOUND', tone: inRange && ratio >= 2 - EPS ? 'good' : 'warn',
          table: tbl(dist ? 'Speed the model allows for each duration' : 'Power the model allows for each duration', dist ? ['Duration', 'Speed', 'Pace', 'Distance covered'] : ['Duration', 'Power', 'Power per kilogram', 'Share of CP'], rows),
          checks: [check('Test durations', inRange ? 'pass' : 'warn', inRange ? 'Both tests last between 2 and 20 minutes, where the two-parameter model fits best.' : 'At least one test is shorter than 2 or longer than 20 minutes; the straight-line model fits that duration less well.'),
            check('Spread of the tests', ratio >= 2 - EPS ? 'pass' : 'warn', ratio >= 2 - EPS ? `The long test lasts ${q(ratio, '', 2)} times the short one.` : `The tests are only ${q(ratio, '', 2)} times apart; small errors in either move the result a lot. Aim for a long test at least twice as long.`),
            check('Prediction duration', qOk ? 'pass' : 'warn', qOk ? 'The prediction is inside the 2 to 30 minute range.' : 'Outside about 2 to 30 minutes the model overstates what can be held: it has no sprint limit for very short efforts and no slow fatigue for long ones. Treat the prediction as an upper bound.')],
          actions: ['Repeat the tests every 6 to 8 weeks, on the same course, rested and fully warmed up.'],
        });
    },

    'interval-power-targets': (v) => {
      if (v.reserve >= 100 - EPS) return invalid('The reserve must be below 100 per cent of W′.');
      const W = v.Wp * 1000, keep = v.reserve / 100 * W, tau = tauW(v.CP - v.Pr), rests = v.Pr < v.CP - EPS;
      const rest = (w) => rests ? W - (W - w) * Math.exp(-v.tr / tau) : w - (v.Pr - v.CP) * v.tr;
      /** W′ balance after each rep at power P: [start, after rep, after recovery]. */
      const sim = (P) => {
        const rows = []; let w = W;
        for (let i = 1; i <= v.n; i++) {
          const start = w; w -= (P - v.CP) * v.tw; const end = w;
          const after = i < v.n ? rest(w) : null; if (after !== null) w = after;
          rows.push([start, end, after]);
        }
        return rows;
      };
      const lowest = (P) => Math.min(...sim(P).map((r) => r[1]));
      const Pmax1 = v.CP + (W - keep) / v.tw, P = solveUp((x) => keep - lowest(x), v.CP, Pmax1);
      const rows = sim(P), used = (P - v.CP) * v.tw, last = rows[rows.length - 1][1], endBal = Math.abs(last - keep) < 1e-6 ? keep : last;
      const table = rows.map((r, i) => [String(i + 1), q(r[0] / 1000, 'kJ', 2), q(used / 1000, 'kJ', 2), q(r[1] / 1000, 'kJ', 2), r[2] === null ? 'end' : q(r[2] / 1000, 'kJ', 2)]);
      const short = v.tw < 30 - EPS, recFrac = rests && rows.length > 1 && W - rows[0][1] > EPS ? (rows[0][2] - rows[0][1]) / (W - rows[0][1]) : null;
      return output({ P, pct: 100 * P / v.CP, Pmax1, used, tau, endBal, recFrac }, 'Target power for every rep (W)', P,
        [m('Target power for every rep', `${q(P, 'W', 1)} (${q(100 * P / v.CP, '%', 1)} of CP)`), m('Power for a single rep from fresh', q(Pmax1, 'W', 1)), m('W′ used in each rep', q(used / 1000, 'kJ', 2)), m('Recovery time constant at the recovery power', rests ? q(tau, 's', 0) : 'no recovery: the recovery power is at or above CP'), m('Share of the deficit restored in the first recovery', recFrac !== null ? q(100 * recFrac, '%', 1) : v.n === 1 ? 'one rep only' : !rests ? 'none: the recoveries are at or above CP' : 'nothing to restore'), m('W′ left after the last rep', `${q(endBal / 1000, 'kJ', 2)} (${q(100 * endBal / W, '%', 1)} of W′)`)],
        `${v.n} reps of ${q(v.tw, 's', 0)} with ${q(v.tr, 's', 0)} recoveries at ${q(v.Pr, 'W', 0)}: the highest even power that keeps ${q(v.reserve, '%', 0)} of W′ in reserve.`, 'Critical power model with W′ spent linearly above CP and restored exponentially below it (time constant 546 e^(−0.01 (CP − P)) + 316 s, published for cycling).', {
          text: 'INTERVAL TARGET SET', tone: short ? 'warn' : 'good',
          table: tbl('W′ balance through the session', ['Rep', 'W′ at the start', 'W′ used', 'W′ at the end', 'W′ after recovery'], table),
          checks: [check('Recovery power', rests ? 'pass' : 'warn', rests ? 'The recovery power is below CP, so W′ is restored between reps.' : 'The recovery power is at or above CP, so the recoveries spend W′ instead of restoring it.'),
            check('Rep length', short ? 'warn' : 'pass', short ? 'Reps under 30 seconds are limited by sprint mechanics as much as by W′; treat the target as an upper bound.' : 'Reps of 30 seconds or more, where the W′ model is a fair guide.'),
            check('Recovery model', 'verify', 'The recovery time constant was fitted to cycling. Check the target against how the last rep actually feels, and adjust CP and W′ from your own sessions.')],
          actions: ['Start the first session at the target minus 2 to 3 per cent, and raise it when the last rep is completed at even power.'],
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
