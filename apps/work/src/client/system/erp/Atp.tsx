// Available to promise (batch B1): on a product's page, the first date a quantity can be promised to a customer without
// taking stock already promised to anyone else, with the dated supply and demand it comes from (src/worker/erp/atp.ts).
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { Section } from './common';
import { erpPath } from './api';

interface AtpView {
  quantity: number;
  uom: string;
  availableToday: number;
  promisableToday: number;
  promiseDate: string | null;
  note: string;
  events: { date: string; kind: 'purchase' | 'production' | 'sales' | 'material'; reference: string; quantity: number; balance: number }[];
}

const KIND: Record<AtpView['events'][number]['kind'], string> = { purchase: 'Purchase order', production: 'Manufacturing order', sales: 'Sales order', material: 'Material for' };

export function AvailableToPromise({ companyId, productId }: { companyId: string; productId: string }) {
  const [qty, setQty] = useState('1');
  const n = Number(qty);
  const ok = Number.isFinite(n) && n > 0;
  const q = useQuery({ queryKey: ['erp', companyId, 'atp', productId, n], queryFn: () => get<AtpView>(erpPath(companyId, `/products/${productId}/atp?qty=${n}`)), enabled: ok, retry: false });
  const v = q.data;
  return (
    <Section title="Available to promise">
      <div className="row wrap">
        <label className="row small" htmlFor="atp-qty">Quantity</label>
        <input id="atp-qty" className="input erp-qty-input" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value.replace(/[^0-9.]/g, ''))} aria-invalid={!ok || undefined} />
        {v ? (
          <strong className="small">{v.promiseDate ? `Can be promised on ${v.promiseDate}` : 'Not covered by planned supply'}</strong>
        ) : null}
      </div>
      {v ? (
        <>
          <p className="muted small">Available now {v.availableToday} {v.uom}; {v.promisableToday} {v.uom} can be promised today without taking stock promised to others. {v.note}</p>
          {v.events.length ? (
            <table className="data-table responsive small">
              <thead><tr><th>Date</th><th>From</th><th className="num">Quantity</th><th className="num">Projected</th></tr></thead>
              <tbody>
                {v.events.slice(0, 50).map((e, i) => (
                  <tr key={i}><td data-label="Date">{e.date}</td><td data-label="From">{KIND[e.kind]} {e.reference}</td><td className="num" data-label="Quantity">{e.quantity > 0 ? `+${e.quantity}` : e.quantity}</td><td className="num" data-label="Projected">{e.balance}</td></tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </>
      ) : null}
    </Section>
  );
}
