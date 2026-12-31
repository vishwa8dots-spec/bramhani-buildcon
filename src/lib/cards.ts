import { categoryBySlug, mediaLabel, projectHref, type Project } from '../data/projects';
import type { CardData } from '../components/projects/ProjectCard';
import { largestSrc, mediaSize } from './media';

export function toCard(p: Project): CardData {
  const size = mediaSize(p.cover);
  return {
    slug: p.slug,
    name: p.name,
    category: p.category,
    categoryLabel: categoryBySlug[p.category].label,
    location: p.location,
    status: p.status,
    href: projectHref(p),
    image: {
      src: largestSrc(p.cover),
      alt: p.cover.alt,
      width: size.width,
      height: size.height,
      position: p.cover.position,
      label: mediaLabel(p.cover),
    },
  };
}
