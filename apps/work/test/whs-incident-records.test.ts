// BIZOMAT WHS, Release W2, stream A: the notifiable incident record (docs/whs/design/design-w2.md, section 10). The
// telephone details given with the submission and frozen with it; how notice was given worked out from the method;
// follow-ups only after a notifiable decision, append-only; the written notice awaited; the preservation record until
// closure; people of an incident with frozen names, jurisdiction fields only where the site's pack adds them, and their
// health details only for health officers; coding counts without names; and the outcome warning.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { day, errorOf, team, w } from './whs-w2-helpers';

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 0x1f, 0x15, 0xc4, 0x89]);

async function notifiable(t: Awaited<ReturnType<typeof team>>, site: string) {
  const inc = await t.worker.json('POST', w(t.co, '/incidents'), { kind: 'injury', title: 'Arm caught in a roller', occurredDate: day(-1), siteId: site, outcome: 'first_aid', severity: 'moderate' });
  const n = await t.manager.json('POST', w(t.co, `/incidents/${inc.id}/notification/decision`), { packId: 'au-nsw', decision: 'notifiable', reasons: 'Decided by the WHS manager (test)', responsibleId: t.officer.userId });
  const notice = n.notices[0];
  await t.officer.json('PUT', w(t.co, `/incidents/${inc.id}/notification/${notice.id}/checklist`), { items: notice.checklist.map((x: any) => ({ ...x, done: true })) });
  const fd = new FormData();
  fd.set('file', new File([PNG], 'confirmation.png', { type: 'image/png' }));
  fd.set('kind', 'notice');
  fd.set('id', notice.id);
  await t.officer.req('POST', w(t.co, '/files'), fd);
  return { inc, notice };
}

