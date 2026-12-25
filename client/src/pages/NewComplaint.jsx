import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../session.js';
import { PageTitle } from '../Layout.jsx';

const EMPTY = { categoryId: '', location: '', title: '', description: '' };

export default function NewComplaint() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [sentId, setSentId] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/student/categories').then(setCategories).catch((problem) => setMessage(problem.message));
  }, []);

  function change(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: undefined });
    setMessage('');
    setSentId(null);
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setErrors({});
    setSentId(null);
    try {
      const { id } = await api('/student/complaints', 'POST', form);
      setSentId(id);
      setForm(EMPTY);
    } catch (problem) {
      setMessage(problem.message);
      setErrors(problem.fields || {});
    }
    setBusy(false);
  }

  const field = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: change,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  const fieldError = (name) =>
    errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>;

  return (
    <>
      <PageTitle title="New complaint">Tell the maintenance office what is wrong and where to find it.</PageTitle>
      <form className="panel complaint-form" onSubmit={submit} noValidate>
        <fieldset>
          <legend>What is it about?</legend>
          <div className="choices">
            {categories.map((category) => (
              <label key={category.id} className="choice">
                <input
                  type="radio"
                  name="categoryId"
                  value={category.id}
                  checked={form.categoryId === String(category.id)}
                  onChange={change}
                />
                <span>{category.name}</span>
              </label>
            ))}
          </div>
          {fieldError('categoryId')}
        </fieldset>

        <div className="pair">
          <div>
            <label htmlFor="location">Place</label>
            <input {...field('location')} maxLength="80" placeholder="CS Block, Lab 2" />
            {fieldError('location')}
          </div>
          <div>
            <label htmlFor="title">Short title</label>
            <input {...field('title')} maxLength="100" placeholder="Projector does not turn on" />
            {fieldError('title')}
          </div>
        </div>

        <label htmlFor="description">Describe the problem</label>
        <textarea {...field('description')} rows="5" maxLength="500" />
        {fieldError('description')}

        {message && <p className="notice bad" role="alert">{message}</p>}
        {sentId && (
          <p className="notice good" role="status">
            Complaint {sentId} is submitted. <Link to="/my-complaints">See my complaints</Link>
          </p>
        )}
        <button type="submit" disabled={busy}>Submit complaint</button>
      </form>
    </>
  );
}
