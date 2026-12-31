# Media inventory

## Your uploads (`media-source/uploads/`)

| Original | Type | Orientation / size | Output (`public/media/…`) | Kind | Used for | Alt text (summary) |
|---|---|---|---|---|---|---|
| `3.jpg` | Photo | Portrait 960×1280 | `site/site-photo-mosaic-facade-01-{480,960}.{avif,webp,jpg}` | Completed-building site photo | Homepage hero poster, About hero, Hostel & PG service, share image | Eight-storey building with a multicoloured tiled façade and louvred balconies |
| `2.jpg` | Photo | Portrait 960×1280 | `site/site-photo-shopfront-building-01-…` | Site photo | Homepage intro, "Construction with Material" service | Seven-storey building with grey façade bands and ground-floor shop shutters |
| `4.jpg` | Photo | Portrait 960×1280 | `site/site-photo-curved-facade-01-…` | Site photo | Hero inset, film section, footer CTA background, About | Mid-rise building with a curved plaster façade |
| `1.png` | **Design render** | Portrait 1086×1448 | `renders/render-louvre-facade-01-{540,1086}.…` | Render (labelled on site) | Project Planning & Management service | Design render, white frames with brown louvre panels |
| `5.png` | Logo | 735×175, transparent | `brand/brahmani-buildcon-logo.{png,webp}`, `/favicon-32.png`, `/apple-touch-icon.png`, `/icon-512.png`, `brand/share-default.jpg` | Brand | Header, loader, footer, favicon, share image | — |

**Project names for uploads 2, 3 and 4 are unknown.** They are used as general site photography, not as named projects. When you know which project each belongs to (and its category), add a project entry and re-use the files. Upload 3 is currently illustrating the Hostel & PG service; please confirm that fits.

No videos, team/office photos or company profile PDF were supplied. Those slots are hidden until added.

## Migrated from the previous website

- **Projects**: 46 projects, 47 images → `public/media/projects/<slug>/<slug>-exterior-0N.webp` (max 1800 px wide).
  - Photographs: Gala Gardenia, Alpha One Mall, Wide Angle, City Gold, and all government projects.
  - Architectural model: GPSC.
  - All other residential/commercial images are **developer design renders** and are labelled "Design render" on the site.
- **Client logos**: 31 → `public/media/clients/client-01…31.webp` (names in `src/data/clients.ts`, identified from the logos).
- **Articles**: 34 articles plus their cover and inline images → `src/content/insights/*.md`, `public/media/insights/<slug>/`.
  - One article (`commercial-real-estate-projects-ahmedabad`) has no cover, because WordPress refused access to that image.
