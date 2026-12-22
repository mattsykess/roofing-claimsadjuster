import { Testimonials } from "../components/Testimonials";
import { mount } from "../sections";
import { mainReviews } from "../data/mainReviews";
mount(<Testimonials entries={mainReviews} />, "Homeowner experiences");
