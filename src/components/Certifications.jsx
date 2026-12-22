import { ArrowRight, ExternalLink, GraduationCap, Landmark } from "lucide-react";
import { SiGooglecloud, SiHcl, SiNvidia } from "react-icons/si";
import { certifications } from "../data";

const brandMarks = {
  googlecloud: { Icon: SiGooglecloud, color: "#4285f4" },
  nvidia: { Icon: SiNvidia, color: "#76b900" },
  hcl: { Icon: SiHcl, color: "#1d6ff2", wide: true },
};

function Mark({ type }) {
  if (type === "microsoft") {
    return <span className="cert-mark-ms" aria-hidden="true"><i /><i /><i /><i /></span>;
  }
  if (type === "efset") return <span className="cert-mark-text" aria-hidden="true">EF SET</span>;
  if (brandMarks[type]) {
    const { Icon, color, wide } = brandMarks[type];
    return <Icon className={wide ? "cert-mark-icon cert-mark-wide" : "cert-mark-icon"} style={{ color }} aria-hidden="true" />;
  }
  const Icon = type === "csc" ? Landmark : GraduationCap;
  return <Icon className="cert-mark-icon" aria-hidden="true" />;
}

export default function Certifications({ onViewResume }) {
  return (
    <section id="certifications" className="section certifications-section" data-section aria-labelledby="certifications-title">
      <h2 id="certifications-title" className="section-title">Certifications&nbsp;- <span className="accent">Learning Milestones!</span></h2>
      <div className="cert-grid">
        {certifications.map((cert, index) => (
          <article key={cert.title} className="cert-item reveal" style={{ "--i": index % 2 }}>
            <div className="cert-plate">
              <div className="cert-plate-inner">
                <Mark type={cert.mark} />
                <span className="cert-code">{cert.code}</span>
                <span className="cert-issuer">{cert.issuer}</span>
              </div>
              <span className="cert-date">{cert.date}</span>
              <div className="cert-overlay">
                {cert.url ? (
                  <a className="cert-overlay-link" href={cert.url} target="_blank" rel="noreferrer" aria-label={`View certificate: ${cert.title}`}>
                    <span>View Certificate</span>
                    <ExternalLink aria-hidden="true" />
                  </a>
                ) : (
                  <button type="button" className="cert-overlay-link" onClick={onViewResume}>
                    <span>View on Resume</span>
                    <ArrowRight aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
            <div className="cert-info">
              <h3>{cert.title}</h3>
              <p>{cert.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
