import axios from "axios";
import type {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from "axios";

/**
 * =========================
 * Axios instance
 * =========================
 */
const api: AxiosInstance = axios.create({
  baseURL: "http://127.0.0.1:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * =========================
 * Refresh control
 * =========================
 */
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

const subscribeTokenRefresh = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

/**
 * =========================
 * REQUEST INTERCEPTOR
 * =========================
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {

    const token = localStorage.getItem("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzc4MTI5NDQxLCJpYXQiOjE3NzgxMjg1NDEsImp0aSI6IjIxMDI0MjI5MmUzYzRhZGU4MGMzMGU3NjBkZmFmMmFmIiwidXNlcl9pZCI6IjIifQ.QKDcYSjA6_HCXtWH9udY9Yq91I4CSihbDz5XkJZ9754");

    // 🔥 fallback token (test uchun)
    const fallbackToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzc4MTI5NDQxLCJpYXQiOjE3NzgxMjg1NDEsImp0aSI6IjIxMDI0MjI5MmUzYzRhZGU4MGMzMGU3NjBkZmFmMmFmIiwidXNlcl9pZCI6IjIifQ.QKDcYSjA6_HCXtWH9udY9Yq91I4CSihbDz5XkJZ9754";

    const finalToken = token || fallbackToken;

    if (finalToken) {
      (config.headers as any).set("Authorization", `Bearer ${finalToken}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);
/**
 * =========================
 * RESPONSE INTERCEPTOR
 * =========================
 */
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & {
      _retry?: boolean;
    };

    // Agar config yo‘q bo‘lsa — to‘xtatamiz
    if (!originalRequest) {
      return Promise.reject(error);
    }

    // 401 bo‘lsa va hali retry qilinmagan bo‘lsa
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Agar refresh allaqachon ketayotgan bo‘lsa
      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((token: string) => {
            originalRequest.headers = {
              ...(originalRequest.headers || {}),
              Authorization: `Bearer ${token}`,
            };
            resolve(api(originalRequest));
          });
        });
      }

      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) throw new Error("No refresh token");

        const response = await axios.post<{ access: string }>(
          "http://127.0.0.1:8000/api/v1/auth/token/refresh/",
          { refresh: refreshToken },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const newAccessToken = response.data.access;

        // Tokenni saqlash
        localStorage.setItem("access_token", newAccessToken);

        // Default header yangilash
        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;

        // Queue dagilarni davom ettirish
        onRefreshed(newAccessToken);

        // Original requestni qayta yuborish
        originalRequest.headers = {
          ...(originalRequest.headers || {}),
          Authorization: `Bearer ${newAccessToken}`,
        };

        return api(originalRequest);
      } catch (refreshError) {
        // Tokenlar o‘chiriladi
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;