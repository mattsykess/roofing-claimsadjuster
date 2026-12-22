import { ClaimGuide } from "../homeowners";
import { GuideHero } from "../components/GuideHero";
import { mount } from "../sections";
mount(
  <>
    <ClaimGuide />
    <GuideHero hideCaption />
  </>,
  "Roof Insurance Claims for Homeowners",
);
