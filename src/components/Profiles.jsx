import { BriefcaseBusiness } from "lucide-react";
import { SiFacebook, SiGithub, SiGmail, SiInstagram, SiLinkedin, SiTiktok, SiUpwork, SiYoutube } from "react-icons/si";
import { personalNetworks, professionalNetworks, site } from "../data";

const icons = {
  linkedin: { Icon: SiLinkedin, color: "#0a66c2" },
  github: { Icon: SiGithub, color: "#ffffff" },
  jobstreet: { Icon: BriefcaseBusiness, color: "#3d7bf7" },
  upwork: { Icon: SiUpwork, color: "#6fda44" },
  email: { Icon: SiGmail, color: "#ea4335" },
  facebook: { Icon: SiFacebook, color: "#1877f2" },
  instagram: { Icon: SiInstagram, color: "#e4405f" },
  tiktok: { Icon: SiTiktok, color: "#ffffff" },
  youtube: { Icon: SiYoutube, color: "#ff0000" },
};

function NetworkGroup({ title, items }) {
  return (
    <div className="network-group">
      <h3 className="network-title"><span className="subtitle-line" aria-hidden="true" />{title}<span className="subtitle-line" aria-hidden="true" /></h3>
      <div className="profiles-grid">
        {items.map((item, index) => {
          const { Icon, color } = icons[item.id];
          const external = !item.url.startsWith("mailto:");
          return (
            <a key={item.id} className="profile-card reveal" style={{ "--i": index, "--brand": color }} href={item.url} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
              <span className="profile-icon"><Icon style={{ color }} aria-hidden="true" /></span>
              <span className="profile-info">
                <strong>{item.name}</strong>
                <span>{item.action}</span>
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

export default function Profiles() {
  return (
    <section id="profiles" className="section profiles-section" data-section aria-labelledby="profiles-title">
      <h2 id="profiles-title" className="section-title">Web Presence&nbsp;- <span className="accent">Professional and Personal Network!</span></h2>
      <div className="profile-header">
        <div className="profile-img-main loop">
          <img src={site.portrait} alt="Kyle Josef M. Bonachita" width="560" height="560" loading="lazy" decoding="async" />
        </div>
        <p className="profile-handle accent">{site.handle}</p>
      </div>
      <NetworkGroup title="Professional Network" items={professionalNetworks} />
      <NetworkGroup title="Personal Network" items={personalNetworks} />
      <p className="profile-note loop">Tap any card above to connect with me on that platform!</p>
    </section>
  );
}
