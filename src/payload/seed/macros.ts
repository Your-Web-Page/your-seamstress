import type { Payload } from 'payload';
import { COMPANY } from './company';
import { macrosFromDocs } from '@/lib/cms/macros';
import { googleMapsSearchUrl } from './lib/map';
import type { MacroMap } from '@/lib/macros/macros';

export interface SeedMacro {
  title: string;
  key: string;
  value: string;
  link?: { url: string; newTab: boolean };
}

export const MACROS: SeedMacro[] = [
  {
    title: 'Phone',
    key: 'phone',
    value: COMPANY.phone,
    link: { url: COMPANY.phoneHref, newTab: false },
  },
  {
    title: 'Email',
    key: 'email',
    value: COMPANY.email,
    link: { url: `mailto:${COMPANY.email}`, newTab: false },
  },
  {
    title: 'Address',
    key: 'address',
    value: COMPANY.mapAddress,
    link: { url: googleMapsSearchUrl(COMPANY.mapAddress), newTab: true },
  },
  {
    title: 'Hours',
    key: 'hours',
    value: COMPANY.hours,
  },
];

export async function getSeedMacroMap(payload: Payload): Promise<MacroMap> {
  const result = await payload.find({
    collection: 'macros',
    limit: 200,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return macrosFromDocs(result.docs);
}

export async function seedMacros(payload: Payload): Promise<number> {
  for (const macro of MACROS) {
    await payload.create({
      collection: 'macros',
      data: macro,
      overrideAccess: true,
    });
  }

  return MACROS.length;
}
