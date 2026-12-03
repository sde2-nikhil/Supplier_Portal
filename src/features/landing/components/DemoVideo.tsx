import MediaPlayer from "@/components/ui/MediaPlayer";
import { DEMO_VIDEO } from "@/features/landing/constants";
import poster from "@/assets/images/demo-poster.png";
import { type FC } from "react";
import Section from "@/features/landing/components/Section";
import SectionHeader from "@/features/landing/components/SectionHeader";

const DemoVideo: FC = () => {
  return (
    <Section id="product-demo" aria-labelledby="demo-heading" cue="down">
      <SectionHeader
        id="demo-heading"
        eyebrow="See how it works"
        title="Everything your business needs, in one place."
        description={DEMO_VIDEO.description}
      />

      <MediaPlayer
        src={DEMO_VIDEO.src}
        title={DEMO_VIDEO.title}
        type="auto"
        poster={poster}
      />
    </Section>
  );
};

export default DemoVideo;
