# Brahmani Buildcon website

Astro 5 + React 19 + TypeScript, GSAP/ScrollTrigger and Three.js. Builds to plain static files (`dist/`) for Hostinger, plus one small PHP file for the enquiry form.

Requires **Node.js 20.3 or newer** (Node 22 LTS recommended).

---

## Run it on Windows (VS Code)

1. **Open the folder** `D:\Vishwa Development\Brahmani Buildcon` in VS Code (File → Open Folder).
2. **Open the terminal**: View → Terminal (or press <kbd>Ctrl</kbd>+<kbd>`</kbd>).
3. **Install dependencies** (first time only):
   ```
   npm install
   ```
4. **Start the local site**:
   ```
   npm run dev
   ```
   Open the address it prints (usually http://localhost:4321). Changes appear as you save.
   *The enquiry form cannot send from `npm run dev` because PHP doesn't run there. It will show the "could not be sent" message, which is expected.*
5. **Build for upload**:
   ```
   npm run build
   ```
   The finished website is in the `dist` folder.

---

## Upload to Hostinger

1. In hPanel → **Files → File Manager**, open `public_html` for the domain.
2. Back up and remove the old WordPress files when you are ready to switch (keep a full backup first).
3. Upload **the contents of `dist/`** (not the `dist` folder itself) into `public_html`.
   Make sure the hidden files `.htaccess` and `api/.htaccess` are included. In File Manager, enable "Show hidden files".
4. Set up the enquiry form (next section).

### Enquiry form (PHP handler)

The form posts to `/api/enquiry.php`, which is included in the upload. It needs a config file with the email settings:

1. hPanel → **Emails**: create a mailbox such as `website@brahmanibuildcon.com` (this is the sender).
2. Copy `public/api/config.sample.php` and fill in:
   - `to` = where enquiries go (default `construct@brahmanibuildcon.com`)
   - `from_email` / SMTP `username` = the mailbox from step 1
   - SMTP `password` = that mailbox's password
   - `allowed_origins` = your domain(s), and the temporary domain while testing
3. Save it as **`enquiry-config.php` in the folder that contains `public_html`** (e.g. `/home/u123456/domains/brahmanibuildcon.com/enquiry-config.php`). It cannot be downloaded from there.
   Alternative: `public_html/api/config.php` (download is blocked by `api/.htaccess`).
4. Hostinger's SMTP is `smtp.hostinger.com`, port `465`, `ssl` (already the sample's default).

**Spam protection**: hidden honeypot field, minimum fill time, 5 enquiries per IP per hour, server-side validation, link-spam check, and an origin check.

**No PHP on your plan?** Create a form at an external form service (e.g. Formspree). In `.env`, set `PUBLIC_ENQUIRY_ENDPOINT=https://formspree.io/f/xxxx` and rebuild. The form expects a JSON reply containing `"ok": true`, which Formspree sends.

### Temporary domain vs. final domain

Create a `.env` file (copy `.env.example`) before `npm run build`:

| | Temporary Hostinger domain | Final domain |
|---|---|---|
| `SITE_URL` | `https://<temporary-address>` | `https://brahmanibuildcon.com` |
| `PUBLIC_ALLOW_INDEXING` | `false` (adds `noindex`, robots.txt blocks all) | `true` |

Rebuild and re-upload when you switch.

### After going live, check

- Home page, a project page, and an article load over **https**.
- Old URLs still work: `/about-us/`, `/services/`, `/residential-projects/`, `/commercial-projects/`, `/hostel-pg-house/`, `/government-projects/`, `/contact-us/`, `/blogs/`, `/blogs/2/`, and any article, e.g. `/rcc-frame-vs-load-bearing-construction/`.
- Tap both phone numbers and the email on a phone.
- Send a **test enquiry** from `/contact-us/` and confirm the email arrives at `construct@brahmanibuildcon.com`.
- `https://brahmanibuildcon.com/sitemap-index.xml` and `/robots.txt` open. Submit the sitemap in Google Search Console.
- A made-up URL shows the branded 404 page.

---

## Common edits

### Phone numbers, email, address, social links, figures
All in **`src/data/site.ts`**. Every page reads from it. Remove a social entry to hide that icon, and remove a `stats` entry to hide that figure.

### Company profile PDF
Put the file at `public/media/documents/brahmani-buildcon-company-profile.pdf`, then in `src/data/site.ts` set
`profilePdf: '/media/documents/brahmani-buildcon-company-profile.pdf'`.
Download links then appear on Home, About, and in the footer.

### Logo and its four hover colours
- Logo file: `media-source/uploads/5.png` → run `npm run media` (rebuilds the logo, favicon, and share image). If the new logo has a different size, update `logo.width/height` in `src/data/site.ts`.
- Hover colours: `--logo-c1` … `--logo-c4` at the top of `src/styles/global.css`.

### Hero photo / hero video
- Photo: replace `media-source/uploads/3.jpg` (keep it portrait for the best mobile crop) and run `npm run media`.
- Video: put an MP4 (H.264, muted, ~10–20 s, under ~6 MB) in `public/media/hero/`, then set `hero.video: '/media/hero/your-clip.mp4'` in `src/data/site.ts`. Optionally add a smaller `videoMobile`. The poster shows first. A pause button appears automatically, and video is skipped for reduced-motion and data-saver users.
- Homepage film section: set `film.video` (and optional `film.captions` .vtt) in `src/data/site.ts`.

### Add or edit a project
1. Put images in `public/media/projects/<project-slug>/` named like `<project-slug>-exterior-01.webp` (JPG also works).
2. Run `npm run media` (records image sizes).
3. Add an entry in **`src/data/projects.ts`**:
   ```ts
   {
     slug: 'new-tower', name: 'New Tower', category: 'residential', location: 'Shela',
     status: 'Completed', year: '2025', scope: 'RCC structure and finishing',
     summary: 'One or two sentences about the project.',
     cover: img('new-tower', 1, 'photo', 'Describe what the photo shows'),
     gallery: [img('new-tower', 2, 'photo', '…')],
     featured: 3, // optional: show on the homepage
   },
   ```
   Leave out any fact you can't confirm; empty facts are hidden. Use `kind: 'render'` for design renders (they get a "Design render" label).
   Categories: `residential`, `commercial`, `hostel-pg`, `government`.
4. The project appears on `/projects/`, its category page, and `/projects/new-tower/`.

### Services text
`src/data/services.ts`.

### Articles (Insights)
One Markdown file per article in `src/content/insights/`. The filename becomes the URL (`my-article.md` → `/my-article/`). Copy an existing file's header (title, description, pubDate, cover) and write the body in Markdown.

---

## Project structure

```
src/
  components/
    layout/   header, top bar, logo, mobile menu, footer, page hero, SEO
    ui/       Button, TextLink, Icon, Picture
    motion/   motion.ts (scroll reveals), Loader
    home/     homepage sections
    projects/ cards, filter, gallery/lightbox, video dialog, category page
    forms/    EnquiryForm
    three/    3D construction sequence (Three.js, lazy-loaded)
  content/insights/   articles (Markdown)
  data/       site.ts · services.ts · projects.ts · clients.ts · media-manifest.json (generated)
  pages/      routes
  styles/     global.css (design tokens, buttons, links), components.css
public/
  .htaccess   https, 404 page, caching, old-URL redirects
  api/        enquiry.php, config.sample.php
  media/      brand, site, renders, projects, clients, insights (documents/, hero/ when added)
media-source/uploads/   your original files (not published)
scripts/
  process-media.mjs     npm run media
  import-wordpress.mjs  npm run import:wordpress (one-time migration, already run)
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local development server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run media` | Optimise uploads, rebuild favicon/share image, update image sizes |
| `npm run import:wordpress` | Re-import articles/images from the old WordPress site (only while it is still online) |

## Route migration

Every existing page keeps its URL. No redirects are needed for these:

| Old URL | New site |
|---|---|
| `/` | Home |
| `/about-us/` | About |
| `/services/` | Services (each service has an anchor, e.g. `/services/#commercial-construction`) |
| `/residential-projects/`, `/commercial-projects/`, `/hostel-pg-house/`, `/government-projects/` | Category pages |
| `/contact-us/` | Contact |
| `/blogs/`, `/blogs/2/` … `/blogs/6/` | Insights index |
| `/<article-slug>/` (34 articles) | Same URL, migrated content |

New URLs: `/projects/`, `/projects/<slug>/` (46 project pages), `/privacy/`, `/404.html`.
Permanent redirects in `public/.htaccess`: `/blogs/page/N/` → `/blogs/N/`; WordPress category/tag/author/feed URLs → `/blogs/`; `/privacy-policy/` → `/privacy/`; old sitemap URLs → `/sitemap-index.xml`; http → https; www → apex.
