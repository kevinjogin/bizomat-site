// BIZOMAT workshop inspection. All screen limits are user inputs.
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
  const um = x => q(x, 'µm', 6);
  const mm = x => q(x, 'mm', 8);
  const range = a => Math.max(...a) - Math.min(...a);
  const mean = a => a.reduce((s,x) => s+x,0) / a.length;
  const angles = (a, x, step) => a.flatMap((v,i) => v === x ? [i*step+'°'] : []).join(', ');
  const sweep = (v,key) => Array.from({length:8}, (_,i) => v[key+i]);
  function report(values, label, value, metrics, margin, limit, table) {
    // Ignore representation noise at an inclusive comparison boundary (margin in µm).
    const ok = margin >= -1e-8;
    const detail = 'Signed margin ' + um(Math.abs(margin) < 1e-8 ? 0 : margin);
    return result(ok ? 'WITHIN LIMIT' : 'OUTSIDE LIMIT', ok ? 'good' : 'bad',
      ok ? 'The sample meets the entered limit.' : 'The sample exceeds an entered limit.',
      [...metrics, m('Margin', detail)], limit, {
        values, primary: primary(label, value, 'engineering'), table,
        checks: [check('Sample comparison', ok ? 'pass' : 'fail', detail), check('Scope', 'verify', limit)],
        actions: ['Confirm the measurement setup, uncertainty and applicable decision rule before release.']
      });
  }
  const methods = {
    'bore-diameter-measurement': v => {
      if (v.low > v.high) return invalid('The upper size must be at least the lower size.');
      const deviation = (v.work - v.zero) * (v.sense === 'larger' ? 1 : -1);
      const diameter = v.master + deviation / 1000;
      if (diameter <= 0) return invalid('Check the ring, direction and signed readings. Diameter must be positive.');
      return report({diameter, deviation}, 'Diameter (mm)', diameter,
        [m('Local diameter', mm(diameter)),m('Change from ring',um(deviation)),m('Size window',mm(v.low)+' to '+mm(v.high))],
        1000*Math.min(diameter-v.low,v.high-diameter),'Use calibrated diametral indications at one section and direction.');
    },
    'bore-ovality-check': v => {
      const a = [v.d0,v.d1,v.d2,v.d3], low = Math.min(...a), high = Math.max(...a), spread = range(a)*1000;
      return report({spread, low, high, average: mean(a)}, 'Sample spread (µm)', spread,
        [m('Sample spread',um(spread)),m('Minimum',mm(low)+' at '+angles(a,low,45)),m('Maximum',mm(high)+' at '+angles(a,high,45)),m('Mean diameter',mm(mean(a)))],
        v.limit-spread,'Sampled diameters can miss odd lobes. Check absolute size and form independently.');
    },
    'bore-profile-analysis': v => {
      const delta = (v.exit-v.entry)*1000, slope = delta/v.span;
      const middle = (v.mid-(v.entry+v.exit)/2)*1000, spread = range([v.entry,v.mid,v.exit])*1000;
      const shape = v.mid > Math.max(v.entry,v.exit) ? 'Barrel candidate' : v.mid < Math.min(v.entry,v.exit) ? 'Waist candidate'
        : spread === 0 ? 'Equal samples' : Math.abs(middle)<1e-8 ? 'Linear taper candidate'
        : (v.entry>v.exit ? 'Larger entry' : 'Larger exit')+' • check for bellmouth';
      return report({delta,slope,middle,spread}, 'Axial spread (µm)', spread,
        [m('Sample pattern',shape),m('Axial spread',um(spread)),m('End change',um(delta)),m('End slope',q(slope,'µm/mm',7)),m('Middle departure',um(middle))],
        v.limit-spread,'Use equally spaced sections. Confirm the pattern with additional depths and directions.');
    },
    'shaft-runout': v => {
      const a = sweep(v,'a'), high = Math.max(...a), low = Math.min(...a), tir = range(a);
      return report({tir,high,low},'Sampled travel (µm)',tir,
        [m('Indicated range',um(tir)),m('Highest',um(high)+' at '+angles(a,high,45)),m('Lowest',um(low)+' at '+angles(a,low,45))],
        v.limit-tir,'One sampled track can miss peaks. Check the datum, mounting and full sweep.');
    },
    'dial-indicator-repeatability': v => {
      const a = sweep(v,'a'), b = sweep(v,'b'), changes = b.map((x,i)=>x-a[i]);
      const absolute = changes.map(Math.abs), worst = Math.max(...absolute), shift = mean(changes);
      return report({worst,shift,first:range(a),repeat:range(b)},'Maximum paired change (µm)',worst,
        [m('Largest difference',um(worst)+' at '+angles(absolute,worst,45)),m('Mean shift',um(shift)),m('First range',um(range(a))),m('Repeat range',um(range(b)))],
        v.limit-worst,'Use matching marks and a common zero. This comparison cannot establish gauge capability.',
        tbl('Matched observations',['Index','First','Repeat','Change'],a.map((x,i)=>[i*45+'°',um(x),um(b[i]),um(changes[i])])));
    },
    'v-block-lobing': v => {
      const angle = 180-360/Number(v.lobes), factor = 1+1/Math.sin(angle*Math.PI/360);
      const geometry = [m('Required included angle',q(angle,'°',5)),m('Ideal amplification',q(factor,''))];
      if (v.matched !== 'yes') return result('VERIFY SUPPORT','warn','Conversion withheld until the angle is confirmed.',geometry,
        'Only a matched V supports this conversion.',{values:{angle,factor}, primary:primary('Required angle (°)',angle),
        checks:[check('Support','verify','Confirm the included angle and bisector.')], actions:['Verify the lobe count independently.']});
      const radial = v.travel/factor;
      return report({radial,angle,factor},'Radial variation (µm)',radial,[m('Estimated radial variation',um(radial)),...geometry],
        v.limit-radial,'Requires a matched support, central indicator and a known single pattern of equal odd lobes.');
    },
  };
  window.GOCORE_CALC_PARTS = window.GOCORE_CALC_PARTS || [];
  window.GOCORE_CALC_PARTS.push((id) => {
    if (!Object.prototype.hasOwnProperty.call(methods, id)) return;
    const tool = window.GOCORE_TOOLS.find((t) => t.id === id);
    const inputs = read(tool);
    return inputs.error ? invalid(inputs.error) : methods[id](inputs.values);
  });
})();
