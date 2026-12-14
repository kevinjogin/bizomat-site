// BIZOMAT operational excellence. All screen limits are user inputs.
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
  const pct = x => q(x,"%"), minutes = x => q(x,"min"), count = x => num(x,0);
  function screen(values, label, value, margin, metrics, summary, scope, table) {
    const ok = margin >= -1e-9;
    return result(ok ? 'TARGET MET' : 'TARGET MISSED', ok ? 'good' : 'warn', summary, metrics, scope, {
      values, primary: primary(label,value,'engineering'), table,
      checks: [check('Planning check',ok ? 'pass' : 'fail',summary),check('Scope','verify',scope)],
      actions: ['Confirm the observation period, eligibility and quality requirements before acting.']
    });
  }
  const up = x => Math.ceil(x - Number.EPSILON*Math.abs(x)*2);
  const methods = {
    'inventory-accuracy': v => {
      const accepted = v.exact+v.within;
      if (accepted > v.checked) return invalid('Exact and additional accepted records must fit the count sample.');
      const exact = 100*v.exact/v.checked, accuracy = 100*accepted/v.checked, misses = v.checked-accepted;
      return screen({exact,accuracy,accepted,misses},'Accepted records (%)',accuracy,accuracy-v.goal,
        [m('Exact accuracy',pct(exact)),m('Accepted accuracy',pct(accuracy)),m('Nonmatching records',count(v.checked-v.exact)),m('Outside tolerance',count(misses))],
        pct(accuracy)+' accepted against '+pct(v.goal)+' required.','Use a single first count per record. Additional accepted differences exclude exact matches.');
    },
    'stock-variance': v => {
      const delta = v.physical-v.book, value = delta*v.cost, absolute = Math.abs(value);
      const relative = v.book ? 100*delta/v.book : null;
      return screen({delta,value,absolute,...(relative === null ? {} : {relative})},'Signed variance (AUD)',value,v.limit-Math.abs(delta),
        [m('Count less ERP',count(delta)),m('Signed value',q(value,'AUD',2)),m('Absolute value',q(absolute,'AUD',2)),m('Relative difference',relative === null ? 'Undefined at zero ERP quantity' : pct(relative))],
        count(Math.abs(delta))+' pieces different against '+count(v.limit)+' allowed.','Positive means surplus and negative means shortage. Standard cost excludes GST. Verify transactions before any adjustment.');
    },
    'cycle-counting-planner': v => {
      if ((v.a && v.fa>v.days)||(v.b && v.fb>v.days)||(v.c && v.fc>v.days)) return invalid('An active class cannot require more distinct count days than are available.');
      const a = v.a*v.fa, b = v.b*v.fb, c = v.c*v.fc, annual = a+b+c;
      const average = annual/v.days, daily = Math.ceil(average), spare = v.slots*v.days-annual;
      return screen({a,b,c,annual,average,daily,spare},'Minimum daily slots',daily,spare,
        [m('A visits',count(a)),m('B visits',count(b)),m('C visits',count(c)),m('Annual counts',count(annual)),m('Mean per day',q(average,'')),m('Annual spare slots',count(spare))],
        count(daily)+' slots needed per day against '+count(v.slots)+' available.','Negative spare slots represent a shortfall. Check access, repeat spacing and time per visit separately.');
    },
    'kanban-cards': v => {
      const use = v.rate*v.lead/60, protectedUnits = use*(100+v.buffer)/100;
      const cards = up(protectedUnits/v.size), units = cards*v.size, gap = Math.max(0,cards-v.current);
      return screen({use,protectedUnits,cards,units,gap},'Required cards',cards,v.current-cards,
        [m('Lead demand',q(use,'pieces')),m('Protected demand',q(protectedUnits,'pieces')),m('Required cards',count(cards)),m('Authorised pieces',count(units)),m('Card shortfall',count(gap))],
        count(cards)+' cards needed against '+count(v.current)+' active.','Signal on opening. Authorised pieces are a loop limit, not a count of available stock.');
    },
    'two-bin-replenishment': v => {
      const use = v.rate*v.lead/60, packs = up((use+v.reserve)/v.pack), bin = packs*v.pack;
      const pair = 2*bin, cover = 60*bin/v.rate;
      return screen({use,packs,bin,pair,cover},'Pieces per bin',bin,v.current-bin,
        [m('Expected consumption',q(use,'pieces')),m('Packs per bin',count(packs)),m('One full bin',count(bin)),m('Both bins full',count(pair)),m('One full bin covers',minutes(cover))],
        count(bin)+' pieces needed per bin against '+count(v.current)+' currently loaded.','The empty signal leaves only the second bin available. Required cover includes the reserve and pack rounding.');
    },
    'milk-run-planner': v => {
      const loads = Math.ceil(v.bins/v.slots), frequency = up(v.shift/v.interval), rounds = Math.max(loads,frequency);
      const spacing = v.shift/rounds, margin = spacing-v.trip, slots = rounds*v.slots, possible = Math.floor(v.shift/v.trip+Number.EPSILON*(v.shift/v.trip)*2);
      return screen({loads,frequency,rounds,spacing,margin,slots,possible},'Required circuits',rounds,possible-rounds,
        [m('Load minimum',count(loads)),m('Service minimum',count(frequency)),m('Planned spacing',minutes(spacing)),m('Planned delivery slots',count(slots)),m('Margin per circuit',minutes(margin)),m('Maximum complete circuits',count(possible))],
        count(rounds)+' circuits required and '+count(possible)+' fit the shift.','Even spacing on one repeating route. Planned slots require feasible timing and demand spread across the trips.');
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
