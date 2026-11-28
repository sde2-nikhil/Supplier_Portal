import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { type FC } from "react";

interface DashboardErrorProps {
  message: string;
  onRetry: () => void;
}

const DashboardError: FC<DashboardErrorProps> = ({ message, onRetry }) => {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl border border-border bg-surface p-6 text-center">
      <Alert>{message}</Alert>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
};

export default DashboardError;
