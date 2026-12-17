import { GuideHero } from "../components/GuideHero";
import { ClaimGuide } from "../homeowners";
import { Projects } from "../components/Projects";
import { Testimonials } from "../components/Testimonials";
import {
  mount,
  Hero,
  Problem,
  Process,
  Example,
  Approach,
  Faq,
  Contact,
} from "../sections";
mount(
  <>
    <Hero page="campaign" />
    <Problem />
    <Process />
    <Example />
    <Approach />
    <ClaimGuide />
    <GuideHero />
    <Projects />
    <Testimonials />
    <Faq />
    <Contact />
  </>,
);
