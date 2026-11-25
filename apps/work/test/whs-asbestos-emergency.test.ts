// BIZOMAT WHS, Release W2, stream C: asbestos registers and emergency plans (docs/whs/design/design-w2.md, section 10).
// The statement that no asbestos is identified and the entries never stand together (the route, the guard in the same
// transaction as an insert, and the trigger on the statement); removal with its references, removed final; handover
// writing its copy; plan documents that every member may read; one plan in use per site and area; who records drills,
// once per key, with actions raised in the same transaction.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { newId } from '../src/worker/lib/util';
import { W2_INSERT_GUARDS } from '../src/worker/whs/util';
import { day, errorOf, team, w } from './whs-w2-helpers';

async function doc(co: string, opts: { status?: string; who?: string } = {}) {
  const id = newId();
  const t = Date.now();
  await env.DB.prepare("INSERT INTO erp_objects (id, company_id, object, number, title, status, data_json, search, sod_exception, status_at, version, created_at, updated_at) VALUES (?, ?, 'doc_controlled', ?, 'Plan document', ?, ?, '', 0, ?, 1, ?, ?)")
    .bind(id, co, `DOC-${id.slice(0, 5)}`, opts.status ?? 'approved', JSON.stringify({ confidentiality: opts.who ?? 'internal' }), t, t, t)
    .run();
  return id;
}

