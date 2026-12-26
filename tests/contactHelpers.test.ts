import { describe, expect, it } from "vitest";
import {
  buildMailtoHref,
  escapeHtml,
  formatInquiryClipboardText,
  getContactCardDisplay,
  getProjectSecondaryActionLabel,
  validateContactSubmission,
} from "@/lib/contactHelpers";

describe("contactHelpers recruiter-safe fallbacks and message formatting", () => {
  it("builds a properly URL-encoded mailto link", () => {
    const href = buildMailtoHref("marian@example.com", {
      senderName: "Alex Cruz",
      senderEmail: "alex@tech.ph",
      message: "Interested in discussing an OJT engineering role.",
    });

    expect(href.startsWith("mailto:marian@example.com?")).toBe(true);
    expect(href).toContain("subject=");
    expect(href).toContain("Alex%20Cruz");
    expect(href).toContain("OJT%20engineering%20role");
  });

  it("formats a clean clipboard inquiry block", () => {
    const text = formatInquiryClipboardText({
      senderName: "Alex Cruz",
      senderEmail: "alex@tech.ph",
      message: "Let's connect regarding embedded systems OJT.",
    });

    expect(text).toContain("From: Alex Cruz <alex@tech.ph>");
    expect(text).toContain("Let's connect regarding embedded systems OJT.");
  });

  it("returns recruiter-safe display metadata when personal links are unset", () => {
    const display = getContactCardDisplay({
      email: null,
      linkedinUrl: null,
      githubUrl: "https://github.com/mrnatrenchi",
      resumeUrl: null,
    });

    expect(display.hasDirectEmail).toBe(false);
    expect(display.hasLinkedIn).toBe(false);
    expect(display.hasResumeFile).toBe(false);
    expect(display.emailValue).not.toContain("portfolio.ts");
    expect(display.emailValue).not.toContain("[INSERT");
    expect(display.linkedinValue).not.toContain("[INSERT");
    expect(display.githubHandle).toBe("github.com/mrnatrenchi");
  });

  it("exposes live links when personal details are configured", () => {
    const display = getContactCardDisplay({
      email: "marian.mindoro@example.com",
      linkedinUrl: "https://linkedin.com/in/marian-mindoro",
      githubUrl: "https://github.com/mrnatrenchi",
      resumeUrl: "/resume/Marian-Mindoro-Resume.pdf",
    });

    expect(display.hasDirectEmail).toBe(true);
    expect(display.hasLinkedIn).toBe(true);
    expect(display.hasResumeFile).toBe(true);
    expect(display.emailValue).toBe("marian.mindoro@example.com");
    expect(display.linkedinValue).toBe("linkedin.com/in/marian-mindoro");
  });

  it("uses recruiter-safe repository label when project repoUrl is null", () => {
    expect(
      getProjectSecondaryActionLabel({
        secondaryActionLabel: "GitHub Repository",
        repoUrl: null,
      })
    ).toBe("Repository Available Upon Request");

    expect(
      getProjectSecondaryActionLabel({
        secondaryActionLabel: "GitHub Repository",
        repoUrl: "https://github.com/mrnatrenchi/Nicotine-Withdrawal-Monitoring-System",
      })
    ).toBe("GitHub Repository");

    expect(
      getProjectSecondaryActionLabel({
        secondaryActionLabel: undefined,
        repoUrl: null,
      })
    ).toBeNull();
  });

  it("validates and trims real email contact submissions", () => {
    const ok = validateContactSubmission({
      senderName: "  Alex Cruz  ",
      senderEmail: "  alex@company.com ",
      message: "  Interested in discussing an OJT engineering role. ",
    });

    expect(ok.valid).toBe(true);
    if (ok.valid) {
      expect(ok.sanitized.senderName).toBe("Alex Cruz");
      expect(ok.sanitized.senderEmail).toBe("alex@company.com");
      expect(ok.sanitized.message).toBe(
        "Interested in discussing an OJT engineering role."
      );
    }

    expect(
      validateContactSubmission({
        senderName: "A",
        senderEmail: "alex@company.com",
        message: "Hello there!",
      }).valid
    ).toBe(false);

    expect(
      validateContactSubmission({
        senderName: "Alex Cruz",
        senderEmail: "not-an-email",
        message: "Hello there!",
      }).valid
    ).toBe(false);

    expect(
      validateContactSubmission({
        senderName: "Alex Cruz",
        senderEmail: "alex@company.com",
        message: "Hi",
      }).valid
    ).toBe(false);
  });

  it("escapes HTML special characters for safe email rendering", () => {
    expect(escapeHtml(`<script>alert("hi") & 'x'</script>`)).toBe(
      "&lt;script&gt;alert(&quot;hi&quot;) &amp; &#39;x&#39;&lt;/script&gt;"
    );
  });
});
