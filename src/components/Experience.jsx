import { useEffect, useRef } from "react";
import { Handshake, MapPin } from "lucide-react";
import { SiHcl, SiNvidia } from "react-icons/si";
import { experience } from "../data";

const logoMap = {
  hcl: { Icon: SiHcl, label: "HCLTech", color: "#1d6ff2" },
  nvidia: { Icon: SiNvidia, label: "NVIDIA", color: "#76b900" },
  wonders: { src: "/assets/wonders-logo.png", label: "Wonders Corporation", pad: 5 },
  delonix: { src: "/assets/delonix-logo.jpg", label: "Delonix Marketing Corporation", pad: 5 },
};

function DetailLine({ icon: Icon, label, text }) {
  const [first, ...rest] = text.split(" · ");
  return (
    <p className="timeline-client">
      <span className="nowrap">
        <Icon aria-hidden="true" />
        {label && <span>{label} </span>}
        <strong>{first}{rest.length ? " ·" : ""}</strong>
      </span>
      {rest.map((part, index) => (
        <span key={part}>{" "}<strong className="nowrap">{part}{index < rest.length - 1 ? " ·" : ""}</strong></span>
      ))}
    </p>
  );
}

export default function Experience({ reducedMotion }) {
  const timelineRef = useRef(null);
  const progressRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    const timeline = timelineRef.current;
    const progress = progressRef.current;
    if (!timeline || !progress) return undefined;
    let frame = 0;
    let visible = false;
    let offsets = [];
    const measure = () => { offsets = itemRefs.current.map((item) => (item ? item.offsetTop + 70 : Infinity)); };
    const update = () => {
      frame = 0;
      const rect = timeline.getBoundingClientRect();
      const line = window.innerHeight * 0.62 - rect.top;
      const ratio = reducedMotion ? 1 : Math.min(1, Math.max(0, line / rect.height));
      const reached = ratio * rect.height;
      progress.style.setProperty("--fill", ratio.toFixed(4));
      itemRefs.current.forEach((item, index) => item?.classList.toggle("is-reached", offsets[index] <= reached));
    };
    const onScroll = () => { if (visible && !frame) frame = window.requestAnimationFrame(update); };
    const onResize = () => { measure(); onScroll(); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    }, { rootMargin: "20% 0px 20% 0px" });
    observer.observe(timeline);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    measure();
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  return (
    <section id="experience" className="section experience-section" data-section aria-labelledby="experience-title">
      <h2 id="experience-title" className="section-title">Work Experience&nbsp;- <span className="accent">Professional Journey!</span></h2>
      <div className="timeline" ref={timelineRef}>
        <div className="timeline-line" ref={progressRef} aria-hidden="true" />
        {experience.map((item, index) => (
          <div key={item.role} ref={(node) => { itemRefs.current[index] = node; }} className={`timeline-item ${index % 2 ? "right" : "left"} reveal`}>
            <div className="timeline-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>
            <article className="timeline-content">
              <div className="project-tag">{item.company}</div>
              <div className="company-logos">
                {item.logos.map((key) => {
                  const logo = logoMap[key];
                  return (
                    <span key={key} className={`company-logo${logo.src ? " has-image" : ""}`} title={logo.label} style={logo.pad ? { paddingInline: logo.pad } : undefined}>
                      {logo.Icon
                        ? <logo.Icon style={{ color: logo.color }} aria-label={logo.label} role="img" />
                        : <img src={logo.src} alt={logo.label} width="60" height="60" loading="lazy" decoding="async" />}
                    </span>
                  );
                })}
              </div>
              <h3>{item.role}</h3>
              {item.note && <p className="timeline-note">{item.note}</p>}
              {item.client && <DetailLine icon={Handshake} label="Client:" text={item.client} />}
              {item.team && <DetailLine icon={MapPin} text={item.team} />}
              <ul className="timeline-points">
                {item.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </article>
            <div className="timeline-date">{item.date}</div>
            <div className="timeline-dot" aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  );
}
