import http from "../../services/http";

export const fetchAccess = (signal) =>
  http.get("/auth/me", { signal }).then((response) => response.data);
