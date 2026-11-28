export type AccountTransactionType =
  "purchase_invoice" | "payment" | "debit_note";

export interface AccountCompany {
  id: string;
  name: string;
  openingBalance: number;
}

export interface AccountTransaction {
  id: string;
  companyId: string;
  date: string | null;
  type: AccountTransactionType;
  description: string;
  reference: string;
  debit: number | null;
  credit: number | null;
}

export interface AccountStatementData {
  companies: AccountCompany[];
  currencies: string[];
  defaultCompanyId: string;
  defaultCurrency: string;
  transactions: AccountTransaction[];
}

export interface StatementRow extends AccountTransaction {
  runningPayable: number;
}
