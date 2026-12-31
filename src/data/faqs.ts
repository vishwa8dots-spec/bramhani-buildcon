/**
 * Frequently asked questions, grouped by page.
 * The six "core" questions come from the FAQ on the previous website (brahmanibuildcon.com).
 * The page-specific questions use only facts already published on this site.
 */
import { site } from './site';

export interface Faq {
  q: string;
  a: string;
}

const stat = (re: RegExp) => site.stats.find((s) => re.test(s.label));
const yrs = stat(/years/i);
const proj = stat(/project/i);
const sqft = stat(/sq/i);
const yearsTxt = `${yrs?.value ?? 35}${yrs?.suffix ?? '+'}`;
const projTxt = `${proj?.value ?? 55}${proj?.suffix ?? '+'}`;
const sqftTxt = `${sqft?.value ?? 20}${sqft?.suffix ?? '+'} million sq. ft.`;
const phone = site.phones[0].display;

/* ---------- From the previous website ---------- */
const best: Faq = {
  q: 'What makes Brahmani Buildcon the best construction company in Ahmedabad?',
  a: `${yearsTxt} years of industry experience, ${projTxt} successfully completed projects and ${sqftTxt} constructed across Gujarat. We are known for quality construction, a transparent process and on-time delivery.`,
};
const resCom: Faq = {
  q: 'Do you handle both residential and commercial construction projects?',
  a: 'Yes. We build both residential and commercial projects and offer end-to-end solutions for each, from apartment towers and housing schemes to offices, showrooms and mixed-use complexes.',
};
const planning: Faq = {
  q: 'Can you manage projects from planning to execution?',
  a: 'Yes. Our project planning and management service covers the whole journey: concept and design coordination, execution on site and the final handover.',
};
const material: Faq = {
  q: 'Do you offer construction with material services?',
  a: 'Yes. Under construction with material we supply top-grade materials along with skilled workmanship, so one team is responsible for both.',
};
const areas: Faq = {
  q: 'In which areas of Ahmedabad do you provide construction services?',
  a: 'We work across Ahmedabad, including Satellite, SG Highway, Bopal and Bodakdev, and in the surrounding regions of Gujarat.',
};
const quote: Faq = {
  q: 'How can I get a quote or consultation?',
  a: `Call us on ${phone} or send an enquiry from the Contact page for a free consultation with our team.`,
};

/* ---------- Page-specific ---------- */
const since: Faq = {
  q: 'How long has Brahmani Buildcon been in construction?',
  a: `The company has been working in construction since ${site.foundingYear}. It began as ${site.formerName} and has continued under the name ${site.name} since ${site.currentNameSince}.`,
};
const founder: Faq = {
  q: 'Who founded Brahmani Buildcon?',
  a: `The company was founded on the vision of ${site.founder}. One of its earliest projects was the first building of Raj Garden Tower in Ahmedabad.`,
};
const inhouse: Faq = {
  q: 'Do you use your own teams on site?',
  a: 'Yes. Projects are run by our own technical, site and administration teams, which keeps planning, quality checks and reporting in one place.',
};
const govt: Faq = {
  q: 'Do you take on government and public projects?',
  a: 'Yes. We build for public bodies as well as private clients, including medical colleges, courts and public housing.',
};
const hostel: Faq = {
  q: 'Do you build hostels and PG buildings?',
  a: 'Yes. We construct hostel and PG buildings for institutions and private owners, planned for daily use by many residents.',
};
const renders: Faq = {
  q: 'Are the project images real photographs?',
  a: 'Most are photographs of our sites. Images marked “Design render” are the developer’s architectural renders, and “Architectural model” marks a photograph of a scale model.',
};
const visit: Faq = {
  q: 'Where is your office?',
  a: `Our office is at ${site.address.line1}, ${site.address.line2}, ${site.address.city}. Use “Get directions” on this page for the Google Maps route.`,
};
const reply: Faq = {
  q: 'What details should I share in my enquiry?',
  a: 'Your name, phone number and project type are enough to start. If you can, add the location, plot size, number of floors and timeline so we can prepare for the first conversation.',
};
const team: Faq = {
  q: 'Who will I deal with during my project?',
  a: 'Our engineers, site leads and office teams stay close to every project, so you have a direct line to the people running your site.',
};
const careers: Faq = {
  q: 'Is Brahmani Buildcon hiring?',
  a: 'We welcome engineers, site supervisors and office staff who want to build across Gujarat. Send your details through the Contact page.',
};

export const faqs = {
  home: [best, resCom, planning, material, areas, quote],
  about: [since, founder, best, inhouse, areas, quote],
  leadership: [founder, team, inhouse, careers, quote],
  services: [planning, material, resCom, hostel, govt, quote],
  projects: [resCom, renders, areas, govt, quote],
  residential: [resCom, material, areas, renders, quote],
  commercial: [resCom, planning, areas, renders, quote],
  'hostel-pg': [hostel, material, planning, quote],
  government: [govt, inhouse, planning, quote],
  contact: [quote, reply, visit, areas, planning],
} satisfies Record<string, Faq[]>;

export type FaqPage = keyof typeof faqs;
