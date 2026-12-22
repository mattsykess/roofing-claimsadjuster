import { ReadingProgress } from "./components/Motion";
import { useScrollReveal } from "./useScrollReveal";
import { questions } from "./data/homeownerFaq";
import { flushSync } from "react-dom";
import { createRoot, hydrateRoot } from "react-dom/client";
import { type ReactNode, useRef, useEffect, useState, useId } from "react";
import {
  Menu,
  X,
  ArrowDown,
  ArrowRight,
  BookOpen,
  FileSearch,
  Clock3,
  Phone,
  CheckCircle2,
  Plus,
  Minus,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { BrandButton as Action } from "./components/BrandButton";
import { ClaimAuditForm } from "./components/ClaimAuditForm";
import { site, asset, auditUrl, pageUrl, wp } from "./config/site";
import {
  hero,
  assurances,
  problem,
  steps,
  breakdown,
  credibility,
  benefits,
  disclaimer,
} from "./data/content";
import "./index.css";

function Logo() {
  return (
    <a href={pageUrl("/")}>
      <img
        className="logo"
        src={asset("/claims-logo-720.webp")}
        fetchPriority="high"
        alt="Infinite Claims Adjusters"
        width="720"
        height="413"
      />
    </a>
  );
}
function Heading({
  tag,
  title,
  center = false,
}: {
  tag: string;
  title: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "text-center" : ""}>
      <p className="tag">{tag}</p>
      <h2>{title}</h2>
    </div>
  );
}
function Points({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item} className="flex gap-3 mt-5">
          <CheckCircle2 className="text-brand shrink-0" />
          {item}
        </li>
      ))}
    </ul>
  );
}
function Accordion({ items }: { items: string[][] }) {
  const id = useId();
  const [open, setOpen] = useState(-1);
  return items.map(([question, answer], i) => (
    <div className="panel mt-3" key={question}>
      <h3>
        <button
          className="flex w-full items-center justify-between text-left gap-2 p-5"
          aria-expanded={i === open}
          aria-controls={id + i}
          onClick={() => setOpen(open === i ? -1 : i)}
        >
          {question}
          {open === i ? <Minus /> : <Plus />}
        </button>
      </h3>
      <div className="faq-answer" id={id + i} aria-hidden={i !== open}>
        <div>
          <p className="px-5 pb-5">{answer}</p>
        </div>
      </div>
    </div>
  ));
}
function Card({
  title,
  text,
  featured = false,
}: {
  title: string;
  text: string;
  featured?: boolean;
}) {
  return (
    <div className={"panel p-5 text-center " + (featured ? "featured" : "")}>
      <strong>{title}</strong>
      {text}
    </div>
  );
}
function Footer() {
  const email = "adjusters@infiniteclaimsadjusters.com";
  const campaign =
    (wp?.path ?? location.pathname).replace(/index.html$/, "") ===
    "/increase-my-claim/";
  return (
    <footer className={campaign ? "text-center" : "text-center font-bold"}>
      <div className="wrap footer-info py-8">
        <Logo />
        <div>
          <b>Office hours</b>
          <p>{site.hours}</p>
        </div>
        <div>
          <a href={site.tel}>{site.phone}</a>
          {!campaign && (
            <a className="block [overflow-wrap:anywhere]" href={"mailto:" + email}>
              {email}
            </a>
          )}
          <p>{site.address}</p>
          <a href={pageUrl("/service-areas/")}>Service Areas</a>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="wrap flex flex-col items-center justify-between gap-2 py-2 lg:flex-row lg:gap-8 lg:text-left">
          <p>{disclaimer}</p>
          {site.privacy ? (
            <a href={site.privacy}>Privacy policy</a>
          ) : (
            <span className="shrink-0">Privacy policy pending approval.</span>
          )}
        </div>
      </div>
      {(wp?.path ?? location.pathname.replace(/index.html$/, "")) === "/" ? (
        <div className="audit-actions">
          <a className="audit-call" href={site.tel} aria-label={`Call ${site.phone}`}>
            <Phone size={23} aria-hidden />
          </a>
          <a className="audit-link" href={auditUrl()}>
            Get my free claim audit <ArrowRight aria-hidden />
          </a>
        </div>
      ) : (
        <a className="mobile" href={site.tel}>
          <Phone /> Call {site.phone}
        </a>
      )}
    </footer>
  );
}
export function Hero({ page }: { page: "home" | "contractors" | "campaign" }) {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="max-w-3xl">
            {page === "campaign" && (
              <p className="tag flex items-center gap-2">
                <MapPin size={20} className="shrink-0" />
                {hero.audience}
              </p>
            )}
            <h1>{hero.title}</h1>
            <p className="max-w-xl text-lg md:text-xl">{hero.copy}</p>
            {page !== "home" && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5">
                {page === "contractors" ? (
                  <Action href="#how-it-works">How it works</Action>
                ) : (
                  <Action href="#contact">Get my free claim audit</Action>
                )}
                {page === "campaign" && (
                  <a href="#homeowners" className="guide-button">
                    <BookOpen size={20} aria-hidden />
                    Homeowner guide
                    <ArrowDown size={17} aria-hidden />
                  </a>
                )}
              </div>
            )}
            <p className="flex items-center gap-2 mt-4 font-bold">
              <ShieldCheck /> $0 upfront · No recovery, no fee
            </p>
          </div>
        </div>
      </section>
      <div className="wrap grid4 py-7">
        {assurances.map(([title, text]) => (
          <Card key={title} title={title} text={text} />
        ))}
      </div>
    </>
  );
}

