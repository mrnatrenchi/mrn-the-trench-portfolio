export type CertificatePreviewMode =
  | "image"
  | "pdf"
  | "verify-embed"
  | "none";

export type ProjectLiveMode =
  | "live-embed"
  | "live-external"
  | "demo-video"
  | "none";

/**
 * Validates that a URL is a genuine HTTP/HTTPS external URL (blocks javascript:,
 * relative placeholders, or empty strings).
 */
export function isValidHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed);
}

/**
 * Validates that an asset path is either a clean local `/public` path (starting
 * with a single `/`, not `//`) or a valid HTTP/HTTPS URL.
 */
export function isValidAssetPath(path: string | null | undefined): boolean {
  if (!path) return false;
  const trimmed = path.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return !/\s/.test(trimmed);
  }
  return isValidHttpUrl(trimmed);
}

/**
 * Resolves how a credential card's Live View / Certificate Lightbox should render:
 *   1. `image`        — crisp full-size certificate image lightbox
 *   2. `pdf`          — embedded local/hosted PDF viewer
 *   3. `verify-embed` — live verification link preview frame + direct official link
 *   4. `none`         — no media or verify URL configured yet
 */
export function getCertificatePreviewMode(item: {
  certificateImage?: string | null;
  certificatePdf?: string | null;
  verifyUrl?: string | null;
}): CertificatePreviewMode {
  if (isValidAssetPath(item.certificateImage)) return "image";
  if (isValidAssetPath(item.certificatePdf)) return "pdf";
  if (isValidHttpUrl(item.verifyUrl)) return "verify-embed";
  return "none";
}

export function hasCertificatePreview(item: {
  certificateImage?: string | null;
  certificatePdf?: string | null;
  verifyUrl?: string | null;
}): boolean {
  return getCertificatePreviewMode(item) !== "none";
}

/**
 * Resolves a project's live view capability without fabricating previews:
 *   - `live-embed`    — real https:// deployment opened inside LivePreviewModal
 *   - `live-external` — real https:// deployment opened directly in a new tab
 *   - `demo-video`    — real .mp4/.webm demo video opened inside LivePreviewModal
 *   - `none`          — no deployment or demo video configured yet
 */
export function getProjectLiveMode(project: {
  liveUrl?: string | null;
  embedLivePreview?: boolean;
  demoVideo?: string | null;
}): ProjectLiveMode {
  if (isValidHttpUrl(project.liveUrl)) {
    return project.embedLivePreview ? "live-embed" : "live-external";
  }
  if (isValidAssetPath(project.demoVideo)) {
    return "demo-video";
  }
  return "none";
}
