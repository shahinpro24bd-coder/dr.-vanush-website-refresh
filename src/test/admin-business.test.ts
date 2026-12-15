import { describe, expect, it } from "vitest";
import { invoiceTotal, isOverdue, monthlyIncome } from "@/lib/admin-business";

describe("admin invoices", () => {
  it("adds the tax percentage to the amount", () => {
    expect(invoiceTotal({ amount: 1000, tax_percent: 20 })).toBe(1200);
    expect(invoiceTotal({ amount: "500", tax_percent: null })).toBe(500);
  });

  it("is overdue only when unpaid and past the due date", () => {
    expect(isOverdue({ status: "unpaid", due_date: "2026-12-01" }, "2026-12-15")).toBe(true);
    expect(isOverdue({ status: "unpaid", due_date: "2026-12-15" }, "2026-12-15")).toBe(false);
    expect(isOverdue({ status: "paid", due_date: "2026-12-01" }, "2026-12-15")).toBe(false);
  });

  it("sums only paid invoices per month", () => {
    expect(
      monthlyIncome([
        { amount: 100, status: "paid", paid_date: "2026-12-03" },
        { amount: 50, tax_percent: 20, status: "paid", issue_date: "2026-12-20" },
        { amount: 999, status: "unpaid", issue_date: "2026-12-01" },
      ]),
    ).toEqual({ "2026-12": 160 });
  });
});
