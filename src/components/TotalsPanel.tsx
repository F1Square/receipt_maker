import { formatInr } from "@/lib/calculations";
import type { InvoiceTotals } from "@/lib/types";
import { validateFinalAmount } from "@/lib/validation";
import { FormField } from "./FormField";

export function TotalsPanel({
  totals,
  finalAmount,
  onFinalAmountChange,
}: {
  totals: InvoiceTotals;
  finalAmount: string;
  onFinalAmountChange: (value: string) => void;
}) {
  return (
    <aside className="totals-panel sticky top-6 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--panel)] shadow-[0_18px_40px_rgba(20,40,30,0.08)]">
      <div className="border-b border-[var(--line)] px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Invoice totals
        </p>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          Subtotal calculated from invoice lines
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
        <span className="text-[var(--ink-soft)]">Sub Total</span>
        <span className="font-medium tabular-nums text-[var(--ink)]">
          {formatInr(totals.subTotal)}
        </span>
      </div>
      <div className="border-t border-[var(--line)] px-5 py-4">
        <FormField
          label="Final Amount (₹)"
          name="finalAmount"
          mode="decimal"
          value={finalAmount}
          onChange={onFinalAmountChange}
          placeholder={totals.subTotal.toFixed(2)}
          hint="Enter a final amount, or leave blank to use the subtotal."
          error={validateFinalAmount(finalAmount) || undefined}
        />
      </div>
      <div className="flex items-center justify-between gap-4 bg-[var(--accent)] px-5 py-4 text-white">
        <span className="text-sm font-semibold">Final Amount</span>
        <span className="text-lg font-semibold tabular-nums">
          {formatInr(totals.finalAmount)}
        </span>
      </div>
    </aside>
  );
}
