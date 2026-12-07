/**
 * Click-through links for contact details (site footer, contact page and
 * Telegram mini app share these so they always behave the same way).
 */

/** "+998 90 123-45-67" -> "tel:+998901234567". */
export const telHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`;

const YANDEX_HOST = /^([a-z0-9-]+\.)*yandex\.(uz|ru|com|kz|by|com\.tr)$/i;

const isYandexUrl = (value: string): boolean => {
  try {
    const u = new URL(value);
    return (u.protocol === 'https:' || u.protocol === 'http:') && YANDEX_HOST.test(u.hostname);
  } catch {
    return false;
  }
};

/**
 * Yandex Maps link for the company address.
 * - If the admin saved a Yandex Maps link (or a Yandex map-widget embed
 *   link) in settings, open exactly that place.
 * - Otherwise search the address text in Yandex Maps. The Russian address
 *   is preferred because Yandex geocodes it more reliably.
 */
export const yandexMapsUrl = (address: string, savedMapUrl?: string): string => {
  const saved = (savedMapUrl || '').trim();
  if (isYandexUrl(saved)) return saved.replace('/map-widget/v1/', '/maps/');
  return `https://yandex.uz/maps/?text=${encodeURIComponent(address.trim())}`;
};
