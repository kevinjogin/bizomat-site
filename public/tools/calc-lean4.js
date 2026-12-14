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
  const methods = {
    'production-kit-availability': v => {
      const a=Math.floor(v.a/v.pa), b=Math.floor(v.b/v.pb), c=Math.floor(v.c/v.pc);
      const capacity=Math.min(a,b,c), kits=Math.min(capacity,v.plan), gap=v.plan-kits;
      const limits=['A','B','C'].filter((_,i)=>[a,b,c][i]===capacity).join(', ');
      return screen({a,b,c,capacity,kits,gap,coverage:100*kits/v.plan},'Complete kits allocated',kits,-gap,
        [m('A capacity',count(a)),m('B capacity',count(b)),m('C capacity',count(c)),m('Limiting components',limits),m('Order gap',count(gap)),m('Material coverage',pct(100*kits/v.plan))],
        count(kits)+' complete kits for '+count(v.plan)+' planned assemblies.','Only the three listed components are considered. Confirm all other requirements before release.');
    },
    'material-shortage': v => {
      if (v.blocked>v.stock) return invalid('Excluded stock cannot exceed the recorded balance.');
      const required=v.plan*v.per, now=v.stock-v.blocked, supply=now+v.due;
      const shortage=Math.max(0,required-supply), packs=Math.ceil(shortage/v.pack), buy=packs*v.pack, closing=supply+buy-required;
      if (!Number.isSafeInteger(required) || !Number.isSafeInteger(buy)) return invalid('Reduce the quantities to a single production lot.');
      return screen({required,now,supply,shortage,packs,buy,closing},'Missing pieces',shortage,-shortage,
        [m('Required',count(required)),m('Usable now',count(now)),m('Projected supply',count(supply)),m('Packs required',count(packs)),m('Proposed pieces',count(buy)),m('After purchase and use',count(closing))],
        count(shortage)+' pieces missing at the deadline before any new purchase.','Assumes the proposed packs arrive before use. Recheck all receipts and order multiples.');
    },
    'production-readiness': v => {
      if(v.passed>v.checks || v.signed>v.approvals) return invalid('Completed checks and approvals must belong to the required list.');
      const names=['Materials','Labour','Tooling','Approvals'];
      const rates=[v.kits/v.plan,v.hours/v.need,v.passed/v.checks,v.signed/v.approvals].map(x=>100*Math.min(1,x));
      const outstanding=names.filter((_,i)=>rates[i]<100), score=rates.reduce((s,x)=>s+x,0)/4;
      const [materials,labour,tooling,approvals]=rates;
      return review({score,materials,labour,tooling,approvals,open:outstanding.length},'Readiness score (%)',score,
        outstanding.length?'INCOMPLETE':'CHECKS COVERED', outstanding.length?'Outstanding areas include '+outstanding.join(', ')+'.':'All four reported requirements are covered.',
        names.map((name,i)=>m(name,pct(rates[i]))).concat(m('Mean score',pct(score))),
        'Equal weights describe progress only. A complete score does not authorise production.');
    },
    'inventory-ageing': v => {
      const bands=[0,0,0,0];
      for (const k of ['a','b','c','d']) {
        const days=v[k];
        bands[days<=30?0:days<=90?1:days<=180?2:3]+=v['v'+k];
      }
      const [young,recent,mature,old]=bands, total=young+recent+mature+old;
      if(!total) return invalid('Enter a positive remaining value for at least one lot.');
      const over=mature+old, share=100*over/total;
      return screen({young,recent,mature,old,total,over,share},'Value over 90 days (%)',share,v.goal-share,
        [m('0 to 30 days',money(young)),m('31 to 90 days',money(recent)),m('91 to 180 days',money(mature)),m('Over 180 days',money(old)),m('Total',money(total)),m('Over 90 days',money(over))],
        pct(share)+' above ninety days against '+pct(v.goal)+' allowed.','Use original receipt ages of remaining lots. Age is a review trigger only.');
    },
    'excess-stock': v => {
      const demand=Math.max(v.forecast,v.firm), need=demand+v.reserve, now=Math.max(0,v.stock-need);
      const balance=v.stock+v.incoming-need, excess=Math.max(0,balance), gap=Math.max(0,-balance), value=excess*v.cost;
      return review({demand,need,now,balance,excess,gap,value},'Projected surplus units',excess,
        excess?'SURPLUS':gap?'SHORTFALL':'BALANCED',count(excess)+' surplus pieces and '+count(gap)+' missing against the closing requirement.',
        [m('Demand basis',count(demand)),m('Including reserve',count(need)),m('Current surplus',count(now)),m('Projected surplus',count(excess)),m('Surplus value',money(value)),m('Gap',count(gap))],
        'Use an inclusive forecast. Surplus value is not cash released. Confirm the timing of demand before any transfer.');
    },
    'obsolete-stock-recovery': v => {
      const sale=v.sale-v.sellCost, reuse=v.avoid-v.reuseCost, recycling=v.scrap-v.recycleCost, disposal=-v.dispose;
      const values=[sale,reuse,recycling,disposal], names=['Resale','Reuse','Recycling','Disposal'];
      const best=Math.max(...values), cash=Math.max(sale,-v.reuseCost,recycling,disposal), advantage=best-disposal;
      const leaders=names.filter((_,i)=>Math.abs(values[i]-best)<1e-8);
      return review({sale,reuse,recycling,disposal,best,cash,advantage},'Best net benefit (AUD)',best,leaders.length>1?'TIED OPTIONS':'COMPARE ROUTES',
        'Highest net benefit from '+leaders.join(', ')+'. Confirm eligibility before choosing.',
        [m('Net resale',money(sale)),m('Reuse including avoided spend',money(reuse)),m('Net recycling',money(recycling)),m('Net disposal',money(disposal)),m('Best immediate cash outcome',money(cash)),m('Benefit over disposal',money(advantage))],
        'Whole lot comparison excluding GST. Reuse avoids a purchase and pays the reuse costs. It generates no sale proceeds.');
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
