import { ArrowUpRight, Linkedin, Quote } from "lucide-react";
import { clientReferences } from "@/data/client-references";
import "./references.css";

export default function ReferencesSection() {
  if (!clientReferences.length) return null;

  return (
    <section className="references-section" id="references" aria-labelledby="references-title">
      <div className="page-width">
        <div className="section-heading references-heading">
          <div>
            <span className="eyebrow">IN OUR CLIENTS’ WORDS</span>
            <h2 id="references-title">Good work.<br /><em>Real recommendations.</em></h2>
          </div>
          <p>Technical documentation, clear communication, and dependable collaboration — through the words of people I’ve worked with.</p>
        </div>

        <div className="references-grid">
          {clientReferences.map((reference, index) => (
            <article className="reference-card" key={reference.id} aria-labelledby={`reference-${reference.id}`}>
              <div className="reference-card-top">
                <span className="reference-category">{reference.category}</span>
                <span className="reference-index" aria-hidden="true">/ {String(index + 1).padStart(2, "0")}</span>
              </div>
              <h3 id={`reference-${reference.id}`}>{reference.client}</h3>
              {reference.companyNote && <p className="reference-company-note">{reference.companyNote}</p>}
              <figure className="reference-testimonial">
                <Quote className="reference-quote-mark" size={23} strokeWidth={1.3} aria-hidden="true" />
                <blockquote className="reference-quote"><p>“{reference.quote}”</p></blockquote>
                <figcaption className="reference-attribution">
                  <span className="reference-author">{reference.author}</span>
                  <span className="reference-role">{reference.role}</span>
                  {reference.context && <span className="reference-context">{reference.context}</span>}
                </figcaption>
              </figure>
              <div className="reference-card-footer">
                <a className="reference-link" href={reference.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${reference.client} company website, opens in a new tab`}>
                  Visit company website <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                {reference.linkedinUrl && <a className="reference-link reference-linkedin" href={reference.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${reference.author} on LinkedIn, opens in a new tab`}>
                  <Linkedin size={14} aria-hidden="true" /> LinkedIn profile <ArrowUpRight size={13} aria-hidden="true" />
                </a>}
                {!reference.linkedinUrl && reference.linkedinSearchUrl && <div className="reference-profile-search">
                  <a className="reference-link reference-linkedin" href={reference.linkedinSearchUrl} target="_blank" rel="noopener noreferrer" aria-label={`Search LinkedIn for ${reference.author}; personal profile not verified; opens in a new tab`}>
                    <Linkedin size={14} aria-hidden="true" /> Find on LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                  <span>Personal profile not yet verified</span>
                </div>}
              </div>
            </article>
          ))}
        </div>
        <p className="references-source-note">Selected excerpts from personal recommendations, in their original English. Roles reflect the time of the recommendation. Company links are provided for identification, not as evidence of an official endorsement.</p>
      </div>
    </section>
  );
}
