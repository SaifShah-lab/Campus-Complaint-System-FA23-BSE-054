// The logged-in user is kept in sessionStorage, so closing the tab logs out.
const KEY = 'complaint-session';

export const getSession = () => JSON.parse(sessionStorage.getItem(KEY) || 'null');
export const saveSession = (session) => sessionStorage.setItem(KEY, JSON.stringify(session));
export const clearSession = () => sessionStorage.removeItem(KEY);

export async function api(path, method = 'GET', body) {
  const session = getSession();
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(session && { Authorization: `Bearer ${session.token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('The server is not running. Start it and try again.');
  }

  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;

  if (response.status === 401 && session) {
    clearSession();
    window.location.assign('/');
  }
  const error = new Error(data.message || 'Something went wrong. Try again.');
  error.fields = data.errors || {};
  throw error;
}
