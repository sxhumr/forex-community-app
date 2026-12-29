// MOCK DATA: shows the attachment message types until the API can store files.

/** @type {import("../features/chat/message").ChatMessage[]} */
export const MOCK_MESSAGES = [
  {
    id: "mock-course-pdf",
    room: "full-trading-course",
    authorId: "mock-educator",
    authorName: "Educator",
    text: "Start with this lesson, then ask your questions in General chat.",
    createdAt: "2026-01-05T08:00:00.000Z",
    attachment: { kind: "pdf", name: "Candlesticks and risk basics.pdf", fileId: "mock-candles" },
    isMock: true,
  },
  {
    id: "mock-signal-image",
    room: "live-signals",
    authorId: "mock-educator",
    authorName: "Educator",
    text: "Example of a chart image in a message.",
    createdAt: "2026-01-05T08:05:00.000Z",
    attachment: {
      kind: "image",
      name: "Sample candlestick chart",
      url: new URL("./sample-chart.svg", import.meta.url).href,
    },
    isMock: true,
  },
];
