/**
 * Client logos shown on the homepage and About page (carried over from the previous website).
 * Files: public/media/clients/client-NN.webp. Remove an entry to hide a logo.
 */
import { withVersion } from '../lib/media';

const names = [
  'Bakeri', 'HN Safal', 'Giriraj Group', 'Shreeji Group', 'Katira Construction Limited', 'Ganga Group',
  'Magnate Lifestyle', 'Vivan Infrastructure', 'Sahajanand', 'Green Impact Realty', 'Agarwal Group', 'Gala',
  'Malani', 'Virasat Infra', 'Wide Angle', 'Sarang Lake View', 'Aastha Homes', 'J P Infrastructure Ltd.',
  'Aditya Group', 'Patel', 'Sangani Infrastructure', 'TCC Constructing Marvels', 'Zodiac', 'Satyam Developers',
  'Omkar Group', 'Shaligram Group', 'Swati', 'Vidhata Developers', 'Avirat', 'Laxmi', 'Tri Group',
];

export const clients = names.map((name, i) => ({
  name,
  src: withVersion(`/media/clients/client-${String(i + 1).padStart(2, '0')}.webp`),
}));
