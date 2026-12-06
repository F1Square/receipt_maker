"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { MAX_LOGO_BYTES, validateLogo } from "@/lib/logo";
import { emptySettings, type AppSettings } from "@/lib/types";
import {
  formatIndianPhoneDisplay,
  validateSettings,
} from "@/lib/validation";
import { FormField } from "./FormField";

type SettingsPanelProps = {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSave: (settings: AppSettings) => void;
};

export function SettingsPanel({
  open,
  settings,
  onClose,
  onSave,
}: SettingsPanelProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [error, setError] = useState("");
  const [loadingLogo, setLoadingLogo] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(settings);
      setError("");
    }
  }, [open, settings]);

  if (!open) return null;

  function updateBusiness<K extends keyof AppSettings["business"]>(
    key: K,
    value: AppSettings["business"][K],
  ) {
    setDraft((prev) => ({
      ...prev,
      business: { ...prev.business, [key]: value },
    }));
  }

  function updateBank<K extends keyof AppSettings["bank"]>(
    key: K,
    value: AppSettings["bank"][K],
  ) {
    setDraft((prev) => ({
      ...prev,
      bank: { ...prev.bank, [key]: value },
    }));
  }

  function handleSave() {
    const message = validateSettings(draft);
    if (message) {
      setError(message);
      return;
    }
    try {
      onSave({
        business: {
          ...draft.business,
          contactNo: formatIndianPhoneDisplay(draft.business.contactNo),
          gstin: draft.business.gstin.trim().toUpperCase(),
        },
        bank: {
          ...draft.bank,
          ifscCode: draft.bank.ifscCode.trim().toUpperCase().slice(0, 11),
        },
      });
      onClose();
    } catch {
      setError("Could not save the profile. Browser storage may be full; try a smaller logo.");
    }
  }

  async function uploadLogo(file: File) {
    setError("");
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > MAX_LOGO_BYTES) {
      setError("Choose a PNG or JPG logo up to 1 MB.");
      return;
    }
    setLoadingLogo(true);
    try {
      const bitmap = await createImageBitmap(file);
      try {
        // Normalize to PNG for reliable PDF embedding, retaining transparency.
        const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Image processing unavailable");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const logo = canvas.toDataURL("image/png");
        const message = validateLogo(logo);
        if (message) throw new Error(message);
        updateBusiness("logo", logo);
      } finally {
        bitmap.close();
      }
    } catch {
      setError("Could not read this logo. Try a smaller, valid PNG or JPG image.");
    } finally {
      setLoadingLogo(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(18,36,28,0.45)] p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-[0_30px_80px_rgba(18,36,28,0.28)]"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--line)] bg-[var(--panel)] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              Saved profile
            </p>
            <h2
              id="settings-title"
              className="mt-1 font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]"
            >
              Business & bank details
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              These stay the same on every invoice. Update only when needed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loadingLogo}
            className="rounded-md px-2 py-1 text-lg leading-none text-[var(--muted)] hover:bg-white hover:text-[var(--ink)]"
            aria-label="Close settings"
          >
            ×
          </button>
        </div>

        <div className="space-y-8 px-5 py-6 sm:px-6">
          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Business details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="businessLogo" className="block text-sm font-semibold text-[var(--ink)]">
                  Firm logo (optional)
                </label>
                <input
                  id="businessLogo"
                  type="file"
                  accept="image/png,image/jpeg"
                  disabled={loadingLogo}
                  aria-describedby="logo-hint"
                  className="block w-full text-sm text-[var(--muted)] file:mr-3 file:rounded-lg file:border file:border-[var(--line)] file:bg-white file:px-3 file:py-2 file:text-[var(--ink)]"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void uploadLogo(file);
                  }}
                />
                <p id="logo-hint" className="text-xs text-[var(--muted)]">
                  PNG or JPG, up to 1 MB. Prints on the left of the PDF header.
                </p>
                {loadingLogo && <p role="status" className="text-sm">Preparing logo…</p>}
                {draft.business.logo && (
                  <div className="flex items-center gap-4">
                    <Image src={draft.business.logo} alt="Firm logo preview" width={140} height={80} unoptimized className="h-20 w-36 rounded-lg border border-[var(--line)] bg-white p-2 object-contain" />
                    <button type="button" disabled={loadingLogo} onClick={() => updateBusiness("logo", "")} className="text-sm font-medium text-[var(--accent)]">
                      Remove logo
                    </button>
                  </div>
                )}
              </div>
              <div className="sm:col-span-2">
                <FormField
                  label="Business name"
                  name="businessName"
                  mode="text"
                  value={draft.business.name}
                  onChange={(v) => updateBusiness("name", v)}
                  placeholder="DHARMIK CREATION"
                  hint="Letters only (spaces and & allowed)"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <FormField
                  label="Address"
                  name="businessAddress"
                  mode="address"
                  value={draft.business.address}
                  onChange={(v) => updateBusiness("address", v)}
                  placeholder="Shop / building, area, city, PIN"
                  multiline
                  required
                />
              </div>
              <FormField
                label="Contact no"
                name="businessContact"
                mode="phone"
                value={draft.business.contactNo}
                onChange={(v) => updateBusiness("contactNo", v)}
                placeholder="9876543210 or 919876543210"
                hint="Indian mobile: 10 digits starting with 6–9"
                maxLength={12}
                required
              />
              <FormField
                label="GST / MSME"
                name="businessGstPan"
                mode="registration"
                value={draft.business.gstin}
                onChange={(v) => updateBusiness("gstin", v)}
                placeholder="GSTIN or MSME number"
                hint="Mandatory · no format check"
                maxLength={30}
                required
              />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Bank details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Bank name"
                name="bankName"
                mode="text"
                value={draft.bank.bankName}
                onChange={(v) => updateBank("bankName", v)}
                placeholder="CANARA Bank"
                required
              />
              <FormField
                label="Account holder name"
                name="accountHolderName"
                mode="text"
                value={draft.bank.accountHolderName}
                onChange={(v) => updateBank("accountHolderName", v)}
                placeholder="Same as business / proprietor"
                required
              />
              <FormField
                label="Account no"
                name="accountNo"
                mode="digits"
                value={draft.bank.accountNo}
                onChange={(v) => updateBank("accountNo", v)}
                hint="Digits only"
                maxLength={18}
                required
              />
              <FormField
                label="IFSC code"
                name="ifscCode"
                mode="ifsc"
                value={draft.bank.ifscCode}
                onChange={(v) => updateBank("ifscCode", v)}
                placeholder="CNRB0007376"
                hint="4 letters + 0 + 6 branch chars (e.g. CNRB0007376)"
                maxLength={11}
                required
              />
            </div>
          </section>

          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
        </div>

        <div className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-[var(--line)] bg-[var(--panel)] px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => setDraft(emptySettings())}
            disabled={loadingLogo}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
          >
            Clear fields
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={loadingLogo}
            className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loadingLogo}
            className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-deep)]"
          >
            Save profile
          </button>
        </div>
      </div>
    </div>
  );
}
