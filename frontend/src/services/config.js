const isLocal = window.location.hostname === "localhost";
const DEFAULT_API = isLocal
  ? "http://localhost:5000"
  : "https://forex-community-api.vercel.app";

export const API_URL = import.meta.env.VITE_API_BASE_URL || DEFAULT_API;
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_URL;

/**
 * Mock data stands in for back-end features that don't exist yet: files,
 * attachments and signed URLs. On in development, off in production unless
 * VITE_ENABLE_MOCKS=true. Everything mocked is labelled "Sample" in the UI.
 */
export const MOCKS_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_MOCKS === "true";
