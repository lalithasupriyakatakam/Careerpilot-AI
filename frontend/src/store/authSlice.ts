import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "STUDENT" | "ADMIN";
  avatarUrl?: string | null;
  isEmailVerified: boolean;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
}

const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem("cp_user") || "null"),
  accessToken: localStorage.getItem("cp_access_token"),
  refreshToken: localStorage.getItem("cp_refresh_token"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuth(state, action: PayloadAction<{ user: AuthUser; accessToken: string; refreshToken: string }>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      localStorage.setItem("cp_user", JSON.stringify(action.payload.user));
      localStorage.setItem("cp_access_token", action.payload.accessToken);
      localStorage.setItem("cp_refresh_token", action.payload.refreshToken);
    },
    setTokens(state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      localStorage.setItem("cp_access_token", action.payload.accessToken);
      localStorage.setItem("cp_refresh_token", action.payload.refreshToken);
    },
    clearAuth(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      localStorage.removeItem("cp_user");
      localStorage.removeItem("cp_access_token");
      localStorage.removeItem("cp_refresh_token");
    },
  },
});

export const { setAuth, setTokens, clearAuth } = authSlice.actions;
export default authSlice.reducer;
