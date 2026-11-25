// BIZOMAT WHS, Release W2, stream D: first aid, health information shared with consent, consultation and safety talks
// (docs/whs/design/design-w2.md, section 10). Who reads what (first aiders' dates, treatment records, shared health
// needs, confidential consultations), the guards that hold in the same transaction (no sign-on to a closed talk, a kit
// check once per key), withdrawal of consent clearing the text for good, and that the history never holds health details.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { newId } from '../src/worker/lib/util';
import { W2_INSERT_GUARDS } from '../src/worker/whs/util';
import { day, errorOf, team, w } from './whs-w2-helpers';

// a 60 by 40 PNG (enough for the signature check): header, IHDR and padding
function pngDataUrl(): string {
  const bytes = new Uint8Array(200);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0, 60, 0, 0, 0, 40]);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return `data:image/png;base64,${btoa(s)}`;
}

describe('BIZOMAT WHS W2: safety talks', () => {
  it('lets every member sign on once, the presenter add names, and nobody sign on after closing', async () => {
    const t = await team('Talks');
    // only the registers' keepers set up a talk
    expect((await t.worker.req('POST', w(t.co, '/talks'), { heldOn: day(), topics: 'Ladders' })).status).toBe(403);
    const talk = await t.officer.json('POST', w(t.co, '/talks'), { heldOn: day(), topics: 'Working at height', presenterId: t.worker2.userId, siteId: t.siteA });
    expect(talk.number).toMatch(/^TLK-\d{5}$/);
    expect(talk.status).toBe('open');

    // a worker signs on from a phone; a second tap answers the first
    const first = await t.worker.req('POST', w(t.co, `/talks/${talk.id}/sign-on`), {});
    expect(first.status).toBe(201);
    const again = await t.worker.req('POST', w(t.co, `/talks/${talk.id}/sign-on`), {});
    expect(again.status).toBe(200);
    expect(((await again.json()) as any).message).toBe('You are already signed on');

    // the presenter (a plain member) adds someone without an account; another worker cannot
    expect((await t.worker.req('POST', w(t.co, `/talks/${talk.id}/attendees`), { name: 'Visitor One' })).status).toBe(403);
    const added = await t.worker2.json('POST', w(t.co, `/talks/${talk.id}/attendees`), { name: 'Visitor One' });
    expect(added.attendees.map((x: any) => x.name).sort()).toEqual(['Talks worker', 'Visitor One']);

    // a worker sees only their own row; the presenter and WHS readers see everyone
    const mine = await t.worker.json('GET', w(t.co, `/talks/${talk.id}`));
    expect(mine.attendeesAll).toBe(false);
    expect(mine.attendees.map((x: any) => x.name)).toEqual(['Talks worker']);
    expect((await t.manager.json('GET', w(t.co, `/talks/${talk.id}`))).attendees).toHaveLength(2);

    // closing: the presenter may; then the talk is kept as it is
    expect((await t.worker.req('POST', w(t.co, `/talks/${talk.id}/close`))).status).toBe(403);
    const closed = await t.worker2.json('POST', w(t.co, `/talks/${talk.id}/close`));
    expect(closed.status).toBe('closed');
    const late = await t.exec.req('POST', w(t.co, `/talks/${talk.id}/sign-on`), {});
    expect(late.status).toBe(409);
    expect(await errorOf(late)).toMatch(/closed/);
    expect((await t.officer.req('POST', w(t.co, `/talks/${talk.id}/attendees`), { name: 'Late Person' })).status).toBe(409);
    expect((await t.officer.req('PATCH', w(t.co, `/talks/${talk.id}`), { notes: 'changed' })).status).toBe(409);
    const removeAfter = await t.officer.req('POST', w(t.co, `/talks/${talk.id}/attendees/${mine.attendees[0].id}/remove`));
    expect(removeAfter.status).toBe(409);

    // the database keeps a closed talk as it is, whatever path writes to it
    await expect(env.DB.prepare("UPDATE whs_talks SET topics = 'x' WHERE company_id = ? AND id = ?").bind(t.co, talk.id).run()).rejects.toThrow(/closed talk/);
    await expect(env.DB.prepare('UPDATE whs_talk_attendees SET removed_at = 1 WHERE company_id = ? AND talk_id = ?').bind(t.co, talk.id).run()).rejects.toThrow(/closed/);
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM whs_talk_attendees WHERE company_id = ? AND talk_id = ? AND removed_at IS NULL').bind(t.co, talk.id).first<{ n: number }>();
    expect(n!.n).toBe(2);
  });

  it('refuses a sign-on to a closed talk inside the same transaction, and writes nothing', async () => {
    const t = await team('Talk guard');
    const talk = await t.officer.json('POST', w(t.co, '/talks'), { heldOn: day(), topics: 'Manual handling' });
    await t.officer.json('POST', w(t.co, `/talks/${talk.id}/close`));
    // the guard and the insert in one batch, as the route runs them: the batch fails whole
    await expect(
      env.DB.batch([
        W2_INSERT_GUARDS.attendeeOfClosedTalk(env.DB, t.co, talk.id),
        env.DB.prepare("INSERT INTO whs_talk_attendees (id, company_id, talk_id, user_id, name, signed_at, how) VALUES (?, ?, ?, ?, 'Racer', 1, 'self')").bind(newId(), t.co, talk.id, t.worker.userId),
      ]),
    ).rejects.toThrow(/NOT NULL constraint failed: whs_done\.key/);
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM whs_talk_attendees WHERE company_id = ? AND talk_id = ?').bind(t.co, talk.id).first<{ n: number }>();
    expect(n!.n).toBe(0);
    // while open, the same batch goes through
    const open = await t.officer.json('POST', w(t.co, '/talks'), { heldOn: day(), topics: 'Forklifts' });
    await env.DB.batch([
      W2_INSERT_GUARDS.attendeeOfClosedTalk(env.DB, t.co, open.id),
      env.DB.prepare("INSERT INTO whs_talk_attendees (id, company_id, talk_id, user_id, name, signed_at, how) VALUES (?, ?, ?, ?, 'On time', 1, 'self')").bind(newId(), t.co, open.id, t.worker.userId),
    ]);
  });

  it('keeps talks inside the company', async () => {
    const t = await team('Talk walls');
    const other = await team('Talk walls other');
    const talk = await t.officer.json('POST', w(t.co, '/talks'), { heldOn: day(), topics: 'Noise' });
    expect((await other.worker.req('POST', w(t.co, `/talks/${talk.id}/sign-on`), {})).status).toBe(404);
    expect((await other.officer.req('GET', w(other.co, `/talks/${talk.id}`))).status).toBe(404);
    expect((await other.officer.req('POST', w(other.co, `/talks/${talk.id}/sign-on`), {})).status).toBe(404);
  });
});

