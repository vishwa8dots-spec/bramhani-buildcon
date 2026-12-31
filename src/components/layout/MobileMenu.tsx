import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './mobile-menu.css';

interface NavChild { label: string; href: string; current?: boolean }
interface NavItem { label: string; href: string; active?: boolean; children?: NavChild[] }
interface Props {
  nav: NavItem[];
  phones: { display: string; href: string }[];
  email: string;
  social: { label: string; href: string; icon: string }[];
  ctaHref?: string;
}

const icons: Record<string, ReactNode> = {
  phone: <path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  facebook: <path d="M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8.5A.5.5 0 0 1 14 8Z" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.3 6.7v.01" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
      <path d="M8 10.5V16M8 7.8v.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6S16 11.2 16 13v3" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
      <path d="m10.5 9.5 4 2.5-4 2.5v-5Z" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
};

function Svg({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {icons[name]}
    </svg>
  );
}

const DURATION = 320;

export default function MobileMenu({ nav, phones, email, social, ctaHref = '/contact-us/#enquiry' }: Props) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(() => nav.some((n) => n.children && n.active));
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollY = useRef(0);
  const panelId = useId();

  useEffect(() => setMounted(true), []);

  const lockScroll = () => {
    scrollY.current = window.scrollY;
    const b = document.body.style;
    b.position = 'fixed';
    b.top = `-${scrollY.current}px`;
    b.left = '0';
    b.right = '0';
    b.overflow = 'hidden';
  };
  const unlockScroll = () => {
    const b = document.body.style;
    b.position = b.top = b.left = b.right = b.overflow = '';
    window.scrollTo({ top: scrollY.current, behavior: 'instant' as ScrollBehavior });
  };

  const show = () => {
    setVisible(true);
    lockScroll();
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  };
  const hide = useCallback((returnFocus = true) => {
    setOpen(false);
    window.setTimeout(() => {
      setVisible(false);
      unlockScroll();
      if (returnFocus) triggerRef.current?.focus();
    }, DURATION);
  }, []);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  // Escape + focus trap
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        hide();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = [...panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((el) => el.offsetParent !== null);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [visible, hide]);

  // Close if the viewport grows to desktop while open
  useEffect(() => {
    if (!visible) return;
    const mq = window.matchMedia('(min-width: 1200px)');
    const onChange = () => mq.matches && hide(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [visible, hide]);

  // Restore scroll if unmounted while open
  useEffect(() => () => { if (document.body.style.position === 'fixed') unlockScroll(); }, []);

  const panel = (
    <div className="mm" data-state={open ? 'open' : 'closed'}>
      <div className="mm__overlay" onClick={() => hide()} aria-hidden="true" />
      <div className="mm__panel" ref={panelRef} id={panelId} role="dialog" aria-modal="true" aria-label="Site menu">
        <div className="mm__head">
          <span className="mm__title">Menu</span>
          <button ref={closeRef} type="button" className="mm__close" onClick={() => hide()} aria-label="Close menu">
            <Svg name="close" size={24} />
          </button>
        </div>

        <nav aria-label="Mobile">
          <ul className="mm__list" role="list">
            {nav.map((item, i) =>
              item.children ? (
                <li key={item.label} className="mm__row" style={{ ['--i' as string]: i }}>
                  <button type="button" className={`mm__link${item.active ? ' is-active' : ''}`} aria-expanded={projectsOpen} onClick={() => setProjectsOpen((v) => !v)}>
                    <span>{item.label}</span>
                    <span className="mm__chev"><Svg name="chevron" size={22} /></span>
                  </button>
                  <ul className="mm__sub" role="list" hidden={!projectsOpen}>
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <a href={c.href} className="mm__sublink" aria-current={c.current ? 'page' : undefined} onClick={() => hide(false)}>
                          {c.label}
                          <Svg name="arrow" size={18} />
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.label} className="mm__row" style={{ ['--i' as string]: i }}>
                  <a href={item.href} className={`mm__link${item.active ? ' is-active' : ''}`} aria-current={item.active ? 'page' : undefined} onClick={() => hide(false)}>
                    <span>{item.label}</span>
                    <Svg name="arrow" size={20} />
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="mm__contact">
          {phones.map((p) => (
            <a key={p.href} href={p.href} className="mm__contact-link">
              <Svg name="phone" size={18} />
              {p.display}
            </a>
          ))}
          <a href={`mailto:${email}`} className="mm__contact-link mm__email">
            <Svg name="mail" size={18} />
            {email}
          </a>
        </div>

        <a href={ctaHref} className="btn btn--primary btn--block btn--lg" onClick={() => hide(false)}>
          <span>Discuss Your Project</span>
          <svg className="btn__arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>

        {social.length > 0 && (
          <ul className="mm__social" role="list">
            {social.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener" aria-label={`${s.label} (opens in a new tab)`}>
                  <Svg name={s.icon} size={22} />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="mm-trigger"
        aria-expanded={open}
        aria-controls={visible ? panelId : undefined}
        aria-label="Open menu"
        onClick={() => (visible ? hide() : show())}
      >
        <Svg name="menu" size={26} />
        <span className="mm-trigger__text">Menu</span>
      </button>
      {mounted && visible && createPortal(panel, document.body)}
    </>
  );
}