describe('BIZOMAT WHS W2: the notifiable incident record', () => {
  it('keeps the telephone details with the submission, works out how notice was given, and records what followed', async () => {
    const t = await team('Notice record');
    await t.manager.json('PUT', w(t.co, `/sites/${t.siteA}/jurisdictions`), { packIds: ['au-nsw'] });
    const { inc, notice } = await notifiable(t, t.siteA);
    // follow-ups wait for the submission's method; the details given by phone are asked for
    expect((await t.officer.req('POST', w(t.co, `/incidents/${inc.id}/notification/${notice.id}/submission`), { method: 'phone', submittedAt: Date.now() - 60_000, submittedById: t.officer.userId, reference: 'NSW-1' })).status).toBe(400);
    await t.officer.json('POST', w(t.co, `/incidents/${inc.id}/notification/${notice.id}/submission`), { method: 'phone', submittedAt: Date.now() - 60_000, submittedById: t.officer.userId, reference: 'NSW-1', phoneDetails: 'Told the inspector what happened, who was hurt and where' });
    await expect(env.DB.prepare("UPDATE whs_reg_notices SET phone_details = 'changed' WHERE company_id = ? AND id = ?").bind(t.co, notice.id).run()).rejects.toThrow(/cannot be changed/);

    const rec = await t.officer.json('GET', w(t.co, `/incidents/${inc.id}/record`));
    expect(rec.notices[0]).toMatchObject({ given: 'phone', phoneDetails: 'Told the inspector what happened, who was hurt and where', writtenAwaited: false });
    expect(rec.notices[0].retention.text).toMatch(/^Kept at least until .* \(Not verified: /);

    // follow-ups: only notify or the responsible person; the date not before the incident nor after today
    expect((await t.worker.req('POST', w(t.co, `/incidents/${inc.id}/notification/${notice.id}/followups`), { kind: 'written_requested', onDate: day() })).status).toBe(403);
    expect((await t.officer.req('POST', w(t.co, `/incidents/${inc.id}/notification/${notice.id}/followups`), { kind: 'written_requested', onDate: day(-5) })).status).toBe(400);
    await t.officer.json('POST', w(t.co, `/incidents/${inc.id}/notification/${notice.id}/followups`), { kind: 'written_requested', onDate: day() });
    expect((await t.officer.json('GET', w(t.co, `/incidents/${inc.id}/record`))).notices[0].writtenAwaited).toBe(true);
    const report = await t.manager.json('GET', w(t.co, '/incident-records'));
    expect(report.records[0]).toMatchObject({ number: inc.number, given: 'phone', writtenAwaited: true });
    await t.officer.json('POST', w(t.co, `/incidents/${inc.id}/notification/${notice.id}/followups`), { kind: 'written_sent', onDate: day() });
    expect((await t.officer.json('GET', w(t.co, `/incidents/${inc.id}/record`))).notices[0].writtenAwaited).toBe(false);
    await expect(env.DB.prepare("UPDATE whs_notice_followups SET details = 'x' WHERE company_id = ?").bind(t.co).run()).rejects.toThrow(/append-only/);
    // a worker does not read the record
    expect((await t.worker.req('GET', w(t.co, `/incidents/${inc.id}/record`))).status).toBe(403);
  });

  it('keeps the preservation record until the incident closes', async () => {
    const t = await team('Preservation');
    const inc = await t.worker.json('POST', w(t.co, '/incidents'), { kind: 'injury', title: 'Fall', occurredDate: day(0), siteId: t.siteA, outcome: 'first_aid' });
    expect((await t.worker.req('PUT', w(t.co, `/incidents/${inc.id}/preservation`), { preserved: 'x' })).status).toBe(403);
    expect((await t.officer.req('PUT', w(t.co, `/incidents/${inc.id}/preservation`), { releasedAt: Date.now() - 1000 })).status).toBe(400);
    const p = await t.officer.json('PUT', w(t.co, `/incidents/${inc.id}/preservation`), { preserved: 'Ladder and the area around it', preservedFrom: Date.now() - 3_600_000 });
    expect(p.preservation.preserved).toBe('Ladder and the area around it');
    const changed = await t.officer.json('PUT', w(t.co, `/incidents/${inc.id}/preservation`), { releasedAt: Date.now() - 1000, releasedHow: 'regulator_advised' });
    expect(changed.preservation).toMatchObject({ preserved: 'Ladder and the area around it', releasedHow: 'regulator_advised' });
    await env.DB.prepare("UPDATE whs_incidents SET status = 'closed' WHERE company_id = ? AND id = ?").bind(t.co, inc.id).run();
    expect((await t.officer.req('PUT', w(t.co, `/incidents/${inc.id}/preservation`), { preserved: 'later' })).status).toBe(409);
  });

  it('records the people of an incident with frozen names, NSW fields only on a NSW site, and health details only for health officers', async () => {
    const t = await team('People');
    await t.manager.json('PUT', w(t.co, `/sites/${t.siteA}/jurisdictions`), { packIds: ['au-nsw'] });
    await t.manager.json('PUT', w(t.co, `/sites/${t.siteB}/jurisdictions`), { packIds: ['au-vic'] });
    const nsw = await t.worker.json('POST', w(t.co, '/incidents'), { kind: 'injury', title: 'Cut hand', occurredDate: day(0), siteId: t.siteA, outcome: 'first_aid' });
    const vic = await t.worker.json('POST', w(t.co, '/incidents'), { kind: 'injury', title: 'Cut hand', occurredDate: day(0), siteId: t.siteB, outcome: 'first_aid' });
    expect((await t.worker.req('POST', w(t.co, `/incidents/${nsw.id}/people`), { userId: t.worker.userId })).status).toBe(403);
    const rec = await t.officer.json('GET', w(t.co, `/incidents/${nsw.id}/record`));
    expect(rec.personFields.length).toBeGreaterThan(0);
    const p = await t.officer.json('POST', w(t.co, `/incidents/${nsw.id}/people`), { userId: t.worker.userId, outcome: 'first_aid', bodyPart: 'Left hand', occupation: 'Fitter', ageAtInjury: 34 });
    expect(p).toMatchObject({ seq: 1, name: 'People worker', occupation: 'Fitter', ageAtInjury: 34 });
    // the same fields on a Victorian site are refused (no rule adds them there)
    expect((await t.officer.req('POST', w(t.co, `/incidents/${vic.id}/people`), { userId: t.worker.userId, occupation: 'Fitter' })).status).toBe(400);
    // a more serious outcome is refused until the incident is classified again through Classify (its own record and
    // history); adding a person never raises the classification by itself
    const warn = await t.officer.req('POST', w(t.co, `/incidents/${nsw.id}/people`), { name: 'Visitor One', employer: 'visitor', outcome: 'medical_treatment' });
    expect(warn.status).toBe(409);
    expect(await errorOf(warn)).toMatch(/Raise the incident’s classification with Classify first/);
    const sneak = await t.officer.req('POST', w(t.co, `/incidents/${nsw.id}/people`), { name: 'Visitor One', employer: 'visitor', outcome: 'medical_treatment', raiseClassification: true });
    expect(sneak.status).toBe(409);
    expect((await env.DB.prepare('SELECT outcome FROM whs_incidents WHERE id = ?').bind(nsw.id).first<any>()).outcome).toBe('first_aid');
    await t.officer.json('POST', w(t.co, `/incidents/${nsw.id}/classify`), { kind: 'injury', severity: 'moderate', outcome: 'medical_treatment', investigationRequired: false });
    const raised = await t.officer.json('POST', w(t.co, `/incidents/${nsw.id}/people`), { name: 'Visitor One', employer: 'visitor', outcome: 'medical_treatment' });
    expect(raised.seq).toBe(2);
    expect((await env.DB.prepare('SELECT outcome FROM whs_incidents WHERE id = ?').bind(nsw.id).first<any>()).outcome).toBe('medical_treatment');

    // health details: health officers only (the manager, officer, investigator, HSR, executive, owner and reporter are refused)
    for (const who of [t.manager, t.officer, t.investigator, t.hsr, t.exec, t.owner, t.worker]) expect((await who.req('PUT', w(t.co, `/incidents/${nsw.id}/people/${p.id}/health`), { treatment: 'x' })).status).toBe(403);
    const h = await t.health.json('PUT', w(t.co, `/incidents/${nsw.id}/people/${p.id}/health`), { treatment: 'Stitches at the clinic', daysLost: 2 });
    expect(h.health).toMatchObject({ treatment: 'Stitches at the clinic', daysLost: 2 });
    const ev = await env.DB.prepare("SELECT summary, after_json FROM whs_events WHERE company_id = ? AND entity_type = 'person_health'").bind(t.co).all<any>();
    for (const e of ev.results) expect(JSON.stringify(e)).not.toMatch(/Stitches|clinic/);

    // a removed person keeps the reason; the frozen name survives the account's deletion
    expect((await t.officer.req('POST', w(t.co, `/incidents/${nsw.id}/people/${raised.id}/remove`), { reason: 'x' })).status).toBe(400);
    expect((await t.officer.json('POST', w(t.co, `/incidents/${nsw.id}/people/${raised.id}/remove`), { reason: 'Recorded twice' })).removed).toBe(true);
    await env.DB.prepare('UPDATE whs_incident_people SET person_user_id = NULL WHERE company_id = ? AND id = ?').bind(t.co, p.id).run();
    expect((await t.officer.json('GET', w(t.co, `/incidents/${nsw.id}/record`))).people[0].name).toBe('People worker');
    // the register of injuries for the NSW site; none for the Victorian one
    expect((await t.officer.json('GET', w(t.co, `/incident-records/injury-register?siteId=${t.siteA}`))).people).toHaveLength(1);
    expect((await t.officer.req('GET', w(t.co, `/incident-records/injury-register?siteId=${t.siteB}`))).status).toBe(409);
    // coding counts never carry names
    await t.manager.json('POST', w(t.co, '/code-lists'), { list: 'nature', code: '101', label: 'Laceration' });
    await t.officer.json('PATCH', w(t.co, `/incidents/${nsw.id}/people/${p.id}`), { codes: { nature: '101' } });
    expect((await t.officer.req('PATCH', w(t.co, `/incidents/${nsw.id}/people/${p.id}`), { codes: { nature: '999' } })).status).toBe(400);
    const coding = await t.hsr.json('GET', w(t.co, '/incident-records/coding'));
    expect(coding.coding.nature).toEqual([{ code: '101', label: 'Laceration', count: 1 }]);
    expect(JSON.stringify(coding)).not.toMatch(/People worker/);
  });
});
