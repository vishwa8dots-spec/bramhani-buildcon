import type { Media } from './types';
import { withVersion } from '../lib/media';

/**
 * PROJECT PORTFOLIO
 * -----------------
 * To add a project:
 *  1. Put its images in public/media/projects/<slug>/ (WebP or JPEG), then run `npm run media`.
 *  2. Add an entry below. Only fill facts you can confirm — empty facts are hidden.
 *  3. It appears automatically on /projects/, its category page and /projects/<slug>/.
 *
 * Projects and images below were carried over from the previous website.
 * Most residential and commercial images there are developers' design renders,
 * so they are marked kind: 'render' and labelled on the site.
 */

export type CategorySlug = 'residential' | 'commercial' | 'hostel-pg' | 'government';

export interface Category {
  slug: CategorySlug;
  label: string;
  /** Existing URL from the previous website, kept for SEO */
  href: string;
  title: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  serviceSlug: string;
}

export const categories: Category[] = [
  {
    slug: 'residential',
    label: 'Residential',
    href: '/residential-projects/',
    title: 'Residential Construction Projects in Ahmedabad',
    intro:
      'Apartment towers and housing schemes built with Ahmedabad developers, from Bopal and Bodakdev to Naranpura, Chandkheda and Shela.',
    metaTitle: 'Residential Projects in Ahmedabad | Brahmani Buildcon',
    metaDescription:
      'Residential construction by Brahmani Buildcon: apartment towers and housing projects across Ahmedabad, built with leading Gujarat developers.',
    serviceSlug: 'residential-construction',
  },
  {
    slug: 'commercial',
    label: 'Commercial',
    href: '/commercial-projects/',
    title: 'Commercial Construction Projects in Ahmedabad',
    intro: 'Malls, office buildings and mixed-use commercial complexes, including projects on SG Highway and in Changodar.',
    metaTitle: 'Commercial Projects in Ahmedabad | Brahmani Buildcon',
    metaDescription:
      'Commercial construction by Brahmani Buildcon: malls, office buildings and mixed-use complexes in Ahmedabad and Gujarat.',
    serviceSlug: 'commercial-construction',
  },
  {
    slug: 'hostel-pg',
    label: 'Hostel / PG House',
    href: '/hostel-pg-house/',
    title: 'Hostel & PG Building Construction Projects',
    intro:
      'Student hostels, corporate PGs and co-living buildings planned for safe, efficient daily living and delivered ready to operate.',
    metaTitle: 'Hostel & PG House Construction in Ahmedabad | Brahmani Buildcon',
    metaDescription:
      'Hostel, PG and co-living construction in Ahmedabad by Brahmani Buildcon, with a turnkey option covering interiors, furniture and setup.',
    serviceSlug: 'hostel-pg-construction',
  },
  {
    slug: 'government',
    label: 'Government',
    href: '/government-projects/',
    title: 'Government Construction Projects in Gujarat',
    intro: 'Public-sector work including medical colleges, hospitals, a district court, offices and government housing.',
    metaTitle: 'Government Projects | Brahmani Buildcon',
    metaDescription:
      'Government and institutional construction by Brahmani Buildcon: medical colleges, hospitals, courts and public housing.',
    serviceSlug: 'government-infrastructure',
  },
];

export interface Project {
  slug: string;
  name: string;
  category: CategorySlug;
  /** Only when confirmed */
  location?: string;
  status?: 'Completed' | 'Ongoing';
  year?: string;
  scope?: string;
  client?: string;
  /** Short overview; a category default is used when empty */
  summary?: string;
  cover: Media;
  gallery?: Media[];
  /** Optional MP4 under public/media/projects/<slug>/ */
  video?: { src: string; poster: string; title: string; captions?: string };
  /** Shown on the homepage (lower number = earlier). */
  featured?: number;
}

const img = (slug: string, n = 1, kind: Media['kind'], alt: string, position?: string): Media => ({
  src: withVersion(`/media/projects/${slug}/${slug}-exterior-0${n}.webp`),
  alt,
  kind,
  position,
});

