import { useState } from 'react';
import { api } from '../session.js';
import { PageTitle } from '../Layout.jsx';

export default function Summary() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  async function generate() {
    setError('');
    try {
      const data = await api('/admin/summary');
      setSummary({ ...data, time: new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) });
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <>
      <PageTitle title="Complaint summary">Count the complaints in each category and see how many are finished.</PageTitle>
      <div className="summary-head">
        <button type="button" onClick={generate}>Generate summary</button>
        {summary && <p role="status">Generated on {summary.time}</p>}
      </div>
      {error && <p className="notice bad" role="alert">{error}</p>}

      {summary && (
        <div className="panel table-wrap summary">
          <p className="headline">
            {summary.totals.total === 0
              ? 'No complaints have been sent yet.'
              : `${summary.totals.resolved} of ${summary.totals.total} complaints are resolved.`}
          </p>
          <table>
            <thead>
              <tr><th>Category</th><th>Pending</th><th>In Progress</th><th>Resolved</th><th>Total</th></tr>
            </thead>
            <tbody>
              {summary.categories.map((row) => (
                <tr key={row.category}>
                  <th scope="row">{row.category}</th>
                  <td>{row.pending}</td><td>{row.inProgress}</td><td>{row.resolved}</td><td>{row.total}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">All categories</th>
                <td>{summary.totals.pending}</td><td>{summary.totals.inProgress}</td>
                <td>{summary.totals.resolved}</td><td>{summary.totals.total}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </>
  );
}
