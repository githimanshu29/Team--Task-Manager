import { createSlice } from "@reduxjs/toolkit";
import {
  saveToken,
  saveUser,
  clearToken,
  clearUser,
  loadToken,
  loadUser,
} from "../../utils/tokenUtils";

// Read any previously saved session from localStorage.
// This runs once when the module loads, hydrating the initial state.
// Without this, every page refresh would log the user out.
const persistedToken = loadToken();
const persistedUser = loadUser();

const initialState = {
  user: persistedUser,
  accessToken: persistedToken,
  isAuthenticated: !!persistedToken && !!persistedUser,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Called after a successful login or register response.
    // Saves credentials both to Redux state and localStorage.
    setCredentials: (state, action) => {
      const { user, accessToken } = action.payload;
      state.user = user;
      state.accessToken = accessToken;
      state.isAuthenticated = true;
      saveToken(accessToken);
      saveUser(user);
    },

    // Called by the axios interceptor when a token refresh succeeds.
    // Only updates the token, not the user object.
    setAccessToken: (state, action) => {
      state.accessToken = action.payload;
      saveToken(action.payload);
    },

    // Called on logout or when refresh token is also expired.
    // Clears both Redux state and localStorage.
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      clearToken();
      clearUser();
    },
  },
});

export const { setCredentials, setAccessToken, logout } = authSlice.actions;

// Selectors — these are the functions components call via useSelector.
// Naming them here keeps selector logic in one place.
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsAdmin = (state) => state.auth.user?.role === "Admin";
export const selectAccessToken = (state) => state.auth.accessToken;

export default authSlice.reducer;
