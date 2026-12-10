import DemoVideo from "@/features/landing/components/DemoVideo";
import Hero from "@/features/landing/components/Hero";
import HowItWorks from "@/features/landing/components/HowItWorks";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import { type FC } from "react";

const PublicLanding: FC = () => {
  useScrollToHash();

  return (
    <>
      <title>ARB Supplier Portal · Partner with ARB Accessories</title>
      <meta
        name="description"
        content="Connect with ARB Accessories. Share your catalogue, respond to opportunities and manage your orders in one place."
      />
      <Hero />
      <DemoVideo />
      <HowItWorks />
    </>
  );
};

export default PublicLanding;
