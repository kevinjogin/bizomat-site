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
  const pct = x => q(x,"%"), hours = x => q(x,"h"), count = x => num(x,0);
  function screen(values, label, value, margin, metrics, summary, scope, table) {
    const ok = margin >= -1e-9;
    return result(ok ? 'TARGET MET' : 'TARGET MISSED', ok ? 'good' : 'warn', summary, metrics, scope, {
      values, primary: primary(label,value,'engineering'), table,
      checks: [check('Entered target',ok ? 'pass' : 'fail',summary),check('Scope','verify',scope)],
      actions: ['Confirm the observation period, eligibility and quality requirements before acting.']
    });
  }
  const methods = {
    'maintenance-backlog': v => {
      if (v.blocked > v.open) return invalid('Blocked work cannot exceed outstanding hours.');
      const ready = v.open - v.blocked, cover = ready / v.capacity, net = v.capacity - v.incoming;
      const clear = ready === 0 ? 0 : net > 0 ? ready / net : null;
      return screen({ready,cover,net,...(clear === null ? {} : {clear})},'Ready backlog (weeks)',cover,v.goal-cover,
        [m('Ready work',hours(ready)),m('Ready cover',q(cover,'weeks')),m('Net reduction per week',hours(net)),m('Time to clear',clear === null ? 'No clearance at current rates' : q(clear,'weeks'))],
        q(cover,'weeks')+' of ready work against '+q(v.goal,'weeks')+' allowed.',
        'The target applies to ready cover. New work reduces the capacity available to clear the queue.');
    },
    'maintenance-schedule-compliance': v => {
      if (v.done > v.jobs || v.earned > v.hours || (v.done === 0) !== (v.earned === 0) ||
          (v.done === v.jobs) !== (v.earned === v.hours)) return invalid('Reconcile the completed jobs and their positive estimates with the original plan.');
      const jobs = 100*v.done/v.jobs, labour = 100*v.earned/v.hours;
      return screen({jobs,labour,deferred:v.jobs-v.done,remaining:v.hours-v.earned},'Job compliance (%)',jobs,jobs-v.goal,
        [m('Jobs completed',pct(jobs)),m('Planned hours completed',pct(labour)),m('Jobs deferred',count(v.jobs-v.done)),m('Unfinished estimates',hours(v.hours-v.earned))],
        pct(jobs)+' of jobs completed against '+pct(v.goal)+' required.','Use original estimates for completed jobs. Actual hours and new jobs stay outside this comparison.');
    },
    'emergency-maintenance-ratio': v => {
      const total = v.staff+v.external, emergency = v.urgent+v.callout;
      if (!total || v.urgent > v.staff || v.callout > v.external) return invalid('Enter positive combined labour and keep emergency hours within each source total.');
      const share = 100*emergency/total;
      return screen({total,emergency,share,other:total-emergency},'Emergency share (%)',share,v.goal-share,
        [m('Maintenance labour',hours(total)),m('Emergency labour',hours(emergency)),m('Other maintenance',hours(total-emergency)),m('Emergency share',pct(share))],
        pct(share)+' emergency work against '+pct(v.goal)+' allowed.','Do not average individual team percentages. Other labour may include reactive work.');
    },
    'otif-calculator': v => {
      const misses = v.late+v.short-v.both;
      if (v.both > Math.min(v.late,v.short) || misses > v.orders) return invalid('Overlap must fit both failure lists and distinct failures must fit orders due.');
      const passed = v.orders-misses, otif = 100*passed/v.orders;
      const gap = Math.max(0,Math.ceil(v.orders*v.goal/100-1e-8)-passed);
      return screen({otif,passed,misses,gap},'OTIF (%)',otif,otif-v.goal,
        [m('On time and in full',pct(otif)),m('Passing orders',count(passed)),m('Timing only',count(v.late-v.both)),m('Quantity only',count(v.short-v.both)),m('Both failures',count(v.both)),m('Passes short of target',count(gap))],
        pct(otif)+' against '+pct(v.goal)+' required.','Each due order counts once. The gap describes this fixed population.');
    },
    'order-fill-rate': v => {
      const open = v.orders-v.complete, missing = v.units-v.filled;
      if (open < 0 || missing < open || v.filled < v.complete || (!open && missing)) return invalid('Each complete order needs at least one filled unit and each incomplete order needs at least one missing unit.');
      const unit = 100*v.filled/v.units, order = 100*v.complete/v.orders;
      return screen({unit,order,missing,open},'Unit fill (%)',unit,unit-v.goal,
        [m('First shipment units',pct(unit)),m('Complete orders',pct(order)),m('Missing units',count(missing)),m('Incomplete orders',count(open))],
        pct(unit)+' unit fill against '+pct(v.goal)+' required.','Credit each original line only up to the quantity requested. Later shipments are separate.');
    },
    'backlog-recovery': v => {
      const net = v.capacity-v.demand, end = Math.max(0,v.backlog-net*v.weeks);
      const required = v.demand+Math.ceil(v.backlog/v.weeks), extra = Math.max(0,required-v.capacity);
      const weeks = !v.backlog ? 0 : net > 0 ? Math.ceil(v.backlog/net) : null;
      return screen({required,extra,end,net,...(weeks === null ? {} : {weeks})},'Extra units per week',extra,-extra,
        [m('Required per week',count(required)),m('Extra per week',count(extra)),m('Closing queue at current rate',count(end)),m('Weeks to clear opening queue',weeks === null ? 'No clearance at current rates' : count(weeks))],
        count(end)+' units outstanding after '+count(v.weeks)+' weeks at current output.','Assumes constant demand, whole interchangeable units and no advance production.');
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
