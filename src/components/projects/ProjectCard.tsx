import './projects.css';

export interface CardData {
  slug: string;
  name: string;
  categoryLabel: string;
  category: string;
  location?: string;
  status?: string;
  href: string;
  image: { src: string; alt: string; width: number; height: number; position?: string; label?: string | null };
}

interface Props {
  project: CardData;
  size?: 'default' | 'large';
  headingLevel?: 2 | 3;
  eager?: boolean;
}

const statusTone = (s?: string) => {
  const v = (s ?? '').toLowerCase();
  if (v.includes('ongoing') || v.includes('progress') || v.includes('under')) return 'live';
  if (v.includes('upcoming') || v.includes('planned')) return 'soon';
  return 'done';
};

/** Project card. Rendered statically by Astro (no JS) and reused by the filter island. */
export default function ProjectCard({ project: p, size = 'default', headingLevel = 3, eager = false }: Props) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`pcard pcard--${size}`} data-reveal-item data-tilt data-spotlight>
      <a href={p.href} className="pcard__link">
        <div className="pcard__media media" data-reveal="image">
          <img
            src={p.image.src}
            width={p.image.width}
            height={p.image.height}
            alt={p.image.alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            style={p.image.position ? { objectPosition: p.image.position } : undefined}
          />
          <span className="pcard__shade" aria-hidden="true" />
          <span className="pcard__chips" data-reveal-meta>
            <span className="pcard__chip">{p.categoryLabel}</span>
            {p.status && (
              <span className={`pcard__chip pcard__chip--status is-${statusTone(p.status)}`}>
                <i aria-hidden="true" />
                {p.status}
              </span>
            )}
          </span>
          {p.image.label && <span className="media-label">{p.image.label}</span>}
          <span className="pcard__view" aria-hidden="true">
            View project
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </span>
        </div>
        <div className="pcard__meta">
          <div className="pcard__text">
            <H className="pcard__name" data-reveal-meta>
              <span className="tlink__label">{p.name}</span>
            </H>
            {p.location && (
              <p className="pcard__loc" data-reveal-meta>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
                  <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
                  <circle cx="12" cy="9.5" r="2.5" />
                </svg>
                {p.location}
              </p>
            )}
          </div>
          <span className="pcard__arrow" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </a>
    </article>
  );
}
