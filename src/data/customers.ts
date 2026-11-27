import type { L } from '../i18n/ui';

// Ranches working with Urucú genetics, shown on the map and as testimonials.
// The live site reads these from the "Clientes" tab of the content sheet; this list is the fallback.
// Only add a customer who has agreed to appear on the website.
export type Customer = {
  name: string; // the person
  ranch?: string;
  place: string; // town or area, as it should be shown
  region?: string; // department or state
  country?: string; // default Bolivia
  lat?: number;
  lng?: number;
  breed?: string;
  genetics?: L; // what they use, e.g. "Toros Urucú desde 2023"
  result?: L; // their words
  video?: string; // link (YouTube, Drive…)
  photo?: string; // link or photo key
};

export const customers: Customer[] = [];

/** Approximate centres, used when a customer has a department/state but no coordinates. */
export const regionCentres: Record<string, [number, number]> = {
  'santa cruz': [-17.2, -61.6], beni: [-14.2, -65.4], pando: [-11.3, -67.8], 'la paz': [-15.3, -68.2], cochabamba: [-17.3, -65.6],
  chuquisaca: [-20.0, -64.3], tarija: [-21.5, -64.0], potosi: [-20.6, -66.6], oruro: [-18.4, -67.6],
  'mato grosso': [-15.6, -56.1], 'mato grosso do sul': [-20.4, -54.6], rondonia: [-10.9, -63.0],
  'boqueron': [-21.6, -60.9], 'alto paraguay': [-20.1, -59.4], 'presidente hayes': [-23.3, -59.0],
};
