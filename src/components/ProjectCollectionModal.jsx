import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Eye, FileText, ImageOff, Images, Lock, Play, VideoOff, X } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { nvidiaProjectAreas, nvidiaProjects, projectCollection } from "../data";

const extraLabels = { live: "Open the live hub" };
const extraIcons = { live: Eye };
const thumb = (src) => src.replace("c_limit,w_1600", "c_fill,w_220,h_138");
const areaLabels = Object.fromEntries(nvidiaProjectAreas.map((area) => [area.id, area.label]));
const areaCounts = Object.fromEntries(nvidiaProjectAreas.map((area) => [
  area.id,
  area.id === "all" ? nvidiaProjects.length : nvidiaProjects.filter((project) => project.area === area.id).length,
]));

function CollectionItem({ project, onShots }) {
  const demo = `${projectCollection.demos}/${project.id}/`;
  const github = project.links.find((link) => link.kind === "github");
  const caseStudy = project.links.find((link) => link.kind === "case")?.href || `${projectCollection.directory}#details-${project.id}`;
  const extras = project.links.filter((link) => link.kind === "live");
  const video = project.links.find((link) => link.kind === "video");
  const shots = project.shots || [];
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
      <div className="collection-actions">
        <div className="project-links collection-links">
          <a className="project-btn is-primary" href={demo} target="_blank" rel="noreferrer"><Play aria-hidden="true" />Try Demo</a>
          <a className="project-btn" href={caseStudy} target="_blank" rel="noreferrer"><FileText aria-hidden="true" />Case Study</a>
        </div>
        <div className="collection-media">
          {video ? (
            <a className="project-btn is-small" href={video.href} target="_blank" rel="noreferrer" title="Watch the real tool on YouTube"><Play aria-hidden="true" />Video</a>
          ) : (
            <span className="project-btn is-small is-disabled" aria-disabled="true" title="No video of the real tool yet"><VideoOff aria-hidden="true" />Video</span>
          )}
          {shots.length ? (
            <button type="button" className="project-btn is-small" onClick={() => onShots(project, 0)} title={`${shots.length} real screenshots of the tool`}><Images aria-hidden="true" />Screenshots<span className="media-count">{shots.length}</span></button>
          ) : (
            <span className="project-btn is-small is-disabled" aria-disabled="true" title="No shareable screenshots yet"><ImageOff aria-hidden="true" />Screenshots</span>
          )}
          {github ? (
            <a className="project-btn is-small" href={github.href} target="_blank" rel="noreferrer" title="View the code on GitHub"><SiGithub aria-hidden="true" />Code</a>
          ) : (
            <span className="project-btn is-small is-disabled" role="img" aria-label="Private repository: the code isn't public" title="Private repository: the code isn't public"><SiGithub aria-hidden="true" />Private<Lock className="lock" aria-hidden="true" /></span>
          )}
        </div>
      </div>
    </article>
  );
}

function ShotViewer({ project, index, onIndex, onClose }) {
  const shots = project.shots;
  const count = shots.length;
  const go = useCallback((step) => onIndex((index + step + count) % count), [index, count, onIndex]);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);
  return (
    <div className="shot-viewer" role="dialog" aria-modal="true" aria-label={`${project.title}: real screenshots`} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="shot-frame">
        <div className="shot-top">
          <b>{project.title}</b>
          <span>Real screenshot {index + 1} of {count}</span>
          <button type="button" className="shot-close" onClick={onClose} aria-label="Close screenshots"><X aria-hidden="true" /></button>
        </div>
        <div className="shot-stage">
          <img src={shots[index]} alt={`${project.title}: real screenshot ${index + 1} of ${count}`} />
          {count > 1 && (
            <>
              <button type="button" className="shot-nav is-prev" onClick={() => go(-1)} aria-label="Previous screenshot"><ChevronLeft aria-hidden="true" /></button>
              <button type="button" className="shot-nav is-next" onClick={() => go(1)} aria-label="Next screenshot"><ChevronRight aria-hidden="true" /></button>
            </>
          )}
        </div>
        <div className="shot-thumbs">
          {shots.map((src, i) => (
            <button key={src} type="button" className={i === index ? "is-on" : ""} onClick={() => onIndex(i)} aria-label={`Screenshot ${i + 1}`}><img src={thumb(src)} alt="" loading="lazy" /></button>
          ))}
        </div>
        <p className="shot-note">Captured from the real tool. Only screenshots without names, IDs or internal data are shown.</p>
      </div>
    </div>
  );
}

export default function ProjectCollectionModal({ open, onClose }) {
  const dialogRef = useRef(null);
  const [area, setArea] = useState("all");
  const [viewer, setViewer] = useState(null);
  const openShots = useCallback((project, index) => setViewer({ project, index }), []);
  const setShot = useCallback((index) => setViewer((current) => (current ? { ...current, index } : current)), []);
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
      onCancel={(event) => { event.preventDefault(); if (viewer) setViewer(null); else onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current && !viewer) onClose(); }}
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
            {list.map((project) => <CollectionItem key={project.id} project={project} onShots={openShots} />)}
          </div>
          <p className="collection-note">The demos recreate each tool’s interface with fictional data. Videos and screenshots come from the real tools and are shown only when they contain no names, IDs or internal data. No NVIDIA or HCLTech source code or internal links are included.</p>
          <div className="resume-actions">
            <a className="btn-glow" href={projectCollection.directory} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" />Open Full Directory</a>
            <a className="btn-glow" href={projectCollection.repo} target="_blank" rel="noreferrer"><SiGithub aria-hidden="true" />View Repository</a>
          </div>
        </div>
      )}
      {open && viewer && <ShotViewer project={viewer.project} index={viewer.index} onIndex={setShot} onClose={() => setViewer(null)} />}
    </dialog>
  );
}
