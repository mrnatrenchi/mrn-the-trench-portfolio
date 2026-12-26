export interface MessagePayload {
  senderName: string;
  senderEmail: string;
  message: string;
}

export type ContactValidationResult =
  | { valid: true; sanitized: MessagePayload }
  | { valid: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactSubmission(
  payload: MessagePayload
): ContactValidationResult {
  const senderName = payload.senderName.trim();
  const senderEmail = payload.senderEmail.trim();
  const message = payload.message.trim();

  if (senderName.length < 2) {
    return { valid: false, error: "Please enter your name (at least 2 characters)." };
  }
  if (senderName.length > 120) {
    return { valid: false, error: "Name must be 120 characters or fewer." };
  }
  if (!EMAIL_PATTERN.test(senderEmail) || senderEmail.length > 254) {
    return { valid: false, error: "Please enter a valid email address so Marian can reply." };
  }
  if (message.length < 5) {
    return { valid: false, error: "Please write a brief message (at least 5 characters)." };
  }
  if (message.length > 4000) {
    return { valid: false, error: "Message is too long (maximum 4,000 characters)." };
  }

  return {
    valid: true,
    sanitized: { senderName, senderEmail, message },
  };
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface ContactProfileInput {
  email: string | null;
  linkedinUrl: string | null;
  githubUrl: string;
  resumeUrl: string | null;
}

export interface ContactCardDescriptors {
  hasDirectEmail: boolean;
  emailValue: string;
  hasLinkedIn: boolean;
  linkedinValue: string;
  githubHandle: string;
  hasResumeFile: boolean;
}

export function buildMailtoHref(email: string, payload: MessagePayload): string {
  const name = payload.senderName.trim() || "Portfolio Visitor";
  const senderEmail = payload.senderEmail.trim();
  const subject = `Portfolio Inquiry from ${name}`;
  const bodyLines = [
    payload.message.trim(),
    "",
    `— ${name}${senderEmail ? ` (${senderEmail})` : ""}`,
  ];
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(bodyLines.join("\n"));
  return `mailto:${email}?subject=${encodedSubject}&body=${encodedBody}`;
}

export function formatInquiryClipboardText(payload: MessagePayload): string {
  const name = payload.senderName.trim() || "Portfolio Visitor";
  const emailPart = payload.senderEmail.trim()
    ? ` <${payload.senderEmail.trim()}>`
    : "";
  return [
    `From: ${name}${emailPart}`,
    "To: Marian Mindoro (mrn the trench)",
    "",
    payload.message.trim(),
  ].join("\n");
}

function cleanDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function getContactCardDisplay(
  profile: ContactProfileInput
): ContactCardDescriptors {
  const hasDirectEmail = Boolean(profile.email && profile.email.trim().length > 0);
  const hasLinkedIn = Boolean(
    profile.linkedinUrl && profile.linkedinUrl.trim().length > 0
  );
  const hasResumeFile = Boolean(
    profile.resumeUrl && profile.resumeUrl.trim().length > 0
  );

  return {
    hasDirectEmail,
    emailValue: hasDirectEmail
      ? profile.email!.trim()
      : "Direct Inquiry · Open Message Composer",
    hasLinkedIn,
    linkedinValue: hasLinkedIn
      ? cleanDisplayUrl(profile.linkedinUrl!.trim())
      : "Available upon request",
    githubHandle: cleanDisplayUrl(profile.githubUrl),
    hasResumeFile,
  };
}

export function getProjectSecondaryActionLabel(project: {
  secondaryActionLabel?: string;
  repoUrl: string | null;
}): string | null {
  if (!project.secondaryActionLabel) return null;
  if (!project.repoUrl) return "Repository Available Upon Request";
  return project.secondaryActionLabel;
}
