import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookingModal } from "@/components/BookingModal";
import aquaWashIcon from "@/assets/aquawash-kensington-icon.png?url";
import aquaWashLogo from "@/assets/aquawash-kensington-logo.svg?url";
import { calcGroups, formatPrice, getPriceByKey } from "@/lib/service-pricing";
import {
  Shirt,
  Wind,
  Sparkles,
  Calendar,
  Truck,
  WashingMachine,
  PackageCheck,
  Leaf,
  Clock,
  MapPin,
  Phone,
  Mail,
  BadgeCheck,
  Wallet,
  Star,
  ChevronDown,
  Plus,
  Minus,
  Calculator,
  Menu,
  X,
  Play,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "AquaWash Kensington | Fresh. Reliable. Professional." },
      {
        name: "description",
        content: "AquaWash Kensington provides professional laundry care from Kensington, Victoria.",
      },
    ],
  }),
});

function Bubbles() {
  const drifters = [
    { cls: "left-[6%] top-6 h-32 w-32 bg-aqua/25 blur-2xl animate-float", delay: "0s" },
    { cls: "right-[10%] top-20 h-24 w-24 bg-primary/20 blur-xl animate-float-slow", delay: "1s" },
    { cls: "left-[42%] top-36 h-16 w-16 bg-sky-soft/80 animate-pop", delay: "0.5s" },
    { cls: "right-[28%] bottom-10 h-20 w-20 bg-aqua/30 blur-md animate-float-slow", delay: "2s" },
    { cls: "left-[22%] bottom-16 h-10 w-10 border-2 border-primary/40 animate-pop", delay: "1.5s" },
    { cls: "right-[42%] top-56 h-6 w-6 border-2 border-aqua/50 animate-float", delay: "0s" },
    { cls: "left-[65%] top-12 h-14 w-14 bg-aqua/20 blur-lg animate-wobble", delay: "3s" },
    { cls: "right-[5%] top-44 h-28 w-28 bg-primary/15 blur-2xl animate-wobble-slow", delay: "1s" },
    { cls: "left-[35%] bottom-24 h-8 w-8 border border-aqua/45 animate-pop-slow", delay: "2.5s" },
    { cls: "right-[55%] top-28 h-12 w-12 bg-sky-soft/70 animate-wobble-slow", delay: "0s" },
    { cls: "left-[78%] bottom-32 h-16 w-16 bg-aqua/25 blur-md animate-float", delay: "4s" },
    { cls: "right-[35%] bottom-6 h-5 w-5 border-2 border-primary/35 animate-pop", delay: "1s" },
    { cls: "left-[8%] top-52 h-20 w-20 bg-primary/18 blur-xl animate-wobble", delay: "2s" },
    { cls: "right-[68%] top-8 h-9 w-9 bg-aqua/35 animate-pop-slow", delay: "0.5s" },
    { cls: "left-[50%] top-64 h-7 w-7 border border-sky-soft animate-float-slow", delay: "3.5s" },
    { cls: "right-[15%] bottom-28 h-16 w-16 bg-sky-soft/50 blur-sm animate-wobble", delay: "1.5s" },
    { cls: "left-[2%] top-32 h-11 w-11 bg-aqua/30 animate-wobble", delay: "5s" },
    { cls: "right-[78%] top-40 h-12 w-12 bg-primary/22 blur-lg animate-float", delay: "2s" },
    { cls: "left-[58%] bottom-8 h-9 w-9 border border-aqua/40 animate-pop-slow", delay: "0s" },
    {
      cls: "right-[2%] bottom-40 h-24 w-24 bg-sky-soft/35 blur-xl animate-wobble-slow",
      delay: "4s",
    },
    { cls: "left-[48%] top-16 h-5 w-5 bg-aqua/50 animate-pop", delay: "1s" },
    { cls: "right-[48%] bottom-48 h-12 w-12 bg-primary/20 blur-md animate-float", delay: "3s" },
    { cls: "left-[14%] bottom-40 h-6 w-6 border-2 border-sky-soft/80 animate-wobble", delay: "2s" },
    { cls: "right-[88%] top-72 h-10 w-10 bg-aqua/28 animate-float-slow", delay: "0.5s" },
    { cls: "left-[92%] top-48 h-8 w-8 border border-primary/30 animate-pop", delay: "6s" },
    { cls: "right-[22%] top-4 h-36 w-36 bg-aqua/12 blur-3xl animate-wobble-slow", delay: "0s" },
    { cls: "left-[28%] top-72 h-4 w-4 bg-sky-soft/90 animate-pop-slow", delay: "2.5s" },
    { cls: "right-[62%] bottom-20 h-14 w-14 bg-primary/16 blur-lg animate-float", delay: "4.5s" },
  ];
  const risers = [
    { cls: "left-[12%] bottom-0 h-8 w-8 bg-aqua/40 animate-rise", delay: "0s" },
    { cls: "left-[30%] bottom-0 h-5 w-5 bg-primary/30 animate-rise-slow", delay: "2s" },
    { cls: "left-[55%] bottom-0 h-10 w-10 bg-sky-soft/60 animate-rise", delay: "4s" },
    { cls: "left-[72%] bottom-0 h-6 w-6 bg-aqua/35 animate-rise-slow", delay: "1s" },
    { cls: "left-[88%] bottom-0 h-4 w-4 bg-primary/40 animate-rise", delay: "5s" },
    { cls: "left-[18%] bottom-0 h-3 w-3 bg-aqua/50 animate-rise-slow", delay: "7s" },
    { cls: "left-[45%] bottom-0 h-7 w-7 border border-aqua/50 animate-rise-fast", delay: "1.5s" },
    { cls: "left-[62%] bottom-0 h-4 w-4 bg-primary/45 animate-rise-fast", delay: "3s" },
    { cls: "left-[3%] bottom-0 h-6 w-6 bg-sky-soft/55 animate-rise", delay: "6s" },
    { cls: "left-[38%] bottom-0 h-3 w-3 bg-aqua/60 animate-rise-fast", delay: "8s" },
    { cls: "left-[80%] bottom-0 h-9 w-9 bg-aqua/25 blur-sm animate-rise-slow", delay: "2.5s" },
    { cls: "left-[95%] bottom-0 h-5 w-5 border border-primary/40 animate-rise", delay: "4.5s" },
    { cls: "left-[25%] bottom-0 h-2 w-2 bg-aqua/70 animate-rise-fast", delay: "9s" },
    { cls: "left-[50%] bottom-0 h-8 w-8 bg-primary/25 blur-sm animate-rise-slow", delay: "0.5s" },
    { cls: "left-[68%] bottom-0 h-3 w-3 bg-sky-soft/80 animate-rise-fast", delay: "6.5s" },
    { cls: "left-[8%] bottom-0 h-4 w-4 border border-aqua/35 animate-zigzag", delay: "3.5s" },
    { cls: "left-[33%] bottom-0 h-6 w-6 bg-aqua/30 animate-zigzag-slow", delay: "5.5s" },
    { cls: "left-[58%] bottom-0 h-5 w-5 bg-primary/35 animate-zigzag", delay: "1s" },
    { cls: "left-[83%] bottom-0 h-7 w-7 bg-sky-soft/45 animate-zigzag-slow", delay: "7.5s" },
    { cls: "left-[42%] bottom-0 h-2 w-2 bg-aqua/65 animate-rise-fast", delay: "10s" },
    { cls: "left-[92%] bottom-0 h-6 w-6 border border-primary/30 animate-zigzag", delay: "2s" },
    { cls: "left-[15%] bottom-0 h-9 w-9 bg-primary/20 blur-sm animate-rise", delay: "11s" },
    { cls: "left-[65%] bottom-0 h-4 w-4 bg-aqua/55 animate-zigzag", delay: "8.5s" },
    { cls: "left-[48%] bottom-0 h-3 w-3 border border-sky-soft animate-rise-fast", delay: "12s" },
    { cls: "left-[75%] bottom-0 h-5 w-5 bg-sky-soft/70 animate-zigzag-slow", delay: "0s" },
  ];
  const sinkers = [
    { cls: "left-[10%] top-0 h-6 w-6 bg-aqua/30 animate-sink", delay: "0s" },
    { cls: "left-[27%] top-0 h-4 w-4 bg-primary/25 animate-sink-slow", delay: "3s" },
    { cls: "left-[44%] top-0 h-8 w-8 bg-sky-soft/40 blur-sm animate-sink", delay: "6s" },
    { cls: "left-[61%] top-0 h-5 w-5 border border-aqua/40 animate-sink-slow", delay: "1.5s" },
    { cls: "left-[76%] top-0 h-3 w-3 bg-aqua/50 animate-sink", delay: "4s" },
    { cls: "left-[90%] top-0 h-7 w-7 bg-primary/20 blur-sm animate-sink-slow", delay: "8s" },
    { cls: "left-[5%] top-0 h-5 w-5 bg-sky-soft/55 animate-sink", delay: "10s" },
    { cls: "left-[52%] top-0 h-4 w-4 bg-aqua/40 animate-sink-slow", delay: "2s" },
    { cls: "left-[35%] top-0 h-9 w-9 bg-primary/15 blur-md animate-sink", delay: "5.5s" },
    { cls: "left-[68%] top-0 h-6 w-6 border border-primary/35 animate-sink", delay: "7s" },
    { cls: "left-[18%] top-0 h-3 w-3 bg-aqua/60 animate-sink-slow", delay: "9s" },
    { cls: "left-[85%] top-0 h-5 w-5 bg-sky-soft/50 animate-sink", delay: "11s" },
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

// Service cards — quote availability resolved from the AquaWash service catalogue.
const plans = [
  {
    icon: WashingMachine,
    title: "Wash, Dry & Fold",
    priceKey: "wdfFull",
    unit: "per kg (full service)",
    popular: true,
  },
  {
    icon: Wind,
    title: "Doona / Blanket",
    priceKey: "doonaSingle",
    unit: "single from",
    popular: false,
  },
  {
    icon: Shirt,
    title: "Ironing",
    priceKey: "ironTshirt",
    unit: "per item from",
    popular: false,
  },
  {
    icon: Sparkles,
    title: "Dry Cleaning",
    priceKey: "dc1",
    unit: "per piece",
    popular: false,
  },
];

const steps = [
  { icon: Calendar, title: "Request a Booking", desc: "Tell us when you would like a collection." },
  {
    icon: Truck,
    title: "We Confirm",
    desc: "Our team confirms your service and collection details.",
  },
  {
    icon: WashingMachine,
    title: "We Care for It",
    desc: "Your laundry receives professional attention.",
  },
  {
    icon: PackageCheck,
    title: "Ready for You",
    desc: "We confirm the return arrangements with you.",
  },
];

const reasons = [
  {
    icon: Clock,
    title: "Clear Communication",
    desc: "We confirm service timing before your booking.",
  },
  { icon: Leaf, title: "Careful Service", desc: "Laundry care tailored to your instructions." },
  {
    icon: Truck,
    title: "Convenient Collection",
    desc: "Collection and return options are confirmed with you.",
  },
  {
    icon: Wallet,
    title: "Quotes on Request",
    desc: "We confirm applicable pricing before service begins.",
  },
];

const testimonialVideos: { handle: string; videoUrl: string; thumbnail: string }[] = [];

const faqs = [
  {
    q: "How do I receive a quote?",
    a: "Use the booking form to tell us about your requirements. AquaWash Kensington will confirm the applicable services and quote before your booking proceeds.",
  },
  {
    q: "When will my laundry be ready?",
    a: "Turnaround times depend on the requested service and volume. Our team will confirm the expected timing when your booking is arranged.",
  },
  {
    q: "Which areas do you service?",
    a: "Service availability is confirmed for each booking. Contact AquaWash Kensington with your address and preferred collection time.",
  },
  {
    q: "Do you handle delicate fabrics?",
    a: "Please include any fabric-care requirements in your booking instructions so we can confirm the suitable service.",
  },
];

function PriceCalculator({ onBook }: { onBook: () => void }) {
  const [qty, setQty] = useState<Record<string, number>>({ load: 1 });

  const update = (k: string, delta: number) =>
    setQty((q) => ({ ...q, [k]: Math.max(0, (q[k] ?? 0) + delta) }));

  const { selectedItems } = useMemo(() => {
    const selectedItems: {
      key: string;
      label: string;
      price: number;
      count: number;
      lineTotal: number;
    }[] = [];
    for (const g of calcGroups) {
      for (const it of g.items) {
        const count = qty[it.key] ?? 0;
        if (count > 0) {
          const lineTotal = count * it.price;
          selectedItems.push({ key: it.key, label: it.label, price: it.price, count, lineTotal });
        }
      }
    }
    return { selectedItems };
  }, [qty]);

  const reset = () => setQty({});

  return (
    <div className="mt-10 rounded-2xl border border-border bg-card shadow-card sm:mt-16 sm:rounded-3xl">
      <div className="flex flex-col gap-3 border-b border-border bg-gradient-hero px-4 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl shiny-icon-primary sm:h-11 sm:w-11">
          <Calculator className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-deep-blue sm:text-xl">Build Your Quote</h3>
          <p className="text-sm text-muted-foreground">
            Select the services you need. AquaWash Kensington will confirm your quote.
          </p>
        </div>
      </div>

      <div className="grid min-w-0 gap-0 lg:grid-cols-[1fr_minmax(280px,360px)]">
        {/* Items */}
        <div className="min-w-0 divide-y divide-border p-4 sm:p-6 lg:p-8">
          {calcGroups.map((group) => (
            <div key={group.title} className="py-4 first:pt-0 last:pb-0">
              <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-aqua">
                {group.title}
              </h4>
              <div className="space-y-2">
                {group.items.map((it) => {
                  const count = qty[it.key] ?? 0;
                  return (
                    <div
                      key={it.key}
                      className="grid grid-cols-1 gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-sky-soft/40 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:px-3 sm:py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium leading-snug text-deep-blue">
                          {it.label}
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">Quote on request</div>
                      </div>
                      <div className="flex w-full shrink-0 items-center justify-between gap-3 sm:w-auto sm:justify-end sm:gap-2">
                        <button
                          aria-label={`Decrease ${it.label}`}
                          onClick={() => update(it.key, -1)}
                          className="flex h-11 w-11 items-center justify-center rounded-full shiny-icon-primary text-primary-foreground transition-transform hover:scale-110 disabled:opacity-40 sm:h-9 sm:w-9"
                          disabled={count === 0}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-[2rem] text-center text-base font-semibold text-deep-blue sm:text-sm">
                          {count}
                        </span>
                        <button
                          aria-label={`Increase ${it.label}`}
                          onClick={() => update(it.key, 1)}
                          className="flex h-11 w-11 items-center justify-center rounded-full shiny-icon-primary text-primary-foreground transition-transform hover:scale-110 sm:h-9 sm:w-9"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="min-w-0 border-t border-border bg-sky-soft/30 p-4 sm:p-6 lg:border-l lg:border-t-0 lg:p-8">
          <div className="lg:sticky lg:top-6">
            <div className="text-xs font-semibold uppercase tracking-wide text-aqua">
              Estimated total
            </div>
            <div className="mt-2 text-3xl font-bold text-deep-blue sm:text-4xl">
              Quote on request
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Pricing is confirmed after AquaWash Kensington reviews your request.
            </p>

            <div className="mt-6 space-y-2 text-sm">
              {selectedItems.length > 0 && (
                <div className="space-y-1.5 border-b border-border pb-3">
                  {selectedItems.map((it) => (
                    <div
                      key={it.key}
                      className="flex justify-between gap-3 text-xs text-muted-foreground"
                    >
                      <span className="min-w-0 break-words pr-2">
                        <span className="font-medium text-deep-blue">{it.count}×</span> {it.label}
                      </span>
                      <span className="shrink-0 tabular-nums">Quote pending</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                Service availability, collection arrangements, and pricing will be confirmed by our
                team.
              </div>
            </div>

            <button
              onClick={onBook}
              className="shiny mt-6 w-full rounded-full shiny-btn px-7 py-3.5 text-sm font-semibold text-primary-foreground sm:py-3"
            >
              Book Now
            </button>
            <button
              onClick={reset}
              className="mt-2 w-full rounded-full bg-card px-7 py-3 text-xs font-medium text-muted-foreground hover:text-deep-blue sm:py-2.5"
            >
              Reset
            </button>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              This is a service request, not a confirmed price.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Index() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const openBooking = () => setBookingOpen(true);
  const navLinks = [
    { href: "#pricing", label: "Pricing" },
    { href: "#calculator", label: "Calculator" },
    { href: "#how", label: "How It Works" },
    // { href: "#why", label: "Why Us" },
    // { href: "#reviews", label: "Reviews" },
    { href: "#faq", label: "FAQ" },
    { href: "#contact", label: "Contact" },
  ];

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (Math.abs(delta) < 8) return;

      if (currentY < 80) {
        setNavVisible(true);
      } else if (delta > 0) {
        setNavVisible(false);
        setMobileNavOpen(false);
      } else {
        setNavVisible(true);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      {/* Nav */}
      <header
        className={`sticky top-4 z-40 px-4 transition-all duration-300 sm:px-6 ${
          navVisible ? "translate-y-0 opacity-100" : "-translate-y-32 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="rounded-2xl border border-border/70 bg-card/90 px-4 py-3 shadow-soft backdrop-blur md:px-6">
            <div className="flex items-center justify-between gap-3">
              <a href="#" className="flex items-center gap-2.5">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white shadow-card">
                  <img
                    src={aquaWashIcon}
                    alt="AquaWash Kensington"
                    className="h-10 w-10 object-contain"
                  />
                </div>
                <span className="text-base font-bold leading-tight text-deep-blue sm:text-lg">
                  Aqua<span className="text-aqua">Wash</span>{" "}
                  <span className="font-semibold text-deep-blue/80">Kensington</span>
                </span>
              </a>

              <nav className="hidden items-center gap-1 lg:flex">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sky-soft/60 hover:text-deep-blue"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="flex items-center gap-2 sm:gap-3">
                <a
                  href="tel:0424110331"
                  className="hidden rounded-full border border-border bg-white/70 px-4 py-2 text-sm font-semibold text-deep-blue transition-colors hover:bg-card md:inline-flex"
                >
                  0424 110 331
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    openBooking();
                  }}
                  className="shiny rounded-full shiny-btn px-4 py-2 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105 sm:px-5"
                >
                  Book Now
                </button>
                <button
                  type="button"
                  aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
                  aria-expanded={mobileNavOpen}
                  onClick={() => setMobileNavOpen((open) => !open)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white/80 text-deep-blue transition-colors hover:bg-card lg:hidden"
                >
                  {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {mobileNavOpen && (
              <nav className="mt-3 grid gap-1 border-t border-border/70 pt-3 lg:hidden">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-medium text-deep-blue transition-colors hover:bg-sky-soft/60"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="tel:0424110331"
                  onClick={() => setMobileNavOpen(false)}
                  className="mt-1 rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold text-deep-blue transition-colors hover:bg-sky-soft/60"
                >
                  Call 0424 110 331
                </a>
              </nav>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-hero">
        <Bubbles />
        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center md:py-32">
          <span className="inline-flex items-center gap-2 rounded-full bg-card/80 px-4 py-1.5 text-xs font-medium text-deep-blue shadow-card backdrop-blur">
            <BadgeCheck className="h-4 w-4 text-aqua" />
            Fresh. Reliable. Professional.
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-deep-blue md:text-6xl">
            Professional <span className="text-aqua">Laundry Care</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            Request laundry services with AquaWash Kensington. We’ll confirm availability, timing, and
            your quote.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openBooking}
              className="shiny rounded-full shiny-btn px-7 py-3.5 text-base font-semibold text-primary-foreground transition-transform hover:scale-105"
            >
              Book Now
            </button>
            <a
              href="#how"
              className="rounded-full border border-border bg-card/70 px-7 py-3.5 text-base font-semibold text-deep-blue backdrop-blur transition-colors hover:bg-card"
            >
              How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative px-4 py-16 sm:overflow-hidden sm:px-6 sm:py-24">
        <Bubbles />
        <div className="relative mx-auto min-w-0 max-w-6xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-sky-soft/60 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-deep-blue">
              Services
            </span>
            <h2 className="mt-3 text-3xl font-bold text-deep-blue md:text-4xl">Service Guide</h2>
            <p className="mt-3 text-muted-foreground">
              Choose the services you need, then request a tailored AquaWash quote.
            </p>
          </div>

          <div className="mt-14 grid items-stretch gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((p) => {
              const Icon = p.icon;
              return (
                <a
                  key={p.title}
                  href="#calculator"
                  aria-label={`${p.title} — see quote calculator`}
                  className={`group shiny relative flex h-full flex-col items-center rounded-3xl border bg-white p-8 text-center transition-all duration-300 hover:-translate-y-1.5 ${
                    p.popular
                      ? "border-primary/40 shadow-soft ring-2 ring-primary/30"
                      : "border-border/70 shadow-card hover:shadow-soft hover:border-primary/30"
                  }`}
                >
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl shiny-icon transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-8 w-8 text-deep-blue" />
                  </div>
                  <h3 className="text-lg font-semibold text-deep-blue">{p.title}</h3>
                  <div className="mt-auto pt-6 flex flex-col items-center">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Pricing
                    </span>
                    <span className="mt-1 text-3xl font-bold text-deep-blue">
                      {formatPrice(getPriceByKey(p.priceKey) ?? 0)}
                    </span>
                    <span className="mt-1 text-sm text-muted-foreground">{p.unit}</span>
                  </div>
                </a>
              );
            })}
          </div>

          {/* Detailed price list */}
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {calcGroups.map((group, index) => (
              <div
                key={group.title}
                className="rounded-3xl border border-border bg-card p-7 shadow-card"
              >
                <h3 className="text-lg font-semibold text-deep-blue">{group.title}</h3>
                <ul className="mt-4 space-y-2 text-sm">
                  {group.items.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between border-b border-border/60 pb-2 last:border-0"
                    >
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="font-semibold text-deep-blue">
                        {formatPrice(item.price)}
                      </span>
                    </li>
                  ))}
                </ul>
                {index === calcGroups.length - 1 && (
                  <div className="mt-5 rounded-xl bg-sky-soft/50 px-4 py-3 text-xs text-deep-blue">
                    Prices, service availability, and collection options are confirmed for each
                    AquaWash booking.
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Calculator */}
          <div id="calculator" className="min-w-0 scroll-mt-24">
            <PriceCalculator onBook={openBooking} />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative bg-sky-soft/40 px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-deep-blue md:text-4xl">How It Works</h2>
            <p className="mt-3 text-muted-foreground">Fresh laundry in four effortless steps.</p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="shiny rounded-3xl bg-card p-7 text-center shadow-card transition-transform hover:-translate-y-1"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl shiny-icon-primary">
                    <Icon className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <div className="mt-4 text-xs font-semibold text-aqua">STEP {i + 1}</div>
                  <h3 className="mt-1 text-lg font-semibold text-deep-blue">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why" className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-deep-blue md:text-4xl">
              Why Choose AquaWash Kensington
            </h2>
            <p className="mt-3 text-muted-foreground">Care you can feel in every fold.</p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((r) => {
              const Icon = r.icon;
              return (
                <div
                  key={r.title}
                  className="flex gap-4 rounded-3xl border border-border bg-card p-6 shadow-card"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shiny-icon">
                    <Icon className="h-5 w-5 text-deep-blue" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-deep-blue">{r.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{r.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="reviews" className="relative overflow-hidden bg-gradient-hero px-6 py-24">
        <Bubbles />
        <div className="relative mx-auto max-w-6xl">
          <div className="grid items-start gap-10 lg:grid-cols-[300px_1fr]">
            <div>
              <span className="inline-flex rounded-full border border-aqua/30 bg-card px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-aqua">
                Testimonials
              </span>
              <div className="mt-7 flex gap-2 text-aqua">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-8 w-8 fill-current" />
                ))}
              </div>
              <h2 className="mt-7 text-3xl font-bold leading-tight text-deep-blue md:text-4xl">
                Customer Stories
              </h2>
              <p className="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground">
                AquaWash customer stories will be shared here soon. In the meantime, contact our
                team to discuss your laundry requirements.
              </p>
              {/* <div className="mt-10 flex items-center gap-4">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-deep-blue text-deep-blue transition-colors hover:bg-card"
                >
                  <ArrowLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-deep-blue text-deep-blue transition-colors hover:bg-card"
                >
                  <ArrowRight className="h-6 w-6" />
                </button>
              </div> */}
            </div>

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {testimonialVideos.map((item) => (
                <button
                  key={item.handle}
                  type="button"
                  onClick={() => {
                    window.open(item.videoUrl, "_blank", "noopener,noreferrer");
                  }}
                  className="group"
                  aria-label={`Open testimonial video from ${item.handle}`}
                >
                  <div className="relative overflow-hidden rounded-2xl bg-card shadow-card">
                    <img
                      src={item.thumbnail}
                      alt={`Customer testimonial video from ${item.handle}`}
                      className="h-[430px] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/60 to-transparent p-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95">
                        <img src={aquaWashIcon} alt="" className="h-6 w-6" aria-hidden />
                      </div>
                      <span className="text-xs font-semibold text-white">{item.handle}</span>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="rounded-full bg-red-600/95 p-5 text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <Play className="h-9 w-9 fill-current" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-center text-2xl font-semibold text-deep-blue">
                    {item.handle}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-6 py-24">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-deep-blue md:text-4xl">Frequently Asked</h2>
            <p className="mt-3 text-muted-foreground">Everything you need to know.</p>
          </div>
          <div className="mt-12 space-y-3">
            {faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q} className="rounded-2xl border border-border bg-card shadow-card">
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-semibold text-deep-blue">{f.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-aqua transition-transform ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open && <div className="px-6 pb-5 text-sm text-muted-foreground">{f.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer
        id="contact"
        className="shiny relative overflow-hidden bg-gradient-cta px-6 py-14 text-sm text-primary-foreground md:py-16"
      >
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-card/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -right-8 h-48 w-48 rounded-full bg-card/10 blur-2xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-8 flex items-center justify-center">
            <div className="rounded-2xl bg-white/95 px-5 py-3 shadow-card">
              <img
                src={aquaWashLogo}
                alt="AquaWash Kensington"
                className="h-16 w-auto object-contain sm:h-20"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-card/30 bg-card/10 p-4 backdrop-blur">
              <h3 className="font-semibold text-primary-foreground">Shop Address</h3>
              <p className="mt-2 flex items-start gap-2 leading-relaxed text-primary-foreground/85">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary-foreground/90"
                  aria-hidden
                />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=194+Bellair+St%2C+Kensington+VIC+3031"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline decoration-primary-foreground/50 underline-offset-2 transition-colors hover:text-card"
                >
                  194 Bellair St, Kensington VIC 3031
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-card/30 bg-card/10 p-4 backdrop-blur">
              <h3 className="font-semibold text-primary-foreground">Contact Number</h3>
              <p className="mt-2 flex items-center gap-2 text-primary-foreground/85">
                <Phone className="h-4 w-4 shrink-0 text-primary-foreground/90" aria-hidden />
                <a
                  href="tel:0424110331"
                  className="font-medium underline decoration-primary-foreground/50 underline-offset-2 transition-colors hover:text-card"
                >
                  0424 110 331
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-card/30 bg-card/10 p-4 backdrop-blur">
              <h3 className="font-semibold text-primary-foreground">Email</h3>
              <p className="mt-2 flex items-center gap-2 text-primary-foreground/85">
                <Mail className="h-4 w-4 shrink-0 text-primary-foreground/90" aria-hidden />
                <a
                  href="mailto:admin@aquawashservices.com.au"
                  className="break-all font-medium underline decoration-primary-foreground/50 underline-offset-2 transition-colors hover:text-card"
                >
                  admin@aquawashservices.com.au
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-card/30 bg-card/10 p-4 backdrop-blur">
              <h3 className="font-semibold text-primary-foreground">Operating Hours</h3>
              <p className="mt-2 flex items-start gap-2 text-primary-foreground/85">
                <Clock className="h-4 w-4 shrink-0 text-primary-foreground/90" aria-hidden />
                <span>
                  Mon - Sat: 8am to 6pm
                  <br />
                  Sun: close at 4pm
                </span>
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-card/25 pt-6 text-center text-primary-foreground/90">
            <p className="leading-relaxed">
              Copyright © {new Date().getFullYear()}{" "}
              <a
                href="https://aquawashservices.com.au"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary-foreground transition-colors hover:text-card"
              >
                AquaWash Kensington
              </a>
            </p>
            <p className="mt-2">Policies and service terms will be published here before launch.</p>
          </div>
        </div>
      </footer>
      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
    </main>
  );
}
