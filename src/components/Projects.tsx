import { asset, pageUrl } from "../config/site";
import { Count } from "./Motion";
import { useState } from "react";
import { ArrowRight, MoveHorizontal } from "lucide-react";

const projects = [
  {
    title: "Roof replacement",
    before: "restoration-2.jpg",
    after: "restoration-1.jpg",
    detail: "Brown shingles replaced with gray shingles",
  },
  {
    title: "Exterior restoration",
    before: "restoration-4.png",
    after: "restoration-3.png",
    detail: "New siding and exterior trim",
  },
  {
    title: "Flat roof",
    before: "restoration-6.png",
    after: "restoration-5.jpg",
    detail: "Roof decking and finished membrane",
  },
  {
    title: "Soffit repair",
    before: "restoration-8.jpg",
    after: "restoration-7.jpg",
    detail: "Damaged panels and finished eaves",
  },
  {
    title: "Garage roof",
    before: "restoration-10.jpg",
    after: "restoration-9.jpg",
    detail: "Shingle removal and replacement",
  },
  {
    title: "Aerial roof comparison",
    before: "restoration-12.png",
    after: "restoration-11.png",
    detail: "Roof replacement from above",
  },
];

function Comparison({ project }: { project: (typeof projects)[number] }) {
  const [position, setPosition] = useState(50);
  const { title, before, after, detail } = project;
  return (
    <figure className="overflow-hidden rounded-lg border border-white bg-white/85 shadow-brand">
      <div className="comparison relative aspect-[2/1] select-none overflow-hidden">
        <img
          className="absolute inset-0 size-full object-cover"
          src={asset("/" + after)}
          loading="lazy"
          alt={title + " after repairs"}
        />
        <img
          className="absolute inset-0 size-full object-cover"
          src={asset("/" + before)}
          loading="lazy"
          alt={title + " before repairs"}
          style={{ clipPath: "inset(0 " + (100 - position) + "% 0 0)" }}
        />
        <span className="comparison-label left-4" hidden={position < 22}>
          Before
        </span>
        <span className="comparison-label right-4" hidden={position > 78}>
          After
        </span>
        <div
          aria-hidden
          className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow"
          style={{ left: position + "%" }}
        />
        <div
          aria-hidden
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full size-12 bg-white text-brand shadow-lg"
          style={{ left: "clamp(24px, " + position + "%, 100% - 24px)" }}
        >
          <MoveHorizontal size={25} />
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={position}
          aria-label={"Compare before and after " + title.toLowerCase()}
          aria-valuetext={
            position + "% before, " + (100 - position) + "% after"
          }
          onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
        />
      </div>
      <figcaption className="px-5 py-4">
        <h3 className="text-ink text-lg">{title}</h3>
        <p className="text-sm text-slate-600 mt-1">{detail}</p>
      </figcaption>
    </figure>
  );
}

export function Projects({
  limit,
  hideCount,
}: {
  limit?: number;
  hideCount?: boolean;
}) {
  const visible = projects.slice(0, limit);
  return (
    <section
      id="projects"
      className="wrap pb-12"
      aria-labelledby="project-heading"
    >
      <div className="mx-auto mb-9 max-w-4xl rounded-xl bg-white/65 text-center px-6 py-7">
        <div className="tag feature-count mb-2">
          {hideCount ? (
            "Featured Projects"
          ) : (
            <>
              <Count value={visible.length} /> featured projects
            </>
          )}
        </div>
        <h2 id="project-heading" className="mt-0">
          Before and after
        </h2>
        <p className="text-lg">
          Drag the divider to compare each property before and after repairs.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8">
        {visible.map((project) => (
          <Comparison project={project} key={project.title} />
        ))}
      </div>
      {limit && (
        <div className="text-center mt-9">
          <a className="view-all" href={pageUrl("/projects/")}>
            View all projects <ArrowRight size={22} aria-hidden />
          </a>
        </div>
      )}
    </section>
  );
}
