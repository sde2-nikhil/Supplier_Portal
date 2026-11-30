import Spinner from "@/components/ui/Spinner";
import { useEffect, useState, type FC } from "react";

interface PageLoaderProps {
  label?: string;
  delay?: number;
}

const PageLoader: FC<PageLoaderProps> = ({
  label = "Loading…",
  delay = 200,
}) => {
  const [visible, setVisible] = useState(delay === 0);

  useEffect(() => {
    if (delay === 0) return;
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh items-center justify-center bg-background text-secondary-text"
    >
      {visible && <Spinner className="size-6" />}
      <span className="sr-only">{label}</span>
    </div>
  );
};

export default PageLoader;
