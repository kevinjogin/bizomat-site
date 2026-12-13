// BIZOMAT operational excellence. All screen limits are user inputs.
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
  const min = x => q(x,'min'), pct = x => q(x,'%'), aud = x => 'A$' + num(x,2);
  function screen(values, label, value, margin, metrics, summary, scope, table) {
    const ok = margin >= -1e-9;
    return result(ok ? 'TARGET MET' : 'TARGET MISSED', ok ? 'good' : 'warn', summary, metrics, scope, {
      values, primary: primary(label,value,'engineering'), table,
      checks: [check('Entered target',ok ? 'pass' : 'fail',summary),check('Scope','verify',scope)],
      actions: ['Confirm the observation period, eligibility and quality requirements before acting.']
    });
  }
  const methods = {
    'smed-changeover-analysis': v => {
      const retained = v.before-v.prep-v.after;
      if (retained < -1e-9) return invalid('Eligible portions must fit within the current setup without overlap.');
      const spill = Math.max(0,v.prep-v.available), stop = Math.max(0,retained)+spill;
      const saved = v.after+Math.min(v.prep,v.available), reduction = 100*saved/v.before;
      return screen({stop,saved,spill,reduction,retained:Math.max(0,retained)},'Stopped setup (min)',stop,v.goal-stop,
        [m('New stop',min(stop)),m('Retained work',min(Math.max(0,retained))),m('Preparation spill',min(spill)),m('Time recovered',min(saved)),m('Reduction',pct(reduction))],
        min(stop)+' stopped against '+min(v.goal)+' allowed.','Count only approved non-overlapping portions. Moved work still consumes resources.');
    },
    'parallel-setup-time': v => {
      const finishB = v.delay+v.b, serial = v.start+v.a+v.b+v.end;
      const elapsed = v.start+Math.max(v.a,finishB)+v.end, saved = serial-elapsed;
      const path = Math.abs(v.a-finishB)<1e-9 ? 'Both paths' : v.a>finishB ? 'Path A' : 'Path B';
      return screen({serial,elapsed,saved,finishB},'Concurrent duration (min)',elapsed,v.goal-elapsed,
        [m('Serial plan',min(serial)),m('Proposed plan',min(elapsed)),m('Elapsed saving',min(saved)),m('Controlling finish',path),m('Finish separation',min(Math.abs(v.a-finishB)))],
        min(elapsed)+' elapsed against '+min(v.goal)+' allowed.','Confirm independent resources. Negative savings indicate a slower proposal.');
    },
    'first-good-part-time': v => {
      if (v.failed && !v.retry) return invalid('Supply the elapsed time of a failed attempt when trials failed.');
      const trials = v.failed*v.retry, complete = v.ready+trials+v.cycle, release = complete+v.approval;
      return screen({trials,complete,release},'Release time (min)',release,v.goal-release,
        [m('Setup',min(v.ready)),m('Failed trials',min(trials)),m('First good unit complete',min(complete)),m('Approved release',min(release)),m('After readiness',min(release-v.ready))],
        'Release at '+min(release)+' against '+min(v.goal)+' allowed.','Use elapsed segments without overlap. Record actual approval separately from machine readiness.');
    },
    'rolled-throughput-yield': v => {
      const a = v.starts*v.a/100, b = a*v.b/100, clean = b*v.c/100, rty = v.a*v.b*v.c/10000;
      return screen({a,b,clean,rty,loss:v.starts-clean},'Rolled yield (%)',rty,rty-v.goal,
        [m('Rolled yield',pct(rty)),m('Expected clean units',num(clean,5)),m('Expected first losses',num(v.starts-clean,5))],
        pct(rty)+' against '+pct(v.goal)+' required.','Use conditional first-pass yields from a common route. Expected counts can be fractional.',
        tbl('Expected clean flow',['Stage','Entering clean','Still clean','First loss'],[[v.starts,a],[a,b],[b,clean]].map(([x,y],i)=>[String(i+1),num(x,5),num(y,5),num(x-y,5)])));
    },
    'rework-capacity-loss': v => {
      if (v.extra && !v.units) return invalid('Additional visits require at least one returned unit.');
      const visits = v.units+v.extra, minutes = visits*v.minutes, hours = minutes/60;
      const share = 100*hours/v.hours, cycles = minutes/v.cycle, balance = v.hours-hours;
      return screen({visits,hours,share,cycles,balance},'Rework share (%)',share,v.goal-share,
        [m('Visits',num(visits,0)),m('Occupied',q(hours,'h')),m('Rework share',pct(share)),m('Equivalent cycles',num(cycles,4)),m('Remaining',q(balance,'h'))],
        pct(share)+' used against '+pct(v.goal)+' allowed.','Negative remaining hours indicate overload. Equivalent cycles are not guaranteed output.');
    },
    'rework-versus-scrap': v => {
      const net = v.replace+v.dispose-v.credit, recovery = v.attempt+(1-v.success/100)*net;
      const advantage = net*v.success/100-v.attempt;
      const tie = Math.abs(advantage)<1e-9, favour = advantage>0;
      const threshold = net>0 ? v.attempt/net*100 : null;
      const summary = tie ? 'Both routes have equal expected cost.' : (favour?'Recovery':'Replacement')+' costs '+aud(Math.abs(advantage))+' less per rejected unit in expectation.';
      return result(tie?'EQUAL COST':favour?'RECOVERY LOWER':'REPLACEMENT LOWER', 'warn',summary,
        [m('Net replacement',aud(net)),m('Expected recovery route',aud(recovery)),m('Recovery advantage',aud(advantage)),m('Break-even success',threshold===null?'No positive net replacement cost':threshold>100?'Above 100%':pct(threshold))],
        'One authorised attempt only. Values in Australian dollars excluding GST.',{
        primary:primary('Recovery advantage (AUD)',advantage,'engineering'),values:{net,recovery,advantage,...(threshold===null?{}:{threshold})},
        checks:[check('Cost comparison','verify',summary),check('Quality route','verify','Confirm both routes are authorised before using cost.')],
        actions:['Verify the estimated recovery rate and disposal terms. Exclude sunk costs.']
      });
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
