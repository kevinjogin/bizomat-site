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
        if(f.unit==="AUD" && Math.abs(v*100-Math.round(v*100))>0.000001)return {error:"Enter whole Australian cents."};
        if (f.integer && !Number.isInteger(v)) return { error: `${f.label}: enter a whole number.` };
        values[f.key] = v;
      }
    }
    return { values };
  }
  const pct = x => q(x,"%"), money = x => q(x,"AUD",2), count = x => num(x,0);
  function screen(values, label, value, margin, metrics, summary, scope, table) {
    const ok = margin >= -1e-9;
    return result(ok ? 'TARGET MET' : 'TARGET MISSED', ok ? 'good' : 'warn', summary, metrics, scope, {
      values, primary: primary(label,value,'engineering'), table,
      checks: [check('Planning check',ok ? 'pass' : 'fail',summary),check('Scope','verify',scope)],
      actions: ['Confirm the observation period, eligibility and quality requirements before acting.']
    });
  }
  function review(values,label,value,status,summary,metrics,scope) {
    return result(status,'warn',summary,metrics,scope,{
      values,primary:primary(label,value,'engineering'),
      checks:[check('Planning review','verify',summary),check('Scope','verify',scope)],
      actions:['Verify the evidence, time window and approvals before taking action.']
    });
  }
  const cents = x => Math.round(100*x);
  const aud = x => x/100;
  const methods = {
    'batch-traceability': ({a,b,both,unknown}) => {
      if(both>Math.min(a,b)) return invalid('Shared serials cannot exceed either run.');
      const linked=a+b-both, total=linked+unknown;
      return review({linked,unknown,total},'Units to review',total,'REVIEW SCOPE',
        count(total)+' distinct units to review.',[m('Linked units',count(linked)),m('Unresolved additional units',count(unknown)),m('Shared serials removed',count(both))],
        'Assumes all additional units are distinct. Verify identity records and scope.');
    },
    'recall-reconciliation': ({total,held,returned,remote}) => {
      const controlled=held+returned+remote, gap=total-controlled, coverage=100*controlled/total;
      if(gap<0)return invalid('Controlled counts exceed scope. Check duplicate serials.');
      return review({controlled,gap,coverage},'Unresolved units',gap,gap?'OPEN BALANCE':'BALANCED',
        count(gap)+' units outside the recorded controls.',[m('Controlled',count(controlled)),m('Coverage',pct(coverage)),m('Unresolved',count(gap))],
        'Check unique serials and current evidence. Quantity balance cannot authorise closure.');
    },
    'mock-recall-performance': ({total,found,minutes,limit,goal}) => {
      if(found>total)return invalid('Verified records cannot exceed requested records.');
      const coverage=100*found/total, missing=total-found, margin=limit-minutes;
      return screen({coverage,missing,margin},'Record coverage (%)',coverage,Math.min(coverage-goal,margin),
        [m('Unverified records',count(missing)),m('Coverage goal',pct(goal)),m('Time margin',q(margin,'min')),m('Elapsed',q(minutes,'min'))],
        pct(coverage)+' verified. '+q(Math.abs(margin),'min')+(margin<0?' over time.':' remaining.'),'Exercise checkpoint only. A trace does not establish physical control.');
    },
    'warranty-claim-rate': ({sold,claims,failed}) => {
      if(failed>sold||failed>claims||(!failed&&claims))return invalid('For confirmed single unit claims, check unique units against claims and shipments.');
      const rate=100*claims/sold, ppm=1000000*failed/sold, repeat=claims-failed;
      return review({rate,ppm,repeat},'Claims per hundred units',rate,'COHORT REVIEW',
        q(rate,'claims per hundred shipped'),[m('Failed units',pct(100*failed/sold)),m('Failed units per million',q(ppm,'ppm')),m('Additional events',count(repeat))],
        'Use cohorts with comparable follow up and one confirmed unit per case.');
    },
    'poor-quality-cost': v => {
      const {scrap,rework,returns,warranty,overlap}=v;
      if(overlap>Math.min(returns,warranty)) return invalid('Shared charges cannot exceed either external amount.');
      const internal=aud(cents(scrap)+cents(rework)), external=aud(cents(returns)+cents(warranty)-cents(overlap)), total=aud(cents(internal)+cents(external));
      return review({internal,external,total},'Failure cost (AUD)',total,'COST REVIEW',
        money(total)+' before supplier recovery.',[m('Internal',money(internal)),m('External',money(external)),m('Overlap removed',money(overlap))],
        'Exclude GST. Use distinct charges apart from the identified overlap.');
    },
    'supplier-cost-recovery': v => {
      const eligible=cents(v.gross)-cents(v.excluded), settled=cents(v.cash)+cents(v.credit), approved=cents(v.approved);
      if(approved>eligible||settled>approved)return invalid('Check exclusions, approval and settlement against the preceding balance.');
      const pending=aud(eligible-approved), due=aud(approved-settled), open=aud(eligible-settled);
      return review({eligible:aud(eligible),settled:aud(settled),pending,due,open},'Unsettled request (AUD)',open,open?'OPEN CLAIM':'BALANCED',
        money(open)+' unresolved including unapproved amounts.',[m('Eligible',money(aud(eligible))),m('Awaiting approval',money(pending)),m('Approved outstanding',money(due)),m('Settled',money(aud(settled)))],
        'Exclude GST. Unapproved requests are not confirmed debts.');
    }
  };
  window.GOCORE_CALC_PARTS = window.GOCORE_CALC_PARTS || [];
  window.GOCORE_CALC_PARTS.push((id) => {
    if (!Object.prototype.hasOwnProperty.call(methods, id)) return;
    const tool = window.GOCORE_TOOLS.find((t) => t.id === id);
    const inputs = read(tool);
    return inputs.error ? invalid(inputs.error) : methods[id](inputs.values);
  });
})();
