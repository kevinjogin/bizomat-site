// KEVOS® CAD geometry
(() => {
  const q = (value, unit, digits = 4) => {
    if (value === 0) value = 0; // no negative zero
    const formatted = value !== 0 && Math.abs(value) < 10 ** -digits
      ? fmtPrimary('engineering', value) : num(value, digits);
    return `${formatted}${unit ? ` ${unit}` : ''}`;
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

  function report(id, values, units, note, exceeded = false) {
    const labels = window.WORKOS_GUIDES[id].outputs;
    const numbers = Object.values(values);
    return result(exceeded ? 'REFINE' : 'CALCULATED', exceeded ? 'warn' : 'good',
      labels[0] + ': ' + q(numbers[0], units[0]),
      numbers.map((v,i) => m(labels[i], q(v, units[i]))), note, {
        values, primary: primary(labels[0], numbers[0], 'engineering'),
        checks: [check('Geometry', exceeded ? 'fail' : 'verify', note)],
        actions: ['Verify the origin, direction and units against the drawing.']
      });
  }
  const station = ({span, rise, x}, id) => {
    if (x > span) return invalid('The station must lie within the full span.');
    const u = x / span;
    if (id === 'parabola-station') {
      return report(id, {height:4*rise*u*(1-u), drop:rise*(1-2*u)**2, mirror:span-x},
        ['mm','mm','mm'], 'Height and drop together equal the centre rise.');
    }
    const slope = 4*rise/span*(1-2*u);
    return report(id, {angle:Math.atan(slope)*180/Math.PI, slope, change:100*slope},
      ['°','','mm'], 'Signed direction from positive X. The rise over 100 mm follows the tangent line.');
  };
  const methods = {
    'parabola-station': station,
    'parabola-tangent': station,
    'parabola-chord-gap': ({span,rise,segments,limit},id) => {
      const gap = rise/segments**2;
      let minimum = Math.ceil(Math.sqrt(rise/limit));
      if (minimum>1 && rise/(minimum-1)**2 <= limit) minimum--;
      if (rise/minimum**2 > limit) minimum++;
      return report(id, {gap, minimum, vertices:minimum+1}, ['mm','intervals','points'],
        (gap>limit ? 'Over budget. ' : 'Within vertical budget. ') + 'Use ' + minimum + ' equal intervals of ' + q(span/minimum,'mm',7) + ' nominally. Keep exact spacing in CAD.', gap>limit);
    },
    'helix-development': ({diameter,lead,sweep},id) => {
      const c = Math.PI*diameter, turns = sweep/360;
      const angle = Math.atan2(lead,c)*180/Math.PI;
      return report(id, {length:Math.hypot(c,lead)*turns, axial:lead*turns, angle, axis:90-angle},
        ['mm','mm','°','°'], 'Angles describe the underlying helix even at zero travel.');
    },
    'helix-station-xyz': ({diameter,lead,sweep,phase},id) => {
      const end = (sweep+phase)%360, a = end*Math.PI/180;
      const x = end===90 || end===270 ? 0 : diameter/2*Math.cos(a);
      const y = end===0 || end===180 ? 0 : diameter/2*Math.sin(a);
      return report(id, {x,y,z:lead*(sweep/360),end}, ['mm','mm','mm','°'],
        'Viewed from positive Z, the point travels anticlockwise and advances in positive Z.');
    },
    'helix-chord-length': ({diameter,lead,segments,turns},id) => {
      const t = Math.PI/segments, c = Math.PI*diameter, b = diameter*Math.sin(t)*segments;
      const full = Math.hypot(c,lead), polygon = Math.hypot(b,lead);
      // Rationalise the difference of lengths. Use the series for 1 - sinc(t) near zero.
      const diff = t<0.01 ? c*t*t*(1/6-t*t/120+t**4/5040) : c-b;
      const loss = turns*diff*(c+b)/(full+polygon);
      return report(id, {loss,chord:polygon/segments,polyline:polygon*turns,length:full*turns},
        ['mm','mm','mm','mm'], 'This is the accumulated length difference, not a local surface gap.');
    }
  };
  window.GOCORE_CALC_PARTS = window.GOCORE_CALC_PARTS || [];
  window.GOCORE_CALC_PARTS.push((id) => {
    if (!Object.prototype.hasOwnProperty.call(methods, id)) return;
    const tool = window.GOCORE_TOOLS.find((t) => t.id === id);
    const inputs = read(tool);
    return inputs.error ? invalid(inputs.error) : methods[id](inputs.values, id);
  });
})();
