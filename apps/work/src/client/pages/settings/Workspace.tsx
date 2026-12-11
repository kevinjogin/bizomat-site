import { useEffect, useRef, useState } from 'react';
import { CompanyManagedNote, useManagingCompany } from '../../components/company/CompanyManaged';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, del, errorMessage, get, patch, upload } from '../../lib/api';
import { isAdmin, useSession, useWorkspace } from '../../lib/session';
import { ErrorBox, Field, Loading, Switch } from '../../components/ui/ui';
import { Icon } from '../../components/ui/Icon';
import { useConfirm, useToast } from '../../components/ui/overlays';
import { applyWorkspaceUpdate, WorkspaceColorPicker, workspaceNameIssue } from '../../components/workspace/WorkspaceIdentity';

export function WorkspaceSettings() {
  const ws = useWorkspace();
  const admin = isAdmin(ws.role);
  const q = useQuery({ queryKey: ['workspace', ws.id], queryFn: () => get<any>(`/workspaces/${ws.id}`) });
  const [name, setName] = useState(ws.name);
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(ws.color);
  const [allowInvite, setAllowInvite] = useState(false);
  const [defaultRole, setDefaultRole] = useState<'member' | 'viewer'>('member');
  const [busy, setBusy] = useState(false);
  const [colorOk, setColorOk] = useState(true);
  const [resets, setResets] = useState(0);
  const [nameError, setNameError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { session, refresh } = useSession();
  const qc = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  // A company's workspace takes its name from the company (one place to edit it).
  const managed = useManagingCompany('tasks', ws.id);

  useEffect(() => {
    if (!q.data) return;
    setName(q.data.name);
    setDescription(q.data.description ?? '');
    setColor(q.data.color);
    setAllowInvite(!!q.data.settings?.allowMembersToInvite);
    setDefaultRole(q.data.settings?.defaultMemberRole ?? 'member');
  }, [q.data]);

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    // The same rules as the API: 1 to 100 characters, and not the name of another workspace you belong to.
    const issue = managed ? null : workspaceNameIssue(name, ws.id, session?.workspaces ?? []);
    setNameError(issue);
    if (issue || !colorOk) return;
    setBusy(true);
    try {
      const res = await patch<{ workspace?: { name: string; color: string; description: string } | null }>(`/workspaces/${ws.id}`, { ...(managed ? {} : { name: name.trim() }), description, color, settings: { allowMembersToInvite: allowInvite, defaultMemberRole: defaultRole } });
      // The new name and colour show at once in the switcher, home and breadcrumbs; the session refresh confirms it.
      applyWorkspaceUpdate(qc, ws.id, res?.workspace ?? { name: name.trim(), color, description });
      await Promise.all([refresh(), qc.invalidateQueries({ queryKey: ['workspace', ws.id] }), qc.invalidateQueries({ queryKey: ['audit-events', ws.id] })]);
      toast(name.trim() !== ws.name ? `Workspace saved and renamed to "${name.trim()}"` : 'Workspace saved');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) setNameError(err.message);
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  const onLogo = async (file?: File) => {
    if (!file) return;
    const form = new FormData();
    form.set('file', file);
    form.set('scope', 'logo');
    form.set('workspaceId', ws.id);
    try {
      await upload(form);
      await refresh();
      toast('Logo updated');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };
  const remove = async () => {
    const ok = await confirm({
      title: `Delete ${ws.name}?`,
      message: 'All boards, documents, dashboards and members of this workspace will lose access. This cannot be undone from the app.',
      danger: true,
      confirmLabel: 'Delete workspace',
      typeToConfirm: ws.name,
    });
    if (!ok) return;
    try {
      await del(`/workspaces/${ws.id}`, { confirmName: ws.name });
      await refresh();
      navigate('/', { replace: true });
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  return (
    <div className="col" style={{ gap: 'var(--ui-s16, 16px)' }}>
      <form className="card card-pad" onSubmit={save}>
        <h2 style={{ marginBottom: 'var(--ui-s12, 12px)' }}>Workspace</h2>
        {!admin ? <div className="info-box" style={{ marginBottom: 'var(--ui-s12, 12px)' }}>Only workspace admins can change these settings.</div> : null}
        <div className="row" style={{ marginBottom: 'var(--ui-s16, 16px)', gap: 'var(--ui-s14, 14px)' }}>
          <div className="ws-swatch" style={{ background: color, width: 52, height: 52 }}>
            {ws.logoUrl ? <img src={ws.logoUrl} alt="" /> : ws.name[0]?.toUpperCase()}
          </div>
          {managed ? <span className="muted small">The logo of {managed.name}, changed on the company’s Company page.</span> : null}
          {admin && !managed ? (
            <div className="col" style={{ gap: 'var(--ui-s4, 4px)' }}>
              <button type="button" className="btn sm" onClick={() => fileRef.current?.click()}><Icon name="upload" size={14} /> Upload logo</button>
              <span className="muted small">Square image, up to 5 MB.</span>
              <input ref={fileRef} type="file" hidden accept="image/png,image/jpeg,image/gif,image/webp" onChange={(e) => onLogo(e.target.files?.[0])} aria-label="Logo file" />
            </div>
          ) : null}
        </div>
        <fieldset disabled={!admin} style={{ border: 0, padding: 0, margin: 0 }}>
          {managed ? <CompanyManagedNote company={managed} what="the logo and the workspace’s name" /> : null}
          <Field label="Name" htmlFor="ws-name-s" error={nameError} hint={managed ? `The name of ${managed.name}.` : 'Up to 100 characters. Renaming keeps every link, board and member.'}>
            <input id="ws-name-s" className="input" disabled={!!managed} readOnly={!!managed} value={name} onChange={(e) => { setName(e.target.value); setNameError(null); }} maxLength={100} required aria-invalid={!!nameError} />
          </Field>
          <Field label="Description" htmlFor="ws-desc"><textarea id="ws-desc" className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} /></Field>
          <Field label="Colour" hint="Shown as a small dot next to the workspace name.">
            {/* Remounted when the saved colour loads, so a custom colour shows in the text field. */}
            <WorkspaceColorPicker key={`${q.data?.color ?? ''}:${resets}`} value={color} onChange={setColor} onValidityChange={setColorOk} disabled={!admin} />
          </Field>
          <div className="row" style={{ marginBottom: 'var(--ui-s12, 12px)' }}>
            <Switch label="Allow members to invite" checked={allowInvite} onChange={setAllowInvite} />
            <span>Allow members (not just admins) to invite people</span>
          </div>
          <Field label="Default role for new members" htmlFor="ws-default-role">
            <select id="ws-default-role" className="select" value={defaultRole} onChange={(e) => setDefaultRole(e.target.value as 'member' | 'viewer')}>
              <option value="member">Member — can create and edit</option>
              <option value="viewer">Viewer — read and comment only</option>
            </select>
          </Field>
          <div className="row">
            <button className="btn primary" disabled={busy || !name.trim() || !colorOk}>{busy ? 'Saving…' : 'Save workspace'}</button>
            <button
              type="button"
              className="btn ghost"
              disabled={busy}
              onClick={() => {
                if (!q.data) return;
                setName(q.data.name);
                setDescription(q.data.description ?? '');
                setColor(q.data.color);
                setNameError(null);
                setColorOk(true);
                setResets((n) => n + 1);
              }}
            >
              Cancel
            </button>
          </div>
        </fieldset>
      </form>
      {ws.role === 'owner' ? (
        <section className="card card-pad" style={{ borderColor: 'var(--danger)' }}>
          <h2 className="danger-text" style={{ marginBottom: 'var(--ui-s8, 8px)' }}>Danger zone</h2>
          <p className="muted">Deleting the workspace removes access for every member. Export your data first from Administration.</p>
          <button className="btn danger" onClick={remove}><Icon name="trash" /> Delete workspace</button>
        </section>
      ) : null}
    </div>
  );
}
