import axios from "axios";
import { store } from "../store/store";
import { setTokens, clearAuth } from "../store/authSlice";

export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On a 401, attempt one silent refresh using the stored refresh token,
// then retry the original request. If refresh also fails, log the user out.
let isRefreshing = false;
let pendingQueue: Array<() => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    const refreshToken = store.getState().auth.refreshToken;
    if (!refreshToken) {
      store.dispatch(clearAuth());
      return Promise.reject(error);
    }

    original._retry = true;

    if (isRefreshing) {
      await new Promise<void>((resolve) => pendingQueue.push(resolve));
      return api(original);
    }

    isRefreshing = true;
    try {
      const { data } = await axios.post("/api/auth/refresh", { refreshToken });
      store.dispatch(setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken }));
      pendingQueue.forEach((resolve) => resolve());
      pendingQueue = [];
      return api(original);
    } catch (refreshError) {
      store.dispatch(clearAuth());
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
