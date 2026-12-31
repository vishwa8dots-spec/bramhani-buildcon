/**
 * Leadership / team page content.
 *
 * The founder entry uses facts already published on the site.
 * Team: real names and roles from "details of Brahmani Teams.xlsx" (Dec 2026).
 * Add a `photo` for each person when available.
 *  - photo: path to a portrait photo (4:5) in public/media/leadership/, e.g.
 *           '/media/leadership/rakesh-patel.jpg'. While null, a drawn illustration is shown.
 */
import { site } from './site';

export interface Member {
  name: string;
  role: string;
  /** team the person belongs to, used for the small label on the card */
  team: 'Leadership' | 'Technical' | 'Site' | 'Administration';
  photo: string | null;
  /** hue for the drawn illustration */
  hue: number;
}

export const founder = {
  name: site.founder,
  role: 'Founder',
  photo: '/media/leadership/founder/mansukhbhai-patel.webp' as string | null,
  story: [
    `${site.name} began in ${site.foundingYear} as ${site.formerName}, built on the vision of ${site.founder}. One of the company's earliest projects was the first building of Raj Garden Tower in Ahmedabad.`,
    `From those first sites grew a business with its own technical, site and administration teams, and in ${site.currentNameSince} the company continued under the name ${site.name}. The approach set at the start still guides the work today: plan carefully, build with in-house teams, and hand over what was agreed.`,
  ],
  facts: [
    { value: String(site.foundingYear), label: 'First construction sites' },
    { value: 'Raj Garden Tower', label: 'Early landmark project' },
    { value: String(site.currentNameSince), label: `Renamed ${site.name}` },
  ],
};

/**
 * Directors: the founder's sons.
 *
 * PHOTOS: each portrait is in  public/media/leadership/directors/  named after the slug below:
 *   srinath-patel.webp   and   nishit-patel.webp   (.webp, .jpg, .jpeg or .png all work)
 * Best: a portrait (taller than wide, about 4:5), at least 800 x 1000 px, face in the upper third.
 * The Leadership page picks the file up automatically on the next build; until then a gold monogram is shown.
 * Replace `text` with each director's own profile when available.
 */
export const directors = [
  {
    name: 'Srinath Patel',
    slug: 'srinath-patel',
    role: 'Director',
    photo: null as string | null,
    hue: 210,
    text: `Works alongside our technical, site and administration teams so that every ${site.name} project is planned carefully and handed over as agreed.`,
  },
  {
    name: 'Nishit Patel',
    slug: 'nishit-patel',
    role: 'Director',
    photo: null as string | null,
    hue: 160,
    text: `Helps steer the company's residential, commercial and public projects across Gujarat with the same focus on quality and transparency.`,
  },
];

export const team: Member[] = [
  { name: 'Harshil Baraiya', role: 'Accountant', team: 'Administration', photo: null, hue: 38 },
  { name: 'Harshil More', role: 'Accountant', team: 'Administration', photo: null, hue: 210 },
  { name: 'Parth Patel', role: 'Engineer', team: 'Technical', photo: null, hue: 160 },
  { name: 'Vivek Kapadiya', role: 'Engineer', team: 'Technical', photo: null, hue: 12 },
  { name: 'Jitendra Ranpariya', role: 'Supervisor', team: 'Site', photo: null, hue: 270 },
  { name: 'Sankrt Bavisa', role: 'Supervisor', team: 'Site', photo: null, hue: 95 },
  { name: 'Ilesh Thakor', role: 'Supervisor', team: 'Site', photo: null, hue: 28 },
  { name: 'Jerambhai Munjpara', role: 'Supervisor', team: 'Site', photo: null, hue: 330 },
  { name: 'Jayeshbhai Vadaliya', role: 'Supervisor', team: 'Site', photo: null, hue: 195 },
  { name: 'Satishbhai Katara', role: 'Engineer', team: 'Technical', photo: null, hue: 50 },
  { name: 'Dhruv Talpada', role: 'Supervisor', team: 'Site', photo: null, hue: 140 },
  { name: 'Uday Girase', role: 'Safety Engineer', team: 'Technical', photo: null, hue: 300 },
  { name: 'Yash Aandani', role: 'Digital & Web Co-ordinator', team: 'Administration', photo: null, hue: 225 },
];

/** what the teams cover, shown as six groups of five */
export const expertise = [
  { title: 'Planning & Pre-construction', items: ['Feasibility & site study', 'Drawing coordination', 'BOQ & estimation', 'Programme scheduling', 'GDCR & RERA paperwork'] },
  { title: 'Engineering', items: ['Structural review', 'RCC frame design checks', 'MEP coordination', 'Value engineering', 'Shop drawings'] },
  { title: 'Site Execution', items: ['Excavation & foundations', 'RCC & masonry', 'Finishing works', 'Manpower planning', 'Daily progress reports'] },
  { title: 'Quality & Safety', items: ['Material testing', 'Stage-wise checklists', 'Third-party audits', 'Safety inductions', 'Snag closure'] },
  { title: 'Procurement & Accounts', items: ['Vendor selection', 'Rate negotiation', 'Milestone billing', 'GST & compliance', 'Cost tracking'] },
  { title: 'Handover & After-care', items: ['Final inspections', 'As-built records', 'Completion certificates', 'Client walkthroughs', 'Defect liability support'] },
];

export const weDo = [
  'Put a senior person on every site',
  'Share progress every week, good or bad',
  'Test materials before they go in',
  'Put changes in writing',
  'Pay our crews and vendors on time',
  'Keep sites clean and safe',
  'Plan the next stage before the current one ends',
  'Hand over what was agreed',
];

export const weDont = [
  'Hand our sites to unknown subcontractors',
  'Hide delays until the next meeting',
  'Swap specified materials quietly',
  'Bill ahead of work done',
  'Skip curing to save a day',
  'Leave snags for the client to find',
  'Promise dates we cannot keep',
  'Disappear after handover',
];
