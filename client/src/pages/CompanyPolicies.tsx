import { sitePath } from "@/lib/routes";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, FileText, ShieldCheck } from "lucide-react";
import SiteHeader, { Brand } from "@/components/SiteHeader";
import ContactDialog from "@/components/ContactDialog";
import { site } from "@/data/site";
import "@/components/business.css";

const policyAreas = [
  { title: "Company policies & operating procedures", text: "Turn the way your business works into clear, usable documents. Define responsibilities, approval paths, standard operating procedures, document ownership, and review cycles.", examples: "Company policy framework · SOPs · Roles and responsibilities" },
  { title: "Responsible AI use", text: "Give your team practical rules for using AI at work. Document approved tools, acceptable use, confidential information boundaries, human review, and how to raise concerns about AI-generated results.", examples: "AI acceptable-use policy · Human oversight · AI tool review checklist" },
  { title: "Information security & access", text: "Translate your security requirements into understandable guidance. Cover information classification, access requests, account lifecycle, authentication, remote working, and secure handling of company data.", examples: "Information security policy · Access-control procedures · Remote-work guidance" },
  { title: "Incident response & business continuity", text: "Help people know what to do when something goes wrong. Document reporting channels, escalation responsibilities, communication steps, recovery priorities, and the review of lessons learned.", examples: "Incident-response plan · Escalation matrix · Continuity procedures" },
  { title: "Supplier & third-party risk", text: "Make supplier expectations explicit. Structure due-diligence questionnaires, information-sharing rules, security requirements, and review responsibilities for vendors and AI service providers.", examples: "Supplier security requirements · Due-diligence checklist · Third-party review process" },
  { title: "Employee guidance & policy maintenance", text: "Policies should be understood, not just filed away. Create onboarding material, practical checklists, acknowledgement processes, and a manageable approach to keeping documents current.", examples: "Security awareness content · Onboarding checklists · Policy review register" },
];

export default function CompanyPolicies() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("Company Policies");
  const contact = (next = "Company Policies") => { setTopic(next); setOpen(true); };
  return (
    <div id="top" lang="en">
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader onContact={() => contact()} />
      <main id="main">
        <section className="policy-hero page-width">
          <div>
            <a className="text-link back-link" href={sitePath("/")}><ArrowLeft size={14} /> Back to TechDocs</a>
            <span className="eyebrow">COMPANY POLICIES & CYBERSECURITY</span>
            <h1>Clear policies.<br /><em>Confident people.</em></h1>
            <p>I help you write company policies and cybersecurity documentation that reflect how your business actually works — and give your team clear, practical guidance.</p>
            <button className="button button-primary" onClick={() => contact()}>Let’s discuss your policies <ArrowUpRight size={17} /></button>
          </div>
          <div className="policy-document" aria-label="A practical policy framework">
            <div className="policy-document-header"><FileText size={23} /><span>YOUR POLICY FRAMEWORK</span><span>01</span></div>
            <h2>Structure.<br />Responsibility.<br /><em>Understanding.</em></h2>
            <div className="document-rule" />
            {["A purpose people understand", "Clearly assigned responsibilities", "Practical steps for everyday work", "Review, approval, and version control"].map(text => <p className="policy-check" key={text}><Check size={15} />{text}</p>)}
            <div className="document-end"><ShieldCheck size={18} /><span>Built around your people and processes.</span></div>
          </div>
        </section>
        <div className="policy-principle"><div className="page-width"><span className="eyebrow">GOOD GOVERNANCE STARTS WITH CLARITY</span><p>AI implementation needs clearly defined, documented processes.<br />Your policies make those processes <em>usable, accountable, and consistent.</em></p></div></div>
        <section className="policy-services page-width" aria-labelledby="policy-services-title">
          <div className="section-heading"><div><span className="eyebrow">HOW I CAN HELP</span><h2 id="policy-services-title">From requirements<br /><em>to everyday practice.</em></h2></div><p>Tailored documentation, written with your subject-matter experts. Scope and deliverables are agreed around your organisation’s needs.</p></div>
          <div className="policy-list">{policyAreas.map((area, index) => <article key={area.title} className="policy-row"><span className="policy-number">0{index + 1}</span><div><h3>{area.title}</h3><p>{area.text}</p><span className="policy-examples">{area.examples}</span></div><button className="policy-inquire" onClick={() => contact(index >= 2 && index <= 4 ? "Cybersecurity Policies" : "Company Policies")} aria-label={`Discuss ${area.title}`}><ArrowUpRight size={22} /></button></article>)}</div>
        </section>
        <section className="policy-process page-width"><div><span className="eyebrow">A COLLABORATIVE APPROACH</span><h2>Your expertise.<br /><em>Clearly documented.</em></h2></div><ol>{[{title:"Understand",text:"Review your existing processes, documents, risks, and audience. Agree the scope and who will provide and approve the source information."},{title:"Write & review",text:"Develop the policy structure and drafts. Work with your management, IT, security, or legal specialists to check accuracy and resolve gaps."},{title:"Approve & maintain",text:"Hand over editable documents with agreed ownership, version control, review dates, and guidance for communicating policies to employees."}].map((step,index)=><li key={step.title}><span>0{index+1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol></section>
        <aside className="policy-scope page-width"><ShieldCheck size={22} /><p>This service focuses on policy writing, process documentation, and organisational guidance. It is not a penetration test, legal opinion, certification, or guarantee of regulatory compliance. Your qualified specialists review any legal, regulatory, or technical requirements before approval.</p></aside>
        <section className="contact-section"><div className="page-width contact-inner"><div><span className="eyebrow">MAKE YOUR NEXT STEP CLEAR</span><h2>Less ambiguity.<br /><em>Better foundations.</em></h2><p>Tell me which policies you need, what already exists,<br />and where your team needs more clarity.</p><button className="button button-cream" onClick={() => contact()}>Discuss your project <ArrowUpRight size={18} /></button></div></div></section>
      </main>
      <footer className="site-footer"><div className="page-width policy-footer"><Brand inverted href={sitePath("/")} /><span>{site.slogan}</span><a className="footer-email" href={`mailto:${site.email}`}>{site.email}<ArrowUpRight size={14}/></a></div></footer>
      <ContactDialog open={open} onOpenChange={setOpen} topic={topic} />
    </div>
  );
}
