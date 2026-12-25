import { useEffect, useState } from 'react';
import { api } from '../session.js';
import { PageTitle, Status, showDate } from '../Layout.jsx';

const STATUSES = ['Pending', 'In Progress', 'Resolved'];

function Row({ item, onSaved }) {
  const [choice, setChoice] = useState(item.status);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);

  async function update() {
    setBusy(true);
    setNote(null);
    try {
      await api(`/admin/complaints/${item.id}/status`, 'PATCH', { status: choice });
      onSaved(item.id, choice);
      setNote({ kind: 'good', text: 'Status updated' });
    } catch (problem) {
      setNote({ kind: 'bad', text: problem.message });
    }
    setBusy(false);
  }

  return (
    <tr>
      <td className="ticket-id">{item.id}</td>
      <td>
        <strong>{item.title}</strong>
        <p>{item.description}</p>
      </td>
      <td>{item.category}<span className="small">{item.location}</span></td>
      <td>{item.student}<span className="small">{item.reg_no}, {showDate(item.created_at)}</span></td>
      <td><Status value={item.status} /></td>
      <td>
        <div className="update">
          <select
            aria-label={`New status for complaint ${item.id}`}
            value={choice}
            onChange={(event) => { setChoice(event.target.value); setNote(null); }}
          >
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
          <button type="button" onClick={update} disabled={busy || choice === item.status}>Update</button>
        </div>
        <span className={`small note ${note?.kind || ''}`} role="status">{note?.text}</span>
      </td>
    </tr>
  );
}

export default function AllComplaints() {
  const [complaints, setComplaints] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/complaints').then(setComplaints).catch((problem) => setError(problem.message));
  }, []);

  const saved = (id, status) =>
    setComplaints((list) => list.map((item) => (item.id === id ? { ...item, status } : item)));

  return (
    <>
      <PageTitle title="Complaints">Read what students have reported and keep each status up to date.</PageTitle>
      {error && <p className="notice bad" role="alert">{error}</p>}
      {complaints?.length === 0 && <p className="panel">No student has sent a complaint yet.</p>}
      {complaints?.length > 0 && (
        <div className="panel table-wrap" tabIndex="0" role="region" aria-label="All complaints">
          <table>
            <thead>
              <tr><th>No.</th><th>Complaint</th><th>Category and place</th><th>Sent by</th><th>Status</th><th>Change status</th></tr>
            </thead>
            <tbody>
              {complaints.map((item) => <Row key={item.id} item={item} onSaved={saved} />)}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
