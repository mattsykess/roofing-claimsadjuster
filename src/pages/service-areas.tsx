import {
  House,
  CircleCheck,
  ShieldCheck,
  Clock,
  Image,
  Phone,
} from "lucide-react";
import "./service-areas.css";
import { BrandButton } from "../components/BrandButton";
import { asset, auditUrl, pageUrl, site } from "../config/site";
import { mount } from "../sections";

const communities = [
  "Schaumburg",
  "Roselle",
  "Streamwood",
  "Hoffman Estates",
  "Elk Grove",
  "Palatine",
  "Elgin",
  "Bartlett",
  "Arlington Heights",
  "Barrington",
  "Dundee",
  "Algonquin",
  "Lake in the Hills",
];
const contact = pageUrl("/contact/") + "#contact";
const benefits = [
  [House, "Schaumburg, IL", "Local team"],
  [CircleCheck, "Free claim audit", "Estimate review"],
  [ShieldCheck, "Storm damage", "Roof and exterior claims"],
  [Clock, "Monday–Friday", "9 AM to 5 PM"],
] as const;

mount(
  <div className="areas">
    <section className="areas-intro">
      <div>
        <h1>
          Storm Damage <span>Claim Assistance Near You</span>
        </h1>
        <BrandButton href={pageUrl("/how-it-works/")} icon={House}>
          How it works
        </BrandButton>
        <BrandButton href={auditUrl()} />
      </div>
      <img
        src={asset("/service-areas/chicagoland.png")}
        alt="Chicago skyline over a map of the northwest suburbs"
      />
    </section>
    <ul className="areas-benefits">
      {benefits.map(([Icon, title, detail]) => (
        <li key={title}>
          <Icon aria-hidden />
          <div>
            <b>{title}</b>
            {detail}
          </div>
        </li>
      ))}
    </ul>
    <section className="areas-panel">
      <h2>Serving Northwest Suburban Chicago</h2>
      <p>
        Our Schaumburg team helps homeowners and contractors in these
        communities.
      </p>
      <div className="areas-grid">
        {communities.map((city) => (
          <a
            key={city}
            className="area-city"
            href={contact}
            aria-label={`Discuss your claim in ${city}, IL`}
          >
            <img
              src={asset(
                "/service-areas/" +
                  city.toLowerCase().replaceAll(" ", "-") +
                  ".jpg",
              )}
              alt=""
              loading="lazy"
            />
            <h3>{city}, IL</h3>
            <p>
              Get help documenting storm damage and checking your insurance
              estimate for missing roof, siding or gutter repairs.
            </p>
            <span>Discuss your claim →</span>
          </a>
        ))}
        <div className="areas-projects">
          <h3>Want to see some completed projects?</h3>
          <p>
            Explore roofing and exterior restoration projects in the Chicago
            suburbs.
          </p>
          <BrandButton href={pageUrl("/projects/")} icon={Image}>
            View completed work
          </BrandButton>
        </div>
      </div>
      <div className="areas-call">
        <h2>Don’t See Your Area?</h2>
        <p>Call us to check whether we cover your location.</p>
        <BrandButton href={site.tel} icon={Phone}>
          {site.phone}
        </BrandButton>
      </div>
    </section>
  </div>,
);
