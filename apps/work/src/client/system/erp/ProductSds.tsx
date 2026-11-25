// BIZOMAT WHS Release W2 (docs/whs/design/design-w2.md, section 3 C 9), stream B: a product's hazardous chemical flag and
// its safety data sheets, on the product page. Product editors and WHS staff add versions (each file kept as obtained,
// the superseded ones frozen); everyone who reads products reads them. Not under engineering change orders: a sheet
// describes the material as supplied, and its versions are its history. BIZOMAT classifies nothing and writes no sheet.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, put } from '../../lib/api';
import { Icon } from '../../components/ui/Icon';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { useToast } from '../../components/ui/overlays';
import { erpPath } from './api';
import { Section } from './common';
import { SdsUploadDialog, SdsVersions, type SdsVersion } from '../whs/Chemicals';

interface View { hazchem: 'yes' | 'no' | 'not_stated'; sds: { current: SdsVersion | null; versions: SdsVersion[] }; entry: { id: string; number: string; status: string } | null; can: { editSds: boolean; editHazchem: boolean } }

const LABELS = { yes: 'Hazardous chemical', no: 'Not a hazardous chemical', not_stated: 'Not stated' } as const;

export function ProductSds({ companyId, productId, productNumber }: { companyId: string; productId: string; productNumber: string }) {
  const q = useQuery({ queryKey: ['erp', companyId, 'product-sds', productId], queryFn: () => get<View>(erpPath(companyId, `/products/${productId}/sds`)) });
  const qc = useQueryClient();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  const setFlag = async (hazchem: string) => {
    try {
      await put(erpPath(companyId, `/products/${productId}/hazchem`), { hazchem });
      toast('Saved');
      await qc.invalidateQueries({ queryKey: ['erp', companyId] });
    } catch (err) {
      toast(errorMessage(err), 'error');
      void q.refetch();
    }
  };
  return (
    <Section title="Safety data sheets" actions={d.can.editSds ? <button type="button" className="btn primary sm" onClick={() => setAdding(true)}><Icon name="upload" size={14} /> Add a version</button> : undefined}>
      <div className="row wrap">
        <label htmlFor="ps-hazchem">Hazardous chemical</label>
        <select id="ps-hazchem" className="select" value={d.hazchem} disabled={!d.can.editHazchem} onChange={(e) => void setFlag(e.target.value)}>
          {Object.entries(LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        {d.entry ? <Link className="btn sm" to={`/c/${encodeURIComponent(companyId)}/whs/chemicals/${d.entry.id}`}>In the WHS register as {d.entry.number}</Link> : null}
      </div>
      <p className="small muted">Each sheet is kept as obtained; the classification shown is the one written on it. BIZOMAT classifies nothing.</p>
      <SdsVersions versions={d.sds.versions} />
      {adding ? <SdsUploadDialog title={`A safety data sheet for ${productNumber}`} path={erpPath(companyId, `/products/${productId}/sds`)} current={d.sds.current?.id ?? null} onClose={() => setAdding(false)} onSaved={() => void q.refetch()} /> : null}
    </Section>
  );
}
