import Section from "@/features/landing/components/Section";
import SectionHeader from "@/features/landing/components/SectionHeader";
import { HOW_IT_WORKS } from "@/features/landing/constants";
import { type FC } from "react";

const HowItWorks: FC = () => {
  return (
    <Section id="how-it-works" aria-labelledby="how-heading" cue={true}>
      <SectionHeader
        id="how-heading"
        eyebrow={HOW_IT_WORKS.eyebrow}
        title={HOW_IT_WORKS.title}
      />

      <ol className="grid gap-6 md:grid-cols-3 md:gap-x-8 desk:gap-x-12">
        {HOW_IT_WORKS.steps.map((step) => (
          <li key={step.id}>
            <span className="block border-b border-border pb-3 text-xs font-medium tabular-nums text-secondary-text">
              {step.id}
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              {step.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-secondary-text">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
};

export default HowItWorks;
