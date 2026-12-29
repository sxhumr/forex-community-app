import StateMessage from "../../components/ui/StateMessage";

/**
 * EXTENSION POINT: DRM video (Widevine, FairPlay, PlayReady). Not implemented.
 *
 * To add it, render an EME-capable player here with this source:
 *
 * @typedef {object} DrmVideoSource
 * @property {string} manifestUrl  Short-lived DASH or HLS manifest URL
 * @property {{ widevine?: string, playready?: string, fairplay?: string }} licenseUrls
 * @property {string} [fairplayCertificateUrl]
 * @property {string} licenseToken  Per-user token the licence server checks
 *
 * It would come from requestFileAccess(). See docs/content-protection.md.
 */
export default function DrmVideo() {
  return <StateMessage title="Video isn't available yet" />;
}
