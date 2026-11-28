import { COMPANY } from '@/data/company';
import { telHref } from './autolink';
import { normalizeEmailAddress } from './email-address';
import type { MacroMap } from './macros';

export interface ResolvedContact {
  email: string;
  phone: string;
  phoneHref: string;
  schemaTelephone: string;
  address: string;
  hours: string;
}

/** Build a display address from the structured Settings location group. */
export function formatPostalAddress(location: unknown): string {
  if (!location || typeof location !== 'object' || Array.isArray(location)) return '';
  const value = location as Record<string, unknown>;
  const text = (input: unknown) => (typeof input === 'string' ? input.trim() : '');

  const street = [text(value.streetNumber), text(value.streetAddress) || text(value.street)]
    .filter(Boolean)
    .join(' ');
  const region = [
    text(value.provinceCode) || text(value.province),
    text(value.postalCode),
  ]
    .filter(Boolean)
    .join(' ');
  const cityLine = [text(value.city), region].filter(Boolean).join(', ');

  return [street, cityLine].filter(Boolean).join(', ');
}

/**
 * Contact details are content now: the phone, email, address and hours macros
 * are the single source of truth. COMPANY is only a fallback for a fresh or
 * unseeded database.
 */
export function resolveContact(macros: MacroMap, location?: unknown): ResolvedContact {
  const email = normalizeEmailAddress(macros.email?.value) || COMPANY.email;
  const phone = macros.phone?.value?.trim() || COMPANY.phone;
  const address =
    macros.address?.value?.trim() || formatPostalAddress(location) || COMPANY.mapAddress;
  const hours = macros.hours?.value?.trim() || COMPANY.hours;
  const macroPhoneHref = macros.phone?.url?.trim();
  const phoneHref =
    macroPhoneHref && /^tel:/i.test(macroPhoneHref) ? macroPhoneHref : telHref(phone);
  const schemaTelephone = telHref(phone).replace(/^tel:/i, '');

  return { email, phone, phoneHref, schemaTelephone, address, hours };
}
