// The way back from a Finance journal to the BIZOMAT ERP record that posted it (a fixed asset's depreciation, a
// disposal, a pay run, a revenue schedule, a cost allocation: postings.ts and disposals.ts). Finance's journal list
// names the record and links its page in the ERP; the ERP checks, when the page opens, that the person may see it.
//
// The company is the one the Finance workspace belongs to (companyOfTool), so a journal is only ever matched with that
// company's own records.
import { placeholders } from '../../lib/util';
import { companyOfTool } from '../../platform/context';
import { OBJECT_BY_KEY } from '../../../shared/erp-objects';

export interface ErpJournalLink {
  /** For example "Disposal FAD-00003". */
  label: string;
  /** The record's page inside the ERP, under /erp: /c/<company>/m/<module>/<object>/<id>. */
  path: string;
}

/** The ERP record behind each journal posted from the ERP, and behind each reversal of one, by journal id. */
export async function erpJournalLinks(db: D1Database, orgId: string, journals: { id: string; sourceType: string; reversesId: string | null }[]): Promise<Map<string, ErpJournalLink>> {
  const out = new Map<string, ErpJournalLink>();
  // a reversal points at the journal it reverses; the ERP's journals are Finance's manual ones
  const of = new Map<string, string>();
  for (const j of journals) {
    if (j.sourceType === 'manual') of.set(j.id, j.id);
    else if (j.sourceType === 'reversal' && j.reversesId) of.set(j.id, j.reversesId);
  }
  if (!of.size) return out;
  const companyId = await companyOfTool(db, 'finance', orgId);
  if (!companyId) return out;
  const refs = [...new Set(of.values())];
  const rows = await db
    .prepare(
      `SELECT e.target_ref, e.source_type, e.source_id, o.number FROM erp_integration_events e
         JOIN erp_objects o ON o.company_id = e.company_id AND o.id = e.source_id AND o.object = e.source_type
        WHERE e.company_id = ? AND e.target_org_id = ? AND e.kind IN ('finance.journal', 'finance.reversed') AND e.target_ref IN (${placeholders(refs.length)})`,
    )
    .bind(companyId, orgId, ...refs)
    .all<{ target_ref: string; source_type: string; source_id: string; number: string }>();
  const byRef = new Map<string, ErpJournalLink>();
  for (const r of rows.results) {
    const def = OBJECT_BY_KEY[r.source_type];
    if (!def || byRef.has(r.target_ref)) continue;
    byRef.set(r.target_ref, { label: `${def.label} ${r.number}`, path: `/c/${encodeURIComponent(companyId)}/m/${def.module}/${def.key}/${encodeURIComponent(r.source_id)}` });
  }
  for (const [id, ref] of of) {
    const link = byRef.get(ref);
    if (link) out.set(id, link);
  }
  return out;
}
