// BIZOMAT WHS, Release W2, stream D: the example's first aid and consultation (design-w2.md, section 9): the site's
// arrangements, the owner as first aider, KIT-0001 with one check, one treatment record for an invented person; a
// consultation linked to the press brake hazard; and a closed toolbox talk with the owner signed on and one added
// invented name. No shared health information: it would attribute a health need to the real account holder.
import type { WhsExampleContext } from './index';

export async function firstAidConsultationExamples(x: WhsExampleContext): Promise<void> {
  const { api, w, d, refs, user } = x;
  const step = 'WHS register examples (first aid and consultation)';
  await api(step, 'PUT', w(`/first-aid/sites/${refs.siteId}`), { assessment: { workers: '12 people on one day shift (example)', work_hazards: 'Sheet metal, presses and forklifts (example)', distance: 'Hospital 15 minutes away (example)', kits: 'One workplace kit and one vehicle kit (example)' }, firstAidersNeeded: 1, assessedOn: d(-40) });
  await api(step, 'POST', w('/first-aid/first-aiders'), { siteId: refs.siteId, userId: user.id, areas: 'Whole site (example)', contact: 'Ext 100 (example)', qualification: 'Provide first aid (example)', attainedOn: d(-300), cprOn: d(-100) });
  const kit = await api(step, 'POST', w('/first-aid/kits'), { siteId: refs.siteId, location: 'Lunch room wall (example)', kind: 'workplace', responsibleId: user.id });
  await api(step, 'POST', w(`/first-aid/kits/${kit.id}/checks`), { checkedOn: d(-10), reason: 'scheduled', complete: true, signedName: user.name, note: 'Example data' });
  await api(step, 'POST', w('/first-aid/treatments'), { siteId: refs.siteId, treatedOn: d(-4), treatedAt: '14:35', personName: 'Alex Example (invented)', whatHappened: 'Cut on the back of the hand (example)', treatment: 'Cleaned and dressed the cut (example data)', referred: 'none', workRelated: 'yes', incidentId: refs.injuryId });

  const k = await api(step, 'POST', w('/consultations'), { heldOn: d(-8), siteId: refs.siteId, method: 'toolbox', matter: 'Guard for the press brake back gauge (example)', affected: 'Press brake operators (example)', issues: 'The guard slows setting up (example).', decision: 'Fit a hinged guard (example).', reasons: 'It keeps hands out and is quick to open (example).', displayed: true, displayedWhere: 'Lunch room board (example)' });
  await api(step, 'POST', w('/links'), { fromType: 'consultation', fromId: k.id, toType: 'hazard', toId: refs.hazardId });
  const talk = await api(step, 'POST', w('/talks'), { heldOn: d(-2), heldAt: '07:00', siteId: refs.siteId, presenterId: user.id, topics: 'Cut-resistant gloves at the unloading table (example)' });
  await api(step, 'POST', w(`/talks/${talk.id}/sign-on`), {});
  await api(step, 'POST', w(`/talks/${talk.id}/attendees`), { name: 'Sam Rivers (example)' });
  await api(step, 'POST', w(`/talks/${talk.id}/close`), {});
}
