import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, LoaderCircle, X } from "lucide-react";

async function loadPdfjs() {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist/legacy/build/pdf.min.mjs"),
    import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs;
}

function PdfPages({ file, label, fit }) {
  const pagesRef = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const host = pagesRef.current;
    let cancelled = false;
    let task;
    (async () => {
      try {
        const { getDocument } = await loadPdfjs();
        if (cancelled) return;
        task = getDocument({ url: file });
        const pdf = await task.promise;
        const pixelWidth = Math.min(2400, Math.max(1200, host.clientWidth * (window.devicePixelRatio || 1)));
        for (let number = 1; number <= pdf.numPages; number += 1) {
          const page = await pdf.getPage(number);
          const viewport = page.getViewport({ scale: pixelWidth / page.getViewport({ scale: 1 }).width });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          await page.render({ canvas, viewport }).promise;
          if (cancelled) return;
          host.append(canvas);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
      task?.destroy();
      host.replaceChildren();
    };
  }, [file]);

  return (
    <div className={`doc-frame${fit ? " is-fit" : ""}`}>
      <div ref={pagesRef} className="doc-pages" role="img" aria-label={label} />
      {status !== "ready" && (
        <p className="doc-status" role="status">
          {status === "loading"
            ? <><LoaderCircle className="doc-spinner" aria-hidden="true" />Loading preview…</>
            : "The preview couldn’t load here. Use Open in New Tab instead."}
        </p>
      )}
    </div>
  );
}

export default function DocumentModal({ doc, onClose }) {
  const dialogRef = useRef(null);
  const open = Boolean(doc);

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
      aria-labelledby="doc-title"
      onClose={onClose}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
    >
      {doc && (
        <div className="resume-modal-content">
          <button type="button" className="close-modal" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button>
          <h2 id="doc-title">{doc.title}&nbsp;- <span className="accent">{doc.accent}</span></h2>
          {doc.caption && <p className="doc-caption">{doc.caption}</p>}
          <PdfPages key={doc.file} file={doc.file} label={doc.label} fit={doc.fit} />
          <div className="resume-actions">
            {doc.download && <a className="btn-glow" href={doc.file} download={doc.download}><Download aria-hidden="true" />Download PDF</a>}
            <a className="btn-glow" href={doc.href || doc.file} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" />Open in New Tab</a>
          </div>
        </div>
      )}
    </dialog>
  );
}
