import { useEffect, useRef } from "react";
import { Download, ExternalLink, X } from "lucide-react";
import { site } from "../data";

export default function ResumeModal({ open, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.documentElement.classList.toggle("modal-open", open);
    return () => document.documentElement.classList.remove("modal-open");
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="resume-modal"
      aria-labelledby="resume-title"
      onClose={onClose}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
    >
      <div className="resume-modal-content">
        <button type="button" className="close-modal" onClick={onClose} aria-label="Close resume"><X aria-hidden="true" /></button>
        <h2 id="resume-title">My Resume&nbsp;- <span className="accent">On Paper!</span></h2>
        <div className="resume-frame">
          {open && <iframe src={`${site.resume}#view=FitH`} title="Kyle Josef M. Bonachita resume (PDF)" />}
          <p className="resume-fallback">If the preview doesn’t load on your device, download the PDF or open it in a new tab.</p>
        </div>
        <div className="resume-actions">
          <a className="btn-glow" href={site.resume} download="Kyle_Bonachita_Resume.pdf"><Download aria-hidden="true" />Download PDF</a>
          <a className="btn-glow" href={site.resume} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" />Open in New Tab</a>
        </div>
      </div>
    </dialog>
  );
}
