import { sitePath } from "@/lib/routes";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main className="not-found" id="main">
        <Brand href={sitePath("/")} />
        <span className="eyebrow">404 · A SMALL DETOUR</span>
        <h1>This page has<br /><em>lost its way.</em></h1>
        <p>Let’s get you back to a clearer path.</p>
        <a className="button button-primary" href={sitePath("/")}><ArrowLeft size={17} /> Back to home</a>
      </main>
    </>
  );
}
