import axios from "axios";
import { API_URL } from "./config";
import { clearSession, readToken } from "../features/auth/session";

const http = axios.create({ baseURL: `${API_URL}/api`, timeout: 8000 });

http.interceptors.request.use((config) => {
  const token = readToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// The API rejected the token, so end the session and sign in again
http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
      window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);

/** The API's own message when it sent one, otherwise the fallback. */
export const errorMessage = (error, fallback) => error.response?.data?.message || fallback;

export default http;
