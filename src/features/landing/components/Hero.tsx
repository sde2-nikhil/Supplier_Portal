import ButtonLink from "@/components/ui/ButtonLink";
import { ArrowRightIcon, GlobeIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import Section from "@/features/landing/components/Section";
import WorkspacePreview from "@/features/landing/components/WorkspacePreview";
import { HERO } from "@/features/landing/constants";
import { type FC } from "react";

const Hero: FC = () => {
  return (
    <Section
      spacing="hero"
      bordered={false}
      containerClassName="grid gap-6 desk:grid-cols-2 desk:items-center desk:gap-12"
      cue="down"
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary-text">
          {HERO.eyebrow}
        </p>

        <h1 className="mt-3 wrap-break-word text-3xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl desk:text-6xl">
          {HERO.headline.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>

        <p className="mt-4 max-w-xl text-base leading-relaxed text-secondary-text sm:text-lg">
          {HERO.description}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to={ROUTES.signup} size="lg" className="w-full sm:w-auto">
            {HERO.primaryCta}
            <ArrowRightIcon className="size-4" />
          </ButtonLink>
          <ButtonLink
            to={ROUTES.login}
            size="lg"
            variant="outline"
            className="w-full sm:w-auto"
          >
            {HERO.secondaryCta}
          </ButtonLink>
        </div>

        <p className="mt-4 flex items-center gap-2 text-sm text-secondary-text">
          <GlobeIcon className="size-4 shrink-0" />
          {HERO.meta}
        </p>
      </div>

      <WorkspacePreview />
    </Section>
  );
};

export default Hero;
