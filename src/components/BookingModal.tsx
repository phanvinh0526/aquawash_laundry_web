import { useEffect, useMemo, useState } from "react";
import { X, ChevronLeft, Loader2, CheckCircle2, Sparkles } from "lucide-react";
import { MelbourneAddressInput } from "./MelbourneAddressInput";

const CUSTOMER_TYPES = [
  "Residential",
  "NDIS",
  "Business",
  "Commercial",
  "Holiday Rental",
  "Other",
] as const;

const TIME_SLOTS = [
  "Morning (8am - 12pm)",
  "Afternoon (12pm - 5pm)",
  "Evening (5pm - 8pm)",
] as const;

const FREQUENCIES = ["Weekly", "Fortnightly", "Monthly"] as const;

const SERVICES = ["Washing & Ironing", "Washing", "Ironing"] as const;

type FormState = {
  customerType: (typeof CUSTOMER_TYPES)[number];
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pickupAddress: string;
  pickupDate: string;
  pickupTimeSlot: (typeof TIME_SLOTS)[number] | "";
  services: (typeof SERVICES)[number][];
  recurring: boolean;
  recurringFrequency: (typeof FREQUENCIES)[number];
  specialInstructions: string;
  deliveryInstructions: string;
  acceptedTerms: boolean;
};

const initial: FormState = {
  customerType: "Residential",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  pickupAddress: "",
  pickupDate: "",
  pickupTimeSlot: "",
  services: [],
  recurring: false,
  recurringFrequency: "Weekly",
  specialInstructions: "",
  deliveryInstructions: "",
  acceptedTerms: false,
};

const today = () => new Date().toISOString().slice(0, 10);

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Props {
  open: boolean;
  onClose: () => void;
}

function ModalBubbles() {
  const drifters = [
    { cls: "left-[8%] top-8 h-20 w-20 bg-aqua/20 blur-xl animate-float", delay: "0s" },
    { cls: "right-[12%] top-16 h-16 w-16 bg-primary/15 blur-lg animate-float-slow", delay: "1s" },
    { cls: "left-[60%] bottom-12 h-12 w-12 bg-sky-soft/60 animate-pop", delay: "0.5s" },
    { cls: "right-[20%] bottom-20 h-10 w-10 bg-aqua/25 blur-md animate-float-slow", delay: "2s" },
    { cls: "left-[35%] top-24 h-8 w-8 border border-aqua/40 animate-pop-slow", delay: "1.5s" },
    { cls: "right-[45%] top-6 h-14 w-14 bg-primary/12 blur-lg animate-wobble", delay: "0s" },
    { cls: "left-[75%] top-20 h-6 w-6 bg-aqua/30 animate-wobble-slow", delay: "3s" },
    { cls: "right-[5%] bottom-8 h-16 w-16 bg-sky-soft/30 blur-xl animate-wobble", delay: "1s" },
    { cls: "left-[20%] bottom-32 h-5 w-5 border border-primary/35 animate-pop", delay: "2.5s" },
    { cls: "right-[65%] top-32 h-9 w-9 bg-aqua/25 animate-float", delay: "0s" },
    { cls: "left-[50%] top-4 h-16 w-16 bg-primary/10 blur-2xl animate-wobble-slow", delay: "4s" },
    { cls: "right-[30%] bottom-4 h-7 w-7 bg-sky-soft/55 animate-pop-slow", delay: "1.5s" },
  ];
  const risers = [
    { cls: "left-[15%] bottom-0 h-5 w-5 bg-aqua/35 animate-rise-fast", delay: "0s" },
    { cls: "left-[40%] bottom-0 h-4 w-4 bg-primary/30 animate-rise", delay: "2s" },
    { cls: "left-[70%] bottom-0 h-6 w-6 bg-sky-soft/50 animate-rise-slow", delay: "4s" },
    { cls: "left-[85%] bottom-0 h-3 w-3 bg-aqua/45 animate-rise-fast", delay: "1s" },
    { cls: "left-[28%] bottom-0 h-4 w-4 border border-aqua/40 animate-zigzag", delay: "3s" },
    { cls: "left-[55%] bottom-0 h-5 w-5 bg-primary/25 animate-zigzag-slow", delay: "5s" },
    { cls: "left-[8%] bottom-0 h-3 w-3 bg-sky-soft/60 animate-rise", delay: "6s" },
    { cls: "left-[92%] bottom-0 h-4 w-4 bg-aqua/40 animate-rise-fast", delay: "2.5s" },
  ];
  const sinkers = [
    { cls: "left-[22%] top-0 h-4 w-4 bg-aqua/30 animate-sink", delay: "0s" },
    { cls: "left-[48%] top-0 h-5 w-5 bg-primary/20 animate-sink-slow", delay: "3s" },
    { cls: "left-[78%] top-0 h-3 w-3 bg-sky-soft/45 animate-sink", delay: "6s" },
    { cls: "left-[62%] top-0 h-6 w-6 bg-aqua/25 blur-sm animate-sink-slow", delay: "1.5s" },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {drifters.map((b, i) => (
        <div
          key={`d${i}`}
          className={`absolute rounded-full ${b.cls}`}
          style={{ animationDelay: b.delay }}
        />
      ))}
      {risers.map((b, i) => (
        <div
          key={`r${i}`}
          className={`absolute rounded-full ${b.cls}`}
          style={{ animationDelay: b.delay }}
        />
      ))}
      {sinkers.map((b, i) => (
        <div
          key={`s${i}`}
          className={`absolute rounded-full ${b.cls}`}
          style={{ animationDelay: b.delay }}
        />
      ))}
    </div>
  );
}

