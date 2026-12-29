// MOCK DATA: stands in for the content API. See docs/content-protection.md.
import samplePdfUrl from "./sample-lesson.pdf";

/** @type {import("../features/content/contentAccess").ContentFile[]} */
export const MOCK_FILES = [
  {
    fileId: "mock-candles",
    kind: "pdf",
    name: "Candlesticks and risk basics",
    description: "Three-page sample lesson.",
    isMock: true,
  },
  {
    fileId: "mock-video",
    kind: "drm-video",
    name: "Live trading session",
    description: "Placeholder for DRM video, which isn't built yet.",
    isMock: true,
  },
];

/** @returns {import("../features/content/contentAccess").FileAccess} */
export const mockFileAccess = () => ({
  url: samplePdfUrl,
  contentType: "application/pdf",
  expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
});
