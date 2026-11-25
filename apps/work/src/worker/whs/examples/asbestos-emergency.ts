// BIZOMAT WHS, Release W2, stream C: the example's asbestos registers and emergency plan (design-w2.md, section 9).
// "Main shed (example), built 1978" with one assumed entry, a label check, a review and its management plan as an
// example Controlled document; "New office (example), built 2015" with the dated "no asbestos identified" statement;
// the Riverside workshop's emergency plan (the owner as coordinator and chief warden), assembly point and numbers marked
// example, and one drill last month with a finding and its action. All invented; nothing is sent to anyone.
import type { WhsExampleContext } from './index';

export async function asbestosEmergencyExamples(x: WhsExampleContext): Promise<void> {
  const { api, w, d, refs, user, makeObject } = x;
  const step = 'WHS register examples (asbestos and emergency)';
  const amp = await makeObject('doc_controlled', { title: 'Asbestos management plan, main shed (example)', docType: 'procedure', confidentiality: 'internal' });
  const shed = await api(step, 'POST', w('/asbestos'), { siteId: refs.siteId, building: 'Main shed (example), built 1978', builtBy2003: 'yes' });
  const item = await api(step, 'POST', w(`/asbestos/${shed.id}/items`), { location: 'Fibre cement eaves lining (example)', basis: 'assumed', material: 'Fibre cement sheet (example)', friable: 'non_friable', condition: 'good', identifiedOn: d(-90), notes: 'Example data: assumed, not sampled.' });
  await api(step, 'POST', w('/label-checks'), { entityType: 'asbestos_item', entityId: item.id, result: 'in_place', checkedOn: d(-20) });
  await api(step, 'POST', w('/reviews'), { entityType: 'asbestos_register', entityId: shed.id, trigger: 'scheduled', reviewedOn: d(-20), outcome: 'Example data: no change in condition.' });
  await api(step, 'POST', w(`/asbestos/${shed.id}/plan`), { kind: 'amp', docId: amp });
  const office = await api(step, 'POST', w('/asbestos'), { siteId: refs.siteId, building: 'New office (example), built 2015', builtBy2003: 'no' });
  await api(step, 'POST', w(`/asbestos/${office.id}/statement`), { none: true, on: d(-60), basis: 'Example data: built in 2015, after the national ban on asbestos (example).' });

  const plan = await api(step, 'POST', w('/emergency'), {
    siteId: refs.siteId,
    title: 'Riverside workshop emergency plan (example)',
    coordinatorId: user.id,
    procedures: {
      response: 'Raise the alarm and stop machines (example).',
      evacuation: 'Leave by the nearest exit to the assembly point (example).',
      notify_services: 'Call 000 (example) as soon as it is safe.',
      medical: 'First aiders attend; the kit is in the lunch room (example).',
      communication: 'The chief warden directs by voice and radio (example).',
    },
    alarms: 'Bell and strobe (example)',
    numbers: 'Emergency 000 (example); after hours 0400 000 000 (example)',
    assembly: 'Front car park by the gate (example)',
    displayedAt: 'Lunch room and front door (example)',
    testing: 'Evacuation drill once a year (example)',
    trainingCourseId: refs.firstAidCourseId,
  });
  await api(step, 'POST', w(`/emergency/${plan.id}/people`), { role: 'chief_warden', userId: user.id, area: 'Whole site (example)' });
  await api(step, 'POST', w(`/emergency/${plan.id}/equipment`), { assetId: refs.pressBrakeId });
  await api(step, 'POST', w(`/emergency/${plan.id}/activate`), { acknowledgeWarnings: true });
  await api(step, 'POST', w(`/emergency/${plan.id}/drills`), { kind: 'evacuation', heldOn: d(-30), heldAt: '10:30', peopleCount: 12, evacMinutes: 3.5, findings: 'The side door was slow to open (example).', asPlanned: false, actions: [{ title: 'Ease the side door closer (example)', kind: 'corrective', priority: 'medium', responsibleId: user.id, dueDate: d(14) }] });
}
