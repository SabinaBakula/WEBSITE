import { contactReturnUrl } from "./routes";
export const CONTACT_RECIPIENT = "sabina.bakula@gmail.com";

export const CONTACT_LIMITS = { name: 120, email: 254, message: 4000 } as const;

export interface ContactFields {
  name: string;
  email: string;
  interest: string;
  message: string;
}

/** Pure settings shared by the native form and its unit tests. */
export function getContactFormConfig(origin: string) {
  return {
    action: `https://formsubmit.co/${CONTACT_RECIPIENT}`,
    hiddenFields: {
      _subject: "TechDocs — New inquiry",
      _template: "table",
      _next: contactReturnUrl(origin),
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
