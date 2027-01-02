import { sitePath } from "@/lib/routes";
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  MapPin,
  Plus,
} from "lucide-react";
import SiteHeader, { Brand, BrandMark } from "@/components/SiteHeader";
import ContactDialog from "@/components/ContactDialog";
import DocumentationServices from "@/components/DocumentationServices";
import { IntroductionVideo, AIImplementation } from "@/components/BusinessSections";
import ReferencesSection from "@/components/ReferencesSection";
import PodcastEpisodes from "@/components/PodcastEpisodes";
import { clientReferences } from "@/data/client-references";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { faqs, process, services, site } from "@/data/site";

const heroArtwork =
  sitePath("/images/hero-sculpture.webp");

export default function Home() {
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState("");
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const openContact = (topic = "") => {
    setContactTopic(topic);
    setContactOpen(true);
  };

  return (
    <div id="top">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader onContact={() => openContact()} />
      <main id="main">
        <section className="hero page-width" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow">
              <span className="small-dot" /> {site.descriptor}
            </div>
            <h1 id="hero-title" className="slogan-headline">
              <span>Made by Humans</span> <em>for Humans</em>
            </h1>
            <p className="hero-topic">
              Technical writing. Clear documentation. Useful content.
            </p>
            <p className="hero-description">
              We turn complex products and ideas into content people can use.
              From user manuals and reference guides to presentations, podcasts,
              and video tutorials.
            </p>
            <div className="hero-actions">
              <button
                className="button button-primary"
                onClick={() => openContact()}
              >
                Let’s discuss your content <ArrowUpRight size={18} />
              </button>
              <a className="text-link hero-explore" href="#services">
                Explore our services <ArrowDown size={16} />
              </a>
            </div>
            <div className="hero-reassurance">
              <span>
                <Check size={14} /> Clear, practical content
              </span>
              <span>
                <Check size={14} /> Human-first approach
              </span>
            </div>
            <div className="hero-introduction-links">
              <a className="text-link" href="#meet-sabina">Meet Sabina — watch my introduction <ArrowRight size={15} /></a>
            </div>
          </div>
          <div className="hero-visual">
            <img
              src={heroArtwork}
              className="hero-artwork"
              alt="Warm terracotta architectural forms representing clear, connected technical content"
              width="1920"
              height="1920"
              fetchPriority="high"
              decoding="async"
            />
            <div className="visual-tag">
              <span className="small-dot" /> Clarity, built around people.
            </div>
            <div className="visual-caption">
              <span>STRUCTURE. CLARITY. UNDERSTANDING.</span>
              <ArrowUpRight size={22} />
            </div>
          </div>
        </section>

        <div className="expertise-strip">
          <div className="page-width expertise-inner">
            <span className="expertise-label">
              COMPLEX KNOWLEDGE. CLEARLY SHARED.
            </span>
            <div className="expertise-topics">
              <a href="#user-manuals">Documentation</a>
              <Plus />
              <a href="#white-papers">Technical content</a>
              <Plus />
              <a href="#presentations">Presentations</a>
              <Plus />
              <a href="#podcast-episodes">Audio</a>
              <Plus />
              <a href="#video-tutorials">Video</a>
            </div>
          </div>
        </div>

        <section
          className="overview page-width"
          aria-labelledby="overview-title"
        >
          <div className="section-aside">
            <span className="eyebrow">UNDERSTANDING COMES FIRST</span>
            <div className="aside-rule" />
          </div>
          <div className="overview-content">
            <h2 id="overview-title">
              Complex knowledge.
              <br />
              <em>Clearly communicated.</em>
            </h2>
            <div className="overview-text">
              <p>
                Your product has a story, a purpose, and a way of working. We
                help people understand it through technical writing and
                documentation shaped around their questions, tasks, and
                experience.
              </p>
              <p>
                Whether you need a user manual, an installation guide, a case
                study, or a video tutorial, we work with your subject-matter
                experts to make the information accurate, structured, and
                useful.
              </p>
            </div>
            <a className="text-link" href="#approach">
              How we create your content <ArrowRight size={17} />
            </a>
          </div>
        </section>

        <IntroductionVideo />
        <AIImplementation onContact={openContact} />
        <DocumentationServices onContact={openContact} />
        <PodcastEpisodes />

        <section
          className="approach-section page-width"
          id="approach"
          aria-labelledby="approach-title"
        >
          <div className="approach-intro">
            <span className="eyebrow">THE WAY WE WORK</span>
            <h2 id="approach-title">
              From your expertise
              <br />
              <em>to their understanding.</em>
            </h2>
            <p>
              Good content starts with the right questions. We get to know your
              audience, organise the information, and develop it with your team
              before a considered handover.
            </p>
            <a className="text-link" href="#contact">
              Start a documentation project <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="process-list">
            {process.map(step => (
              <div className="process-step" key={step.number}>
                <span className="process-number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
                <ArrowDown size={18} strokeWidth={1.3} />
              </div>
            ))}
          </div>
        </section>

        <ReferencesSection />

        <section
          className="faq-section page-width"
          id="faq"
          aria-labelledby="faq-title"
        >
          <div>
            <span className="eyebrow">ABOUT YOUR DOCUMENTATION PROJECT</span>
            <h2 id="faq-title">
              Good questions.
              <br />
              <em>Straight answers.</em>
            </h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div
                className={`faq-item ${faqOpen === index ? "is-open" : ""}`}
                key={faq.question}
              >
                <h3>
                  <button
                    aria-expanded={faqOpen === index}
                    aria-controls={`faq-answer-${index}`}
                    onClick={() => setFaqOpen(faqOpen === index ? null : index)}
                  >
                    {faq.question}
                    <ChevronDown size={19} />
                  </button>
                </h3>
                <div
                  className="faq-answer"
                  id={`faq-answer-${index}`}
                  hidden={faqOpen !== index}
                >
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          className="contact-section"
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className="page-width contact-inner">
            <div>
              <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
              <h2 id="contact-title">
                Let’s make your
                <br />
                <em>message clear.</em>
              </h2>
              <p>
                A new product, an outdated manual, or a story to tell?
                <br />
                Tell us what your audience needs to understand.
              </p>
              <button
                className="button button-cream"
                onClick={() => openContact()}
              >
                Let’s talk <ArrowUpRight size={18} />
              </button>
              <span className="contact-small-note">
                No pitch. Just a practical conversation.
              </span>
            </div>
            <div className="contact-motif" aria-hidden="true">
              <BrandMark />
              <span>
                GOOD CONTENT
                <br />
                STARTS WITH CLARITY.
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width">
          <div className="footer-main">
            <div className="footer-brand">
              <Brand inverted />
              <p>
                {site.slogan}
                <br />
                Technical documentation & content.
              </p>
              <span className="footer-location">
                <MapPin size={13} />
                {site.location}
              </span>
            </div>
            <div className="footer-links">
              <span className="footer-label">EXPLORE</span>
              <a href="#services">Our services</a>
              <a href="#approach">Our approach</a>
              <a href="#podcast-episodes">Podcast episodes</a>
              {clientReferences.length > 0 && <a href="#references">References</a>}
              <a href="#faq">Questions</a>
              <a href="#ai-implementation">AI &amp; Processes</a>
              <a href={sitePath("/company-policies")}>Policies & Cybersecurity</a>
            </div>
            <div className="footer-service-links">
              <span className="footer-label">WHAT WE CREATE</span>
              {services.map(service => (
                <a key={service.id} href={`#${service.id}`}>
                  {service.title}
                </a>
              ))}
            </div>
            <div className="footer-connect">
              <span className="footer-label">GET IN TOUCH</span>
              <a className="footer-email" href={`mailto:${site.email}`}>
                {site.email}
                <ArrowUpRight size={15} />
              </a>
              {site.phone && (
                <a href={`tel:${site.phone.replace(/\s/g, "")}`}>
                  {site.phone}
                </a>
              )}
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {site.brand}. All rights reserved.
            </span>
            <button onClick={() => setPrivacyOpen(true)}>Privacy notice</button>
            <a href="#top">
              Back to top <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </footer>
      <ContactDialog
        open={contactOpen}
        onOpenChange={setContactOpen}
        topic={contactTopic}
      />
      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent className="contact-dialog privacy-dialog">
          <span className="eyebrow">CONTACT & PRIVACY</span>
          <DialogTitle className="dialog-title">Your privacy.</DialogTitle>
          <DialogDescription className="dialog-description">
            The contact form sends your name, email address, selected topic and message
            to Web3Forms, which forwards your inquiry to Sabina Bakula at {site.email} through Gmail.
            These details are used to respond to your inquiry, not to subscribe you to marketing.
            Web3Forms stores submissions for three years by default; the website owner can
            change that period in the form settings. It may also process technical details such as
            your IP address, browser and referring page. Its processing, storage and international
            transfers are described in the{" "}
            <a href="https://web3forms.com/privacy" target="_blank" rel="noopener noreferrer">Web3Forms Privacy Policy</a>.
            {" "}Please do not include
            confidential business information, passwords, or sensitive personal data.
            You can also contact Sabina directly by email. The email fallback prepares a draft
            on your device; you review and send it yourself. To ask about your information,
            write to {site.email}. The introduction and podcast videos play from website media only when requested.
            Fonts are served locally. The hosting provider may process technical connection
            information under its own policy. Review these service providers and complete the business
            privacy policy before public launch.
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </div>
  );
}
