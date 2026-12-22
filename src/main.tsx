import { InspectionContact } from "./components/InspectionContact";
import { asset, auditUrl, pageUrl } from "./config/site";
import { ArrowRight, HardHat, House } from "lucide-react";
import { LogoMarquee } from "./components/LogoMarquee";
import { Projects } from "./components/Projects";
import { HomeReviews } from "./components/HomeReviews";
import { mount, Hero, Process } from "./sections";
mount(
  <>
    <Hero page="home" />
    <LogoMarquee />
    <section
      className="wrap audience-section"
      aria-labelledby="audience-heading"
    >
      <h2 id="audience-heading" className="text-center">
        Who we help
      </h2>
      <div className="grid md:grid-cols-2 gap-6 mt-8">
        {[
          {
            href: "/contractors/",
            title: "Roofing contractors",
            action: "Explore the free claim audit",
            Icon: HardHat,
            image: "/1-1600.webp",
          },
          {
            href: "/homeowners/",
            title: "Chicagoland homeowners",
            action: "Understand your roof claim",
            Icon: House,
            image: "/restoration-1.jpg",
          },
        ].map(({ href, title, action, Icon, image }) => (
          <a
            className="audience"
            href={href === "/contractors/" ? auditUrl() : pageUrl(href)}
            key={href}
          >
            <img src={asset(image)} alt="" loading="lazy" />
            <span className="audience-icon">
              <Icon size={29} aria-hidden />
            </span>
            <h3>{title}</h3>
            <span className="audience-link">
              {action}
              <ArrowRight size={20} aria-hidden />
            </span>
          </a>
        ))}
      </div>
    </section>
    <Process />
    <Projects limit={3} hideCount />
    <HomeReviews />
    <InspectionContact home />
  </>,
);