export const projects: Project[] = [
  // ——— Residential ———
  { slug: 'gala-gardenia', name: 'Gala Gardenia', category: 'residential', location: 'Bopal', featured: 1, cover: img('gala-gardenia', 1, 'photo', 'Gala Gardenia residential towers in Bopal with brown and cream façades') },
  { slug: 'zodiac-marquis', name: 'Zodiac Marquis', category: 'residential', location: 'Bodakdev', featured: 5, cover: img('zodiac-marquis', 1, 'render', 'Design render of Zodiac Marquis, a residential building with stacked balconies and timber-tone accents') },
  { slug: 'satyam-skyline-ii', name: 'Satyam Skyline II', category: 'residential', location: 'Naranpura', cover: img('satyam-skyline-ii', 1, 'render', 'Design render of the Satyam Skyline II residential towers') },
  { slug: 'aditya-prime', name: 'Aditya Prime', category: 'residential', cover: img('aditya-prime', 1, 'render', 'Design render of Aditya Prime, a brick-red residential tower') },
  { slug: 'shaligram-lakeview', name: 'Shaligram Lakeview', category: 'residential', cover: img('shaligram-lakeview', 1, 'render', 'Design render of Shaligram Lakeview residential towers') },
  {
    slug: 'satyam-insignia',
    name: 'Satyam Insignia',
    category: 'residential',
    cover: img('satyam-insignia', 1, 'render', 'Design render of Satyam Insignia, a dark-clad residential building'),
    gallery: [img('satyam-insignia', 2, 'render', 'Evening design render of Satyam Insignia')],
  },
  { slug: 'sahajanand-oasis', name: 'Sahajanand Oasis', category: 'residential', cover: img('sahajanand-oasis', 1, 'render', 'Evening design render of Sahajanand Oasis') },
  { slug: 'sahajanand-upscale', name: 'Sahajanand Upscale', category: 'residential', location: 'Vastrapur', cover: img('sahajanand-upscale', 1, 'render', 'Design render of Sahajanand Upscale, a slim residential tower') },
  { slug: 'swati-florence', name: 'Swati Florence', category: 'residential', cover: img('swati-florence', 1, 'render', 'Design render of Swati Florence residential towers') },
  { slug: 'aaryan-embassy', name: 'Aaryan Embassy', category: 'residential', location: 'Ambli', cover: img('aaryan-embassy', 1, 'render', 'Design render of the Aaryan Embassy towers') },
  { slug: 'garden-residency', name: 'Garden Residency', category: 'residential', cover: img('garden-residency', 1, 'render', 'Design render of Garden Residency apartment blocks') },
  { slug: 'gala-swing', name: 'Gala Swing', category: 'residential', cover: img('gala-swing', 1, 'render', 'Design render of Gala Swing apartment towers') },
  { slug: 'avikam-giriraj', name: 'Avikam Giriraj', category: 'residential', location: 'Zundal', cover: img('avikam-giriraj', 1, 'render', 'Design render of the Avikam Giriraj residential tower') },
  { slug: 'ganga-heights', name: 'Ganga Heights', category: 'residential', location: 'Chandkheda', cover: img('ganga-heights', 1, 'render', 'Design render of Ganga Heights with a louvred façade') },
  { slug: 'sarathya-west', name: 'Sarathya West', category: 'residential', location: 'Shela', cover: img('sarathya-west', 1, 'photo', 'Completed Sarathya West residential towers in Shela') },
  { slug: 'shypram-heights', name: 'Shypram Heights', category: 'residential', cover: img('shypram-heights', 1, 'render', 'Design render of Shypram Heights residential blocks') },
  { slug: 'vivanta-heights-ii', name: 'Vivanta Heights II', category: 'residential', location: 'Bhadaj', cover: img('vivanta-heights-ii', 1, 'render', 'Design render of the Vivanta Heights II tower') },
  { slug: 'vivanta-heights', name: 'Vivanta Heights', category: 'residential', cover: img('vivanta-heights', 1, 'render', 'Evening design render of the Vivanta Heights elevation') },
  { slug: 'vivan-elementos', name: 'Vivan Elementos', category: 'residential', cover: img('vivan-elementos', 1, 'render', 'Design render of Vivan Elementos residential towers') },
  { slug: 'aastha-skyrise', name: 'Aastha Skyrise', category: 'residential', cover: img('aastha-skyrise', 1, 'render', 'Design render of the Aastha Skyrise tower') },
  { slug: 'aditya-greens', name: 'Aditya Greens', category: 'residential', cover: img('aditya-greens', 1, 'render', 'Design render of Aditya Greens residential towers') },
  { slug: 'magnate-lifestyle', name: 'Magnate Lifestyle', category: 'residential', cover: img('magnate-lifestyle', 1, 'render', 'Design render of the Magnate Lifestyle towers') },
  { slug: 'palm-glory-iii', name: 'Palm Glory III', category: 'residential', cover: img('palm-glory-iii', 1, 'render', 'Design render of the twin Palm Glory III towers') },
  { slug: 'sarang-lake-view', name: 'Sarang Lake View', category: 'residential', cover: img('sarang-lake-view', 1, 'render', 'Evening design render of Sarang Lake View towers') },
  { slug: 'silver-luxuria', name: 'Silver Luxuria', category: 'residential', cover: img('silver-luxuria', 1, 'render', 'Aerial design render of the Silver Luxuria development') },

  // ——— Commercial ———
  { slug: 'alpha-one-mall', name: 'Alpha One Mall', category: 'commercial', featured: 3, cover: img('alpha-one-mall', 1, 'photo', 'Visitors walking towards the entrance canopy of Alpha One Mall', '50% 60%') },
  { slug: 'city-gold', name: 'City Gold', category: 'commercial', cover: img('city-gold', 1, 'photo', 'City Gold building frontage with its red signage') },
  { slug: 'satyam-mall', name: 'Satyam Mall', category: 'commercial', location: 'Changodar', cover: img('satyam-mall', 1, 'render', 'Evening design render of Satyam Mall') },
  { slug: 'sangani-square', name: 'Sangani Square', category: 'commercial', cover: img('sangani-square', 1, 'render', 'Design render of Sangani Square, a glazed commercial building on a corner plot') },
  { slug: 'symphony-house', name: 'Symphony House', category: 'commercial', cover: img('symphony-house', 1, 'render', 'Design render of Symphony House, a white commercial building with glazing') },
  { slug: 'sumel-11', name: 'Sumel 11', category: 'commercial', cover: img('sumel-11', 1, 'render', 'Design render of the Sumel 11 commercial building') },
  { slug: 'shaligram-lakeview-commercial', name: 'Shaligram Lakeview Commercial', category: 'commercial', cover: img('shaligram-lakeview-commercial', 1, 'render', 'Design render of the Shaligram Lakeview commercial block') },

  // ——— Government ———
  { slug: 'district-court-vadodara', name: 'District Court', category: 'government', location: 'Vadodara', featured: 2, cover: img('district-court-vadodara', 1, 'photo', 'District Court building in Vadodara with a central arched entrance and landscaped forecourt') },
  { slug: 'gmers-medical-college-junagadh', name: 'GMERS Medical College', category: 'government', location: 'Junagadh', featured: 4, cover: img('gmers-medical-college-junagadh', 1, 'photo', 'GMERS Medical College building in Junagadh with a school bus at the entrance') },
  { slug: 'udyog-bhavan', name: 'Udyog Bhavan', category: 'government', cover: img('udyog-bhavan', 1, 'photo', 'Udyog Bhavan office building with its rooftop signage') },
  { slug: 'gmc-medical-college', name: 'GMC Medical College', category: 'government', cover: img('gmc-medical-college', 1, 'photo', 'Medical college entrance with a blue glass façade and red porch canopy') },
  { slug: 'gmc-bhilwara', name: 'GMC Bhilwara', category: 'government', location: 'Bhilwara', cover: img('gmc-bhilwara', 1, 'photo', 'Government Medical College campus in Bhilwara with pink buildings and a glass entrance block') },
  { slug: 'gmc-pali', name: 'GMC Pali Medical College', category: 'government', location: 'Pali', cover: img('gmc-pali', 1, 'photo', 'Long low-rise medical college building in Pali') },
  { slug: 'civil-hospital', name: 'Civil Hospital', category: 'government', cover: img('civil-hospital', 1, 'photo', 'Civil Hospital entrance block with a decorative façade panel') },
  { slug: 'eye-hospital', name: 'Eye Hospital', category: 'government', cover: img('eye-hospital', 1, 'photo', 'Eye Hospital entrance canopy with bilingual signage') },
  { slug: 'gpsc', name: 'GPSC', category: 'government', cover: img('gpsc', 1, 'model', 'Architectural scale model of the GPSC building and its landscaped grounds') },
  { slug: 'sarkari-vasahat-vastrapur', name: 'Sarkari Vasahat', category: 'government', location: 'Vastrapur', cover: img('sarkari-vasahat-vastrapur', 1, 'photo', 'Sarkari Vasahat government housing blocks in Vastrapur seen from the road') },
];

export const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c])) as Record<CategorySlug, Category>;

export const featuredProjects = projects
  .filter((p) => p.featured)
  .sort((a, b) => (a.featured ?? 99) - (b.featured ?? 99));

export const projectsIn = (slug: CategorySlug) => projects.filter((p) => p.category === slug);

export const projectHref = (p: Project) => `/projects/${p.slug}/`;

/** Default overview when a project has no written summary yet. */
export function projectSummary(p: Project): string {
  if (p.summary) return p.summary;
  const where = p.location ? ` in ${p.location}` : '';
  switch (p.category) {
    case 'residential':
      return `${p.name} is a residential project${where} in Brahmani Buildcon's residential portfolio.`;
    case 'commercial':
      return `${p.name} is a commercial project${where} in the Brahmani Buildcon portfolio.`;
    case 'hostel-pg':
      return `${p.name} is a hostel / PG building${where} constructed by Brahmani Buildcon.`;
    case 'government':
      return `${p.name}${where} is part of Brahmani Buildcon's government and institutional portfolio.`;
  }
}

/** Short label shown on renders/models so they are never mistaken for photos of finished work. */
export const mediaLabel = (m: Media) => (m.kind === 'render' ? 'Design render' : m.kind === 'model' ? 'Architectural model' : null);
