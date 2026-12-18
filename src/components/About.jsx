import { ExternalLink } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { site } from "../data";

export default function About() {
  return (
    <section id="about" className="about-section" data-section aria-labelledby="about-title">
      <div className="glass-card reveal-card loop">
        <h2 id="about-title">About Me&nbsp;- <span className="accent">Behind The Code!</span></h2>
        <p>
          I’m a Computer Science graduate who enjoys learning, solving problems, and turning messy, repetitive work into simple tools. My path runs from IT support and customer service to AI data annotation, collection, and quality control for NVIDIA robotics — and now web development and workflow automation on the Operations Tech Team at HCLTech Philippines.
          <br /><br />
          At my core, I look closely at the data, understand the whole process before changing it, test the edge cases, and leave clear notes so the next person can keep the work running.
        </p>
        <div className="about-cta">
          <a className="readme-btn" href={site.readme} target="_blank" rel="noreferrer" aria-label="Explore Kyle’s technical GitHub README">
            <SiGithub aria-hidden="true" />
            <span>Explore Technical README</span>
            <ExternalLink className="readme-arrow" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
