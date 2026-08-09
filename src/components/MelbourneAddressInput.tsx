import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin } from "lucide-react";

interface Prediction {
  place_id: string;
  description: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  maxLength?: number;
}

function makeSessionToken() {
  // Lightweight UUID-ish token for Google Places session billing
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function MelbourneAddressInput({
  value,
  onChange,
  className,
  placeholder,
  maxLength,
}: Props) {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const skipNextFetch = useRef(false);
  const sessionToken = useRef<string>(makeSessionToken());

  useEffect(() => {
    if (skipNextFetch.current) {
      skipNextFetch.current = false;
      return;
    }
    const q = value.trim();
    if (q.length < 3) {
      setPredictions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const url = new URL("/api/public/places", window.location.origin);
        url.searchParams.set("action", "autocomplete");
        url.searchParams.set("input", q);
        url.searchParams.set("sessiontoken", sessionToken.current);
        const res = await fetch(url.toString(), { signal: ctrl.signal });
        if (!res.ok) throw new Error("Lookup failed");
        const data: { predictions: Prediction[] } = await res.json();
        setPredictions(data.predictions ?? []);
        setOpen(true);
        setActiveIndex(-1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setPredictions([]);
        }
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [value]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const pick = async (p: Prediction) => {
    skipNextFetch.current = true;
    setOpen(false);
    setPredictions([]);
    // Optimistic: show description immediately, then refine with details
    onChange(p.description);
    try {
      const url = new URL("/api/public/places", window.location.origin);
      url.searchParams.set("action", "details");
      url.searchParams.set("place_id", p.place_id);
      url.searchParams.set("sessiontoken", sessionToken.current);
      const res = await fetch(url.toString());
      if (res.ok) {
        const data: { formatted_address: string } = await res.json();
        if (data.formatted_address) {
          skipNextFetch.current = true;
          onChange(data.formatted_address);
        }
      }
    } catch {
      // Keep description fallback
    } finally {
      // New session for the next address lookup
      sessionToken.current = makeSessionToken();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || predictions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % predictions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? predictions.length - 1 : i - 1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      pick(predictions[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => predictions.length > 0 && setOpen(true)}
        onKeyDown={onKeyDown}
        className={className}
        placeholder={placeholder ?? "Start typing a Melbourne address…"}
        maxLength={maxLength}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
      />
      {loading && (
        <Loader2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
      )}
      {open && predictions.length > 0 && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-border bg-card shadow-lg"
        >
          {predictions.map((p, idx) => (
            <li
              key={p.place_id}
              role="option"
              aria-selected={idx === activeIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(p);
              }}
              onMouseEnter={() => setActiveIndex(idx)}
              className={`flex cursor-pointer items-start gap-2 px-3 py-2 text-sm transition-colors ${
                idx === activeIndex
                  ? "bg-sky-soft/70 text-deep-blue"
                  : "text-foreground hover:bg-sky-soft/40"
              }`}
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />
              <span className="leading-snug">{p.description}</span>
            </li>
          ))}
        </ul>
      )}
      {open && !loading && predictions.length === 0 && value.trim().length >= 3 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground shadow-lg">
          No Melbourne addresses found. You can type your address manually.
        </div>
      )}
    </div>
  );
}
