/** Money rules for the admin's invoices and reports. */
export type Invoice = {
  amount?: number | string | null;
  tax_percent?: number | string | null;
  status?: string | null;
  due_date?: string | null;
  paid_date?: string | null;
  issue_date?: string | null;
};

export const money = (n: number) => `${Math.round(n).toLocaleString("en-US")} AMD`;

export const invoiceTotal = (i: Invoice) => {
  const amount = Number(i.amount) || 0;
  return amount + (amount * (Number(i.tax_percent) || 0)) / 100;
};

export const isOverdue = (i: Invoice, today = new Date().toISOString().slice(0, 10)) =>
  i.status === "unpaid" && !!i.due_date && i.due_date < today;

/** Paid invoice totals per month ("2026-12"), by paid date, else issue date. */
export const monthlyIncome = (list: Invoice[]) => {
  const out: Record<string, number> = {};
  for (const i of list) {
    if (i.status !== "paid") continue;
    const month = (i.paid_date || i.issue_date || "").slice(0, 7);
    if (month) out[month] = (out[month] ?? 0) + invoiceTotal(i);
  }
  return out;
};
