import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, LoaderCircle, Mail } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { services } from "@/data/site";
import { CONTACT_LIMITS, CONTACT_RECIPIENT, getContactFormConfig, prepareContactInquiry, type ContactFields } from "@/lib/contact";

const emptyFields: ContactFields = { name: "", email: "", interest: "", message: "" };
const additionalInterests = ["AI implementation", "Company Policies", "Cybersecurity Policies"];

function readInquiry(form: HTMLFormElement) {
  const data = new FormData(form);
  return prepareContactInquiry({
    name: String(data.get("name") ?? ""),
    email: String(data.get("email") ?? ""),
    interest: String(data.get("interest") ?? ""),
    message: String(data.get("message") ?? ""),
  });
}

export default function ContactDialog({ open, onOpenChange, topic }: { open: boolean; onOpenChange: (open: boolean) => void; topic: string }) {
  const [draft, setDraft] = useState("");
  const [subject, setSubject] = useState("");
  const [mailto, setMailto] = useState("");
  const [copyState, setCopyState] = useState("");
  const [formError, setFormError] = useState("");
  const [fields, setFields] = useState<ContactFields>(emptyFields);
  const [submitting, setSubmitting] = useState(false);
  const formConfig = getContactFormConfig(typeof window === "undefined" ? "" : window.location.origin);

  // A return from the provider (including the browser's back/forward cache) permits retrying.
  useEffect(() => {
    const resume = () => setSubmitting(false);
    window.addEventListener("pageshow", resume);
    return () => window.removeEventListener("pageshow", resume);
  }, []);

  const reset = (next: boolean) => {
    if (!next) {
      setDraft("");
      setSubject("");
      setMailto("");
      setCopyState("");
      setFormError("");
      setFields(emptyFields);
      setSubmitting(false);
    }
    onOpenChange(next);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    if (submitting) {
      event.preventDefault();
      return;
    }

    const form = event.currentTarget;
    try {
      const inquiry = readInquiry(form);
      const consent = form.elements.namedItem("consent") as HTMLInputElement;
      if (!consent.checked) {
        throw new Error("Please agree to share your inquiry with FormSubmit and Gmail, or use the email fallback instead.");
      }

      // Update the actual controls synchronously: native POST must send the validated, trimmed values.
      for (const [name, value] of Object.entries(inquiry.fields)) {
        const control = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
        control.value = value;
      }
      const next = form.elements.namedItem("_next") as HTMLInputElement;
      next.value = getContactFormConfig(window.location.origin).hiddenFields._next;
      setFields(inquiry.fields);
      setFormError("");
      setSubmitting(true);
      // Do not prevent the valid native submit or replace its form before navigation.
      // Cross-origin navigation cannot tell us whether an email was delivered.
    } catch (error) {
      event.preventDefault();
      setSubmitting(false);
      setFormError(error instanceof Error ? error.message : "Please check the form and try again.");
    }
  };

  const prepareFallback = (form: HTMLFormElement | null) => {
    if (!form) return;
    try {
      const inquiry = readInquiry(form);
      setFields(inquiry.fields);
      setSubject(inquiry.subject);
      setDraft(inquiry.draft);
      setMailto(inquiry.mailto);
      setCopyState("");
      setFormError("");
      setSubmitting(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Please check the form and try again.");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${CONTACT_RECIPIENT}\nSubject: ${subject}\n\n${draft}`);
      setCopyState("Copied to clipboard");
    } catch {
      setCopyState("Copy is unavailable. Select the draft text and copy it manually.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="contact-dialog">
        <span className="eyebrow">A CONVERSATION IS A GOOD START</span>
        <DialogTitle className="dialog-title">Let’s find your<br /><em>next step.</em></DialogTitle>
        <DialogDescription className="dialog-description">Tell us what you’re working on and what you’d like to improve. We’ll help you find a practical way forward.</DialogDescription>
        <p className="contact-recipient"><Mail size={15} /><span>To: <a href={`mailto:${CONTACT_RECIPIENT}`}>{CONTACT_RECIPIENT}</a></span></p>
        {!draft ? (
          <form className="contact-form" action={formConfig.action} method="POST" noValidate onSubmit={submit} onInput={() => setFormError("")} aria-describedby={formError ? "contact-form-error" : undefined}>
            <input type="hidden" name="_subject" value={formConfig.hiddenFields._subject} />
            <input type="hidden" name="_template" value={formConfig.hiddenFields._template} />
            <input type="hidden" name="_next" value={formConfig.hiddenFields._next} />
            <input type="text" name="_honey" style={{ display: "none" }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="form-row">
              <label>Your name<input name="name" defaultValue={fields.name} autoComplete="name" placeholder="Alex Morgan" required maxLength={CONTACT_LIMITS.name} /></label>
              <label>Email address<input name="email" defaultValue={fields.email} type="email" autoComplete="email" placeholder="alex@company.com" required maxLength={CONTACT_LIMITS.email} /></label>
            </div>
            <label>What can we help with?
              <select name="interest" defaultValue={fields.interest || topic || "A first conversation"}>
                <option>A first conversation</option>
                {services.map(service => <option key={service.id}>{service.title}</option>)}
                {additionalInterests.map(interest => <option key={interest}>{interest}</option>)}
              </select>
            </label>
            <label>A little about your project<textarea name="message" defaultValue={fields.message} rows={4} placeholder="Your current setup, your goals, or a challenge you’re facing…" required maxLength={CONTACT_LIMITS.message} /></label>
            <label style={{ flexDirection: "row", alignItems: "flex-start" }}>
              <input type="checkbox" name="consent" value="Agreed to share inquiry with FormSubmit and Gmail for a response" required style={{ width: "auto", flexShrink: 0, marginTop: 3, padding: 0 }} />
              <span className="form-note">I agree to share my inquiry details with FormSubmit and Gmail so TechDocs can respond. FormSubmit retains submissions for up to 30 days.</span>
            </label>
            <p className="form-note">You’ll continue to FormSubmit to complete spam protection before submission. Please don’t include confidential or sensitive information. Prefer your email app? Use the fallback below.</p>
            {formError && <p className="form-error" id="contact-form-error" role="alert">{formError}</p>}
            <button className="button button-primary form-submit" type="submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? "Continuing to FormSubmit…" : "Send inquiry"}
              {submitting ? <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <ArrowUpRight size={18} />}
            </button>
            {submitting && <p className="form-note" role="status">Waiting for FormSubmit to open. This does not confirm email delivery. If nothing happens or the provider is unavailable, use the email fallback.</p>}
            <button className="button button-outline" type="button" onClick={event => prepareFallback(event.currentTarget.form)}><Mail size={17} /> Prepare email fallback</button>
          </form>
        ) : (
          <div className="draft-panel">
            <div className="draft-heading"><Mail size={18} /><span>Your email draft is ready</span></div>
            <p className="draft-subject">{subject}</p>
            <pre tabIndex={0}>{draft}</pre>
            <p className="form-note">Preparing this draft has not sent a message or submitted it to FormSubmit. Use Open email, or copy the draft into your preferred email service. Review and send the email yourself. If you previously continued to FormSubmit, its delivery status is unknown here.</p>
            <div className="draft-actions">
              <a className="button button-primary" href={mailto}>Open email <ArrowUpRight size={17} /></a>
              <button className="button button-outline" type="button" onClick={copy}>{copyState === "Copied to clipboard" ? <Check size={17} /> : <Copy size={17} />} Copy draft</button>
              <button className="text-link" type="button" onClick={() => { setDraft(""); setCopyState(""); }}>Edit inquiry</button>
            </div>
            <p className="copy-status" role="status">{copyState}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
