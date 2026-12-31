import { ArrowUpRight } from "lucide-react";
import { clientReferences } from "@/data/client-references";
import "./references.css";

export default function ReferencesSection() {
  if (!clientReferences.length) return null;
  return (
    <section className="references-section" id="references" aria-labelledby="references-title">
      <div className="page-width">
        <div className="section-heading references-heading">
          <div>
            <span className="eyebrow">SELECTED WORK &amp; REFERENCES</span>
            <h2 id="references-title">Work worth<br /><em>standing behind.</em></h2>
          </div>
        </div>
        <div className="references-grid">
          {clientReferences.map((reference, index) => (
            <article className="reference-card" key={reference.id}>
              <div className="reference-card-top">
                <span className="reference-category">Client reference</span>
                <span className="reference-index" aria-hidden="true">/ {String(index + 1).padStart(2, "0")}</span>
              </div>
              {reference.logo && <img className="reference-logo" src={reference.logo} alt={`${reference.client} logo`} loading="lazy" />}
              <h3>{reference.client}</h3>
              <p className="reference-summary">{reference.summary}</p>
              {reference.quote && <blockquote className="reference-summary">{reference.quote}</blockquote>}
              {(reference.author || reference.role) && <p className="reference-client">{[reference.author, reference.role].filter(Boolean).join(" · ")}</p>}
              {reference.url && <div className="reference-card-footer"><a className="reference-link" href={reference.url} target="_blank" rel="noopener noreferrer" aria-label={`View ${reference.client} reference, opens in a new tab`}>View reference <ArrowUpRight size={16} aria-hidden="true" /></a></div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
