// Helpers to persist the access token across page refreshes.
// We store it in localStorage so that on reload we can re-hydrate Redux state.
// The refresh token lives in an httpOnly cookie — we never touch it from JS.

const TOKEN_KEY = "taskmanager_access_token";
const USER_KEY = "taskmanager_user";

export const saveToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const loadToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export const saveUser = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const loadUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearUser = () => {
  localStorage.removeItem(USER_KEY);
};
