import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  BookMarked,
  FileText,
  Files,
  Newspaper,
  Wrench,
  Presentation,
  Mic2,
  PlayCircle,
} from "lucide-react";
import { services } from "@/data/site";
import "./documentation.css";

const icons = [
  BookOpen,
  BookMarked,
  Files,
  FileText,
  Newspaper,
  Wrench,
  Presentation,
  Mic2,
  PlayCircle,
];

export default function DocumentationServices({
  onContact,
}: {
  onContact: (topic: string) => void;
}) {
  const [selectedService, setSelectedService] = useState<(typeof services)[number] | null>(null);
  return (
    <div className="documentation-services" id="services">
      <div className="page-width documentation-intro">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              TECHNICAL WRITING & CONTENT SERVICES
            </span>
            <h2>
              Every format.
              <br />
              <em>One clear message.</em>
            </h2>
          </div>
          <p>
            From a first installation to a deeper understanding. Choose the
            content your readers, listeners, and viewers need.
          </p>
        </div>
        <nav
          className="service-directory"
          aria-label="Documentation service sections"
        >
          {services.map(service => (
            <a key={service.id} href={`#${service.id}`}>
              <span>{service.number}</span>
              {service.title}
              <ArrowDown size={14} />
            </a>
          ))}
        </nav>
      </div>
      <div className="documentation-list">
        {services.map((service, index) => {
          const Icon = icons[index];
          return (
            <section
              className={`documentation-section ${index % 2 ? "documentation-section-tinted" : ""}`}
              id={service.id}
              aria-labelledby={`${service.id}-title`}
              key={service.id}
            >
              <div className="page-width documentation-row">
                <div className="documentation-label">
                  <span className="documentation-number">
                    / {service.number}
                  </span>
                  <Icon size={32} strokeWidth={1.3} aria-hidden="true" />
                  <span>CRAFTED FOR PEOPLE</span>
                </div>
                <div className="documentation-copy">
                  <h2 id={`${service.id}-title`}>{service.title}</h2>
                  <p className="documentation-lead">{service.description}</p>
                  <p className="documentation-detail">{service.detail}</p>
                  {service.id === "podcasts" && <a className="text-link" href="#podcast-episodes">Listen to podcast episodes <ArrowDown size={17} /></a>}
                  <button className="text-link service-detail-button" onClick={() => setSelectedService(service)} aria-label={`Read ${service.title.toLowerCase()} service details`}>Read service details <ArrowUpRight size={17} /></button>
                  <button
                    className="text-link"
                    onClick={() => onContact(service.title)}
                    aria-label={`Discuss your ${service.title.toLowerCase()} project`}
                  >
                    Let’s discuss your project <ArrowUpRight size={17} />
                  </button>
                </div>
                <div className="documentation-deliverables">
                  <h3>What we can create</h3>
                  <ul>
                    {service.bullets.map(bullet => (
                      <li key={bullet}>
                        <span />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                  <a href="#contact">
                    Tell us what you need <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <Dialog open={selectedService !== null} onOpenChange={open => { if (!open) setSelectedService(null); }}>
        <DialogContent className="contact-dialog service-detail-dialog">
          <span className="eyebrow">TECHNICAL WRITING &amp; CONTENT SERVICES</span>
          <DialogTitle className="dialog-title">{selectedService?.title}</DialogTitle>
          <DialogDescription className="dialog-description">{selectedService?.description}</DialogDescription>
          <p className="dialog-description">{selectedService?.detail}</p>
          <ul className="service-detail-list">{selectedService?.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
          <div className="service-detail-actions"><button className="button button-primary" onClick={() => {
            if (selectedService) {
              const title = selectedService.title;
              setSelectedService(null);
              window.setTimeout(() => onContact(title), 50);
            }
          }}>Let’s discuss your project <ArrowUpRight size={17} /></button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
