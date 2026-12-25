import { useState } from 'react';
import { api } from '../session.js';
import { Brand } from '../Layout.jsx';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ loginId: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      onLogin(await api('/login', 'POST', form));
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <section className="login-photo">
        <Brand />
        <div>
          <h1>Something broken on campus? Report it here.</h1>
          <p>Classrooms, laboratories, furniture, electricity and internet, all sent to one maintenance office.</p>
        </div>
      </section>

      <section className="login-side">
        <div className="lattice" aria-hidden="true" />
        <form onSubmit={submit} noValidate>
          <h2>Log in</h2>
          <label htmlFor="loginId">Registration number or admin ID</label>
          <input id="loginId" name="loginId" autoComplete="username" value={form.loginId} onChange={change} autoFocus />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={change} />
          {error && <p className="notice bad" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>Log in</button>
        </form>
        <p className="small">Student project for Software Project Management, Fall 2026. Not an official university service.</p>
      </section>
    </main>
  );
}
