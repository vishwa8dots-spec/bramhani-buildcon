import { useCallback, useEffect, useRef, useState } from 'react';
import ProjectCard, { type CardData } from './ProjectCard';
import './projects.css';

interface FilterOption {
  /** value used in ?category= */
  value: string;
  label: string;
}
interface Props {
  projects: CardData[];
  options: FilterOption[];
}

const ALL = 'all';
const readParam = (valid: string[]) => {
  const v = new URLSearchParams(window.location.search).get('category') ?? ALL;
  return valid.includes(v) ? v : ALL;
};

/**
 * Filterable project grid. The server renders the full list (works without JS);
 * after hydration the filter reads/writes ?category= and follows Back/Forward.
 */
export default function ProjectFilter({ projects, options }: Props) {
  const values = [ALL, ...options.map((o) => o.value)];
  const [active, setActive] = useState(ALL);
  const [shown, setShown] = useState(ALL);
  const [fading, setFading] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const reduce = useRef(false);

  const apply = useCallback((value: string) => {
    setActive(value);
    window.clearTimeout(timer.current);
    if (reduce.current) {
      setShown(value);
      return;
    }
    setFading(true);
    timer.current = window.setTimeout(() => {
      setShown(value);
      setFading(false);
    }, 170);
  }, []);

  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const initial = readParam(values);
    setActive(initial);
    setShown(initial);
    const onPop = () => apply(readParam(values));
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = (value: string) => {
    if (value === active) return;
    const url = new URL(window.location.href);
    if (value === ALL) url.searchParams.delete('category');
    else url.searchParams.set('category', value);
    window.history.pushState({ category: value }, '', url);
    apply(value);
  };

  const list = shown === ALL ? projects : projects.filter((p) => p.category === shown);
  const count = (v: string) => (v === ALL ? projects.length : projects.filter((p) => p.category === v).length);
  const activeLabel = active === ALL ? 'all categories' : options.find((o) => o.value === active)?.label;

  return (
    <div>
      <div className="pfilter" role="group" aria-label="Filter projects by category">
        {[{ value: ALL, label: 'All' }, ...options].map((o) => (
          <button key={o.value} type="button" className="pfilter__btn" aria-pressed={active === o.value} onClick={() => select(o.value)}>
            {o.label}
            <span className="pfilter__count" aria-hidden="true">{count(o.value)}</span>
            <span className="sr-only">({count(o.value)} projects)</span>
          </button>
        ))}
      </div>

      <p className="pstatus" role="status" aria-live="polite">
        Showing {list.length} {list.length === 1 ? 'project' : 'projects'} in {activeLabel}
      </p>

      {list.length > 0 ? (
        <div className="pgrid" data-fading={fading}>
          {list.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      ) : (
        <div className="pempty" data-fading={fading}>
          <h2 className="h3">Projects for this category are being added</h2>
          <p className="muted">
            Our team can share details of comparable work on request.
          </p>
          <button type="button" className="btn btn--outline" onClick={() => select(ALL)}>
            <span>View All Projects</span>
          </button>
        </div>
      )}
    </div>
  );
}
