import { getRuntimeConfig } from '@/shared/config';
import { getCookieConsent } from './cookie-consent';

export type AnalyticsEvent = 'view_item' | 'add_to_cart' | 'begin_checkout' | 'order_submitted';

const META_EVENTS: Record<AnalyticsEvent, string> = {
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout',
  order_submitted: 'Lead',
};

declare global {
  interface Window {
    ym?: (counterId: number, method: string, ...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

type EventParams = Record<string, unknown>;

/** Meta wants `content_ids` / `contents` / `num_items` instead of the GA4 `items` list. */
function toMetaParams({ items, currency, value }: EventParams): EventParams {
  const list = Array.isArray(items) ? (items as { item_id: string; quantity?: number }[]) : [];
  return {
    currency,
    value,
    content_type: 'product',
    content_ids: list.map((item) => item.item_id),
    contents: list.map((item) => ({ id: item.item_id, quantity: item.quantity ?? 1 })),
    num_items: list.length,
  };
}

/** Sends an event to Metrika, GA4 and Meta Pixel. Does nothing until their ids are set and cookies are accepted, and never throws. */
export function track(event: AnalyticsEvent, params: EventParams = {}): void {
  if (typeof window === 'undefined' || getCookieConsent() !== 'granted') {
    return;
  }
  try {
    const { metrikaId, gaId, metaPixelId } = getRuntimeConfig();
    if (metrikaId) {
      window.ym?.(Number(metrikaId), 'reachGoal', event, params);
    }
    if (gaId) {
      window.gtag?.('event', event, params);
    }
    if (metaPixelId) {
      window.fbq?.('track', META_EVENTS[event], toMetaParams(params));
    }
  } catch {
    // Analytics must never break the page.
  }
}

/** Meta Pixel PageView for client-side navigations: the snippet sends only the first one. */
export function trackPageView(): void {
  if (typeof window === 'undefined' || getCookieConsent() !== 'granted') {
    return;
  }
  try {
    if (getRuntimeConfig().metaPixelId) {
      window.fbq?.('track', 'PageView');
    }
  } catch {
    // Analytics must never break the page.
  }
}
