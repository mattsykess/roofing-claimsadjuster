import { LogoMarquee } from "./components/LogoMarquee";
import { Projects } from "./components/Projects";
import { Testimonials } from "./components/Testimonials";
import { mount, Hero, Process } from "./sections";
mount(
  <>
    <Hero page="home" />
    <LogoMarquee />
    <section className="wrap panel pad text-center">
      <h2>Who we help</h2>
      <div className="grid md:grid-cols-2 gap-6 mt-7">
        <a className="audience" href="/contractors/">
          <h3>Roofing contractors</h3>Explore the free claim audit →
        </a>
        <a className="audience" href="/homeowners/">
          <h3>Chicagoland homeowners</h3>Understand your roof claim →
        </a>
      </div>
    </section>
    <Process />
    <Projects limit={3} />
    <Testimonials limit={3} />
  </>,
);
