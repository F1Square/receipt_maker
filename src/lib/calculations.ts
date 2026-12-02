import type { GoodsLine, InvoiceTotals } from "./types";

/** Round to 2 decimal places using cents to avoid float drift. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function lineAmount(qty: number, rate: number): number {
  return round2((Number(qty) || 0) * (Number(rate) || 0));
}

function toNumber(value: string | number): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function computeTotals(goods: GoodsLine[], finalAmountOverride = ""): InvoiceTotals {
  const lineAmounts = goods.map((g) =>
    lineAmount(toNumber(g.qty), toNumber(g.rate)),
  );
  const subTotal = round2(lineAmounts.reduce((sum, amount) => sum + amount, 0));
  const finalAmount = finalAmountOverride.trim() === ""
    ? subTotal
    : round2(toNumber(finalAmountOverride));

  return {
    subTotal,
    finalAmount,
    lineAmounts,
  };
}

export function formatInr(value: number, symbol: "rupee" | "rs" = "rupee"): string {
  const absolute = Math.abs(value);
  const formatted = absolute.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const prefix = symbol === "rs" ? "Rs." : "₹";
  if (value < 0) return `-${prefix} ${formatted}`;
  return `${prefix} ${formatted}`;
}

export function formatQty(value: number | string): string {
  const n = toNumber(value);
  if (!n) return "";
  if (Number.isInteger(n)) return String(n);
  return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function formatRate(value: number | string): string {
  const n = toNumber(value);
  if (!n) return "";
  if (Number.isInteger(n)) return String(n);
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatAmount(value: number): string {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Convert HTML date (YYYY-MM-DD) to demo style DD-MM-YYYY. */
export function formatInvoiceDate(value: string, empty = "—"): string {
  if (!value) return empty;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const [, year, month, day] = match;
  return `${day}-${month}-${year}`;
}
