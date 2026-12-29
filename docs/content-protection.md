# Content protection

The front end **discourages** copying and makes leaks traceable. It can't prevent them. Browsers can't reliably detect screenshots, and can't see phone screenshots, OS-level capture or a second camera. Don't promise otherwise to the educator or students.

Real protection is the API deciding who can load a file. **None of that exists yet: any registered user can read every room.**

## In the front end

- `ProtectedContent` blanks its children on a capture key, window blur or hidden tab. Set `triggers` to change which apply. It also blocks casual copying and hides content in print.
- What the blanking catches, at best:
  - **Windows and macOS shortcuts:** blanks when Win+Shift or Cmd+Shift is held. A fast capture can still win.
  - **PrintScreen:** only if the system passes the key to the browser, and often only after the capture. Many Linux desktops never pass it.
  - **Phones:** nothing. The browser isn't told about screenshots. Blocking them needs a native app (`FLAG_SECURE` on Android) or DRM video.
- `HoldToView` keeps course messages and PDF pages blurred on touch screens until a finger is held down. Screenshots are still possible while holding. Add the `concealable` class to anything it should blur.
- `Watermark` repeats the username, user ID and time. Every chat channel has it, protected or not. PDF pages also have it drawn into the canvas.
- `PdfViewer` draws pages to canvas, with no download, print or share controls. The browser still receives the whole PDF, so a determined user can save it.
- Canvas pages have no text layer, so **screen readers can't read them**. Offer those students another format.
- Protected channels are set by `isProtected` in `features/chat/channels.js`.

## Proposed API

The interface is in `features/content/contentAccess.js`. Mocks answer it in development.

- `GET /api/content` returns the files this user may open.
- `POST /api/content/:fileId/access` returns `{ url, expiresAt, contentType }`.
- `POST /api/upload` (educator only) stores a file and returns its `fileId`.

## What the back end must enforce

1. **Paid access.** Add a student or subscription status, and check it on every message, socket room and file request. Read it from the database, because tokens last 7 days.
2. **Room permissions.** Limit who can read and post in each room. `one-on-one-request` is currently visible to everyone.
3. **Private storage.** No public bucket or permanent URL.
4. **Short-lived URLs.** Issue one per user and file, valid for a few minutes. Send `Cache-Control: private, no-store`, and allow only the app's origin in CORS.
5. **Server-side watermarks.** Stamp the user's ID into the PDF before sending it. This is the only watermark a user can't strip in the browser.
6. **Upload checks.** Verify type and size on the server, and generate file names there.
7. **Link checks.** `mediaUrl` accepts any URL from any user. Accept only files from your own storage.
8. **Access log and rate limits.** Record user, file, time and IP, and flag unusual volume.
9. **Allow messages without text.** `text` is required in the message model, so a file on its own can't be saved.

## DRM video

Not implemented. `features/content/DrmVideo.jsx` is the extension point and documents the source it needs: a manifest URL, licence URLs for Widevine, PlayReady and FairPlay, and a per-user licence token.

DRM needs a packaging and licence provider, and Apple must approve FairPlay access. On supported devices it can block screen capture of video, which canvas and CSS can't.
