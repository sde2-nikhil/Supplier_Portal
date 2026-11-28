import { HOW_IT_WORKS } from "@/constants/landing";
import { type FC } from "react";

const HowItWorks: FC = () => {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="scroll-mt-20 border-t border-border"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 desk:px-10 desk:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary-text">
          {HOW_IT_WORKS.eyebrow}
        </p>
        <h2
          id="how-heading"
          className="mt-3 max-w-2xl text-2xl font-bold tracking-tight text-foreground sm:text-3xl desk:text-4xl"
        >
          {HOW_IT_WORKS.title}
        </h2>

        {/* Phones: stacked. Tablet and desktop: three columns, all with descriptions */}
        <ol className="mt-8 grid gap-8 md:mt-10 md:grid-cols-3 md:gap-x-8 desk:gap-x-12">
          {HOW_IT_WORKS.steps.map((step) => (
            <li key={step.id}>
              <span className="block border-b border-border pb-4 text-xs font-medium tabular-nums text-secondary-text">
                {step.id}
              </span>
              <h3 className="mt-5 text-base font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-text">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
