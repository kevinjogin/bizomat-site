// Standard cost history (batch B2): on a product's page, each standard set by an approved standard cost change, by element
// (src/worker/erp/standard-cost.ts). Changes are made in Product Management, Costing, Standard cost (the modules framework).
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { Section } from './common';
import { erpPath, money } from './api';
import { modulePage } from './objects/api';

interface HistoryView {
  standardCostCents: number | null;
  currency: string;
  history: {
    changeId: string;
    changeNumber: string;
    effectiveDate: string;
    previousCents: number | null;
    costCents: number;
    elements: { materials: number; labour: number; machine: number; outsourcing: number; overheads: number };
    basis: string;
    currency: string;
    appliedAt: number;
    appliedByName: string | null;
  }[];
  note: string;
}

export function StandardCostHistory({ companyId, productId }: { companyId: string; productId: string }) {
  const q = useQuery({ queryKey: ['erp', companyId, 'standard-costs', productId], queryFn: () => get<HistoryView>(erpPath(companyId, `/products/${productId}/standard-costs`)), retry: false });
  const v = q.data;
  if (!v) return null;
  return (
    <Section title="Standard cost history" actions={<Link className="btn sm" to={modulePage(companyId, 'standard_cost')}>Standard cost changes</Link>}>
      {v.history.length ? (
        <div className="crm-table-scroll">
          <table className="data-table responsive small">
            <thead><tr><th>Change</th><th>Effective</th><th className="num">Was</th><th className="num">Materials</th><th className="num">Conversion</th><th className="num">Standard</th></tr></thead>
            <tbody>
              {v.history.map((h) => (
                <tr key={h.changeId}>
                  <td data-label="Change"><Link className="mt-num" to={modulePage(companyId, 'standard_cost', `/sc_change/${h.changeId}`)}>{h.changeNumber}</Link>{h.basis ? <div className="muted small">{h.basis}</div> : null}</td>
                  <td data-label="Effective">{h.effectiveDate}</td>
                  <td data-label="Was" className="num">{money(h.previousCents, h.currency)}</td>
                  <td data-label="Materials" className="num">{money(h.elements.materials, h.currency)}</td>
                  <td data-label="Conversion" className="num">{money(h.elements.labour + h.elements.machine + h.elements.outsourcing + h.elements.overheads, h.currency)}</td>
                  <td data-label="Standard" className="num"><strong>{money(h.costCents, h.currency)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted small">No standard cost change has been applied to this product yet. A change sets the standard by element, rolled up from the bill of materials and routing for a made product, and someone else approves it.</p>
      )}
      <p className="muted small">{v.note}</p>
    </Section>
  );
}
