import { describe, expect, it } from "vitest";
import {
  getCertificatePreviewMode,
  getProjectLiveMode,
  hasCertificatePreview,
  isValidAssetPath,
  isValidHttpUrl,
} from "@/lib/previewHelpers";

describe("previewHelpers", () => {
  it("validates http/https URLs and rejects empty or unsafe schemes", () => {
    expect(isValidHttpUrl("https://www.datacamp.com/certificate/DAA0014593944866")).toBe(true);
    expect(isValidHttpUrl("http://localhost:3000")).toBe(true);
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isValidHttpUrl("not-a-url")).toBe(false);
    expect(isValidHttpUrl(null)).toBe(false);
    expect(isValidHttpUrl("   ")).toBe(false);
  });

  it("validates local public asset paths and remote https asset URLs", () => {
    expect(isValidAssetPath("/images/certs/datacamp.png")).toBe(true);
    expect(isValidAssetPath("/images/projects/smokefree-demo.mp4")).toBe(true);
    expect(isValidAssetPath("https://cdn.example.com/cert.png")).toBe(true);
    expect(isValidAssetPath("//evil.example.com/cert.png")).toBe(false);
    expect(isValidAssetPath("javascript:alert(1)")).toBe(false);
    expect(isValidAssetPath(null)).toBe(false);
  });

  it("prioritizes certificate preview modes: image > pdf > verify-embed > none", () => {
    expect(
      getCertificatePreviewMode({
        certificateImage: "/images/certs/datacamp.png",
        certificatePdf: "/images/certs/datacamp.pdf",
        verifyUrl: "https://www.datacamp.com/certificate/DAA0014593944866",
      })
    ).toBe("image");

    expect(
      getCertificatePreviewMode({
        certificateImage: null,
        certificatePdf: "/images/certs/dict.pdf",
        verifyUrl: "https://example.com/verify",
      })
    ).toBe("pdf");

    expect(
      getCertificatePreviewMode({
        certificateImage: null,
        certificatePdf: null,
        verifyUrl: "https://www.datacamp.com/certificate/DAA0014593944866",
      })
    ).toBe("verify-embed");

    expect(
      getCertificatePreviewMode({
        certificateImage: null,
        certificatePdf: null,
        verifyUrl: null,
      })
    ).toBe("none");

    expect(
      hasCertificatePreview({
        certificateImage: null,
        certificatePdf: null,
        verifyUrl: "https://www.datacamp.com/certificate/DAA0014593944866",
      })
    ).toBe(true);
  });

  it("resolves project live view modes cleanly without fabricating previews", () => {
    expect(
      getProjectLiveMode({
        liveUrl: "https://smokefree.vercel.app",
        embedLivePreview: true,
        demoVideo: "/images/projects/smokefree.mp4",
      })
    ).toBe("live-embed");

    expect(
      getProjectLiveMode({
        liveUrl: "https://smokefree.vercel.app",
        embedLivePreview: false,
        demoVideo: null,
      })
    ).toBe("live-external");

    expect(
      getProjectLiveMode({
        liveUrl: null,
        embedLivePreview: false,
        demoVideo: "/images/projects/smart-parking.mp4",
      })
    ).toBe("demo-video");

    expect(
      getProjectLiveMode({
        liveUrl: null,
        embedLivePreview: false,
        demoVideo: null,
      })
    ).toBe("none");
  });
});
