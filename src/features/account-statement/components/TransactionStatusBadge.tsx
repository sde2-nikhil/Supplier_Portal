import Badge from "@/components/ui/Badge";
import type { TransactionStatus } from "@/features/account-statement/types";
import { transactionStatusMeta } from "@/features/account-statement/utils";
import { type FC } from "react";

interface TransactionStatusBadgeProps {
  status: TransactionStatus;
  className?: string;
}

const TransactionStatusBadge: FC<TransactionStatusBadgeProps> = ({
  status,
  className,
}) => {
  const meta = transactionStatusMeta(status);
  return (
    <Badge tone={meta.tone} dot className={className}>
      {meta.label}
    </Badge>
  );
};

export default TransactionStatusBadge;
