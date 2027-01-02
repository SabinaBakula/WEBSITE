import { sitePath } from "@/lib/routes";
import { ArrowRight, Mail } from "lucide-react";
import { Brand } from "@/components/SiteHeader";
import { site } from "@/data/site";

export default function ThankYou() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main className="not-found" id="main">
        <Brand />
        <span className="eyebrow">YOUR INQUIRY</span>
        <h1>Thank you<br /><em>for reaching out.</em></h1>
        <p>The contact form now confirms submission on the page after Web3Forms accepts your inquiry. Opening this page on its own does not confirm a submission or email delivery.</p>
        <p>If you did not see a confirmation in the form, return to TechDocs to try again or contact Sabina directly by email. A confirmation from Web3Forms is not proof of arrival in the inbox.</p>
        <p>Preparing an email draft does not send it. Review and send the message in your own email app.</p>
        <a className="text-link" href={`mailto:${site.email}`}><Mail size={17} />{site.email}</a>
        <a className="button button-primary" href={sitePath("/")}>Back to TechDocs <ArrowRight size={17} /></a>
      </main>
    </>
  );
}
