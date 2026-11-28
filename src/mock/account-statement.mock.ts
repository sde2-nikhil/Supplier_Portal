import type { AccountStatementData } from "@/features/account-statement/types";

export const ACCOUNT_STATEMENT_MOCK: AccountStatementData = {
  companies: [
    {
      id: "arb-accessories",
      name: "ARB Accessories Pvt Ltd",
      openingBalance: 900,
    },
  ],
  currencies: ["USD"],
  defaultCompanyId: "arb-accessories",
  defaultCurrency: "USD",
  transactions: [
    {
      id: "PI-2026-0412",
      companyId: "arb-accessories",
      date: "2026-11-03",
      type: "purchase_invoice",
      description: "VE/26-27/102",
      reference: "PI-2026-0412",
      debit: null,
      credit: 3840,
    },
    {
      id: "PAY-2026-0215",
      companyId: "arb-accessories",
      date: "2026-11-05",
      type: "payment",
      description: "Payment allocated to VE/26-27/102",
      reference: "PAY-2026-0215",
      debit: 1800,
      credit: null,
    },
    {
      id: "PI-2026-0417",
      companyId: "arb-accessories",
      date: "2026-11-06",
      type: "purchase_invoice",
      description: "Earlier delivery invoice",
      reference: "PI-2026-0417",
      debit: null,
      credit: 1920,
    },
    {
      id: "DN-2026-0014",
      companyId: "arb-accessories",
      date: "2026-11-08",
      type: "debit_note",
      description: "Approved quality adjustment",
      reference: "DN-2026-0014",
      debit: 60,
      credit: null,
    },
  ],
};
