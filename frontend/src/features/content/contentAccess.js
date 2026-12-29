import http from "../../services/http";
import { MOCKS_ENABLED } from "../../services/config";

/**
 * PROPOSED API. Neither endpoint exists yet: docs/content-protection.md lists
 * what the back end must enforce. Mocks answer while MOCKS_ENABLED is true.
 *
 * @typedef {object} ContentFile
 * @property {string} fileId
 * @property {"pdf" | "drm-video"} kind
 * @property {string} name
 * @property {string} description
 * @property {boolean} [isMock]
 *
 * @typedef {object} FileAccess
 * @property {string} url          Short-lived URL for this user and file
 * @property {string} expiresAt    ISO 8601. Aim for a few minutes
 * @property {string} contentType
 */

const loadMocks = () => import("../../mocks/files");

/**
 * GET /api/content
 * @returns {Promise<ContentFile[]>} Empty until the API exists
 */
export async function listFiles() {
  if (!MOCKS_ENABLED) return [];
  return (await loadMocks()).MOCK_FILES;
}

/**
 * POST /api/content/:fileId/access
 * Ask again each time a file is opened. Never store the result.
 * @returns {Promise<FileAccess>}
 */
export async function requestFileAccess(fileId) {
  if (MOCKS_ENABLED) return (await loadMocks()).mockFileAccess();
  const { data } = await http.post(`/content/${encodeURIComponent(fileId)}/access`);
  return data;
}