export function Problem() {
  return (
    <section className="estimate-intro" aria-labelledby="estimate-title">
      <div className="wrap">
        <div>
          <p className="tag flex gap-3 items-center">
            <FileSearch aria-hidden size={26} />
            Incomplete estimates
          </p>
          <h2 id="estimate-title">Missing line items can shrink your margin</h2>
        </div>
        <div className="estimate-copy">
          <p>{problem.example}</p>
          <p>{problem.review}</p>
          <p className="text-dark font-semibold">{problem.note}</p>
        </div>
      </div>
    </section>
  );
}
export function Process() {
  return (
    <>
      <section className="wrap blockspace" id="how-it-works">
        <Heading
          center
          tag="How it works"
          title="From estimate to carrier review"
        />
        <div className="grid md:grid-cols-3 gap-5 mt-8">
          {steps.map(([title, text], i) => (
            <article
              key={title}
              className={"panel p-7 " + (!i ? "featured" : "")}
            >
              <p className="tag">Step 0{i + 1}</p>
              <h3 className="my-3">{title}</h3>
              {text}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function Example() {
  return (
    <>
      <section className="bg-mist blockspace text-center">
        <div className="wrap">
          <Heading
            tag="Illustrative example"
            title="How a recovery-based fee works"
          />
          <p className="max-w-3xl mx-auto mb-8">
            In this example, the service fee is 10% of additional funds
            recovered. You retain 90% of the increase. With no additional
            recovery, the fee is $0. Confirm terms before starting. Results are
            not guaranteed.
          </p>
          <div className="grid4">
            {breakdown.map(([text, value], i) => (
              <Card
                key={text}
                text={String(text)}
                title={"$" + value.toLocaleString("en-US")}
                featured={i === 3}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function Approach({ about = false }: { about?: boolean }) {
  return (
    <>
      <section
        className={
          about ? "wrap split about-approach" : "wrap split blockspace"
        }
      >
        <img
          loading="lazy"
          className="rounded-xl w-full max-h-96 object-cover"
          src={asset("/1-1600.webp")}
          srcSet={
            asset("/1-640.webp") + " 640w, " + asset("/1-1600.webp") + " 736w"
          }
          sizes="(max-width:980px) 95vw, 50vw"
          width="736"
          height="553"
          alt="Contractor inspecting shingles from a ladder"
        />
        <div>
          {about ? (
            <>
              <h2>{hero.audience}</h2>
              <p className="text-lg leading-relaxed">{hero.copy}</p>
              <div className="mt-7 pt-6 border-t border-dark/25">
                <p className="tag">For roofing crews</p>
                <h3 className="mt-2">A review grounded in the work on site</h3>
              </div>
            </>
          ) : (
            <Heading
              tag="For roofing crews"
              title="A review grounded in the work on site"
            />
          )}
          <Points items={credibility} />
        </div>
      </section>
    </>
  );
}

export function Faq() {
  return (
    <>
      <section className="wrap blockspace" id="faq">
        <h2 className="text-center">Frequently Asked Questions</h2>
        <div className="grid lg:grid-cols-2 gap-7 mt-8">
          <div>
            <p className="tag">Questions roofing contractors ask</p>
            <p className="panel mt-3 p-5 text-muted">
              Contractor FAQs are under review.
            </p>
          </div>
          <div id="homeowner-faq">
            <p className="tag">For Chicagoland homeowners</p>
            <Accordion items={questions} />
            <p className="panel mt-3 p-5 text-muted">
              Additional homeowner FAQs are under review.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export function Contact() {
  return (
    <>
      <section id="contact" className="bg-mist blockspace">
        <div className="wrap split">
          <div>
            <Heading
              tag="Free claim audit"
              title="Start with one roofing estimate"
            />
            <Points items={benefits} />
            <aside className="audit-help" aria-labelledby="audit-help-title">
              <h3 id="audit-help-title">Have questions?</h3>
              <a href={site.tel}>
                <Phone aria-hidden />
                {site.phone}
              </a>
              <p>
                <Clock3 aria-hidden />
                {site.hours}
              </p>
              <p>
                <MapPin aria-hidden />
                {site.address}
              </p>
              <p className="border-t border-white/35 pt-5 mt-2 font-bold">
                <ShieldCheck aria-hidden />
                $0 upfront · No recovery, no fee
              </p>
            </aside>
          </div>
          <ClaimAuditForm />
        </div>
      </section>
    </>
  );
}

const links = [
  ["/", "Home"],
  ["/contractors/", "Contractors"],
  ["/homeowners/", "Homeowners"],
  ["/how-it-works/", "How it works"],
  ["/service-areas/", "Service Areas"],
  ["/projects/", "Projects"],
  ["/reviews/", "Reviews"],
  ["/about/", "About"],
  ["/faq/", "FAQs"],
  ["/contact/", "Contact"],
];
function Header() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const path = wp?.path ?? location.pathname.replace(/index.html$/, "");
  return (
    <header
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap">
        <Logo />
        <button
          className="menu-button"
          ref={trigger}
          aria-expanded={open}
          aria-controls="primary"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />} <span>Menu</span>
        </button>
        <nav id="primary" aria-label="Main" className={open ? "expanded" : ""}>
          {[links.slice(0, 5), links.slice(5)].map((group) => (
            <div key={group[0][0]}>
              {group.map(([href, label]) => (
                <a
                  key={href}
                  href={pageUrl(href)}
                  aria-current={href === path ? "page" : undefined}
                >
                  {label}
                  {href === path && <span aria-hidden />}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <Action href={site.tel} icon={Phone}>
          {site.phone}
        </Action>
      </div>
    </header>
  );
}
function Layout({ children, title }: { children: ReactNode; title?: string }) {
  useScrollReveal();
  useEffect(() => {
    const hash = location.hash.slice(1);
    if (hash)
      document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
  }, []);
  return (
    <>
      <a className="sr-only focus:not-sr-only" href="#main">
        Skip to content
      </a>
      <ReadingProgress />
      <Header />
      <main id="main">
        {title && (
          <div className="hero text-center mb-9">
            <div className="wrap">
              <h1>{title}</h1>
            </div>
          </div>
        )}
        {children}
      </main>
      <Footer />
    </>
  );
}
// Only split the incoming snapshot, so pages of different heights never stretch.
if (!import.meta.env.SSR && !wp)
  window.addEventListener("pagereveal", (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    document.documentElement.classList.add("arriving");
    const title = document.querySelector<HTMLElement>("main h1");
    const details = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main .split > img, main .grid > :is(article, figure, a), main .grid4 > *",
      ),
    )
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return rect.top < innerHeight && rect.bottom > 0;
      })
      .slice(0, 3);
    if (title) title.style.viewTransitionName = "page-title";
    details.forEach((element, index) => {
      element.style.viewTransitionName = `detail-${index + 1}`;
    });
    transition.finished.finally(() => {
      document.documentElement.classList.remove("arriving");
      title?.style.removeProperty("view-transition-name");
      details.forEach((element) =>
        element.style.removeProperty("view-transition-name"),
      );
    });
  });

export let initialPage: ReactNode;

export function mount(children: ReactNode, title?: string) {
  const page = <Layout title={title}>{children}</Layout>;
  if (import.meta.env.SSR) {
    initialPage = page;
    return;
  }
  const container = document.getElementById("root")!;
  if (wp && container.hasChildNodes()) {
    hydrateRoot(container, page);
    return;
  }
  const root = createRoot(container);
  flushSync(() => root.render(page));
}
