import { asset } from "../config/site";
import { useState } from "react";

const brands = [
  ["da-vinci-2", "DaVinci Roofscapes"],
  ["owens-with-panther-240", "Owens Corning"],
  ["malarkey-2", "Malarkey Roofing Products"],
  ["james", "James Hardie"],
  ["gaf-certified-2-240", "GAF"],
  ["firestone", "Firestone Building Products"],
];

export function LogoMarquee() {
  const [paused, setPaused] = useState(false);
  return (
    <section className="brand-strip" aria-labelledby="brands-heading">
      <div className="relative flex justify-center items-center mb-3 min-h-11 px-12">
        <h2 id="brands-heading" className="tag text-center my-0">
          Industry Partners &amp; Trusted brands
        </h2>
      </div>
      <div className="brand-window relative">
        <button
          type="button"
          className="absolute inset-0 z-10 w-full motion-reduce:hidden focus-visible:outline-offset-[-4px]"
          aria-label={paused ? "Play logo animation" : "Pause logo animation"}
          onClick={() => setPaused(!paused)}
        />
        <div
          className="brand-track"
          style={{ animationPlayState: paused ? "paused" : "running" }}
        >
          {[0, 1, 2, 3].map((copy) => (
            <div className="brand-set" key={copy} aria-hidden={copy !== 0}>
              {brands.map(([file, name]) => (
                <img
                  key={file}
                  src={asset("/brands/" + file + ".avif")}
                  alt={copy ? "" : name}
                  decoding="async"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