describe('BIZOMAT WHS W2: consultation records', () => {
  it('shows displayed records to everyone, confidential ones only to their readers and the people in them', async () => {
    const t = await team('Consult');
    const open = await t.officer.json('POST', w(t.co, '/consultations'), { heldOn: day(), matter: 'New guard on the press', method: 'toolbox', displayed: true, displayedWhere: 'Lunch room' });
    const quiet = await t.officer.json('POST', w(t.co, '/consultations'), { heldOn: day(), matter: 'Roster change', method: 'meeting' });
    // a WHS officer does not read confidential records, so cannot make one
    expect((await t.officer.req('POST', w(t.co, '/consultations'), { heldOn: day(), matter: 'Bullying report', confidential: true })).status).toBe(403);
    const secret = await t.manager.json('POST', w(t.co, '/consultations'), { heldOn: day(), matter: 'Bullying report follow-up', confidential: true });
    expect((await t.manager.req('POST', w(t.co, '/consultations'), { heldOn: day(), matter: 'x', confidential: true, displayed: true })).status).toBe(400);
    expect((await t.officer.req('POST', w(t.co, '/consultations'), { heldOn: day(2), matter: 'Future' })).status).toBe(400);

    const workerSees = (await t.worker.json('GET', w(t.co, '/consultations'))).consultations.map((k: any) => k.id);
    expect(workerSees).toEqual([open.id]);
    const officerSees = (await t.officer.json('GET', w(t.co, '/consultations'))).consultations.map((k: any) => k.id).sort();
    expect(officerSees).toEqual([open.id, quiet.id].sort());
    expect((await t.officer.req('GET', w(t.co, `/consultations/${secret.id}`))).status).toBe(404);
    expect((await t.manager.json('GET', w(t.co, '/consultations'))).consultations).toHaveLength(3);

    // a worker who took part reads the confidential record; changing it needs a confidential reader
    await t.manager.json('POST', w(t.co, `/consultations/${secret.id}/people`), { userId: t.worker.userId, part: 'worker' });
    expect((await t.worker.json('GET', w(t.co, `/consultations/${secret.id}`))).consultation.matter).toBe('Bullying report follow-up');
    expect((await t.worker.req('PATCH', w(t.co, `/consultations/${secret.id}`), { decision: 'x' })).status).toBe(403);
    expect((await t.officer.req('PATCH', w(t.co, `/consultations/${secret.id}`), { decision: 'x' })).status).toBe(404);
    const changed = await t.manager.json('PATCH', w(t.co, `/consultations/${secret.id}`), { decision: 'Mediation offered' });
    expect(changed.decision).toBe('Mediation offered');
    // CSV through the shared exporter
    const csv = await t.officer.req('GET', w(t.co, '/consultations?format=csv'));
    expect(csv.headers.get('content-type')).toMatch(/text\/csv/);
    expect(await csv.text()).not.toMatch(/Bullying/);
  });
});

