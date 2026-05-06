import axios from "axios";
import { loadToken, saveToken, clearToken, clearUser } from "../utils/tokenUtils";

// In development, Vite proxy forwards /api to localhost:6000.
// In production, set VITE_API_URL in your host environment.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:6000/api";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // sends the httpOnly refresh token cookie automatically
});

// REQUEST interceptor — attach the access token to every outgoing request.
// We read from localStorage so the token survives page refreshes.
axiosInstance.interceptors.request.use(
  (config) => {
    const token = loadToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE interceptor — handle expired access tokens automatically.
// When the server returns 401, we silently call /refresh-token.
// If that succeeds, we retry the original request with the new token.
// If refresh also fails, the user is logged out.
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // _retry flag prevents infinite loops if the refresh endpoint itself returns 401
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { data } = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        const newToken = data.accessToken;
        saveToken(newToken);

        // We need to update the Redux store too.
        // We import store lazily to avoid circular dependency
        // (store imports api which imports axiosInstance).
        const { store } = await import("../store");
        const { setAccessToken } = await import("../store/slices/authSlice");
        store.dispatch(setAccessToken(newToken));

        // Retry the original request with the new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh token is also expired — clear everything and redirect to login
        clearToken();
        clearUser();

        const { store } = await import("../store");
        const { logout } = await import("../store/slices/authSlice");
        store.dispatch(logout());

        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
