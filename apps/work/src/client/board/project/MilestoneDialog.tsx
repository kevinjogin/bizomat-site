// Add a milestone: a task with a date and no duration, in a group of the board (POST /boards/:id/milestones). Its date
// goes to the board's timeline (as a one-day span) and its due date, where the board has them.
import { useState } from 'react';
import { errorMessage, post } from '../../lib/api';
import { Modal, useToast } from '../../components/ui/overlays';
import type { BoardBundle } from '../../../shared/types';

export function MilestoneDialog({ bundle, onClose, onDone, defaultGroupId }: { bundle: BoardBundle; onClose: () => void; onDone: (id: string) => void; defaultGroupId?: string }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [groupId, setGroupId] = useState(defaultGroupId ?? bundle.groups[0]?.id ?? '');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasDates = bundle.columns.some((c) => c.type === 'timeline' || c.type === 'date');
  const submit = async () => {
    if (!name.trim()) return setError('Give the milestone a name');
    setBusy(true);
    setError(null);
    try {
      const res = await post<{ id: string }>(`/boards/${bundle.board.id}/milestones`, { name: name.trim(), date: date || null, groupId: groupId || undefined, description: description.trim() || undefined });
      toast(`Milestone "${name.trim()}" added`);
      onDone(res.id);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title="Add a milestone"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="button" className="btn primary" disabled={busy || !name.trim()} onClick={() => void submit()}>{busy ? 'Adding…' : 'Add milestone'}</button>
        </>
      }
    >
      <form onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <p className="muted small">A milestone marks a point in the project, such as design approval or handover. It is a task with a date and no duration, shown with a diamond on the board and the timeline.</p>
        <div className="field">
          <label htmlFor="ms-name">Name</label>
          <input id="ms-name" className="input" value={name} autoFocus maxLength={500} placeholder="For example Design approved by the client" onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="po-two">
          <div className="field">
            <label htmlFor="ms-date">Date</label>
            <input id="ms-date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            {!hasDates && date ? <span className="hint">This board has no date column yet: a Timeline column is added for it if you manage the project.</span> : null}
          </div>
          <div className="field">
            <label htmlFor="ms-group">Group</label>
            <select id="ms-group" className="select" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              {bundle.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="ms-desc">Description (optional)</label>
          <textarea id="ms-desc" className="textarea" rows={3} value={description} maxLength={20000} placeholder="What has to be true for this milestone to be met" onChange={(e) => setDescription(e.target.value)} />
        </div>
        {error ? <p className="po-error" role="alert">{error}</p> : null}
      </form>
    </Modal>
  );
}
