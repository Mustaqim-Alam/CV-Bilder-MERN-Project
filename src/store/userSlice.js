import { createSlice } from "@reduxjs/toolkit";
import { clearSession, getStoredUser, getToken, saveSession } from "../lib/session";

const userSlice = createSlice({
  name: "user",
  // Hydrate from storage so a page refresh keeps the user signed in.
  initialState: {
    user: getStoredUser(),
    token: getToken(),
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload.user ?? state.user;
      state.token = action.payload.token ?? state.token;
    },
    clearUser(state) {
      state.user = null;
      state.token = null;
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;

// Thunks keep side effects (localStorage) out of the reducers.
export const signIn = ({ user, token }) => (dispatch) => {
  saveSession({ user, token });
  dispatch(setUser({ user, token }));
};

export const signOut = () => (dispatch) => {
  clearSession();
  dispatch(clearUser());
};

export const selectUser = (state) => state.user.user;
export const selectIsAuthenticated = (state) => Boolean(state.user.token);

export default userSlice.reducer;
