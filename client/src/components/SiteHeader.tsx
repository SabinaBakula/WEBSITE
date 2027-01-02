import { useContext, useState } from "react";
import { RoutePathContext, sitePath } from "@/lib/routes";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { site } from "@/data/site";

const logoArtwork = sitePath("/images/techdocs-logo.png");
export function BrandMark({ className = "" }: { className?: string }) {
  return <img className={className} src={logoArtwork} width="40" height="40" alt="" aria-hidden="true" />;
}
export function Brand({ inverted = false, href = sitePath("/") }: { inverted?: boolean; href?: string }) {
  return <a className={`brand ${inverted ? "brand-inverted" : ""}`} href={href} aria-label={`${site.brand} home`}><BrandMark /><span>{site.brand}</span></a>;
}
const links = [
  { href: "/#services", label: "Documentation" },
  { href: "/#ai-implementation", label: "AI & Processes" },
  { href: "/company-policies", label: "Policies & Cybersecurity" },
  { href: "/#podcast-episodes", label: "Podcasts" },
  { href: "/#references", label: "References" },
  { href: "/#meet-sabina", label: "Meet Sabina" },
  { href: "/#contact", label: "Contact" },
];
export default function SiteHeader({ onContact }: { onContact: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useContext(RoutePathContext);
  const contact = () => { setMenuOpen(false); onContact(); };
  return (
    <header className="site-header"><div className="page-width header-inner">
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(link => <a key={link.href} href={sitePath(link.href)} className={location === link.href ? "active" : undefined} aria-current={location === link.href ? "page" : undefined}>{link.label}</a>)}</nav>
      <button className="button button-outline header-contact" onClick={contact}>Let’s talk <ArrowUpRight size={16} /></button>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-nav">{menuOpen ? <X size={23} /> : <Menu size={23} />}</button>
    </div>{menuOpen && <nav className="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">{links.map(link => <a key={link.href} href={sitePath(link.href)} onClick={() => setMenuOpen(false)}>{link.label}<ArrowUpRight size={17} /></a>)}<button onClick={contact}>Let’s talk<ArrowUpRight size={17}/></button></nav>}</header>
  );
}
