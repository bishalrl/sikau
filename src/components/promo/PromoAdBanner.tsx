"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

const STORAGE_KEY = "sikau-promo-7day-trading-v1";
const WHATSAPP_URL = "https://wa.me/9779744703523?text=Hi%2C%20I%20want%20to%20join%20the%207-Day%20Trading%20Class";
const PROMO_IMAGE = "/images/promos/7-day-trading-class.jpg";

function shouldHidePath(pathname: string) {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/study") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/verify-email") ||
    pathname.startsWith("/forgot-password") ||
    pathname.includes("/read") ||
    pathname.includes("/pay") ||
    pathname.includes("/host")
  );
}

export function PromoAdBanner() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (shouldHidePath(pathname)) {
      setOpen(false);
      return;
    }

    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") {
        setOpen(false);
        return;
      }
    } catch {
      // localStorage may be blocked
    }

    const timer = window.setTimeout(() => setOpen(true), 700);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function dismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  }

  if (!open) return null;

  return (
    <div className="promo-ad" role="dialog" aria-modal="true" aria-label="7-Day Trading Class advertisement">
      <button type="button" className="promo-ad__backdrop" aria-label="Close advertisement" onClick={dismiss} />

      <div className="promo-ad__panel">
        <button type="button" className="promo-ad__skip" onClick={dismiss}>
          <X size={18} />
          <span>Skip</span>
        </button>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="promo-ad__media"
          onClick={dismiss}
        >
          <Image
            src={PROMO_IMAGE}
            alt="7-Day Trading Class — Learn to trade on your own. Starts December 20, 8 PM–9 PM on Google Meet. Fee Rs. 1,599. WhatsApp 9744703523."
            width={720}
            height={1280}
            className="promo-ad__image"
            priority
          />
        </a>

        <div className="promo-ad__actions">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="promo-ad__cta"
            onClick={dismiss}
          >
            Join Now on WhatsApp
          </a>
          <button type="button" className="promo-ad__dismiss" onClick={dismiss}>
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
