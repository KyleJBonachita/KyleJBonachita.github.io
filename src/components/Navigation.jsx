import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Award, Briefcase, Code2, Globe, House, Layers, Mail, User } from "lucide-react";
import { navItems } from "../data";

const icons = { home: House, about: User, experience: Briefcase, projects: Code2, skills: Layers, certifications: Award, profiles: Globe, contact: Mail };

export default function Navigation() {
  const [active, setActive] = useState("home");
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const pillRef = useRef(null);
  const linkRefs = useRef({});
  const [indicator, setIndicator] = useState({ x: 0, width: 0, ready: false });

  const measure = useCallback(() => {
    const link = linkRefs.current[active];
    const pill = pillRef.current;
    if (!link || !pill) return;
    setIndicator({ x: link.offsetLeft, y: link.offsetTop, width: link.offsetWidth, height: link.offsetHeight, ready: true });
  }, [active]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const height = window.innerHeight;
      const next = visibleRef.current ? y > height * 0.25 : y > height * 0.4;
      if (next !== visibleRef.current) {
        visibleRef.current = next;
        setVisible(next);
      }
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const sections = [...document.querySelectorAll("[data-section]")];
    const inBand = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? inBand.add(entry.target.id) : inBand.delete(entry.target.id)));
      const current = sections.filter((section) => inBand.has(section.id)).pop();
      if (current) setActive(current.id);
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, visible]);

  return (
    <nav className={`site-nav${visible ? " is-visible" : ""}`} aria-label="Primary">
      <div className="nav-pill" ref={pillRef}>
        <span
          className={`nav-indicator${indicator.ready ? " is-ready" : ""}`}
          style={{ width: indicator.width, height: indicator.height, transform: `translate(${indicator.x}px, ${indicator.y}px)` }}
          aria-hidden="true"
        />
        {navItems.map(({ id, label, short }) => {
          const Icon = icons[id];
          return (
            <a
              key={id}
              ref={(node) => { linkRefs.current[id] = node; }}
              href={`#${id}`}
              className={`nav-link${active === id ? " active" : ""}`}
              aria-current={active === id ? "location" : undefined}
            >
              <Icon className="nav-icon" aria-hidden="true" />
              <span className="nav-label">{label}</span>
              <span className="nav-label-short" aria-hidden="true">{short || label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
