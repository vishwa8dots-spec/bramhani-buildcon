import type { Media } from './types';
import type { CategorySlug } from './projects';

export interface Service {
  /** Used as the anchor on /services/ (e.g. /services/#commercial-construction) */
  slug: string;
  title: string;
  /** One sentence for cards */
  short: string;
  /** One or two paragraphs for the Services page */
  body: string[];
  /** Bullet list of typical work covered */
  covers: string[];
  image: Media;
  /** Related project category page, when one exists */
  category?: CategorySlug;
  /** Value pre-selected in the enquiry form's "Project type" */
  enquiryType: string;
  linkLabel: string;
}

export const services: Service[] = [
  {
    slug: 'project-planning-management',
    title: 'Project Planning & Management',
    short: 'Scope, sequencing, coordination and site oversight from the first drawing to handover.',
    body: [
      'Planning decides how smoothly a building goes up. We work through the scope, construction sequence, schedule and budget with you before work starts, then coordinate the teams and materials on site so each stage follows the agreed plan.',
      'The service suits private developers who want one accountable construction partner and public bodies running projects with fixed timelines.',
    ],
    covers: ['Scope and schedule planning', 'Construction sequencing', 'Site and contractor coordination', 'Progress tracking through to handover'],
    image: {
      src: '/media/renders/render-louvre-facade-01',
      responsive: true,
      alt: 'Design render of an eight-storey building with white frames, brown louvre panels and ground-floor shops',
      kind: 'render',
    },
    enquiryType: 'Project planning & management',
    linkLabel: 'Explore planning & management',
  },
  {
    slug: 'residential-construction',
    title: 'Residential Construction',
    short: 'Apartments, housing schemes and homes built for developers and private owners.',
    body: [
      'Our residential work covers apartment towers, housing schemes, bungalows, villas, duplexes and row houses. We pay attention to layouts, structure and finishing so homes stay comfortable and durable for the people who live in them.',
      'Planning can include Vastu-led layouts where the client asks for them. The residential portfolio includes projects for well-known Ahmedabad developers in areas such as Bopal, Bodakdev, Naranpura and Chandkheda.',
    ],
    covers: ['Apartment towers and housing schemes', 'Bungalows, villas and row houses', 'Duplex homes', 'Gated communities'],
    image: {
      src: '/media/projects/gala-gardenia/gala-gardenia-exterior-01.webp',
      alt: 'Gala Gardenia residential towers in Bopal with brown and cream façades',
      kind: 'photo',
    },
    category: 'residential',
    enquiryType: 'Residential construction',
    linkLabel: 'Explore residential construction',
  },
  {
    slug: 'commercial-construction',
    title: 'Commercial Construction',
    short: 'Office buildings, malls, showrooms and mixed-use commercial complexes.',
    body: [
      'We build workspaces and retail buildings that have to perform for tenants and owners: office spaces, business parks, retail showrooms, shopping complexes, warehouses and multi-use commercial buildings.',
      'Commercial projects in the portfolio include malls, office buildings and mixed-use complexes along major Ahmedabad corridors such as SG Highway.',
    ],
    covers: ['Office spaces and business parks', 'Retail showrooms and shopping complexes', 'Warehouses and industrial sheds', 'Multi-use commercial buildings'],
    image: {
      src: '/media/projects/alpha-one-mall/alpha-one-mall-exterior-01.webp',
      alt: 'Visitors walking towards the entrance canopy of Alpha One Mall',
      kind: 'photo',
      position: '50% 60%',
    },
    category: 'commercial',
    enquiryType: 'Commercial construction',
    linkLabel: 'Explore commercial construction',
  },
  {
    slug: 'hostel-pg-construction',
    title: 'Hostel & PG Construction',
    short: 'Student hostels, corporate PGs and co-living buildings delivered ready to operate.',
    body: [
      'Hostel and PG buildings need space-efficient rooms, good ventilation and natural light, safe circulation, and finishes that last through heavy daily use. We plan for fire safety, CCTV and secure access from the start.',
      'We can follow a turnkey model: design and construction followed by interiors, furniture and final setup, so the owner receives a building ready for residents.',
    ],
    covers: ['Student hostels and dormitories', 'Corporate PG accommodation', 'Co-living buildings', 'Turnkey fit-out with furniture'],
    image: {
      src: '/media/site/site-photo-mosaic-facade-01',
      responsive: true,
      alt: 'Multi-storey building with louvred balconies on every floor and a tiled feature wall',
      kind: 'photo',
    },
    category: 'hostel-pg',
    enquiryType: 'Hostel / PG construction',
    linkLabel: 'Explore hostel & PG construction',
  },
  {
    slug: 'construction-with-material',
    title: 'Construction with Material',
    short: 'Construction delivered together with material sourcing, based on the agreed scope.',
    body: [
      'With this option we take responsibility for both construction and the supply of materials covered by the contract. You deal with one team for labour, materials and workmanship instead of coordinating separate suppliers.',
      'The material specification and quantities are agreed during planning, so quality expectations are clear before work begins.',
    ],
    covers: ['Material sourcing to the agreed specification', 'Labour and workmanship', 'Coordinated deliveries to site', 'One point of responsibility'],
    image: {
      src: '/media/site/site-photo-shopfront-building-01',
      responsive: true,
      alt: 'Seven-storey building with grey façade bands, white balcony railings and shuttered shops at ground level',
      kind: 'photo',
    },
    enquiryType: 'Construction with material',
    linkLabel: 'Explore construction with material',
  },
  {
    slug: 'government-infrastructure',
    title: 'Government & Infrastructure Projects',
    short: 'Public buildings, medical colleges, courts and government housing.',
    body: [
      'Brahmani Buildcon has worked on public-sector buildings including medical colleges, hospitals, a district court and government housing. Public projects demand careful documentation, adherence to specifications and steady progress against fixed timelines.',
      'The scope of this service also covers public utilities, road and drainage works, affordable housing and urban infrastructure improvements.',
    ],
    covers: ['Public and institutional buildings', 'Medical colleges and hospitals', 'Government housing', 'Roads, drainage and urban infrastructure'],
    image: {
      src: '/media/projects/district-court-vadodara/district-court-vadodara-exterior-01.webp',
      alt: 'District Court building in Vadodara with a central arched entrance and landscaped forecourt',
      kind: 'photo',
    },
    category: 'government',
    enquiryType: 'Government & infrastructure',
    linkLabel: 'Explore government projects',
  },
];

export const enquiryTypes = [...services.map((s) => s.enquiryType), 'Other / not sure yet'];