describe('BIZOMAT WHS W2: asbestos registers', () => {
  it('never holds entries and a statement that no asbestos is identified together', async () => {
    const t = await team('Asbestos');
    expect((await t.worker.req('POST', w(t.co, '/asbestos'), { siteId: t.siteA, building: 'Shed' })).status).toBe(403);
    const reg = await t.officer.json('POST', w(t.co, '/asbestos'), { siteId: t.siteA, building: 'Main shed', builtBy2003: 'yes' });
    expect(reg.number).toMatch(/^ASB-\d{5}$/);
    const dup = await t.officer.req('POST', w(t.co, '/asbestos'), { siteId: t.siteA, building: 'MAIN SHED' });
    expect(dup.status).toBe(409);
    expect(await errorOf(dup)).toMatch(/already has an asbestos register/);

    // the statement needs a WHS manager; with no entries it stands
    expect((await t.officer.req('POST', w(t.co, `/asbestos/${reg.id}/statement`), { none: true, on: day(), basis: 'Survey report 12' })).status).toBe(403);
    const stated = await t.manager.json('POST', w(t.co, `/asbestos/${reg.id}/statement`), { none: true, on: day(), basis: 'Survey report 12' });
    expect(stated.noneIdentified).toBe(true);
    // then no entry is added: by the route, and by the guard in the same transaction for anything that gets past it
    const refused = await t.officer.req('POST', w(t.co, `/asbestos/${reg.id}/items`), { location: 'Eaves' });
    expect(refused.status).toBe(409);
    expect(await errorOf(refused)).toMatch(/withdraw the statement/);
    await expect(
      env.DB.batch([
        W2_INSERT_GUARDS.asbestosItemWhileNone(env.DB, t.co, reg.id),
        env.DB.prepare("INSERT INTO whs_asbestos_items (id, company_id, register_id, seq, location, identified_on, created_at, updated_at) VALUES (?, ?, ?, 1, 'Racing entry', ?, 1, 1)").bind(newId(), t.co, reg.id, day()),
      ]),
    ).rejects.toThrow(/NOT NULL constraint failed: whs_done\.key/);
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM whs_asbestos_items WHERE company_id = ? AND register_id = ?').bind(t.co, reg.id).first<{ n: number }>())!.n).toBe(0);

    // withdrawn with a reason, entries may be added; the statement is then refused while one is not removed
    await t.manager.json('POST', w(t.co, `/asbestos/${reg.id}/statement`), { none: false, reason: 'New survey found material' });
    const item = await t.officer.json('POST', w(t.co, `/asbestos/${reg.id}/items`), { location: 'Eaves lining', basis: 'assumed', friable: 'non_friable', condition: 'good' });
    expect(item.seq).toBe(1);
    const again = await t.manager.req('POST', w(t.co, `/asbestos/${reg.id}/statement`), { none: true, on: day(), basis: 'x y z' });
    expect(again.status).toBe(409);
    // the database refuses it whatever path writes it
    await expect(env.DB.prepare("UPDATE whs_asbestos_registers SET none_identified = 1, statement_on = ?, statement_basis = 'abc', statement_by_name = 'x' WHERE company_id = ? AND id = ?").bind(day(), t.co, reg.id).run()).rejects.toThrow(/not removed/);

    // removal needs its date; the work order must be the company's; removed is final
    expect((await t.officer.req('POST', w(t.co, `/asbestos/${reg.id}/items/${item.id}/status`), { status: 'removed' })).status).toBe(400);
    expect((await t.officer.req('POST', w(t.co, `/asbestos/${reg.id}/items/${item.id}/status`), { status: 'removed', removedOn: day(), workOrderId: 'not-ours' })).status).toBe(400);
    const removed = await t.officer.json('POST', w(t.co, `/asbestos/${reg.id}/items/${item.id}/status`), { status: 'removed', removedOn: day(), removalistName: 'Example Removals', clearanceOn: day(), clearanceBy: 'A. Assessor' });
    expect(removed.status).toBe('removed');
    expect((await t.officer.req('POST', w(t.co, `/asbestos/${reg.id}/items/${item.id}/status`), { status: 'present' })).status).toBe(409);
    expect((await t.officer.req('PATCH', w(t.co, `/asbestos/${reg.id}/items/${item.id}`), { location: 'moved' })).status).toBe(409);
    expect((await t.officer.json('PATCH', w(t.co, `/asbestos/${reg.id}/items/${item.id}`), { notes: 'Bagged and sealed' })).notes).toBe('Bagged and sealed');
    await expect(env.DB.prepare("UPDATE whs_asbestos_items SET status = 'present' WHERE company_id = ? AND id = ?").bind(t.co, item.id).run()).rejects.toThrow(/stays removed/);
    // with every entry removed, the statement may stand again
    expect((await t.manager.json('POST', w(t.co, `/asbestos/${reg.id}/statement`), { none: true, on: day(), basis: 'Clearance done' })).noneIdentified).toBe(true);
    await expect(env.DB.prepare('DELETE FROM whs_asbestos_items WHERE company_id = ? AND id = ?').bind(t.co, item.id).run()).rejects.toThrow(/cannot be deleted/);
  });

  it('lets every member read registers and plans, links only shared Controlled documents, and records handover with its copy', async () => {
    const t = await team('Asbestos read');
    const reg = await t.officer.json('POST', w(t.co, '/asbestos'), { siteId: t.siteB, building: 'Office' });
    await t.officer.json('POST', w(t.co, `/asbestos/${reg.id}/items`), { location: 'Vinyl floor tiles', basis: 'identified', identifiedBy: 'A. Hygienist' });
    const secretDoc = await doc(t.co, { who: 'confidential' });
    const res = await t.officer.req('POST', w(t.co, `/asbestos/${reg.id}/plan`), { kind: 'amp', docId: secretDoc });
    expect(res.status).toBe(400);
    expect(await errorOf(res)).toMatch(/readable by everyone/);
    const shared = await doc(t.co);
    expect((await t.officer.json('POST', w(t.co, `/asbestos/${reg.id}/plan`), { kind: 'amp', docId: shared })).plans.amp.id).toBe(shared);

    const asWorker = await t.worker.json('GET', w(t.co, `/asbestos/${reg.id}`));
    expect(asWorker.items).toHaveLength(1);
    expect(asWorker.plans.amp.id).toBe(shared);
    expect(asWorker.copies).toEqual([]);
    expect(asWorker.retention.text).toMatch(/Not verified/);
    expect(asWorker.can.edit).toBe(false);
    expect((await t.worker.req('PATCH', w(t.co, `/asbestos/${reg.id}`), { building: 'x' })).status).toBe(403);

    // handover writes the copy given in the same transaction; then the register is kept as it is
    expect((await t.officer.req('POST', w(t.co, `/asbestos/${reg.id}/handover`), { on: day(), to: 'New owner' })).status).toBe(403);
    const handed = await t.manager.json('POST', w(t.co, `/asbestos/${reg.id}/handover`), { on: day(), to: 'New owner Pty Ltd' });
    expect(handed.status).toBe('handed_over');
    const detail = await t.manager.json('GET', w(t.co, `/asbestos/${reg.id}`));
    expect(detail.copies.map((x: any) => [x.purpose, x.toName])).toEqual([['handover', 'New owner Pty Ltd']]);
    expect((await t.officer.req('POST', w(t.co, `/asbestos/${reg.id}/items`), { location: 'More' })).status).toBe(409);
    // another company sees nothing
    const other = await team('Asbestos read other');
    expect((await other.worker.req('GET', w(t.co, `/asbestos/${reg.id}`))).status).toBe(404);
    expect((await other.manager.req('GET', w(other.co, `/asbestos/${reg.id}`))).status).toBe(404);
  });
});

