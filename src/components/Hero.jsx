import { useEffect, useRef, useState } from "react";
import { Bot, Code2, Database, Workflow } from "lucide-react";
import { roles, site } from "../data";

function TypedRole({ active, reducedMotion }) {
  const [text, setText] = useState(reducedMotion ? roles[0] : "");
  const state = useRef({ word: 0, char: 0, deleting: false });

  useEffect(() => {
    if (reducedMotion || !active) return undefined;
    let timer = 0;
    const tick = () => {
      const current = state.current;
      const word = roles[current.word];
      current.char += current.deleting ? -1 : 1;
      setText(word.slice(0, current.char));
      let delay = current.deleting ? 55 : 95;
      if (!current.deleting && current.char === word.length) {
        current.deleting = true;
        delay = 1600;
      } else if (current.deleting && current.char === 0) {
        current.deleting = false;
        current.word = (current.word + 1) % roles.length;
        delay = 420;
      }
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, 260);
    return () => window.clearTimeout(timer);
  }, [active, reducedMotion]);

  return (
    <span className="typed-text" aria-hidden="true">
      {text}
      <span className="typed-caret loop" />
    </span>
  );
}

const floating = [
  { className: "icon-top-left", Icon: Code2 },
  { className: "icon-top-right", Icon: Bot },
  { className: "icon-bottom-left", Icon: Database },
  { className: "icon-bottom-right", Icon: Workflow },
];

export default function Hero({ ready, reducedMotion, onResume }) {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="home" ref={sectionRef} className={`hero${ready ? " is-ready" : ""}`} data-section aria-labelledby="hero-title">
      {floating.map(({ className, Icon }) => (
        <div key={className} className={`floating-icon ${className}`} aria-hidden="true">
          <span className="floating-icon-inner loop"><Icon /></span>
        </div>
      ))}
      <div className="hero-content">
        <p className="hero-sub">Welcome to the Portfolio Website of The</p>
        <h1 id="hero-title" className="hero-title">
          <span className="sr-only">Kyle Josef Bonachita — Programmer, Full-Stack Developer, Freelancer, AI Annotator, AI Data Collector, and Automation Specialist</span>
          <TypedRole active={ready && inView} reducedMotion={reducedMotion} />
        </h1>
        <p className="hero-name">
          <span className="hero-name-main">Kyle Josef Bonachita</span>
          <span className="hero-divider" aria-hidden="true">|</span>
          <span>Computer Science Graduate</span>
        </p>
        <div className="hero-buttons">
          <a className="btn-glow loop" href={site.linkedin} target="_blank" rel="noreferrer">Let’s Connect</a>
          <button className="btn-glow loop" type="button" onClick={onResume}>View Resume</button>
        </div>
      </div>
    </section>
  );
}
