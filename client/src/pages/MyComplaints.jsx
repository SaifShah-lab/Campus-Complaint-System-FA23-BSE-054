import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../session.js';
import { PageTitle, Status, showDate } from '../Layout.jsx';

export default function MyComplaints() {
  const [complaints, setComplaints] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/student/complaints').then(setComplaints).catch((problem) => setError(problem.message));
  }, []);

  return (
    <>
      <PageTitle title="My complaints">Every complaint you have sent, with its present status.</PageTitle>
      {error && <p className="notice bad" role="alert">{error}</p>}
      {complaints?.length === 0 && (
        <p className="panel">You have not sent any complaint yet. <Link to="/new-complaint">Write the first one</Link></p>
      )}
      <ul className="tickets">
        {complaints?.map((item) => (
          <li key={item.id}>
            <span className="ticket-id">{item.id}</span>
            <div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <p className="small">{item.category} in {item.location}, sent {showDate(item.created_at)}</p>
            </div>
            <Status value={item.status} />
          </li>
        ))}
      </ul>
    </>
  );
}