describe('BIZOMAT WHS W2: first aid', () => {
  it('shows first aiders to everyone and their dates only to WHS readers and themselves', async () => {
    const t = await team('First aiders');
    expect((await t.worker.req('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.worker.userId })).status).toBe(403);
    const fa = await t.officer.json('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.worker.userId, areas: 'Workshop', contact: 'ext 201', qualification: 'HLTAID011', attainedOn: day(-400), cprOn: day(-400) });
    expect(fa.cprOverdue).toBe(true);
    const dup = await t.officer.req('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.worker.userId });
    expect(dup.status).toBe(409);
    expect(await errorOf(dup)).toMatch(/already an appointed first aider/);
    expect((await t.officer.req('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.worker.userId, cprOn: day(3) })).status).toBe(400);

    const asOther = (await t.worker2.json('GET', w(t.co, '/first-aid'))).firstAiders[0];
    expect(asOther.name).toBe('First aiders worker');
    expect(asOther.contact).toBe('ext 201');
    expect(asOther.cprOn).toBeUndefined();
    expect(asOther.qualification).toBeUndefined();
    expect((await t.worker.json('GET', w(t.co, '/first-aid'))).firstAiders[0].cprOn).toBe(day(-400));
    expect((await t.hsr.json('GET', w(t.co, '/first-aid'))).firstAiders[0].qualification).toBe('HLTAID011');
    // arrangements and treatment counts are for WHS readers
    expect((await t.worker2.json('GET', w(t.co, '/first-aid'))).arrangements).toBeUndefined();
    await t.officer.json('PUT', w(t.co, `/first-aid/sites/${t.siteA}`), { assessment: { workers: '12 people over two shifts' }, firstAidersNeeded: 2 });
    const arr = (await t.manager.json('GET', w(t.co, '/first-aid'))).arrangements[0];
    expect(arr.assessment.workers).toBe('12 people over two shifts');
    expect(arr.assessment.injuriesCounted).toMatch(/counted on/);
    expect((await t.officer.req('PUT', w(t.co, `/first-aid/sites/${t.siteA}`), { assessment: { made_up: 'x' } })).status).toBe(400);
  });

  it('records kit checks by the responsible person once per key, append-only, with an optional drawn signature', async () => {
    const t = await team('Kits');
    const kit = await t.officer.json('POST', w(t.co, '/first-aid/kits'), { siteId: t.siteA, location: 'Workshop wall', responsibleId: t.worker.userId });
    expect(kit.number).toMatch(/^KIT-\d{4}$/);
    expect(kit.overdue).toBe(true);
    expect((await t.worker2.req('POST', w(t.co, `/first-aid/kits/${kit.id}/checks`), { complete: true, signedName: 'Not me' })).status).toBe(403);
    const key = 'kit-check-key-0001';
    const first = await t.worker.req('POST', w(t.co, `/first-aid/kits/${kit.id}/checks`), { complete: true, signedName: 'Kits worker', signature: pngDataUrl(), clientKey: key });
    expect(first.status).toBe(201);
    const made = ((await first.json()) as any).check;
    expect(made.signed).toBe(true);
    const repeat = await t.worker.req('POST', w(t.co, `/first-aid/kits/${kit.id}/checks`), { complete: true, signedName: 'Kits worker', signature: pngDataUrl(), clientKey: key });
    expect(repeat.status).toBe(200);
    expect(((await repeat.json()) as any).check.id).toBe(made.id);
    // the signature picture opens for everyone in the company
    expect((await t.worker2.req('GET', made.signatureUrl)).status).toBe(200);
    // a check that is not complete says what was missing
    expect((await t.worker.req('POST', w(t.co, `/first-aid/kits/${kit.id}/checks`), { complete: false, signedName: 'Kits worker' })).status).toBe(400);
    expect((await t.worker.req('POST', w(t.co, `/first-aid/kits/${kit.id}/checks`), { complete: true, signedName: 'Kits worker', checkedOn: day(1) })).status).toBe(400);
    const detail = await t.worker2.json('GET', w(t.co, `/first-aid/kits/${kit.id}`));
    expect(detail.checks).toHaveLength(1);
    expect(detail.kit.overdue).toBe(false);
    await expect(env.DB.prepare("UPDATE whs_fa_kit_checks SET note = 'x' WHERE company_id = ? AND id = ?").bind(t.co, made.id).run()).rejects.toThrow(/append-only/);
    // retired kits take no checks
    await t.officer.json('POST', w(t.co, `/first-aid/kits/${kit.id}/retire`));
    expect((await t.worker.req('POST', w(t.co, `/first-aid/kits/${kit.id}/checks`), { complete: true, signedName: 'Kits worker' })).status).toBe(409);
  });

  it('lets only health officers, the person treated and the active first aider read a treatment record', async () => {
    const t = await team('Treatment');
    expect((await t.worker.req('POST', w(t.co, '/first-aid/treatments'), { personName: 'A Visitor', treatment: 'Plaster' })).status).toBe(403);
    const fa = await t.officer.json('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.worker.userId });
    const made = await t.worker.json('POST', w(t.co, '/first-aid/treatments'), { personId: t.worker2.userId, siteId: t.siteA, treatment: 'Cleaned a small cut and applied a dressing', workRelated: 'yes' });
    expect(made.reportIncident).toBe(true);
    const id = made.treatment.id;
    expect((await t.worker.json('GET', w(t.co, `/first-aid/treatments/${id}`))).treatment.treatment).toMatch(/dressing/);
    expect((await t.worker2.json('GET', w(t.co, `/first-aid/treatments/${id}`))).treatment.personName).toBe('Treatment worker2');
    expect((await t.health.json('GET', w(t.co, `/first-aid/treatments/${id}`))).treatment.treatment).toMatch(/dressing/);
    for (const who of [t.manager, t.officer, t.hsr, t.exec, t.owner, t.investigator]) expect((await who.req('GET', w(t.co, `/first-aid/treatments/${id}`))).status).toBe(404);
    expect((await t.manager.json('GET', w(t.co, '/first-aid/treatments'))).treatments).toEqual([]);
    // WHS readers see counts by month, without names
    const counts = (await t.manager.json('GET', w(t.co, '/first-aid'))).treatmentCounts;
    expect(counts).toEqual([{ month: day().slice(0, 7), count: 1 }]);
    // the history names that a record was made, never what it holds
    const ev = await env.DB.prepare("SELECT summary, before_json, after_json FROM whs_events WHERE company_id = ? AND entity_type = 'fa_treatment'").bind(t.co).all<any>();
    for (const e of ev.results) expect(JSON.stringify(e)).not.toMatch(/dressing|cut/);
    // an ended first aider no longer reads the record they made
    await t.officer.json('POST', w(t.co, `/first-aid/first-aiders/${fa.id}/end`));
    expect((await t.worker.req('GET', w(t.co, `/first-aid/treatments/${id}`))).status).toBe(404);
    expect((await t.worker.req('POST', w(t.co, '/first-aid/treatments'), { personName: 'Someone', treatment: 'x' })).status).toBe(403);
  });
});

describe('BIZOMAT WHS W2: health information for emergencies', () => {
  async function wardenOn(co: string, siteId: string, userId: string) {
    const plan = newId();
    const t = Date.now();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO whs_emergency_plans (id, company_id, number, site_id, title, status, activated_at, created_at, updated_at) VALUES (?, ?, ?, ?, 'Plan', 'active', ?, ?, ?)").bind(plan, co, `EP-${plan.slice(0, 4)}`, siteId, t, t, t),
      env.DB.prepare("INSERT INTO whs_plan_people (id, company_id, plan_id, role, user_id, name, created_at) VALUES (?, ?, ?, 'warden', ?, 'Warden', ?)").bind(newId(), co, plan, userId, t),
    ]);
  }

  it('needs consent, names its readers, reaches only the wardens of the chosen site, and clears for good when withdrawn', async () => {
    const t = await team('Needs');
    await wardenOn(t.co, t.siteA, t.hsr.userId);
    await wardenOn(t.co, t.siteB, t.investigator.userId);
    const noConsent = await t.worker.req('POST', w(t.co, '/health-needs/mine'), { kind: 'evacuation', details: 'I use a wheelchair', siteIds: [t.siteA] });
    expect(noConsent.status).toBe(400);
    const made = await t.worker.json('POST', w(t.co, '/health-needs/mine'), { kind: 'evacuation', details: 'I use a wheelchair', siteIds: [t.siteA], consent: true });
    expect(made.readers.wardens).toEqual(['Needs hsr']);
    expect(made.readers.healthOfficers).toEqual(['Needs health']);
    const id = made.need.id;

    // the warden of site A reads it; the warden of site B, WHS managers and other workers do not
    expect((await t.hsr.json('GET', w(t.co, '/health-needs'))).needs.map((n: any) => n.details)).toEqual(['I use a wheelchair']);
    expect((await t.investigator.json('GET', w(t.co, '/health-needs'))).needs).toEqual([]);
    expect((await t.manager.req('GET', w(t.co, '/health-needs'))).status).toBe(403);
    expect((await t.worker2.req('GET', w(t.co, '/health-needs'))).status).toBe(403);
    expect((await t.health.json('GET', w(t.co, '/health-needs'))).needs[0].consentHow).toBe('in_app');
    // a warden never sees how consent was recorded
    expect((await t.hsr.json('GET', w(t.co, '/health-needs'))).needs[0].consentHow).toBeUndefined();
    // only the person or a health officer changes or withdraws it
    expect((await t.hsr.req('PATCH', w(t.co, `/health-needs/${id}`), { details: 'x' })).status).toBe(403);
    expect((await t.manager.req('POST', w(t.co, `/health-needs/${id}/withdraw`))).status).toBe(404);

    const gone = await t.worker.json('POST', w(t.co, `/health-needs/${id}/withdraw`));
    expect(gone.need.status).toBe('withdrawn');
    expect(gone.need.details).toBe('');
    expect((await t.hsr.json('GET', w(t.co, '/health-needs'))).needs).toEqual([]);
    expect((await t.worker.req('PATCH', w(t.co, `/health-needs/${id}`), { details: 'again' })).status).toBe(409);
    // final in the database too, and the text cannot come back
    await expect(env.DB.prepare("UPDATE whs_health_needs SET status = 'active', details = 'x' WHERE company_id = ? AND id = ?").bind(t.co, id).run()).rejects.toThrow(/withdrawn/);
    await expect(env.DB.prepare("UPDATE whs_health_needs SET details = 'x' WHERE company_id = ? AND id = ?").bind(t.co, id).run()).rejects.toThrow(/CHECK/);
    // the history, the alerts and the search hold no health information
    const ev = await env.DB.prepare("SELECT summary, before_json, after_json FROM whs_events WHERE company_id = ? AND entity_type = 'health_need'").bind(t.co).all<any>();
    expect(ev.results.map((e: any) => e.summary)).toEqual(expect.arrayContaining(['Health information for emergencies shared', 'Health information for emergencies withdrawn']));
    for (const e of ev.results) expect(JSON.stringify(e)).not.toMatch(/wheelchair/);
    const al = await env.DB.prepare('SELECT title, body FROM whs_alerts WHERE company_id = ?').bind(t.co).all<any>();
    for (const x of al.results) expect(JSON.stringify(x)).not.toMatch(/wheelchair/);
  });

  it('lets a health officer record a need on a person’s behalf only with consent given in writing or by word', async () => {
    const t = await team('Needs behalf');
    await t.officer.json('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteB, userId: t.worker2.userId });
    expect((await t.manager.req('POST', w(t.co, '/health-needs'), { kind: 'first_aid', personId: t.worker.userId, details: 'Asthma', siteIds: [t.siteB], consentOn: day(), consentHow: 'verbal' })).status).toBe(403);
    expect((await t.health.req('POST', w(t.co, '/health-needs'), { kind: 'first_aid', personId: t.worker.userId, details: 'Asthma', siteIds: [t.siteB], consentOn: day(), consentHow: 'in_app' })).status).toBe(400);
    const made = await t.health.json('POST', w(t.co, '/health-needs'), { kind: 'first_aid', personId: t.worker.userId, details: 'Asthma: reliever in the left pocket', siteIds: [t.siteB], consentOn: day(), consentHow: 'verbal' });
    expect(made.need.consentHow).toBe('verbal');
    // the first aider of site B reads first aid needs for site B; the person reads their own
    expect((await t.worker2.json('GET', w(t.co, '/health-needs'))).needs.map((n: any) => n.personName)).toEqual(['Needs behalf worker']);
    expect((await t.worker.json('GET', w(t.co, '/health-needs/mine'))).needs[0].details).toMatch(/Asthma/);
    // a site of another company is refused
    const other = await team('Needs behalf other');
    expect((await t.health.req('POST', w(t.co, '/health-needs'), { kind: 'first_aid', personName: 'X', details: 'y', siteIds: [other.siteA], consentOn: day(), consentHow: 'verbal' })).status).toBe(400);
  });
});
