import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Mail, MessageSquare, Send, User } from "lucide-react";
import { contactPurposes, site } from "../data";

function PurposeSelect({ value, onChange, invalid, labelId }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const openList = () => {
    setActiveIndex(Math.max(0, contactPurposes.indexOf(value)));
    setOpen(true);
  };

  const select = (index) => {
    onChange(contactPurposes[index]);
    setOpen(false);
  };

  const onKeyDown = (event) => {
    const last = contactPurposes.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(last, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(0, index - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(last);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (activeIndex >= 0) select(activeIndex);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div className={`custom-select${open ? " open" : ""}${value ? " has-value" : ""}`} ref={wrapperRef}>
      <div
        role="combobox"
        tabIndex={0}
        className="custom-select-trigger"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid || undefined}
        aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span className={`custom-select-text${value ? "" : " placeholder"}`}>{value || "Select the primary reason for reaching out…"}</span>
        <ChevronDown className="custom-select-arrow" aria-hidden="true" />
      </div>
      <ul className="custom-select-options" role="listbox" id={listId} aria-labelledby={labelId} hidden={!open}>
        {contactPurposes.map((purpose, index) => (
          <li
            key={purpose}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={value === purpose}
            className={`custom-select-option${index === activeIndex ? " is-active" : ""}`}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => select(index)}
            onPointerEnter={() => setActiveIndex(index)}
          >
            <span className="option-indicator" aria-hidden="true" />
            {purpose}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Contact() {
  const empty = { name: "", email: "", purpose: "", message: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", text: "" });
  const [sending, setSending] = useState(false);
  const honeyRef = useRef(null);
  const labelId = useId();

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const next = {};
    if (!form.name.trim()) next.name = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = true;
    if (!form.purpose) next.purpose = true;
    if (form.message.trim().length < 10) next.message = true;
    setErrors(next);
    if (Object.keys(next).length) {
      setStatus({ type: "error", text: next.message && Object.keys(next).length === 1 ? "Please write a message of at least 10 characters." : "Please complete every field with a valid email address." });
      return;
    }
    const data = new FormData();
    data.append("name", form.name.trim());
    data.append("email", form.email.trim());
    data.append("subject", form.purpose);
    data.append("purpose", form.purpose);
    data.append("message", form.message.trim());
    data.append("_subject", `Portfolio Contact Message: ${form.purpose}`);
    data.append("_captcha", "false");
    data.append("_template", "table");
    data.append("_honey", honeyRef.current?.value || "");
    setSending(true);
    setStatus({ type: "info", text: "Sending your message…" });
    try {
      const response = await fetch(site.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: data });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || String(result.success) === "false") throw new Error(result.message || "Form submission failed.");
      setStatus({ type: "success", text: "Message sent successfully! I’ll get back to you soon." });
      setForm(empty);
    } catch {
      setStatus({ type: "error", text: `Unable to send right now. You can email me directly at ${site.email}.` });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="section contact-section" data-section aria-labelledby="contact-title">
      <h2 id="contact-title" className="section-title">Get In Touch&nbsp;- <span className="accent">Ask Me Anything!</span></h2>
      <p className="contact-note loop">Have a role, a project, or a workflow that needs a cleaner process?<br />I’m open to full-time, freelance, and collaboration opportunities.</p>
      <div className="contact-card reveal">
        <form className="contact-form" onSubmit={submit} noValidate aria-busy={sending}>
          <div className="form-honeypot" aria-hidden="true">
            <label htmlFor="contact-honey">Leave this field empty</label>
            <input id="contact-honey" ref={honeyRef} type="text" name="_honey" tabIndex={-1} autoComplete="off" />
          </div>
          <div className={`form-group${errors.name ? " has-error" : ""}`}>
            <label htmlFor="contact-name">Name</label>
            <input id="contact-name" name="name" type="text" autoComplete="name" maxLength={100} placeholder="Your full name" value={form.name} onChange={update("name")} aria-invalid={errors.name || undefined} required />
            <User className="input-icon" aria-hidden="true" />
          </div>
          <div className={`form-group${errors.email ? " has-error" : ""}`}>
            <label htmlFor="contact-email">Email</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={100} placeholder="you@company.com" value={form.email} onChange={update("email")} aria-invalid={errors.email || undefined} required />
            <Mail className="input-icon" aria-hidden="true" />
          </div>
          <div className={`form-group form-group-select${errors.purpose ? " has-error" : ""}`}>
            <span className="form-label" id={labelId}>Purpose</span>
            <PurposeSelect value={form.purpose} onChange={(purpose) => setForm((current) => ({ ...current, purpose }))} invalid={errors.purpose} labelId={labelId} />
          </div>
          <div className={`form-group${errors.message ? " has-error" : ""}`}>
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" rows={4} maxLength={3000} placeholder="Hi Kyle, I’d love to talk about…" value={form.message} onChange={update("message")} aria-invalid={errors.message || undefined} required />
            <MessageSquare className="input-icon" aria-hidden="true" />
          </div>
          <p className={`form-status${status.type ? ` is-${status.type}` : ""}`} role="status" aria-live="polite">
            {status.text}
            {status.type === "error" && status.text.startsWith("Unable") && <> <a href={`mailto:${site.email}`}>Open email</a></>}
          </p>
          <button type="submit" className="btn-glow btn-submit loop" disabled={sending}>
            <span>{sending ? "Sending…" : "Send Message"}</span>
            <Send aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  );
}