describe('BIZOMAT WHS W2: emergency plans and drills', () => {
  it('keeps one plan in use per site and area, and warns before putting an unapproved document in use', async () => {
    const t = await team('Emergency');
    const draftDoc = await doc(t.co, { status: 'draft' });
    const plan = await t.officer.json('POST', w(t.co, '/emergency'), { siteId: t.siteA, title: 'Workshop plan', docId: draftDoc, procedures: { response: 'Raise the alarm', evacuation: 'Leave by the nearest exit', notify_services: 'Call 000', medical: 'First aiders attend', communication: 'Two-way radios' }, assembly: 'Car park' });
    expect(plan.number).toMatch(/^EP-\d{4}$/);
    expect(plan.status).toBe('draft');
    expect((await t.officer.req('POST', w(t.co, `/emergency/${plan.id}/activate`), {})).status).toBe(403);
    const warn = await t.manager.req('POST', w(t.co, `/emergency/${plan.id}/activate`), {});
    expect(warn.status).toBe(409);
    expect(((await warn.json()) as any).details.code).toBe('WARNINGS');
    expect((await t.manager.json('POST', w(t.co, `/emergency/${plan.id}/activate`), { acknowledgeWarnings: true })).status).toBe('active');

    const second = await t.officer.json('POST', w(t.co, '/emergency'), { siteId: t.siteA, title: 'Another', docId: await doc(t.co) });
    const clash = await t.manager.req('POST', w(t.co, `/emergency/${second.id}/activate`), { acknowledgeWarnings: true });
    expect(clash.status).toBe(409);
    expect(await errorOf(clash)).toMatch(/already has a plan in use/);
    // another area of the same site may have its own
    await t.officer.json('PATCH', w(t.co, `/emergency/${second.id}`), { area: 'Office wing' });
    expect((await t.manager.json('POST', w(t.co, `/emergency/${second.id}/activate`), { acknowledgeWarnings: true })).status).toBe('active');
    // everyone reads the plan
    expect((await t.worker.json('GET', w(t.co, `/emergency/${plan.id}`))).plan.assembly).toBe('Car park');
  });

  it('lets WHS staff, the coordinator and wardens record drills once per key, with actions raised in the same transaction', async () => {
    const t = await team('Drills');
    const plan = await t.officer.json('POST', w(t.co, '/emergency'), { siteId: t.siteA, title: 'Site plan', docId: await doc(t.co), coordinatorId: t.worker.userId, procedures: { response: 'a', evacuation: 'b', notify_services: 'c', medical: 'd', communication: 'e' } });
    await t.manager.json('POST', w(t.co, `/emergency/${plan.id}/activate`), {});
    await t.officer.json('POST', w(t.co, `/emergency/${plan.id}/people`), { role: 'warden', userId: t.worker2.userId, area: 'Floor 1' });

    // an unrelated member cannot; the coordinator and the warden can
    expect((await t.exec.req('POST', w(t.co, `/emergency/${plan.id}/drills`), { kind: 'evacuation' })).status).toBe(403);
    const key = 'drill-client-key-01';
    const first = await t.worker.req('POST', w(t.co, `/emergency/${plan.id}/drills`), { kind: 'evacuation', peopleCount: 14, evacMinutes: 3.5, findings: 'Door 2 jammed', asPlanned: false, clientKey: key });
    expect(first.status).toBe(201);
    const made = ((await first.json()) as any).drill;
    const repeat = await t.worker.req('POST', w(t.co, `/emergency/${plan.id}/drills`), { kind: 'evacuation', clientKey: key });
    expect(repeat.status).toBe(200);
    expect(((await repeat.json()) as any).drill.id).toBe(made.id);
    expect((await t.worker2.req('POST', w(t.co, `/emergency/${plan.id}/drills`), { kind: 'alarm_test' })).status).toBe(201);
    expect((await t.worker2.req('POST', w(t.co, `/emergency/${plan.id}/drills`), { kind: 'alarm_test', heldOn: day(1) })).status).toBe(400);
    // raising actions from findings is WHS staff's
    expect((await t.worker.req('POST', w(t.co, `/emergency/${plan.id}/drills`), { kind: 'desktop', actions: [{ title: 'Fix door 2' }] })).status).toBe(403);
    const withAction = await t.officer.json('POST', w(t.co, `/emergency/${plan.id}/drills`), { kind: 'evacuation', findings: 'Door 2', actions: [{ title: 'Fix door 2', responsibleId: t.worker.userId }] });
    expect(withAction.actions).toHaveLength(1);
    const action = await t.officer.json('GET', w(t.co, `/actions/${withAction.actions[0].id}`));
    expect(action.action.sourceType).toBe('drill');
    expect(action.action.sourceNumber).toBe(withAction.drill.number);

    const detail = await t.worker.json('GET', w(t.co, `/emergency/${plan.id}`));
    expect(detail.drills).toHaveLength(3);
    expect(detail.plan.drillOverdue).toBe(false);
    // a retired plan takes no drill
    await t.manager.json('POST', w(t.co, `/emergency/${plan.id}/retire`));
    expect((await t.officer.req('POST', w(t.co, `/emergency/${plan.id}/drills`), { kind: 'evacuation' })).status).toBe(409);
    await expect(env.DB.prepare('DELETE FROM whs_drills WHERE company_id = ? AND id = ?').bind(t.co, made.id).run()).rejects.toThrow(/cannot be deleted/);
  });
});
