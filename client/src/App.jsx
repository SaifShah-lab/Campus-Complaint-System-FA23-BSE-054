import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { clearSession, getSession, saveSession } from './session.js';
import Layout from './Layout.jsx';
import Login from './pages/Login.jsx';
import NewComplaint from './pages/NewComplaint.jsx';
import MyComplaints from './pages/MyComplaints.jsx';
import AllComplaints from './pages/AllComplaints.jsx';
import Summary from './pages/Summary.jsx';

export default function App() {
  const [session, setSession] = useState(getSession);

  function logIn(data) {
    saveSession(data);
    setSession(data);
  }

  function logOut() {
    clearSession();
    setSession(null);
  }

  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<Login onLogin={logIn} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const isAdmin = session.user.role === 'admin';
  const home = isAdmin ? '/complaints' : '/new-complaint';

  return (
    <Layout user={session.user} onLogout={logOut}>
      <Routes>
        {isAdmin ? (
          <>
            <Route path="/complaints" element={<AllComplaints />} />
            <Route path="/summary" element={<Summary />} />
          </>
        ) : (
          <>
            <Route path="/new-complaint" element={<NewComplaint />} />
            <Route path="/my-complaints" element={<MyComplaints />} />
          </>
        )}
        <Route path="*" element={<Navigate to={home} replace />} />
      </Routes>
    </Layout>
  );
}
