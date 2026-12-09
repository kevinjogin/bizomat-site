import { useState } from 'react';
import type { ItemDTO } from '../../shared/types';
import { errorMessage, post } from '../lib/api';
import { Modal, useToast } from '../components/ui/overlays';

export function ReparentDialog({ task, items, onClose, onMoved }: {
  task: ItemDTO; items: ItemDTO[]; onClose: () => void; onMoved: () => void;
}) {
  const [target, setTarget] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();
  const parents = items.filter(item => !item.parentItemId && !item.archivedAt && item.id !== task.parentItemId)
    .sort((a, b) => a.name.localeCompare(b.name));

  async function move() {
    setBusy(true);
    setError('');
    try {
      await post('/items/' + encodeURIComponent(task.id) + '/reparent', { parentItemId: target });
      toast('Subtask moved');
      onMoved();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Move subtask" onClose={busy ? () => {} : onClose} footer={
      <>
        <button className="btn" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn primary" onClick={() => void move()} disabled={busy || !target}>{busy ? 'Moving…' : 'Move subtask'}</button>
      </>
    }>
      <div className="stack">
        <p>{task.name}</p>
        {parents.length ? (
          <div className="field">
            <label htmlFor="new-parent-task">New parent task</label>
            <select id="new-parent-task" className="select" value={target} disabled={busy} onChange={e => setTarget(e.target.value)}>
              <option value="">Select a task</option>
              {parents.map(parent => <option key={parent.id} value={parent.id}>{parent.key ? parent.key + ' ' : ''}{parent.name}</option>)}
            </select>
          </div>
        ) : <p>No other main tasks are available on this project.</p>}
        {error && <p className="error-box" role="alert">{error}</p>}
      </div>
    </Modal>
  );
}
