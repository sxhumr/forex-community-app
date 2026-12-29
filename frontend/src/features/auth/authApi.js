import http from "../../services/http";

/** @returns {Promise<{ token: string, user: { username: string, role: string } }>} */
export const login = (credentials) =>
  http.post("/auth/login", credentials).then((response) => response.data);

/** @returns {Promise<{ message: string, requiresOtp: boolean }>} */
export const register = (details) =>
  http.post("/auth/register", details).then((response) => response.data);

export const verifyOtp = (details) =>
  http.post("/auth/verify-otp", details).then((response) => response.data);
