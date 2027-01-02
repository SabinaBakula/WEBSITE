import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, LoaderCircle, Mail } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { services } from "@/data/site";
import { CONTACT_CONSENT, CONTACT_LIMITS, CONTACT_RECIPIENT, getContactFormConfig, prepareContactInquiry, submitContactInquiry, type ContactFields } from "@/lib/contact";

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
  const [sent, setSent] = useState(false);
  const request = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const formConfig = getContactFormConfig();

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
      request.current = null;
    };
  }, []);
  useEffect(() => { if (formError) errorRef.current?.focus(); }, [formError]);
  useEffect(() => { if (sent) successRef.current?.focus(); }, [sent]);

  const clear = () => {
    setDraft("");
    setSubject("");
    setMailto("");
    setCopyState("");
    setFormError("");
    setFields(emptyFields);
    setSubmitting(false);
    setSent(false);
  };

  const reset = (next: boolean) => {
    // Avoid losing an in-flight inquiry. Requests always finish or time out after 25 seconds.
    if (request.current) return;
    if (!next) clear();
    onOpenChange(next);
  };

  const update = (name: keyof ContactFields, value: string) => {
    setFields(previous => ({ ...previous, [name]: value }));
    setFormError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current) return;
    const form = event.currentTarget;
    const controller = new AbortController();
    try {
      const inquiry = readInquiry(form);
      const consent = (form.elements.namedItem("consent") as HTMLInputElement).checked;
      const botcheck = (form.elements.namedItem("botcheck") as HTMLInputElement).checked;
      setFields(inquiry.fields);
      setFormError("");
      request.current = controller;
      setSubmitting(true);
      await submitContactInquiry(inquiry.fields, consent, botcheck, { signal: controller.signal });
      if (mounted.current && request.current === controller) setSent(true);
    } catch (error) {
      if (mounted.current) {
        setFormError(error instanceof Error ? error.message : "Please check the form and try again. Your message is still here.");
      }
    } finally {
      if (request.current === controller) request.current = null;
      if (mounted.current) setSubmitting(false);
    }
  };

  const prepareFallback = (form: HTMLFormElement | null) => {
    if (!form || request.current) return;
    try {
      const inquiry = readInquiry(form);
      setFields(inquiry.fields);
      setSubject(inquiry.subject);
      setDraft(inquiry.draft);
      setMailto(inquiry.mailto);
      setCopyState("");
      setFormError("");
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
        {sent ? (
          <div className="draft-panel" role="status">
            <h3 className="draft-heading" ref={successRef} tabIndex={-1}><Check size={20} aria-hidden="true" /> Your inquiry has been submitted</h3>
            <p className="contact-success-message">Thank you. Web3Forms accepted your message for delivery to Sabina. This confirms submission, not arrival in the inbox.</p>
            <div className="draft-actions">
              <button className="button button-primary" type="button" onClick={() => reset(false)}>Done <Check size={17} aria-hidden="true" /></button>
              <button className="text-link" type="button" onClick={clear}>Send another inquiry</button>
            </div>
          </div>
        ) : !draft ? (
          <form className="contact-form" action={formConfig.action} method="POST" noValidate onSubmit={submit} aria-describedby={formError ? "contact-form-error" : undefined} aria-busy={submitting}>
            <input type="hidden" name="access_key" value={formConfig.hiddenFields.access_key} />
            <input type="hidden" name="from_name" value={formConfig.hiddenFields.from_name} />
            <input type="checkbox" name="botcheck" style={{ display: "none" }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="form-row">
              <label>Your name<input name="name" value={fields.name} onChange={event => update("name", event.target.value)} autoComplete="name" placeholder="Alex Morgan" required maxLength={CONTACT_LIMITS.name} disabled={submitting} /></label>
              <label>Email address<input name="email" value={fields.email} onChange={event => update("email", event.target.value)} type="email" autoComplete="email" placeholder="alex@company.com" required maxLength={CONTACT_LIMITS.email} disabled={submitting} /></label>
            </div>
            <label>What can we help with?
              <select name="interest" value={fields.interest || topic || "A first conversation"} onChange={event => update("interest", event.target.value)} disabled={submitting}>
                <option>A first conversation</option>
                {services.map(service => <option key={service.id}>{service.title}</option>)}
                {additionalInterests.map(interest => <option key={interest}>{interest}</option>)}
              </select>
            </label>
            <label>A little about your project<textarea name="message" value={fields.message} onChange={event => update("message", event.target.value)} rows={4} placeholder="Your current setup, your goals, or a challenge you’re facing…" required maxLength={CONTACT_LIMITS.message} disabled={submitting} /></label>
            <label style={{ flexDirection: "row", alignItems: "flex-start" }}>
              <input type="checkbox" name="consent" value={CONTACT_CONSENT} required disabled={submitting} style={{ width: "auto", flexShrink: 0, marginTop: 3, padding: 0 }} />
              <span className="form-note">I agree to share my inquiry details with Web3Forms and Gmail so TechDocs can respond. Web3Forms stores submissions for three years by default.</span>
            </label>
            <p className="form-note">Your inquiry is sent without leaving this page. Please don’t include confidential or sensitive information. Prefer your email app? Use the fallback below.</p>
            {formError && <p className="form-error" id="contact-form-error" role="alert" tabIndex={-1} ref={errorRef}>{formError}</p>}
            <button className="button button-primary form-submit" type="submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? "Sending inquiry…" : "Send inquiry"}
              {submitting ? <LoaderCircle size={18} className="contact-spinner" aria-hidden="true" /> : <ArrowUpRight size={18} aria-hidden="true" />}
            </button>
            {submitting && <p className="form-note" role="status">Sending your inquiry. Please keep this window open while we wait for confirmation.</p>}
            <button className="button button-outline" type="button" disabled={submitting} onClick={event => prepareFallback(event.currentTarget.form)}><Mail size={17} aria-hidden="true" /> Prepare email fallback</button>
          </form>
        ) : (
          <div className="draft-panel">
            <div className="draft-heading"><Mail size={18} aria-hidden="true" /><span>Your email draft is ready</span></div>
            <p className="draft-subject">{subject}</p>
            <pre tabIndex={0}>{draft}</pre>
            <p className="form-note">Preparing this draft does not send a message. Open your email app or copy the draft, then review and send it yourself. If a previous submission could not be confirmed, it may still have been received; sending again could create a duplicate.</p>
            <div className="draft-actions">
              <a className="button button-primary" href={mailto}>Open email <ArrowUpRight size={17} aria-hidden="true" /></a>
              <button className="button button-outline" type="button" onClick={copy}>{copyState === "Copied to clipboard" ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />} Copy draft</button>
              <button className="text-link" type="button" onClick={() => { setDraft(""); setCopyState(""); }}>Edit inquiry</button>
            </div>
            <p className="copy-status" role="status">{copyState}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
