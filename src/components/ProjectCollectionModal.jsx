import { useEffect, useRef, useState } from "react";
import { ExternalLink, Eye, FileText, Lock, Play, X } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { nvidiaProjectAreas, nvidiaProjects, projectCollection } from "../data";

const extraLabels = { video: "Watch the video", live: "Open the live hub" };
const extraIcons = { video: Play, live: Eye };
const areaLabels = Object.fromEntries(nvidiaProjectAreas.map((area) => [area.id, area.label]));
const areaCounts = Object.fromEntries(nvidiaProjectAreas.map((area) => [
  area.id,
  area.id === "all" ? nvidiaProjects.length : nvidiaProjects.filter((project) => project.area === area.id).length,
]));

function CollectionItem({ project }) {
  const demo = `${projectCollection.demos}/${project.id}/`;
  const github = project.links.find((link) => link.kind === "github");
  const caseStudy = project.links.find((link) => link.kind === "case")?.href || `${projectCollection.directory}#details-${project.id}`;
  const extras = project.links.filter((link) => link.kind === "video" || link.kind === "live");
  return (
    <article className="collection-item">
      <a className="collection-shot" href={demo} target="_blank" rel="noreferrer" aria-label={`Try the ${project.title} demo`}>
        <img src={`/assets/nvidia-projects/${project.id}.webp`} alt={`Screenshot of the ${project.title} demo`} loading="lazy" decoding="async" width="800" height="500" />
        <span className="mockup-overlay" aria-hidden="true">
          <span className="mockup-overlay-link"><span>Try Demo</span><ExternalLink /></span>
        </span>
      </a>
      <div className="project-card-header">
        <span className="project-tag"><span className="tag-dot" aria-hidden="true" />{areaLabels[project.area]}</span>
        <span className="project-badge">{project.badge}</span>
      </div>
      <h3>{project.title}</h3>
      <p className="collection-type">{project.type}{project.credit ? ` · ${project.credit}` : ""}</p>
      <dl className="collection-story">
        <div className="is-issue"><dt>The issue</dt><dd>{project.issue}</dd></div>
        <div className="is-why"><dt>Why I built it</dt><dd>{project.why}</dd></div>
        <div className="is-impact"><dt>What it changed</dt><dd>{project.impact}</dd></div>
      </dl>
      <ul className="project-tech-stack" aria-label={`${project.title} technologies`}>
        {project.tech.map((tech) => <li key={tech} className="tech-chip">{tech}</li>)}
      </ul>
      {extras.length > 0 && (
        <p className="collection-extra">
          {extras.map((link) => {
            const Icon = extraIcons[link.kind];
            return <a key={link.href} href={link.href} target="_blank" rel="noreferrer"><Icon aria-hidden="true" />{extraLabels[link.kind] || link.label}<ExternalLink className="collection-extra-ext" aria-hidden="true" /></a>;
          })}
        </p>
      )}
      <div className="project-links collection-links">
        <a className="project-btn is-primary" href={demo} target="_blank" rel="noreferrer"><Play aria-hidden="true" />Try Demo</a>
        <a className="project-btn" href={caseStudy} target="_blank" rel="noreferrer"><FileText aria-hidden="true" />Case Study</a>
        {github ? (
          <a className="project-btn is-icon" href={github.href} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`} title="View the code on GitHub"><SiGithub aria-hidden="true" /></a>
        ) : (
          <span className="project-btn is-icon is-disabled" role="img" aria-label="Private repository: the code isn't public" title="Private repository: the code isn't public"><SiGithub aria-hidden="true" /><Lock className="lock" aria-hidden="true" /></span>
        )}
      </div>
    </article>
  );
}

export default function ProjectCollectionModal({ open, onClose }) {
  const dialogRef = useRef(null);
  const [area, setArea] = useState("all");
  const list = area === "all" ? nvidiaProjects : nvidiaProjects.filter((project) => project.area === area);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
    if (!open && dialog.open) dialog.close();
    document.documentElement.classList.toggle("modal-open", open);
    return () => document.documentElement.classList.remove("modal-open");
  }, [open]);

  const chooseArea = (id) => {
    setArea(id);
    dialogRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <dialog
      ref={dialogRef}
      className="resume-modal collection-modal"
      aria-labelledby="collection-title"
      onClose={onClose}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
    >
      {open && (
        <div className="resume-modal-content collection-content">
          <div className="collection-head">
            <button type="button" className="close-modal" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button>
            <h2 id="collection-title">{projectCollection.title}&nbsp;- <span className="accent">Built on the Job!</span></h2>
            <p className="doc-caption collection-caption">
              {nvidiaProjects.length} tools I built on my own initiative at {projectCollection.builtAt} to support {projectCollection.supports}. Each demo opens in a new tab and runs in your browser with sample data.
            </p>
            <div className="collection-filters" role="group" aria-label="Filter projects by area">
              {nvidiaProjectAreas.map((item) => (
                <button key={item.id} type="button" className="collection-filter" aria-pressed={area === item.id} onClick={() => chooseArea(item.id)}>
                  {item.label}<span>{areaCounts[item.id]}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="collection-grid">
            {list.map((project) => <CollectionItem key={project.id} project={project} />)}
          </div>
          <p className="collection-note">The demos recreate each tool’s interface with fictional data. No NVIDIA or HCLTech source code, internal data, or internal links are included.</p>
          <div className="resume-actions">
            <a className="btn-glow" href={projectCollection.directory} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" />Open Full Directory</a>
            <a className="btn-glow" href={projectCollection.repo} target="_blank" rel="noreferrer"><SiGithub aria-hidden="true" />View Repository</a>
          </div>
        </div>
      )}
    </dialog>
  );
}
