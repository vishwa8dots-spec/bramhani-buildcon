/**
 * Company information — the single place to edit contact details, social links,
 * hero media and published figures. Every page reads from here.
 */

export const site = {
  name: 'Brahmani Buildcon',
  legalName: 'Brahmani Buildcon',
  formerName: 'Shri Krushna Construction',
  foundingYear: 1997,
  currentNameSince: 2015,
  founder: 'Mansukhbhai Patel',
  tagline: 'Residential, commercial, hostel and infrastructure construction in Ahmedabad and across Gujarat.',
  description:
    'Brahmani Buildcon is an Ahmedabad construction company working since 1997 on residential, commercial, hostel / PG and government projects across Gujarat.',

  phones: [
    { display: '+91 99099 99691', href: 'tel:+919909999691', e164: '+919909999691' },
    { display: '+91 99988 69199', href: 'tel:+919998869199', e164: '+919998869199' },
  ],
  /** WhatsApp chat number (used by every WhatsApp button) */
  whatsapp: '+919909999691',
  email: 'construct@brahmanibuildcon.com',

  address: {
    line1: 'A-507, Shaligram Lakeview',
    line2: 'Near Vaishnodevi Circle',
    city: 'Ahmedabad',
    region: 'Gujarat',
    postalCode: '382421',
    country: 'IN',
  },
  geo: { lat: 23.1365309, lng: 72.5498275 },
  /** Opens the Google Maps app / site with the company listing. */
  directionsUrl:
    'https://www.google.com/maps/place/Brahmani+Buildcon/@23.1365422,72.5494435,1013m/data=!3m1!1e3!4m15!1m8!3m7!1s0x395e83039b59b1a1:0x589bcf2540b7a259!2sBrahmani+Buildcon!8m2!3d23.1365309!4d72.5498275!10e5!16s%2Fg%2F11ybx_c2yx!3m5!1s0x395e83039b59b1a1:0x589bcf2540b7a259!8m2!3d23.1365309!4d72.5498275!16s%2Fg%2F11ybx_c2yx?entry=ttu&g_ep=EgoyMDI2MTIxNC4wIKXMDSoASAFQAw%3D%3D',
  /** Loaded only after the visitor clicks "Show map" on the Contact page. */
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1013!2d72.5498275!3d23.1365309!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e83039b59b1a1%3A0x589bcf2540b7a259!2sBrahmani%20Buildcon!5e0!3m2!1sen!2sin!4v1734700000000!5m2!1sen!2sin',

  /** Remove an entry to hide that icon everywhere. */
  social: [
    { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/brahmanibuildcon' },
    { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/brahmanibuildcon/' },
    { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/company/brahmanibuildcon/' },
  ] as const,

  /**
   * Company profile PDF. Put the file in public/media/documents/ and set the path,
   * e.g. '/media/documents/brahmani-buildcon-company-profile.pdf'.
   * While null, every "Download company profile" link stays hidden.
   */
  profilePdf: null as string | null,

  logo: {
    src: '/media/brand/brahmani-buildcon-logo.png',
    width: 735,
    height: 175,
  },

  /**
   * Homepage hero. `video` / `videoMobile` are optional MP4 paths under public/media/hero/.
   * The poster is always shown first and stays when video is missing, blocked or
   * reduced motion is on.
   */
  hero: {
    /** Home hero background video: 1080p AV1 WebM. Browsers that cannot play AV1 (older Safari / iPhone) get `videoFallback`. */
    video: '/media/video/Brahmani-hero-1080p.webm' as string | null,
    videoFallback: '/media/video/Home-hero-video.mp4' as string | null,
    videoMobile: null as string | null,
    videoPoster: '/media/video/brahmani-hero-poster-1920.jpg',
    videoPosterMobile: '/media/video/brahmani-hero-poster-960.jpg',
    poster: '/media/site/site-photo-mosaic-facade-01',
    posterAlt: 'Completed eight-storey Brahmani Buildcon building with a multicoloured tiled façade and timber-tone louvred balconies',
    secondary: '/media/site/site-photo-curved-facade-01',
    secondaryAlt: 'Mid-rise building with a curved plaster façade and recessed windows, photographed from the site boundary',
  },

  /**
   * Homepage film section. Set `video` to an MP4 under public/media/ to show the
   * Play button and video dialog; `captions` is an optional .vtt file.
   */
  film: {
    video: null as string | null,
    captions: null as string | null,
    title: 'On site with Brahmani Buildcon',
  },

  /**
   * Figures published on the previous website. Confirm them before launch;
   * delete an entry to hide it.
   */
  stats: [
    { value: 1997, suffix: '', label: 'Working in construction since' },
    { value: 55, suffix: '+', label: 'Construction projects completed across Gujarat' },
    { value: 20, suffix: '+', label: 'Million sq. ft. constructed' },
    { value: 35, suffix: '+', label: 'Years of industry experience' },
  ],
};

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about-us/' },
  { label: 'Leadership', href: '/leadership/' },
  { label: 'Services', href: '/services/' },
  {
    label: 'Projects',
    href: '/projects/',
    children: [
      { label: 'All Projects', href: '/projects/' },
      { label: 'Residential', href: '/residential-projects/' },
      { label: 'Commercial', href: '/commercial-projects/' },
      { label: 'Hostel / PG House', href: '/hostel-pg-house/' },
      { label: 'Government', href: '/government-projects/' },
    ],
  },
  { label: 'Blogs', href: '/blogs/' },
  { label: 'Contact', href: '/contact-us/' },
] as const;

export const fullAddress = `${site.address.line1}, ${site.address.line2}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}`;

/** One source for "years of experience", so every page shows the same number. */
export const experienceYears = site.stats.find((s) => /years/i.test(s.label))?.value ?? 35;
