// BIZOMAT WHS, Release W2, stream A: the example's incident record (design-w2.md, section 9). On the existing hand-cut
// injury: the person (an invented name, from an invented labour hire business), a follow-up "the regulator said no
// written notice is needed (example)" on its notification record, and its site preservation record. The example's
// submission was made online before the registers existed, so it holds no telephone details. All invented; no email.
import type { WhsExampleContext } from './index';

export async function incidentExamples(x: WhsExampleContext): Promise<void> {
  const { api, w, d, at, refs } = x;
  const rec = await api('WHS register examples', 'GET', w(`/incidents/${refs.injuryId}/record`));
  await api('WHS register examples', 'POST', w(`/incidents/${refs.injuryId}/people`), {
    name: 'Jordan Example (invented)',
    involvement: 'injured',
    employer: 'labour_hire',
    employerName: 'Example Labour Hire (example)',
    outcome: rec.incident.outcome,
    bodyPart: 'Back of the left hand',
    injuryNature: 'Cut (example)',
  });
  await api('WHS register examples', 'POST', w(`/incidents/${refs.injuryId}/notification/${refs.noticeId}/followups`), { kind: 'written_not_needed', onDate: d(-3), party: 'Regulator (example)', details: 'Example data: the regulator said no written notice is needed (example). No regulator was contacted.' });
  await api('WHS register examples', 'PUT', w(`/incidents/${refs.injuryId}/preservation`), {
    preserved: 'The unloading table and the batch of bracket arms (example)',
    preservedFrom: at(-4, 14.6),
    releasedAt: at(-4, 16.5),
    releasedHow: 'other',
    releasedNote: 'Example data: released by the supervisor once photos were taken.',
    assistActions: 'First aid given; the table was cleared of sharp parts (example).',
  });
}
