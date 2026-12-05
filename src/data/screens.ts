// Long home-page pictures (two columns side by side) and phone screenshots for each case study.
// Files live in public/assets/work/<slug>/: long.webp, long-800.webp, phone-<n>.webp and phone-<n>-390.webp.
// screens.json holds their sizes and the edge colours the phone frame matches.
import data from './screens.json';

export interface PhoneShot { n: number; top: string; topLight: boolean; bottomLight: boolean }
export interface Screens { long: { width: number; height: number }; phones: PhoneShot[] }

export const screens: Record<string, Screens> = data;
