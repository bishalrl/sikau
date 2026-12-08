"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { CmsImage } from "@/components/cms/CmsImage";

export type PromoAdConfig = {
  enabled: boolean;
  image: string;
  imageAlt: string;
  whatsapp: string;
  whatsappMessage: string;
  ctaLabel: string;
  ctaHref: string;
  dismissLabel: string;
  skipLabel: string;
  storageKey: string;
  delayMs: number;
};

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

function buildWhatsAppUrl(phone: string, message: string) {
  const digits = phone.replace(/[^\d]/g, "");
  const withCountry = digits.startsWith("977") ? digits : `977${digits}`;
  const text = encodeURIComponent(message || "Hi");
  return `https://wa.me/${withCountry}?text=${text}`;
}

export function PromoAdBanner({ config }: { config: PromoAdConfig }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const storageKey = config.storageKey || "sikau-promo-ad";

  const joinHref = useMemo(() => {
    if (config.ctaHref?.trim()) return config.ctaHref.trim();
    return buildWhatsAppUrl(config.whatsapp, config.whatsappMessage);
  }, [config.ctaHref, config.whatsapp, config.whatsappMessage]);

  useEffect(() => {
    if (!config.enabled || !config.image || shouldHidePath(pathname)) {
      setOpen(false);
      return;
    }

    try {
      if (window.localStorage.getItem(storageKey) === "1") {
        setOpen(false);
        return;
      }
    } catch {
      // localStorage may be blocked
    }

    const timer = window.setTimeout(() => setOpen(true), Math.max(0, config.delayMs || 700));
    return () => window.clearTimeout(timer);
  }, [config.delayMs, config.enabled, config.image, pathname, storageKey]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        try {
          window.localStorage.setItem(storageKey, "1");
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, storageKey]);

  function dismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch {
      // ignore
    }
  }

  if (!open) return null;

  return (
    <div className="promo-ad" role="dialog" aria-modal="true" aria-label="Promotional advertisement">
      <button type="button" className="promo-ad__backdrop" aria-label="Close advertisement" onClick={dismiss} />

      <div className="promo-ad__panel">
        <button type="button" className="promo-ad__skip" onClick={dismiss}>
          <X size={18} />
          <span>{config.skipLabel || "Skip"}</span>
        </button>

        <a href={joinHref} target="_blank" rel="noopener noreferrer" className="promo-ad__media" onClick={dismiss}>
          <CmsImage
            src={config.image}
            alt={config.imageAlt || "Promotional offer"}
            width={720}
            height={1280}
            className="promo-ad__image"
          />
        </a>

        <div className="promo-ad__actions">
          <a href={joinHref} target="_blank" rel="noopener noreferrer" className="promo-ad__cta" onClick={dismiss}>
            {config.ctaLabel || "Join Now"}
          </a>
          <button type="button" className="promo-ad__dismiss" onClick={dismiss}>
            {config.dismissLabel || "Maybe later"}
          </button>
        </div>
      </div>
    </div>
  );
}
