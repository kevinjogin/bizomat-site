// KEVOS® batch 107: running and endurance training. Race time prediction (Riegel power law), VDOT and training paces
// (Daniels–Gilbert equations), heart rate zones, a fixed-heart-rate step test, training load, grade-adjusted pace
// (Minetti et al. 2002), sweat rate and fluid plan, and a training block with taper. Published equations only; no
// source tables are reproduced. General fitness information, not medical advice.
(() => {
  const q = (value, unit, digits = 2) => `${num(value === 0 ? 0 : value, digits)}${unit ? ` ${unit}` : ''}`;
  const tbl = (caption, head, rows) => ({ caption, head, rows });
  const EPS = 1e-9;
  /** Seconds as h:mm:ss (or m:ss under an hour), rounded to the nearest second. */
  const hms = (sec) => {
    const s = Math.round(sec), h = Math.floor(s / 3600), mi = Math.floor((s % 3600) / 60), r = s % 60;
    const two = (x) => String(x).padStart(2, '0');
    return h ? `${h}:${two(mi)}:${two(r)}` : `${mi}:${two(r)}`;
  };
  const pace = (secPerKm) => `${hms(secPerKm)} per km`;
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
  function output(values, label, value, fmt, metrics, summary, limit, extra = {}) {
    const finite = (x) => x == null || typeof x !== 'number' || Number.isFinite(x);
    if (!Number.isFinite(value) || !Object.values(values).every(finite)) {
      return invalid('The calculation is outside the supported numeric range. Review the inputs and units.');
    }
    const { checks = [], actions = [], ...rest } = extra;
    return result('CALCULATED', 'warn', summary, metrics, limit, {
      primary: primary(label, value, fmt), values,
      checks: [...checks, check('Model and application', 'verify', limit)],
      actions: [...actions, 'Check the method, input sources and limitations below before using this result.'],
      ...rest,
    });
  }
  const secs = (v, p) => v[`${p}h`] * 3600 + v[`${p}m`] * 60 + v[`${p}s`];
  const STANDARD = [['5 km', 5], ['10 km', 10], ['Half marathon', 21.0975], ['Marathon', 42.195]];

  // Daniels–Gilbert (1979): oxygen cost of running at v m/min and the fraction of VO2max sustainable for t minutes.
  const vo2Cost = (v) => -4.60 + 0.182258 * v + 0.000104 * v * v;
  const fracMax = (t) => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);
  /** Speed (m/min) whose oxygen cost is vo2 (positive root of the quadratic). */
  const speedAt = (vo2) => (-0.182258 + Math.sqrt(0.182258 ** 2 + 4 * 0.000104 * (vo2 + 4.60))) / (2 * 0.000104);
  /** Race time (min) over metres at which VO2(d/t)/F(t) equals vdot; the ratio falls as t rises, so bisect. */
  function raceTime(metres, vdot) {
    let lo = 0.5, hi = 2000;
    const g = (t) => vo2Cost(metres / t) / fracMax(t) - vdot;
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (g(mid) > 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  // Minetti et al. (2002): energy cost of running (J/kg/m) at gradient i, valid for −0.45 ≤ i ≤ 0.45.
  const runCost = (i) => 155.4 * i ** 5 - 30.4 * i ** 4 - 43.3 * i ** 3 + 46.3 * i ** 2 + 19.5 * i + 3.6;

  const methods = {
    'race-time-predictor': (v) => {
      const T1 = secs(v, 't1');
      if (T1 <= 0) return invalid('Enter the finish time of the recent race.');
      let b = v.b, own = false;
      if (v.use2 === 'yes') {
        const T3 = secs(v, 't3');
        if (T3 <= 0) return invalid('Enter the finish time of the second race.');
        if (Math.abs(Math.log(v.d3 / v.d1)) < 0.05) return invalid('The two races must be at clearly different distances (at least 5 % apart) to work out an exponent.');
        b = Math.log(T3 / T1) / Math.log(v.d3 / v.d1);
        own = true;
        if (b < 0.9 || b > 1.5) return invalid(`The two races give an exponent of ${num(b, 3)}, outside 0.9 to 1.5: check that both times and distances are right and that both were all-out efforts.`);
      }
      const predict = (d) => T1 * (d / v.d1) ** b;
      const T2 = predict(v.d2), p1 = T1 / v.d1, p2 = T2 / v.d2;
      const perDoubling = p1 * (2 ** (b - 1) - 1);
      const ratio = Math.max(v.d2 / v.d1, v.d1 / v.d2);
      const rows = STANDARD.map(([name, d]) => { const t = predict(d); return [name, q(d, 'km', 4), hms(t), pace(t / d)]; });
      const loose = b > 1.1 + EPS, tight = b < 1.02 - EPS;
      return output({ T2, b, p2, perDoubling, ratio }, 'Predicted finish time (minutes)', T2 / 60, 'minutes',
        [m('Predicted finish time', hms(T2)), m('Average pace', pace(p2)), m('Exponent used', `${num(b, 4)}${own ? ' (your own, from two races)' : ''}`), m('Pace added each time the distance doubles', `${q(perDoubling, 's per km', 1)} (${q((2 ** (b - 1) - 1) * 100, '%', 1)})`), m('Recent race pace', pace(p1))],
        `Power-law prediction from ${q(v.d1, 'km', 4)} in ${hms(T1)} to ${q(v.d2, 'km', 4)}.`, 'Riegel power law T₂ = T₁(D₂/D₁)^b: all-out efforts, comparable conditions and training specific to the new distance.', {
          text: 'PREDICTION', tone: ratio > 4 + EPS || v.d2 > 42.195 + EPS ? 'warn' : 'good',
          table: tbl(`Predicted times with exponent ${num(b, 4)}`, ['Distance', 'Kilometres', 'Predicted time', 'Average pace'], rows),
          checks: [check('Extrapolation', ratio > 4 + EPS ? 'warn' : 'pass', ratio > 4 + EPS ? `The new distance is ${num(ratio, 1)} times the known one; predictions this far out are less reliable.` : `The new distance is within four times the known distance (${num(ratio, 2)} times).`),
            check('Ultra distance', v.d2 > 42.195 + EPS ? 'warn' : 'pass', v.d2 > 42.195 + EPS ? 'Beyond the marathon the power law is optimistic: terrain, heat, fuelling and walking breaks dominate.' : 'The predicted race is within the range the power law was fitted to.'),
            check('Relationship between races', !own ? 'verify' : loose ? 'warn' : tight ? 'warn' : 'pass', !own ? 'Enter a second race to see your own exponent.' : loose ? 'Your pace falls away more than usual as distance grows: aerobic endurance is lagging your speed.' : tight ? 'Your longer race is unusually strong against the shorter one: the shorter race may not have been all-out.' : 'Your two races hang together like a well-trained distance runner’s (exponent 1.02 to 1.10).')],
          actions: ['Pace the first half of the new race no faster than the predicted average.'],
        });
    },

    'vdot-training-paces': (v) => {
      const T = secs(v, 't');
      if (T <= 0) return invalid('Enter the finish time of the race.');
      const tMin = T / 60, metres = v.d * 1000, speed = metres / tMin;
      const vo2 = vo2Cost(speed), F = fracMax(tMin), vdot = vo2 / F;
      if (!(vdot > 15 && vdot < 95)) return invalid(`This performance gives a VDOT of ${num(vdot, 1)}, outside the 15 to 95 the equations describe. Check the distance and time.`);
      const perKm = (mpm) => 60000 / mpm;
      const races = [['1500 m', 1500], ['Mile', 1609.344], ['3000 m', 3000], ['5 km', 5000], ['10 km', 10000], ['Half marathon', 21097.5], ['Marathon', 42195]];
      const times = Object.fromEntries(races.map(([n, d]) => [n, raceTime(d, vdot) * 60]));
      const easySlow = perKm(speedAt(0.59 * vdot)), easyFast = perKm(speedAt(0.74 * vdot));
      const mPace = times.Marathon / 42.195, tPace = perKm(speedAt(vdot * fracMax(60))), iPace = perKm(speedAt(vdot)), rPace = times.Mile / 1.609344;
      const inRange = tMin >= 3.5 - EPS && tMin <= 240 + EPS;
      return output({ vdot, vo2, F, mPace, tPace, iPace, rPace, easySlow, easyFast, marathon: times.Marathon }, 'VDOT', vdot, 'num',
        [m('VDOT', num(vdot, 1)), m('Oxygen cost at race speed / fraction sustained', `${q(vo2, 'mL/kg/min', 1)} / ${q(F * 100, '%', 1)}`), m('Easy pace', `${hms(easyFast)} to ${hms(easySlow)} per km`), m('Marathon pace', pace(mPace)), m('Threshold pace', pace(tPace)), m('Interval pace', pace(iPace)), m('Repetition pace', pace(rPace))],
        `VDOT of ${q(v.d, 'km', 4)} in ${hms(T)}.`, 'Daniels–Gilbert equations fitted to trained runners over about 3.5 to 240 minutes; flat ground, mild conditions.', {
          text: 'TRAINING PACES', tone: inRange ? 'good' : 'warn',
          table: tbl(`Equivalent race times for VDOT ${num(vdot, 1)}`, ['Race', 'Equivalent time', 'Average pace'], races.map(([n, d]) => [n, hms(times[n]), pace(times[n] / (d / 1000))])),
          checks: [check('Race duration', inRange ? 'pass' : 'warn', inRange ? 'The race lasted within the 3.5 to 240 minutes the equations were fitted to.' : 'The race lasted outside 3.5 to 240 minutes; the VDOT is an extrapolation.'),
            check('Current fitness', 'verify', 'Use a recent all-out race on a flat course; train at today’s paces and update them after the next race.')],
          actions: ['Keep most weekly running at easy pace; use threshold, interval and repetition paces for a small share of the week.'],
        });
    },

    'heart-rate-zones': (v) => {
      const est = { tanaka: 208 - 0.7 * v.age, gellish: 207 - 0.7 * v.age, fox: 220 - v.age }[v.est];
      if (v.max > 0 && v.max < 120) return invalid('A measured maximum heart rate below 120 bpm is unlikely; enter 0 to use an estimate.');
      const measured = v.max > 0, hrMax = measured ? v.max : est;
      if (v.rest >= hrMax - 20) return invalid('Resting heart rate must be at least 20 bpm below maximum heart rate.');
      const hrr = hrMax - v.rest;
      const at = (f) => (v.method === 'hrr' ? v.rest + f * hrr : f * hrMax);
      const names = ['Zone 1: recovery', 'Zone 2: easy aerobic', 'Zone 3: steady', 'Zone 4: threshold', 'Zone 5: maximal'];
      const bounds = [0.5, 0.6, 0.7, 0.8, 0.9, 1].map(at);
      const rows = names.map((n, i) => [n, `${q(i * 10 + 50, '%', 0)} to ${q(i * 10 + 60, '%', 0)}`, q(bounds[i], '', 0), q(bounds[i + 1], '', 0)]);
      const easyCeil = hrMax - 50, marLo = hrMax - 20, marHi = hrMax - 15, diff = measured ? v.max - est : 0;
      return output({ hrMax, est, hrr, z2lo: bounds[1], z2hi: bounds[2], easyCeil, marLo, marHi }, 'Maximum heart rate used (bpm)', hrMax, 'num',
        [m('Maximum heart rate used', `${q(hrMax, 'bpm', 1)} (${measured ? 'measured' : 'estimated'})`), m('Heart rate reserve', q(hrr, 'bpm', 1)), m('Zone 2 (easy aerobic)', `${q(bounds[1], '', 0)} to ${q(bounds[2], 'bpm', 0)}`), m('Easy aerobic ceiling (Hadd: maximum − 50)', q(easyCeil, 'bpm', 0)), m('Marathon effort guide (Hadd: maximum − 20 to − 15)', `${q(marLo, '', 0)} to ${q(marHi, 'bpm', 0)}`)],
        `Five heart rate zones by ${v.method === 'hrr' ? 'heart rate reserve' : 'percentage of maximum'}.`, 'Zone fractions of 50 to 100 % in steps of 10 %; heart rate varies with heat, hydration, fatigue, illness and medicines.', {
          text: measured ? 'ZONES FROM A MEASURED MAXIMUM' : 'ZONES FROM AN ESTIMATED MAXIMUM', tone: measured ? 'good' : 'warn',
          table: tbl('Heart rate zones (bpm)', ['Zone', 'Fraction', 'From', 'To'], rows),
          checks: [check('Maximum heart rate', measured ? (Math.abs(diff) > 15 ? 'warn' : 'pass') : 'verify', measured ? (Math.abs(diff) > 15 ? `Your measured maximum is ${q(Math.abs(diff), 'bpm', 0)} ${diff > 0 ? 'above' : 'below'} the age estimate: check the reading came from a reliable chest strap.` : 'Measured maximum used.') : 'Age formulas can be 10 or more bpm wrong for an individual; measure your maximum when you can.'),
            check('Resting heart rate', v.rest > 80 ? 'warn' : 'pass', v.rest > 80 ? 'A resting heart rate above 80 bpm may reflect illness, fatigue, caffeine or measurement on waking too soon; recheck, and see a doctor if it stays high.' : 'Resting heart rate is in the usual adult range.'),
            check('Health', 'verify', 'General fitness information only. Anyone with a heart condition, chest pain, fainting or unusual breathlessness should see a doctor before hard exercise.')],
          actions: ['Do most aerobic running in zone 2 or below the easy aerobic ceiling.'],
        });
    },

    'aerobic-step-test': (v) => {
      const kmStage = v.dist / 1000, n = 5;
      const hr = [], A = [], B = [];
      for (let i = 1; i <= n; i++) {
        hr.push(v[`hr${i}`]);
        A.push(v[`am${i}`] * 60 + v[`as${i}`]);
        B.push(v[`bm${i}`] * 60 + v[`bs${i}`]);
      }
      for (let i = 1; i < n; i++) if (hr[i] <= hr[i - 1]) return invalid('Each stage’s target heart rate must be higher than the one before.');
      const cmp = v.cmp === 'yes';
      if (A.some((t) => t <= 0) || (cmp && B.some((t) => t <= 0))) return invalid('Enter a time above zero for every stage of each test used.');
      const speedA = A.map((t) => v.dist / t), speedB = B.map((t) => v.dist / t);
      const bpk = (h, t) => h * (t / kmStage) / 60;
      const latest = cmp ? speedB : speedA;
      // Heart rate at a speed, interpolated linearly within one test's stages (null outside its range).
      const hrAt = (speeds, s) => {
        for (let i = 0; i < n - 1; i++) {
          const lo = speeds[i], hi = speeds[i + 1];
          if ((s - lo) * (s - hi) <= EPS && hi !== lo) return hr[i] + (s - lo) / (hi - lo) * (hr[i + 1] - hr[i]);
        }
        return null;
      };
      const speedAtHr = (speeds, h) => {
        if (h < hr[0] - EPS || h > hr[n - 1] + EPS) return null;
        for (let i = 0; i < n - 1; i++) if (h <= hr[i + 1] + EPS) return speeds[i] + (h - hr[i]) / (hr[i + 1] - hr[i]) * (speeds[i + 1] - speeds[i]);
        return null;
      };
      const monotone = (s) => s.every((x, i) => i === 0 || x > s[i - 1]);
      const gain = speedA.map((s, i) => (speedB[i] - s) / s * 100);
      const saved = speedA.map((s, i) => { const h = hrAt(speedB, s); return h == null ? null : hr[i] - h; });
      const avgGain = gain.reduce((a, x) => a + x, 0) / n;
      const marHr = v.hrmax - 17.5, marSpeed = speedAtHr(latest, marHr);
      const rows = hr.map((h, i) => cmp
        ? [String(h), pace(A[i] / kmStage), pace(B[i] / kmStage), q(gain[i], '%', 1), saved[i] == null ? 'outside test B' : q(saved[i], 'bpm', 1)]
        : [String(h), pace(A[i] / kmStage), q(bpk(h, A[i]), 'beats per km', 0)]);
      const value = cmp ? avgGain : bpk(hr[3], A[3]);
      const firstSaved = saved.find((s) => s != null);
      const improving = gain.every((g) => g > EPS);
      return output({ avgGain: cmp ? avgGain : null, marSpeed, saved2: saved[1], gain2: gain[1] }, cmp ? 'Average speed gained at the same heart rate (%)' : 'Beats per km at stage 4', value, cmp ? 'pct' : 'num',
        [...(cmp ? [m('Average speed gained at the same heart rate', q(avgGain, '%', 1)), m('Heart rate saved at test A’s pace (first stage inside test B)', firstSaved == null ? 'outside test B’s range' : q(firstSaved, 'bpm', 1))] : []),
          m('Beats per km, first to last stage (latest test)', `${q(bpk(hr[0], (cmp ? B : A)[0]), '', 0)} to ${q(bpk(hr[n - 1], (cmp ? B : A)[n - 1]), '', 0)}`),
          m('Pace at the marathon effort guide (maximum − 17.5 bpm)', marSpeed == null ? `${q(marHr, 'bpm', 1)} is outside the tested heart rates` : `${pace(1000 / marSpeed)} at ${q(marHr, 'bpm', 1)}`)],
        cmp ? 'Fixed-heart-rate step test: test A against test B.' : 'Fixed-heart-rate step test: test A.', 'Same course, distance, protocol and conditions for both tests; linear interpolation between stages.', {
          text: cmp ? (improving ? 'FASTER AT EVERY HEART RATE' : avgGain > EPS ? 'MIXED CHANGE' : 'NO IMPROVEMENT') : 'TEST ANALYSED', tone: cmp ? (improving ? 'good' : 'warn') : 'good',
          table: tbl(`Pace at each heart rate (${q(v.dist, 'm', 0)} stages)`, cmp ? ['Heart rate (bpm)', 'Test A pace', 'Test B pace', 'Speed gained', 'Heart rate saved at test A’s pace'] : ['Heart rate (bpm)', 'Pace', 'Beats per km'], rows),
          checks: [check('Pace rises with heart rate', monotone(speedA) && (!cmp || monotone(speedB)) ? 'pass' : 'warn', monotone(speedA) && (!cmp || monotone(speedB)) ? 'Each test gets faster at each higher heart rate.' : 'A stage is not faster than the one below it: check the lap times, wind and how steadily the heart rate was held.'),
            ...(cmp ? [check('Change between tests', improving ? 'pass' : 'warn', improving ? 'Test B is faster at every heart rate.' : 'Test B is not faster at every heart rate: heat, fatigue, illness or a different course can explain it; repeat before changing training.')] : []),
            check('Test conditions', 'verify', 'Run both tests on the same measured course at a similar time of day and temperature, after an easy day.')],
          actions: ['Repeat the test every four to six weeks under the same conditions.'],
        });
    },

    'training-load-acwr': (v) => {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const loads = days.map((d) => v[`m${d}`] * v[`r${d}`]);
      const L = loads.reduce((a, x) => a + x, 0), mean = L / 7;
      const sd = Math.sqrt(loads.reduce((a, x) => a + (x - mean) ** 2, 0) / 7);
      const chronicU = (v.w1 + v.w2 + v.w3) / 3, chronicC = (L + v.w1 + v.w2 + v.w3) / 4;
      if (chronicU <= 0) return invalid('Enter the loads of the previous weeks: the ratio needs a chronic load above zero.');
      if (L <= 0) return invalid('Enter at least one training session this week.');
      const acwr = L / chronicU, acwrC = L / chronicC;
      const mono = sd > EPS ? mean / sd : null, strain = mono == null ? null : L * mono;
      const change = v.w1 > 0 ? (L - v.w1) / v.w1 * 100 : null;
      const high = acwr > v.hi + EPS, low = acwr < v.lo - EPS, monoHigh = mono == null || mono > v.monoMax + EPS;
      return output({ L, mean, sd, acwr, acwrC, chronicU, chronicC, mono, strain, change }, 'Acute to chronic workload ratio (uncoupled)', acwr, 'num',
        [m('Weekly load', q(L, 'AU', 0)), m('Acute to chronic ratio: uncoupled / coupled', `${num(acwr, 2)} / ${num(acwrC, 2)}`), m('Chronic load: three previous weeks / four weeks', `${q(chronicU, 'AU', 0)} / ${q(chronicC, 'AU', 0)}`), m('Change from last week', change == null ? 'no load last week' : q(change, '%', 1)), m('Monotony', mono == null ? 'every day identical: very high' : num(mono, 2)), m('Strain', strain == null ? 'not defined' : q(strain, 'AU', 0))],
        'Session RPE training load for the week.', 'Session RPE load (minutes × effort); ratio limits are prompts for review, not injury predictions.', {
          text: high ? 'SHARP RISE IN LOAD' : low ? 'LOAD FALLING AWAY' : 'LOAD WITHIN YOUR RANGE', tone: high ? 'bad' : low || monoHigh ? 'warn' : 'good',
          table: tbl('Daily load', ['Day', 'Minutes', 'Effort (RPE)', 'Load (AU)'], days.map((d, i) => [d, q(v[`m${d}`], '', 0), q(v[`r${d}`], '', 1), q(loads[i], '', 0)])),
          checks: [check('Acute to chronic ratio', high ? 'fail' : low ? 'warn' : 'pass', `${num(acwr, 2)} against your range of ${num(v.lo, 2)} to ${num(v.hi, 2)}.`),
            check('Monotony', monoHigh ? 'warn' : 'pass', mono == null ? 'Every day has the same load; add easy and rest days.' : monoHigh ? `Monotony ${num(mono, 2)} is above ${num(v.monoMax, 2)}: make easy days easier or add a rest day.` : `Monotony ${num(mono, 2)} shows distinct hard and easy days.`),
            check('Week-to-week change', change != null && change > 10 + EPS ? 'warn' : 'pass', change == null ? 'No load last week to compare with.' : change > 10 + EPS ? `Load rose ${q(change, '%', 1)} on last week; hold it steady next week.` : `Load changed ${q(change, '%', 1)} on last week.`),
            check('Evidence', 'verify', 'The ratio’s link with injury is debated; use it with how you feel, sleep and any niggles.')],
          actions: ['Plan next week so the ratio returns towards 1.0 if it is high.'],
        });
    },

    'grade-adjusted-pace': (v) => {
      const flat = v.pm * 60 + v.ps;
      if (flat < 150) return invalid('Enter a flat-ground pace of at least 2:30 per km.');
      const c0 = runCost(0), rows = [];
      let total = 0, eq = 0, dist = 0, up = 0, down = 0, steepUp = false, steepDown = false;
      for (let i = 1; i <= v.n; i++) {
        const d = v[`d${i}`], h = v[`e${i}`], g = h / (d * 1000);
        if (Math.abs(g) > 0.45 + EPS) return invalid(`Section ${i} has a gradient of ${q(g * 100, '%', 1)}; the cost model covers −45 % to +45 %. Split it or check the figures.`);
        const ratio = runCost(g) / c0, t = d * flat * ratio;
        total += t; eq += d * ratio; dist += d;
        if (h > 0) up += h; else down -= h;
        if (g > 0.15 + EPS) steepUp = true;
        if (g < -0.1 - EPS) steepDown = true;
        rows.push([String(i), q(d, 'km', 2), q(h, 'm', 0), q(g * 100, '%', 1), q(ratio, '×', 3), pace(flat * ratio), hms(t)]);
      }
      return output({ total, eq, dist, up, down, avgPace: total / dist }, 'Estimated course time (minutes)', total / 60, 'minutes',
        [m('Estimated course time', hms(total)), m('Average pace', pace(total / dist)), m('Distance / equivalent flat distance', `${q(dist, 'km', 2)} / ${q(eq, 'km', 2)}`), m('Total climb / descent', `${q(up, 'm', 0)} / ${q(down, 'm', 0)}`), m('Flat-ground time for the same distance', hms(dist * flat))],
        `Grade-adjusted time for ${v.n} section${v.n > 1 ? 's' : ''} at ${pace(flat)} on the flat.`, 'Minetti et al. (2002) energy cost of running at constant metabolic power; even grade within each section; no allowance for terrain, altitude, heat or fatigue.', {
          text: 'COURSE ESTIMATE', tone: steepUp || steepDown ? 'warn' : 'good',
          table: tbl('Sections', ['Section', 'Distance', 'Height change', 'Grade', 'Cost against flat', 'Pace', 'Time'], rows),
          checks: [check('Steep climbs', steepUp ? 'warn' : 'pass', steepUp ? 'A section is steeper than 15 %: walking is usually as fast and cheaper there, and the estimate may be optimistic.' : 'No climb steeper than 15 %.'),
            check('Steep descents', steepDown ? 'warn' : 'pass', steepDown ? 'A section descends more than 10 %: braking and footing usually make real descents slower than the model.' : 'No descent steeper than 10 %.')],
          actions: ['Add time for technical terrain, aid stations, heat and fatigue in the second half.'],
        });
    },

    'sweat-rate-fluid-plan': (v) => {
      const loss = v.pre - v.post + v.drink - v.urine, hours = v.dur / 60;
      if (loss <= 0) return invalid('Mass after plus urine exceeds mass before plus fluid drunk: no sweat loss can be worked out. Check the weights and volumes.');
      const rate = loss / hours, lossPct = (v.pre - v.post) / v.pre * 100;
      const allowed = v.lim / 100 * v.pre;
      const intake = Math.min(rate, Math.max(0, rate - allowed / v.race));
      const raceFluid = intake * v.race, raceLossPct = (rate - intake) * v.race / v.pre * 100;
      const choDrink = intake * 10 * v.conc, gap = Math.max(0, v.cho - choDrink), naLoss = rate * v.na;
      const gained = v.post > v.pre + EPS;
      return output({ loss, rate, lossPct, intake, raceFluid, raceLossPct, choDrink, gap, naLoss }, 'Sweat rate (L/h)', rate, 'num',
        [m('Sweat loss / sweat rate', `${q(loss, 'L', 2)} / ${q(rate, 'L/h', 2)}`), m('Body mass change in the session', q(-lossPct, '%', 2)), m('Planned fluid per hour', q(intake, 'L/h', 2)), m('Fluid for the whole race / expected mass loss', `${q(raceFluid, 'L', 2)} / ${q(raceLossPct, '%', 2)}`), m('Carbohydrate from the drink / still to find', `${q(choDrink, 'g/h', 0)} / ${q(gap, 'g/h', 0)}`), m('Sodium lost in sweat', q(naLoss, 'mg/h', 0))],
        'Sweat rate from body mass change and a race fluid plan.', 'Mass change ≈ fluid lost (1 kg ≈ 1 L); test conditions like the race; general information, not medical advice.', {
          text: gained ? 'DRANK MORE THAN SWEATED' : 'FLUID PLAN', tone: gained || lossPct > 2 + EPS ? 'warn' : 'good',
          checks: [check('Overdrinking', gained ? 'fail' : 'pass', gained ? 'You gained mass in the session: drinking more than you sweat can lower blood sodium dangerously. Drink less.' : 'The plan never drinks more than the sweat rate.'),
            check('Session mass loss', lossPct > 2 + EPS ? 'warn' : 'pass', `Mass fell ${q(lossPct, '%', 2)} in the session${lossPct > 2 + EPS ? ', more than the 2 % often used as a guide' : ''}.`),
            check('Measurement', rate > 2.5 + EPS ? 'warn' : 'pass', rate > 2.5 + EPS ? 'A sweat rate above 2.5 L/h is unusual: recheck the scales, clothing and volumes.' : 'Sweat rate is within the commonly measured range.'),
            check('Gut tolerance', intake > 1 + EPS || v.cho > 90 + EPS ? 'warn' : 'pass', intake > 1 + EPS || v.cho > 90 + EPS ? 'More than about 1 L or 90 g of carbohydrate an hour is hard for most stomachs; practise it in training first.' : 'Intake is within what most trained athletes tolerate after practice.'),
            check('Health', 'verify', 'General information only. People with heart, kidney or blood pressure conditions, or who take diuretics, need individual advice. Severe headache, confusion or vomiting during or after an event needs urgent care (in Australia call 000).')],
          actions: ['Rehearse the plan in long training runs in similar weather before race day.'],
        });
    },

    'training-block-taper': (v) => {
      if (v.peak < v.cur - EPS) return invalid('The target peak is below the current volume: lower the current volume or raise the peak.');
      const build = v.weeks - v.taper;
      if (build < 1) return invalid('The taper takes every week before the race: shorten the taper or choose a later race.');
      const rows = [];
      let level = v.cur, reached = null, total = 0, atPeak = 0, maxLong = 0;
      for (let k = 1; k <= build; k++) {
        // No recovery week straight before the taper: the taper itself brings the volume down.
        const recovery = v.every > 0 && k % v.every === 0 && !(v.taper > 0 && k === build);
        let vol, kind;
        if (recovery) { vol = level * (1 - v.cut / 100); kind = 'Recovery'; }
        else {
          level = Math.min(v.peak, level * (1 + v.inc / 100));
          vol = level; kind = level >= v.peak - EPS ? 'Peak' : 'Build';
          if (level >= v.peak - EPS) { atPeak++; if (reached == null) reached = k; }
        }
        const long = Math.min(v.cap, v.share / 100 * vol);
        maxLong = Math.max(maxLong, long); total += vol;
        rows.push([String(k), kind, q(vol, 'km', 1), q(long, 'km', 1)]);
      }
      const finalLevel = level;
      let raceWeek = finalLevel;
      for (let j = 1; j <= v.taper; j++) {
        const vol = finalLevel * (1 - v.red / 100 * j / v.taper), long = Math.min(v.cap, v.share / 100 * vol);
        total += vol; raceWeek = vol;
        rows.push([String(build + j), j === v.taper ? 'Taper (race week)' : 'Taper', q(vol, 'km', 1), q(long, 'km', 1)]);
      }
      const ok = reached != null, jump = v.peak / v.cur;
      return output({ reached, atPeak, finalLevel, total, raceWeek, maxLong, build }, 'Highest weekly volume reached (km)', finalLevel, 'num',
        [m('Week the target peak is first reached', ok ? `week ${reached} of ${v.weeks}` : `not reached: ${q(finalLevel, 'km', 1)} by week ${build}`), m('Building weeks at peak', String(atPeak)), m('Race-week volume', q(raceWeek, 'km', 1)), m('Longest long run in the plan', q(maxLong, 'km', 1)), m('Total distance over the plan', q(total, 'km', 0))],
        `Training block of ${v.weeks} weeks from ${q(v.cur, 'km', 1)} to ${q(v.peak, 'km', 1)} a week.`, 'Percentage build with recovery weeks and a linear taper; volume only, not intensity or terrain.', {
          text: ok ? 'PEAK REACHED BEFORE THE TAPER' : 'PEAK NOT REACHED', tone: ok ? 'good' : 'bad',
          table: tbl('Week-by-week plan', ['Week', 'Type', 'Volume', 'Long run'], rows),
          checks: [check('Time to build', ok ? (atPeak >= 2 ? 'pass' : 'warn') : 'fail', ok ? (atPeak >= 2 ? `The peak is held for ${atPeak} building weeks before the taper.` : 'The peak is reached only in the last building week; there is little margin for a missed week.') : 'The target peak is not reached before the taper: lower it, start from a higher base or choose a later race.'),
            check('Rate of increase', v.inc > 10 + EPS ? 'warn' : 'pass', v.inc > 10 + EPS ? `Increases of ${q(v.inc, '%', 1)} a week are fast unless you are returning to volume you have handled before.` : `Increases of ${q(v.inc, '%', 1)} a week are within common practice.`),
            check('Size of the jump', jump > 1.5 + EPS ? 'warn' : 'pass', jump > 1.5 + EPS ? `The peak is ${num(jump, 2)} times your current volume; spread a jump this large over more than one season.` : `The peak is ${num(jump, 2)} times your current volume.`),
            check('Long run share', v.share > 35 + EPS ? 'warn' : 'pass', v.share > 35 + EPS ? 'A long run above about 35 % of the week concentrates the week’s stress in one run.' : 'The long run share is within common practice.')],
          actions: ['Repeat a week rather than progress when you are ill, injured or unusually tired.'],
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
