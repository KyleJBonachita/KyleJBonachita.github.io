import { useRef } from "react";
import { Building2, ExternalLink, Eye, FileText, Handshake, Play } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { projects } from "../data";

const primaryIcons = { demo: Play, live: Eye, case: FileText };
const overlayLabels = { demo: "Watch Demo", live: "View Live Project", case: "Read Case Study" };

export default function Projects() {
  const gridRef = useRef(null);
  const frame = useRef(0);

  const onPointerMove = (event) => {
    const card = event.target.closest?.(".project-card");
    if (!card || frame.current) return;
    const { clientX, clientY } = event;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${clientX - rect.left}px`);
      card.style.setProperty("--my", `${clientY - rect.top}px`);
    });
  };

  return (
    <section id="projects" className="section projects-section" data-section aria-labelledby="projects-title">
      <h2 id="projects-title" className="section-title">Project Showcase&nbsp;- <span className="accent">What I’ve Built!</span></h2>
      <div className="project-grid" ref={gridRef} onPointerMove={onPointerMove}>
        {projects.map((project, index) => {
          const PrimaryIcon = primaryIcons[project.primary.kind];
          const url = project.primary.href.replace(/^https?:\/\//, "");
          return (
            <article key={project.id} className="project-card reveal" style={{ "--i": index % 3 }}>
              <div className="project-card-header">
                <span className="project-tag"><span className="tag-dot" aria-hidden="true" />{project.tag}</span>
                <span className="project-badge">{project.badge}</span>
              </div>
              <a className="project-mockup" href={project.primary.href} target="_blank" rel="noreferrer" aria-label={`${overlayLabels[project.primary.kind]}: ${project.title}`}>
                <span className="mockup-bar" aria-hidden="true">
                  <span className="mockup-dot red" /><span className="mockup-dot yellow" /><span className="mockup-dot green" />
                  <span className="mockup-url">https://{url}</span>
                </span>
                <span className="mockup-img-container">
                  <img src={project.image} alt="" className="mockup-img" loading="lazy" decoding="async" width="1200" height="600" />
                  <span className="mockup-overlay" aria-hidden="true">
                    <span className="mockup-overlay-link"><span>{overlayLabels[project.primary.kind]}</span><ExternalLink /></span>
                  </span>
                </span>
              </a>
              <h3>{project.title}</h3>
              <dl className="project-origin">
                <div><dt><Building2 aria-hidden="true" />Built at</dt><dd>{project.builtAt}</dd></div>
                <div><dt><Handshake aria-hidden="true" />Client</dt><dd>{project.client}</dd></div>
              </dl>
              <p>{project.description}</p>
              <ul className="project-tech-stack" aria-label={`${project.title} technologies`}>
                {project.tech.map((tech) => <li key={tech} className="tech-chip">{tech}</li>)}
              </ul>
              <div className="project-links">
                <a className="project-btn" href={project.primary.href} target="_blank" rel="noreferrer"><PrimaryIcon aria-hidden="true" />{project.primary.label}</a>
                {project.github && <a className="project-btn" href={project.github} target="_blank" rel="noreferrer"><SiGithub aria-hidden="true" />GitHub</a>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
