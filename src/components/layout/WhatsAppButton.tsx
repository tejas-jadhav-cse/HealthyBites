import { TrackedLink } from "@/components/ui/TrackedLink";
import type { SiteSettings } from "@/content/types";
import type { Dictionary } from "@/i18n";
import { whatsappUrl } from "@/lib/order";

/** Bottom right on every page. Small and quiet: a hairline ring on dark sections, none on light ones. */
export function WhatsAppButton({ t, settings }: { t: Dictionary; settings: SiteSettings }) {
  return (
    <TrackedLink
      event="order_click"
      props={{ channel: "whatsapp-button" }}
      href={settings.whatsapp ? whatsappUrl(settings.whatsapp) : "#order"}
      aria-label={t.order.float}
      className="site-float fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-full bg-night text-lime hover:scale-110 active:scale-90 md:right-[2vw] md:bottom-[2vw]"
    >
      <WhatsAppIcon className="size-6" />
    </TrackedLink>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200c-1.500 0-2.900-.4-4.100-1.100l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.100l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.500l-.800-1.800c-.2-.500-.4-.400-.6-.400h-.500c-.2 0-.500.1-.700.300-.2.300-.900.900-.900 2.200s.900 2.500 1.100 2.700c.1.200 1.900 2.900 4.500 4 1.700.7 2.300.8 3.200.6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.2-.3-.2-.5-.300Z" />
    </svg>
  );
}
