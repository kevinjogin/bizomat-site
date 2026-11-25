// BIZOMAT WHS, Release W2, stream B: the example's hazardous chemicals (design-w2.md, section 9): a product "Solvent
// degreaser (example)" marked hazardous, with a safety data sheet version from a one-page PDF that says "Example only:
// not a safety data sheet" and an invented classification labelled example data; its register entry with the workshop
// store mapped to the Riverside workshop and a fabrication bay place, a label check and a control review; and a
// WHS-only entry "Bathroom cleaner, supermarket (example)" with the consumer product exception.
import type { WhsExampleContext } from './index';

/** A one-page PDF that says what it is: never a real safety data sheet. */
const EXAMPLE_PDF = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 74 >> stream
BT /F1 18 Tf 72 760 Td (Example only: not a safety data sheet) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
trailer << /Root 1 0 R >>
%%EOF
`;

export async function chemicalExamples(x: WhsExampleContext): Promise<void> {
  const { api, w, e, d, refs } = x;
  const step = 'WHS register examples (chemicals)';
  const product = await api(step, 'POST', e('/products'), { name: 'Solvent degreaser (example)', type: 'consumable', uom: 'L', manufacturer: 'Example Chemicals (example)' });
  await api(step, 'PUT', e(`/products/${product.id}/hazchem`), { hazchem: 'yes' });
  const form = new FormData();
  form.set('file', new File([new TextEncoder().encode(EXAMPLE_PDF)], 'example-sds.pdf', { type: 'application/pdf' }));
  form.set(
    'data',
    JSON.stringify({
      nameOnSds: 'Solvent degreaser (example)',
      manufacturer: 'Example Chemicals (example)',
      issueDate: d(-200),
      obtainedOn: d(-30),
      obtainedFrom: 'Example data: invented, not from any supplier',
      signalWord: 'Warning',
      hazardClasses: ['Example data: flammable liquid (invented)'],
      hazardStatements: ['Example data only: not a real classification'],
      pictograms: ['GHS02'],
      notes: 'Example only: not a safety data sheet. BIZOMAT classifies nothing.',
      expectedCurrentId: null,
    }),
  );
  await api(step, 'POST', e(`/products/${product.id}/sds`), form);
  await api(step, 'PUT', w(`/warehouse-sites/${refs.warehouseId}`), { siteId: refs.siteId });
  const entry = await api(step, 'POST', w('/chemicals'), { productId: product.id, useText: 'Cleaning parts before painting (example)', ppe: 'Nitrile gloves and safety glasses (example)' });
  await api(step, 'POST', w(`/chemicals/${entry.id}/places`), { locationId: refs.storeLocationId, maxQuantity: 40, unit: 'L' });
  await api(step, 'POST', w(`/chemicals/${entry.id}/places`), { siteId: refs.siteId, area: 'Fabrication bay (example)', maxQuantity: 5, unit: 'L' });
  await api(step, 'POST', w('/label-checks'), { entityType: 'chemical', entityId: entry.id, result: 'in_place', checkedOn: d(-7), note: 'Example data' });
  await api(step, 'POST', w('/reviews'), { entityType: 'chemical', entityId: entry.id, trigger: 'new_sds', reviewedOn: d(-6), outcome: 'Example data: gloves changed to nitrile.', hsrConsulted: false });
  const own = await api(step, 'POST', w('/chemicals'), { name: 'Bathroom cleaner, supermarket (example)', exception: 'consumer', exceptionReason: 'A household product in a household quantity (example)' });
  await api(step, 'POST', w(`/chemicals/${own.id}/places`), { siteId: refs.siteId, area: 'Washroom (example)' });
}