export function BookingModal({ open, onClose }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      // reset after close animation
      const t = setTimeout(() => {
        setStep(1);
        setForm(initial);
        setErrors({});
        setSuccess(false);
        setSubmitError(null);
        setSubmitting(false);
      }, 250);
      return () => clearTimeout(t);
    }
  }, [open]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const step1Valid = useMemo(() => {
    return (
      form.firstName.trim() &&
      form.lastName.trim() &&
      (form.email.trim() === "" || emailRe.test(form.email.trim())) &&
      form.phone.trim().length >= 5 &&
      form.pickupAddress.trim().length >= 3 &&
      form.pickupDate &&
      form.pickupDate >= today() &&
      form.pickupTimeSlot
    );
  }, [form]);

  const step2Valid = step1Valid && form.acceptedTerms;

  const validateStep1 = () => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.firstName.trim()) e.firstName = "Required";
    if (!form.lastName.trim()) e.lastName = "Required";
    if (form.email.trim() && !emailRe.test(form.email.trim())) e.email = "Enter a valid email";
    if (form.phone.trim().length < 5) e.phone = "Enter a valid phone";
    if (form.pickupAddress.trim().length < 3) e.pickupAddress = "Required";
    if (!form.pickupDate || form.pickupDate < today()) e.pickupDate = "Pick a future date";
    if (!form.pickupTimeSlot) e.pickupTimeSlot = "Choose a time slot";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (validateStep1()) setStep(2);
  };

  const submit = async () => {
    if (!form.acceptedTerms) {
      setErrors((e) => ({ ...e, acceptedTerms: "You must accept the terms" }));
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const servicesPrefix =
        form.services.length > 0 ? `Services requested: ${form.services.join(", ")}` : "";
      const combinedInstructions = [servicesPrefix, form.specialInstructions.trim()]
        .filter(Boolean)
        .join("\n");
      const res = await fetch("/api/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerType: form.customerType,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim() || undefined,
          phone: form.phone.trim(),
          pickupAddress: form.pickupAddress.trim(),
          pickupDate: form.pickupDate,
          pickupTimeSlot: form.pickupTimeSlot,
          recurring: form.recurring,
          recurringFrequency: form.recurring ? form.recurringFrequency : null,
          specialInstructions: combinedInstructions || null,
          deliveryInstructions: form.deliveryInstructions.trim() || null,
          acceptedTerms: true,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Submission failed");
      }
      setSuccess(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-title"
      className="fixed inset-0 z-[100] flex items-stretch justify-center overflow-y-auto bg-black/60 backdrop-blur-sm sm:items-center sm:p-6 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="relative flex w-full max-w-2xl flex-col bg-card shadow-glow sm:my-8 sm:max-h-[90vh] sm:rounded-3xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        <ModalBubbles />

        {/* Header */}
        <div className="relative flex items-center justify-between border-b border-border bg-gradient-hero px-6 py-5">
          <div>
            <h2 id="booking-title" className="text-xl font-bold text-deep-blue">
              {success ? "Booking Confirmed" : "Book Your Pickup"}
            </h2>
            {!success && (
              <p className="mt-1 text-xs font-medium text-aqua">
                Step {step} of 2 — {step === 1 ? "Customer Details" : "Confirm Booking"}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-card/80 text-deep-blue transition-colors hover:bg-card disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress */}
        {!success && (
          <div className="relative px-6 pt-4">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-sky-soft/60">
              <div
                className="h-full bg-gradient-to-r from-primary to-aqua transition-all duration-300"
                style={{ width: step === 1 ? "50%" : "100%" }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="relative flex-1 overflow-y-auto px-6 py-6">
          {success ? (
            <SuccessView form={form} onClose={onClose} />
          ) : step === 1 ? (
            <Step1 form={form} errors={errors} set={set} />
          ) : (
            <Step2 form={form} errors={errors} set={set} submitError={submitError} />
          )}
        </div>

        {/* Footer */}
        {!success && (
          <div className="relative flex items-center justify-between gap-3 border-t border-border bg-card px-6 py-4">
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={submitting}
                className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold text-deep-blue hover:bg-sky-soft/50 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground hover:text-deep-blue"
              >
                Cancel
              </button>
            )}

            {step === 1 ? (
              <button
                type="button"
                onClick={next}
                disabled={!step1Valid}
                className="shiny rounded-full shiny-btn px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={!step2Valid || submitting}
                className="shiny inline-flex items-center gap-2 rounded-full shiny-btn px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </>
                ) : (
                  "Confirm Booking"
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Step 1 ----------

function Step1({
  form,
  errors,
  set,
}: {
  form: FormState;
  errors: Partial<Record<keyof FormState, string>>;
  set: <K extends keyof FormState>(k: K, v: FormState[K]) => void;
}) {
  return (
    <div className="space-y-5">
      <Field label="Customer Type">
        <select
          value={form.customerType}
          onChange={(e) => set("customerType", e.target.value as FormState["customerType"])}
          className={inputClass}
        >
          {CUSTOMER_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First Name" error={errors.firstName} required>
          <input
            type="text"
            value={form.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            className={inputClass}
            maxLength={100}
          />
        </Field>
        <Field label="Last Name" error={errors.lastName} required>
          <input
            type="text"
            value={form.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            className={inputClass}
            maxLength={100}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email (optional)" error={errors.email}>
          <input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            className={inputClass}
            maxLength={255}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Phone Number" error={errors.phone} required>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            className={inputClass}
            maxLength={40}
          />
        </Field>
      </div>

      <Field label="Pickup Address" error={errors.pickupAddress} required>
        <MelbourneAddressInput
          value={form.pickupAddress}
          onChange={(v) => set("pickupAddress", v)}
          className={inputClass}
          placeholder="Start typing a Melbourne address…"
          maxLength={500}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pickup Date" error={errors.pickupDate} required>
          <input
            type="date"
            value={form.pickupDate}
            min={today()}
            onChange={(e) => set("pickupDate", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Time Slot" error={errors.pickupTimeSlot} required>
          <select
            value={form.pickupTimeSlot}
            onChange={(e) => set("pickupTimeSlot", e.target.value as FormState["pickupTimeSlot"])}
            className={inputClass}
          >
            <option value="">Select a time</option>
            {TIME_SLOTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </div>
  );
}

// ---------- Step 2 ----------

function Step2({
  form,
  errors,
  set,
  submitError,
}: {
  form: FormState;
  errors: Partial<Record<keyof FormState, string>>;
  set: <K extends keyof FormState>(k: K, v: FormState[K]) => void;
  submitError: string | null;
}) {
  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="rounded-2xl border border-border bg-sky-soft/30 p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-aqua">Your details</h3>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <SummaryRow label="Type" value={form.customerType} />
          <SummaryRow label="Name" value={`${form.firstName} ${form.lastName}`} />
          <SummaryRow label="Email" value={form.email} />
          <SummaryRow label="Phone" value={form.phone} />
          <SummaryRow label="Pickup Address" value={form.pickupAddress} full />
          <SummaryRow label="Date" value={form.pickupDate} />
          <SummaryRow label="Time" value={form.pickupTimeSlot || "—"} />
        </dl>
      </div>

      {/* Services */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="text-sm font-semibold text-deep-blue">Services required</div>
        <div className="text-xs text-muted-foreground">
          Choose one or more services for this pickup.
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          {SERVICES.map((s) => {
            const checked = form.services.includes(s);
            return (
              <label
                key={s}
                className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  checked
                    ? "border-primary bg-primary/10 text-deep-blue"
                    : "border-border bg-background text-muted-foreground hover:bg-sky-soft/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...form.services, s]
                      : form.services.filter((x) => x !== s);
                    set("services", next);
                  }}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
                {s}
              </label>
            );
          })}
        </div>
      </div>

      {/* Recurring */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <label className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-deep-blue">Recurring booking</div>
            <div className="text-xs text-muted-foreground">Schedule this pickup on repeat.</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.recurring}
            onClick={() => set("recurring", !form.recurring)}
            className={`relative h-6 w-11 rounded-full transition-colors ${form.recurring ? "bg-primary" : "bg-muted"}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                form.recurring ? "translate-x-5" : "translate-x-0.5"
              }`}
              style={{ left: 0 }}
            />
          </button>
        </label>
        {form.recurring && (
          <div className="mt-3 flex flex-wrap gap-2">
            {FREQUENCIES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => set("recurringFrequency", f)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  form.recurringFrequency === f
                    ? "bg-primary text-primary-foreground"
                    : "bg-sky-soft/60 text-deep-blue hover:bg-sky-soft"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      <Field label="Special Instructions">
        <textarea
          value={form.specialInstructions}
          onChange={(e) => set("specialInstructions", e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="Anything we should know about your laundry?"
          className={`${inputClass} resize-none`}
        />
      </Field>

      <Field label="Delivery Instructions">
        <textarea
          value={form.deliveryInstructions}
          onChange={(e) => set("deliveryInstructions", e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="Where should we leave your delivery?"
          className={`${inputClass} resize-none`}
        />
      </Field>

      {/* Terms */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={form.acceptedTerms}
            onChange={(e) => set("acceptedTerms", e.target.checked)}
            className="mt-1 h-4 w-4 cursor-pointer accent-primary"
          />
          <div>
            <div className="text-sm font-semibold text-deep-blue">
              I accept the Terms & Conditions <span className="text-destructive">*</span>
            </div>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-muted-foreground">
              <li>
                Please provide any fabric-care, collection, or return instructions with your
                request.
              </li>
              <li>
                AquaWash Kensington will confirm service availability, timing, and your quote before
                the booking is accepted.
              </li>
              <li>
                Any applicable payment arrangements are confirmed directly with AquaWash Kensington.
              </li>
              <li>
                Contact AquaWash Kensington as soon as possible if your requested booking details
                change.
              </li>
            </ul>
          </div>
        </label>
        {errors.acceptedTerms && (
          <p className="mt-2 text-xs font-medium text-destructive">{errors.acceptedTerms}</p>
        )}
      </div>

      {submitError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {submitError}
        </div>
      )}
    </div>
  );
}

// ---------- Success ----------

function SuccessView({ form, onClose }: { form: FormState; onClose: () => void }) {
  return (
    <div className="flex flex-col items-center py-6 text-center">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-full shiny-icon-primary">
          <CheckCircle2 className="h-10 w-10 text-primary-foreground" />
        </div>
      </div>
      <h3 className="mt-6 text-2xl font-bold text-deep-blue">Booking Confirmed!</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Thanks <strong className="text-deep-blue">{form.firstName}</strong> — we've received your
        booking and sent the details to our team. We'll be in touch on{" "}
        <strong className="text-deep-blue">{form.phone}</strong>.
      </p>
      <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-sky-soft/60 px-4 py-1.5 text-xs font-semibold text-deep-blue">
        <Sparkles className="h-3.5 w-3.5 text-aqua" />
        Pickup scheduled for {form.pickupDate} · {form.pickupTimeSlot}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="shiny mt-8 rounded-full shiny-btn px-7 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105"
      >
        Back to Home
      </button>
    </div>
  );
}

// ---------- Helpers ----------

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-deep-blue shadow-sm transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

function Field({
  label,
  children,
  error,
  required,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-deep-blue">
        {label} {required && <span className="text-destructive">*</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-destructive">{error}</span>}
    </label>
  );
}

function SummaryRow({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold text-deep-blue">{value}</dd>
    </div>
  );
}
