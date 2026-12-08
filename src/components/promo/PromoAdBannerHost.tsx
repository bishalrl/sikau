import { PromoAdBanner, type PromoAdConfig } from "@/components/promo/PromoAdBanner";
import { getPublicCms } from "@/lib/cms/public";

function toConfig(enabled: boolean, data: Record<string, string>): PromoAdConfig {
  const delay = Number(data.delayMs);
  return {
    enabled,
    image: data.image || "/images/promos/7-day-trading-class.jpg",
    imageAlt: data.imageAlt || "Promotional offer",
    whatsapp: data.whatsapp || "9744703523",
    whatsappMessage: data.whatsappMessage || "Hi, I want to join",
    ctaLabel: data.ctaLabel || "Join Now on WhatsApp",
    ctaHref: data.ctaHref || "",
    dismissLabel: data.dismissLabel || "Maybe later",
    skipLabel: data.skipLabel || "Skip",
    storageKey: data.storageKey || "sikau-promo-7day-trading-v1",
    delayMs: Number.isFinite(delay) ? delay : 700,
  };
}

export async function PromoAdBannerHost() {
  const cms = await getPublicCms();
  const section = cms.sections["site.promoAd"];
  const config = toConfig(section?.enabled !== false, section?.data ?? {});

  if (!config.enabled || !config.image) return null;

  return <PromoAdBanner config={config} />;
}
