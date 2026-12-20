// KEVOS® batch 108: athletics engineering. Track lane staggers and surface quantities, drag-free projectile range,
// energy model of the vertical jumps, sprinter air drag, combined events points, heats and seeding, pace and splits.
// Physical relations and published constants only: the combined events coefficients are those of the published
// scoring formula, the 0.23 m² drag area and the altitude factor come from a published sprint model, and every
// track dimension, rate, efficiency and limit is an input the user can change.
(() => {
  const q = (value, unit, digits = 4) => {
    if (value === 0) value = 0; // no negative zero
    const formatted = value !== 0 && Math.abs(value) < 10 ** -digits
      ? fmtPrimary('engineering', value) : num(value, digits);
    return `${formatted}${unit ? ` ${unit}` : ''}`;
  };
  const aud = (x) => `${x < 0 ? '−' : ''}A\u0024${num(Math.round(Math.abs(x)), 0)}`;
  const tbl = (caption, head, rows) => ({ caption, head, rows });
  /** Seconds as m:ss.ss (or h:mm:ss.s from one hour). */
  const clock = (s) => {
    const neg = s < 0; s = Math.abs(s);
    if (s >= 3600) {
      const h = Math.floor(s / 3600), mm = Math.floor((s - h * 3600) / 60), ss = s - h * 3600 - mm * 60;
      return `${neg ? '−' : ''}${h}:${String(mm).padStart(2, '0')}:${ss.toFixed(1).padStart(4, '0')}`;
    }
    const mm = Math.floor(s / 60), ss = s - mm * 60;
    return `${neg ? '−' : ''}${mm}:${ss.toFixed(2).padStart(5, '0')}`;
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
    const { checks = [], actions = [], ...rest } = extra;
    return result('CALCULATED', 'warn', summary, metrics, limit, {
      primary: primary(label, value, 'engineering'), values,
      checks: [...checks, check('Model and application', 'verify', limit)],
      actions: [...actions, 'Check the method, input sources and limitations below before using this result.'],
      ...rest,
    });
  }
  const EPS = 1e-9;
  const ceilMm = (x) => Math.ceil(Math.round(x * 1e6) / 1000) / 1000;
  const roundMm = (x) => Math.round(x * 1000) / 1000;
  // Races run in lanes: bends in lanes and whether athletes cut in after the break line.
  const RACES = { 200: [1, false], 400: [2, false], 800: [1, true], '4x100': [3, false], '4x400': [3, true] };
  // Combined events scoring formula: [event, A, B, C, kind, field key]; kind t = time (s), j = jump (cm), w = throw (m).
  const DEC = [['100 m', 25.4347, 18, 1.81, 't', 'd100'], ['Long jump', 0.14354, 220, 1.4, 'j', 'dlj'], ['Shot put', 51.39, 1.5, 1.05, 'w', 'dsp'],
    ['High jump', 0.8465, 75, 1.42, 'j', 'dhj'], ['400 m', 1.53775, 82, 1.81, 't', 'd400'], ['110 m hurdles', 5.74352, 28.5, 1.92, 't', 'd110'],
    ['Discus', 12.91, 4, 1.1, 'w', 'ddt'], ['Pole vault', 0.2797, 100, 1.35, 'j', 'dpv'], ['Javelin', 10.14, 7, 1.08, 'w', 'djt'],
    ['1500 m', 0.03768, 480, 1.85, 't', 'd1500']];
  const HEP = [['100 m hurdles', 9.23076, 26.7, 1.835, 't', 'h100h'], ['High jump', 1.84523, 75, 1.348, 'j', 'hhj'], ['Shot put', 56.0211, 1.5, 1.05, 'w', 'hsp'],
    ['200 m', 4.99087, 42.5, 1.81, 't', 'h200'], ['Long jump', 0.188807, 210, 1.41, 'j', 'hlj'], ['Javelin', 15.9803, 3.8, 1.04, 'w', 'hjt'],
    ['800 m', 0.11193, 254, 1.88, 't', 'h800']];

  /** Drag-free range for speed v, angle th (degrees), height difference dh; null if the landing height is never reached. */
  function flight(v, th, dh, g) {
    const r = th * Math.PI / 180, vx = v * Math.cos(r), vy = v * Math.sin(r), disc = vy * vy + 2 * g * dh;
    if (disc < 0) return null;
    const t = (vy + Math.sqrt(disc)) / g;
    if (!(t > 0)) return null;
    return { t, R: vx * t, vy };
  }

  const methods = {
    'track-lane-stagger': (v) => {
      if (v.dn >= v.w) return invalid('The line of running in lanes 2 and beyond must lie inside the lane: make it smaller than the lane width.');
      const [bends, cut] = RACES[v.ev], r1 = v.R + v.d1, rows = [];
      let outer = null, lap1 = 0;
      for (let n = 1; n <= v.lanes; n++) {
        const rn = n === 1 ? r1 : v.R + (n - 1) * v.w + v.dn, dr = rn - r1;
        const allow = cut ? Math.hypot(v.S, dr) - v.S : 0, st = bends * Math.PI * dr + allow;
        const mark = n === 1 ? 0 : roundMm(bends * ceilMm(Math.PI * dr) + allow), lap = 2 * v.S + 2 * Math.PI * rn;
        if (n === 1) lap1 = lap;
        rows.push([String(n), rn.toFixed(3), lap.toFixed(3), st.toFixed(4), mark.toFixed(3)]);
        outer = { n, rn, lap, st, mark, allow, dr };
      }
      const r2 = v.lanes >= 2 ? v.R + v.w + v.dn : r1, st2 = bends * Math.PI * (r2 - r1) + (cut ? Math.hypot(v.S, r2 - r1) - v.S : 0);
      const std = Math.abs(lap1 - 400) <= 0.01, widthOk = v.w >= 1.21 - EPS && v.w <= 1.23 + EPS;
      const nameOf = { 200: '200 m', 400: '400 m', 800: '800 m', '4x100': '4 × 100 m', '4x400': '4 × 400 m' }[v.ev];
      return output({ lap1, lapOut: outer.lap, st2, stOut: outer.st, markOut: outer.mark, allowOut: outer.allow }, `Stagger of lane ${outer.n} (m)`, outer.st,
        [m('Lap length in lane 1 (line of running)', q(lap1, 'm', 3)), m(`Lap length in lane ${outer.n}`, q(outer.lap, 'm', 3)), m('Stagger of lane 2', q(st2, 'm', 4)), m(`Stagger of lane ${outer.n}`, `${q(outer.st, 'm', 4)} (marking value ${q(outer.mark, 'm', 3)})`), m('Bends run in lanes', `${bends}${cut ? ', then cut in after the break line' : ''}`), m(`Cut-in allowance in lane ${outer.n}`, cut ? q(outer.allow, 'm', 4) : 'none: the race stays in lanes')],
        `Staggers for the ${nameOf} on a track of ${v.lanes} lanes.`, 'Two equal straights and two semicircular bends; distance measured along the line of running.', {
          text: 'STAGGERS CALCULATED', tone: std && widthOk ? 'good' : 'warn',
          table: tbl(`Line of running, lap length and stagger (m), ${nameOf}`, ['Lane', 'Radius of the line of running', 'Lap length', 'Stagger (exact)', 'Marking value'], rows),
          checks: [check('Lap length in lane 1', std ? 'pass' : 'warn', std ? `${q(lap1, 'm', 3)}: a 400 m track on its line of running.` : `${q(lap1, 'm', 3)}: not a 400 m lap; staggers are for this track's own geometry.`),
            check('Lane width', widthOk ? 'pass' : 'warn', widthOk ? `${q(v.w, 'm', 3)} is within the standard 1.22 m ± 0.01 m.` : `${q(v.w, 'm', 3)} differs from the standard 1.22 m ± 0.01 m; check the governing body's requirements for the level of competition.`),
            check('Survey and certification', 'verify', 'Have start lines set out and checked by a surveyor; a track used for records must be measured and certified under the governing body’s rules.')],
          actions: ['Mark each start line square to the lane, measuring along the line of running from the finish.'],
        });
    },

    'running-track-surface-quantities': (v) => {
      if (v.lw >= v.w) return invalid('The lane line must be narrower than the lane.');
      const W = v.lanes * v.w, oval = 2 * v.S * W + Math.PI * ((v.R + W) ** 2 - v.R ** 2), area = oval + v.extra;
      let lines = 0;
      for (let k = 1; k <= v.lanes; k++) lines += 2 * v.S + 2 * Math.PI * (v.R + k * v.w - v.lw / 2);
      const paint = lines * v.lw, vol = area * v.t / 1000, surfaceCost = area * v.rate, lineCost = lines * v.mrate;
      const cost = (surfaceCost + lineCost) * (1 + v.cont / 100), L = v.S + 2 * (v.R + W), Bo = 2 * (v.R + W);
      const perM2 = area > 0 ? cost / area : 0, lowCont = v.cont < 10 - EPS;
      return output({ W, oval, area, lines, paint, vol, cost, L, B: Bo, perM2 }, 'Total surfaced area (m²)', area,
        [m('Width of the running lanes', q(W, 'm', 3)), m('Surfaced area of the oval lanes', q(oval, 'm²', 1)), m('Total surfaced area', q(area, 'm²', 1)), m('Overall length × width of the oval', `${q(L, 'm', 2)} × ${q(Bo, 'm', 2)}`), m('Total length of lane lines', q(lines, 'm', 1)), m('Painted area of lane lines', q(paint, 'm²', 1)), m('Volume of surfacing material', q(vol, 'm³', 2)), m('Budget: surface / lines / total with contingency', `${aud(surfaceCost)} / ${aud(lineCost)} / ${aud(cost)}`)],
        `Surface quantities for a ${v.lanes}-lane oval track.`, 'Two equal straights and semicircular bends of one radius; extra areas as entered; your own rates.', {
          text: 'QUANTITIES CALCULATED', tone: lowCont ? 'warn' : 'good',
          table: tbl('Area build-up', ['Part', 'Area (m²)'], [['Straights (both)', q(2 * v.S * W, '', 1)], ['Bends (both)', q(oval - 2 * v.S * W, '', 1)], ['Extra areas', q(v.extra, '', 1)], ['Total', q(area, '', 1)]]),
          checks: [check('Contingency', lowCont ? 'warn' : 'pass', lowCont ? `${q(v.cont, '%', 1)} is low for an early estimate; ground conditions and base works often change the cost.` : `${q(v.cont, '%', 1)} allowed.`),
            check('What the budget covers', 'verify', 'Surface and lane lines only: earthworks, base, drainage, kerbs, field event facilities, fencing and equipment are separate.')],
          actions: ['Ask at least two specialist contractors to quote on the same specification and quantities.'],
        });
    },

    'throw-release-range': (v) => {
      const dh = v.h - v.hl, f = flight(v.v, v.th, dh, v.g);
      if (!f) return invalid('At this speed and angle the implement never reaches the landing height. Raise the speed or the angle, or lower the landing height.');
      if (2 * v.v * v.v + 2 * v.g * dh <= 0 || v.v * v.v + 2 * v.g * dh < 0) return invalid('The landing point is too high for this release speed at any angle.');
      const peak = f.vy > 0 ? v.h + f.vy * f.vy / (2 * v.g) : v.h;
      const opt = Math.asin(Math.min(1, v.v / Math.sqrt(2 * v.v * v.v + 2 * v.g * dh))) * 180 / Math.PI;
      const Rmax = v.v / v.g * Math.sqrt(v.v * v.v + 2 * v.g * dh), lost = Rmax - f.R;
      const fv = flight(v.v + 0.1, v.th, dh, v.g), fa = flight(v.v, Math.min(89.999, v.th + 1), dh, v.g);
      const gainV = fv ? fv.R - f.R : 0, gainA = fa ? fa.R - f.R : 0, close = Math.abs(v.th - opt) <= 3 + EPS;
      return output({ R: f.R, t: f.t, peak, opt, Rmax, lost, gainV, gainA }, 'Range (m)', f.R,
        [m('Range from the release point', q(f.R, 'm', 3)), m('Flight time', q(f.t, 's', 3)), m('Peak height', q(peak, 'm', 3)), m('Best angle for this speed and height (no drag)', q(opt, '°', 2)), m('Range at the best angle', q(Rmax, 'm', 3)), m('Distance lost to the angle', q(lost, 'm', 3)), m('Gain from 0.1 m/s more speed', q(gainV, 'm', 3)), m('Gain from one more degree', q(gainA, 'm', 3))],
        'Drag-free range of a thrown implement.', 'No air drag or lift; speed, angle and height independent; range measured from the release point.', {
          text: 'RANGE CALCULATED', tone: close ? 'good' : 'warn',
          checks: [check('Release angle', close ? 'pass' : 'warn', close ? `Within 3° of the drag-free best angle of ${q(opt, '°', 1)}; a better angle adds at most ${q(lost, 'm', 2)}.` : `${q(Math.abs(v.th - opt), '°', 1)} from the drag-free best angle of ${q(opt, '°', 1)}; the angle costs ${q(lost, 'm', 2)}.`),
            check('Speed against angle', gainV > gainA ? 'pass' : 'warn', `0.1 m/s more speed adds ${q(gainV, 'm', 3)}; one more degree adds ${q(gainA, 'm', 3)}.`),
            check('Real athletes', 'verify', 'Throwers release more slowly at steeper angles, so an athlete’s own best angle is lower than the drag-free value (Linthorne, 2001). Use discus and javelin results only as a rough guide: their flight is aerodynamic.')],
          actions: ['Measure release speed, angle and height from video at a known frame rate and scale before comparing throws.'],
        });
    },

    'jump-energy-height': (v) => {
      const g = 9.81, pv = v.ev === 'pv';
      const rise = pv ? v.eta * v.v * v.v / (2 * g) : v.vz * v.vz / (2 * g), push = pv ? v.push : 0;
      const peak = v.h0 + rise + push, best = peak - v.margin, margin = best - v.bar, gap = v.bar + v.margin - v.h0 - push;
      const need = gap <= 0 ? 0 : pv ? Math.sqrt(2 * g * gap / v.eta) : Math.sqrt(2 * g * gap);
      const have = pv ? v.v : v.vz, ok = margin >= -EPS, name = pv ? 'pole vault' : 'high jump', unitName = pv ? 'take-off speed' : 'vertical take-off velocity';
      return output({ rise, peak, best, margin, need, have }, 'Highest bar cleared (m)', best,
        [m('Rise of the centre of mass', q(rise, 'm', 3)), m('Peak height of the centre of mass', q(peak, 'm', 3)), m('Highest bar cleared', q(best, 'm', 3)), m('Margin over the target bar', q(margin, 'm', 3)), m(`${unitName[0].toUpperCase()}${unitName.slice(1)} needed for the target bar`, q(need, 'm/s', 3)), m(`${unitName[0].toUpperCase()}${unitName.slice(1)} entered`, q(have, 'm/s', 3))],
        `Energy model of the ${name}.`, pv ? 'Run-up kinetic energy at the efficiency entered becomes height, plus the push; no pole mechanics.' : 'Vertical take-off velocity becomes height; no arm or leg action after take-off.', {
          text: ok ? 'TARGET BAR WITHIN REACH' : 'TARGET BAR OUT OF REACH', tone: ok ? 'good' : 'bad',
          checks: [check('Target bar', ok ? 'pass' : 'fail', ok ? `Clears ${q(v.bar, 'm', 2)} with ${q(margin, 'm', 3)} to spare.` : `Falls ${q(-margin, 'm', 3)} short of ${q(v.bar, 'm', 2)}: needs ${q(need, 'm/s', 2)} against ${q(have, 'm/s', 2)}.`),
            check('Assumed values', pv ? 'verify' : 'pass', pv ? 'The energy share and the push are assumptions unless measured; change them to see how much they matter.' : 'Only the vertical take-off velocity and the centre of mass heights are used.'),
            check('Safety', 'verify', 'Pole selection, grip height, run-up and landing equipment are decided by a qualified coach under the rules, never from this calculation.')],
          actions: ['Measure run-up or take-off speed with timing gates or video before using the result to set goals.'],
        });
    },

    'sprint-wind-drag': (v) => {
      const rho = v.rho0 * Math.exp(-0.000125 * v.H), u = v.v - v.w, F = 0.5 * rho * v.cda * u * Math.abs(u);
      const F0 = 0.5 * rho * v.cda * v.v * v.v, P = F * v.v, P0 = F0 * v.v, change = 100 * (F - F0) / F0, legal = v.w <= v.lim + EPS;
      const pushing = u < 0;
      return output({ rho, u, F, P, F0, P0, change }, 'Drag force (N)', F,
        [m('Air density at the altitude', q(rho, 'kg/m³', 4)), m('Air speed relative to the athlete', q(u, 'm/s', 3)), m('Drag force', q(F, 'N', 3)), m('Power against drag', q(P, 'W', 1)), m('Drag force / power in still air', `${q(F0, 'N', 3)} / ${q(P0, 'W', 1)}`), m('Change in drag from still air', q(change, '%', 1)), m('Wind reading against the limit', `${q(v.w, 'm/s', 1)} against +${q(v.lim, 'm/s', 1)}`)],
        'Air drag on a running athlete.', 'Steady speed and steady wind along the straight; drag area as entered.', {
          text: legal ? 'WIND WITHIN THE LIMIT' : 'WIND ASSISTED', tone: legal ? 'good' : 'warn',
          checks: [check('Wind for records', legal ? 'pass' : 'fail', legal ? `+${q(Math.max(0, v.w), 'm/s', 1)} or less: within the limit for records in the sprints, sprint hurdles, long jump and triple jump.` : `${q(v.w, 'm/s', 1)} exceeds +${q(v.lim, 'm/s', 1)}: the result stands for the competition but not for records.`),
            check('Direction of the air force', pushing ? 'warn' : 'pass', pushing ? 'The tail wind is faster than the athlete, so the air pushes forward; the drag force is negative.' : 'The air resists the athlete.'),
            check('Share of the effort', 'verify', 'Drag is part of the total effort: Pugh estimated about 16% of the energy for a 10.0 s 100 m. Do not read the drag change as a time change.')],
          actions: ['Use the official wind reading for the race or attempt, not a reading from another part of the stadium.'],
        });
    },

    'combined-events-points': (v) => {
      const dec = v.ev === 'dec', table = dec ? DEC : HEP, target = dec ? v.dtarget : v.htarget;
      const rows = [], pts = [];
      for (const [name, A, B, C, kind, key] of table) {
        const p = v[key], x = kind === 't' ? B - p : kind === 'j' ? p * 100 - B : p - B;
        const score = x > 0 ? Math.floor(A * x ** C + 1e-9) : 0;
        pts.push({ name, score });
        rows.push([name, kind === 't' ? (p >= 60 ? `${clock(p)} (${q(p, 's', 2)})` : q(p, 's', 2)) : q(p, 'm', 2), String(score)]);
      }
      const total = pts.reduce((s, x) => s + x.score, 0), gap = total - target, ok = gap >= 0;
      const sorted = [...pts].sort((a, b) => b.score - a.score), zero = pts.filter((x) => x.score === 0);
      rows.forEach((r, i) => r.push(total ? q(100 * pts[i].score / total, '%', 1) : '0 %'));
      const comp = dec ? 'decathlon' : 'heptathlon';
      return output({ total, gap, best: sorted[0].score, worst: sorted[sorted.length - 1].score }, 'Total points', total,
        [m('Total points', String(total)), m('Average per event', q(total / table.length, 'points', 0)), m('Strongest event', `${sorted[0].name}, ${sorted[0].score} points`), m('Weakest event', `${sorted[sorted.length - 1].name}, ${sorted[sorted.length - 1].score} points`), m('Gap to the target total', `${gap >= 0 ? '+' : ''}${gap} points against ${target}`)],
        `Points for a ${comp} of ${table.length} events.`, 'Published combined events scoring formula; fully automatic times; points rounded down in each event.', {
          text: ok ? 'TARGET REACHED' : 'BELOW TARGET', tone: ok ? 'good' : 'warn',
          table: tbl(`${comp[0].toUpperCase()}${comp.slice(1)} points by event`, ['Event', 'Performance', 'Points', 'Share of total'], rows),
          checks: [check('Target total', ok ? 'pass' : 'fail', ok ? `${total} reaches ${target} by ${gap} points.` : `${total} is ${-gap} points short of ${target}.`),
            check('Events scoring no points', zero.length ? 'warn' : 'pass', zero.length ? `${zero.map((x) => x.name).join(', ')} scored 0: check the entry (times in seconds, marks in metres) or the result.` : 'Every event scored.'),
            check('Timing and conditions', 'verify', 'Use fully automatic times; hand times are converted under the rules first. Wind and implement rules are not checked here.')],
          actions: ['Compare the result with the official scoring software or printed tables before publishing results.'],
        });
    },

    'heats-and-lanes-allocation': (v) => {
      if (v.A >= v.N) {
        return output({ h: 1, Q: v.N, qt: 0, minutes: v.race, empty: Math.max(0, v.L - v.N) }, 'Heats needed', v.N > v.L ? Math.ceil(v.N / v.L) : 1,
          [m('Athletes entered / advancing', `${v.N} / ${v.A}`), m('Round needed', 'none: everyone entered advances')],
          'No preliminary round is needed.', 'Advancing number at least the entries.', {
            text: 'NO ROUND NEEDED', tone: 'good',
            checks: [check('Next round fits the lanes', v.N <= v.L ? 'pass' : 'warn', v.N <= v.L ? `${v.N} athletes fit one race of ${v.L} lanes.` : `${v.N} athletes do not fit one race of ${v.L} lanes: the next round itself needs heats.`)],
          });
      }
      const h = Math.ceil(v.N / v.L), seeds = Array.from({ length: h }, () => []);
      for (let s = 1; s <= v.N; s++) {
        const rnd = Math.floor((s - 1) / h), pos = (s - 1) % h;
        seeds[rnd % 2 === 0 ? pos : h - 1 - pos].push(s);
      }
      // Heat sizes are those the serpentine deal leaves: they differ by at most one.
      const sizes = seeds.map((x) => x.length), smallest = Math.min(...sizes);
      const Q = Math.min(Math.floor(v.A / h), smallest), qt = v.A - Q * h;
      const minutes = h * (v.race + v.turn), empty = h * v.L - v.N;
      const show = (list) => list.length <= 12 ? list.join(', ') : `${list.slice(0, 6).join(', ')} … ${list.slice(-3).join(', ')}`;
      const rows = sizes.map((n, i) => [`Heat ${i + 1}`, String(n), String(v.L - n), String(Q), show(seeds[i])]);
      const fits = v.A <= v.L, losersOk = qt <= h;
      return output({ h, Q, qt, minutes, empty, smallest }, 'Heats needed', h,
        [m('Heats', String(h)), m('Athletes in each heat', sizes.join(', ')), m('Qualifiers by place per heat', String(Q)), m('Fastest losers on time', String(qt)), m('Empty lanes across the round', String(empty)), m('Duration of the round', q(minutes, 'min', 1))],
        `Round plan for ${v.N} athletes in ${v.L} lanes, ${v.A} advancing.`, 'Balanced heats; qualifiers by place from every heat, the rest on time; serpentine seeding by the ranking supplied.', {
          text: 'ROUND PLANNED', tone: fits && losersOk && Q >= 1 ? 'good' : 'warn',
          table: tbl('Heats and seeds (seed 1 is the fastest entry)', ['Heat', 'Athletes', 'Empty lanes', 'Qualify by place', 'Seeds'], rows),
          checks: [check('Qualifying on place', Q >= 1 ? 'pass' : 'warn', Q >= 1 ? `The first ${Q} in each heat go through.` : 'Fewer advancing places than heats: everyone qualifies on time, so heats cannot be raced for places.'),
            check('Fastest losers', losersOk ? 'pass' : 'warn', losersOk ? `${qt} place${qt === 1 ? '' : 's'} decided on time.` : `${qt} places on time is more than one per heat: consider more qualifiers by place.`),
            check('Next round fits one race', fits ? 'pass' : 'warn', fits ? `${v.A} athletes fit one race of ${v.L} lanes.` : `${v.A} athletes need ${Math.ceil(v.A / v.L)} races in the next round.`),
            check('Championship rules', 'verify', 'Where the competition’s rules publish heat and qualifying tables and lane draws, follow them instead.')],
          actions: ['Publish the heats, the qualifying rule and the start times before the call room opens.'],
        });
    },

    'race-pace-splits': (v) => {
      const n = v.neg / 100, half = v.D / 2, v1 = half * (1 + 1 / (1 + n)) / v.T, v2 = v1 * (1 + n);
      const avg = v.D / v.T, km = 1000 * v.T / v.D, perLap = v.lap * v.T / v.D;
      const step = v.D / v.lap > 100 ? 1000 : v.lap, rem = v.D % step, first = rem > 1e-9 ? rem : step;
      const at = (d) => d <= half ? d / v1 : half / v1 + (d - half) / v2, rows = [];
      let prev = 0;
      for (let d = first; d <= v.D + 1e-9; d += step) {
        const t = at(d);
        rows.push([q(d, 'm', 0), clock(t), q(t - prev, 's', 2)]);
        prev = t;
      }
      const T2 = v.T * (v.D2 / v.D) ** v.k, inRange = v.T >= 210 - EPS && v.T <= 13800 + EPS && T2 >= 210 - EPS && T2 <= 13800 + EPS;
      return output({ avg, km, perLap, v1, v2, T2 }, 'Pace per lap (s)', perLap,
        [m('Average speed', `${q(avg, 'm/s', 3)} (${q(avg * 3.6, 'km/h', 2)})`), m('Pace per kilometre', clock(km)), m(`Pace per ${q(v.lap, 'm', 0)} lap`, `${clock(perLap)} (${q(perLap, 's', 2)})`), m('First-half / second-half speed', `${q(v1, 'm/s', 3)} / ${q(v2, 'm/s', 3)}`), m(`Predicted time for ${q(v.D2, 'm', 0)}`, clock(T2))],
        `Pace plan for ${q(v.D, 'm', 0)} in ${clock(v.T)}.`, 'Steady pace within each half; Riegel power law for the prediction.', {
          text: 'PACE PLANNED', tone: inRange ? 'good' : 'warn',
          table: tbl(step === v.lap ? 'Clock time at each lap mark' : 'Clock time at each kilometre mark (more than 100 laps)', ['Distance', 'Clock time', 'Segment time'], rows),
          checks: [check('Range of the prediction', inRange ? 'pass' : 'warn', inRange ? 'Both times lie within about 3.5 to 230 minutes, the range of Riegel’s analysis.' : 'One of the times is outside about 3.5 to 230 minutes, the range of Riegel’s analysis; treat the prediction with caution.'),
            check('Split plan', Math.abs(v.neg) <= 3 + EPS ? 'pass' : 'warn', Math.abs(v.neg) <= 3 + EPS ? (v.neg === 0 ? 'Even pace.' : `Second half ${q(v.neg, '%', 1)} ${v.neg > 0 ? 'faster' : 'slower'} than the first.`) : 'A split of more than 3% between halves is unusual; check the plan.')],
          actions: ['Write the clock times, not the segment times, on the pace card: they are what the athlete sees on the track clock.'],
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
