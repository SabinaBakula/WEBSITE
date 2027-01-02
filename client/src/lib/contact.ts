export const CONTACT_RECIPIENT = "info@tech-docs-pro.com";
export const CONTACT_ENDPOINT = "https://api.web3forms.com/submit";
// Web3Forms explicitly provides this public, send-only form key for client-side use.
// It is not a secret API key and cannot read submissions or access the account.
export const CONTACT_ACCESS_KEY = "01e47380-ee8c-4cc1-8525-d12bbddddfe5";
export const CONTACT_LIMITS = { name: 120, email: 254, message: 4000 } as const;
export const CONTACT_CONSENT = "Agreed to share inquiry with Web3Forms and Gmail for a response";

export interface ContactFields {
  name: string;
  email: string;
  interest: string;
  message: string;
}

export function getContactFormConfig() {
  return {
    action: CONTACT_ENDPOINT,
    hiddenFields: {
      access_key: CONTACT_ACCESS_KEY,
      from_name: "TechDocs website",
    },
  };
}

export function prepareContactInquiry(input: ContactFields) {
  const fields = {
    name: input.name.trim(),
    email: input.email.trim(),
    interest: input.interest.trim() || "A first conversation",
    message: input.message.trim(),
  };

  if (!fields.name) throw new Error("Please enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!fields.message) throw new Error("Please tell us a little about your project.");
  if (fields.name.length > CONTACT_LIMITS.name) {
    throw new Error("Please keep your name to 120 characters or fewer.");
  }
  if (fields.email.length > CONTACT_LIMITS.email) {
    throw new Error("Please keep your email address to 254 characters or fewer.");
  }
  if (fields.message.length > CONTACT_LIMITS.message) {
    throw new Error("Please keep your message to 4,000 characters or fewer.");
  }

  const subject = `TechDocs inquiry — ${fields.interest}`;
  const draft = `Hello TechDocs,\n\n${fields.message}\n\nArea of interest: ${fields.interest}\n\nBest regards,\n${fields.name}\nReply to: ${fields.email}`;
  const mailto = `mailto:${CONTACT_RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`;
  return { fields, recipient: CONTACT_RECIPIENT, subject, draft, mailto };
}

export class ContactSubmissionError extends Error {
  constructor(message: string, public readonly kind: "validation" | "rejected" | "uncertain") {
    super(message);
    this.name = "ContactSubmissionError";
  }
}

interface ContactSubmitOptions {
  fetcher?: typeof fetch;
  timeoutMs?: number;
  signal?: AbortSignal;
}

const uncertainMessage = "We couldn’t confirm whether your inquiry was received. Your message is still here. Please avoid sending it repeatedly; you can use the email fallback.";
const rejectedMessage = "The form service could not accept your inquiry. Your message is still here; try again later or use the email fallback.";

/** Only a positive API acknowledgement is success; it is not proof of inbox delivery. */
export async function submitContactInquiry(
  input: ContactFields,
  consent: boolean,
  botcheck: boolean,
  options: ContactSubmitOptions = {},
) {
  let inquiry: ReturnType<typeof prepareContactInquiry>;
  try {
    inquiry = prepareContactInquiry(input);
  } catch (error) {
    throw new ContactSubmissionError(error instanceof Error ? error.message : "Please check the form and try again.", "validation");
  }
  if (!consent) {
    throw new ContactSubmissionError("Please agree to share your inquiry with Web3Forms and Gmail, or use the email fallback instead.", "validation");
  }
  if (botcheck) {
    throw new ContactSubmissionError("Please reload the page and try again, or email Sabina directly.", "validation");
  }
  if (options.signal?.aborted) throw new ContactSubmissionError(uncertainMessage, "uncertain");

  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timer = setTimeout(cancel, options.timeoutMs ?? 25_000);
  options.signal?.addEventListener("abort", cancel, { once: true });
  try {
    const response = await (options.fetcher ?? fetch)(CONTACT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "omit",
      signal: controller.signal,
      body: JSON.stringify({
        ...inquiry.fields,
        ...getContactFormConfig().hiddenFields,
        subject: inquiry.subject,
        replyto: inquiry.fields.email,
        consent: CONTACT_CONSENT,
        botcheck: false,
      }),
    });
    if (!response.ok) {
      const message = response.status === 429
        ? "The form service is temporarily limiting requests. Please wait a moment or use the email fallback. Your message is still here."
        : rejectedMessage;
      throw new ContactSubmissionError(message, "rejected");
    }
    const result: unknown = await response.json();
    if (result && typeof result === "object" && "success" in result) {
      if (result.success === true) return inquiry;
      if (result.success === false) throw new ContactSubmissionError(rejectedMessage, "rejected");
    }
    throw new ContactSubmissionError(uncertainMessage, "uncertain");
  } catch (error) {
    if (error instanceof ContactSubmissionError) throw error;
    throw new ContactSubmissionError(uncertainMessage, "uncertain");
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", cancel);
  }
}
