import type { AccountStatementData } from "@/features/account-statement/types";
import { ACCOUNT_STATEMENT_MOCK } from "@/mock/account-statement.mock";

function mockResolve(signal?: AbortSignal): Promise<AccountStatementData> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(ACCOUNT_STATEMENT_MOCK);
    }, 700);

    const onAbort = () => {
      window.clearTimeout(timer);
      reject(signal?.reason);
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export const accountStatementService = {
  /** Replace the mock with the account statement API when it is available. */
  getStatement(signal?: AbortSignal): Promise<AccountStatementData> {
    return mockResolve(signal);
  },
};
