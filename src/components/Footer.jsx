import { ArrowUp } from "lucide-react";
import { SiGithub, SiGmail, SiLinkedin, SiUpwork } from "react-icons/si";
import { navItems, site } from "../data";

const socials = [
  { label: "LinkedIn", href: site.linkedin, Icon: SiLinkedin, className: "linkedin" },
  { label: "GitHub", href: site.github, Icon: SiGithub, className: "github" },
  { label: "Upwork", href: site.upwork, Icon: SiUpwork, className: "upwork" },
  { label: "Email", href: `mailto:${site.email}`, Icon: SiGmail, className: "email" },
];

export default function Footer() {
  return (
    <footer className="footer" data-loop-scope>
      <div className="footer-container">
        <div className="footer-brand">
          <p className="footer-logo">Kyle<span className="accent">Bonachita</span></p>
          <p className="footer-tagline loop">Where Data, Automation, and Code Meet!</p>
        </div>
        <ul className="footer-nav-links">
          {navItems.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.id === "certifications" ? "Certifications" : item.label}</a></li>)}
        </ul>
        <div className="footer-socials">
          {socials.map(({ label, href, Icon, className }) => (
            <a key={label} className={`social-link ${className}`} href={href} aria-label={label} target={href.startsWith("mailto:") ? undefined : "_blank"} rel={href.startsWith("mailto:") ? undefined : "noreferrer"}>
              <Icon aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {site.fullName}. All rights reserved.</p>
        <a className="back-to-top" href="#home" aria-label="Back to top"><ArrowUp aria-hidden="true" /></a>
      </div>
    </footer>
  );
}
