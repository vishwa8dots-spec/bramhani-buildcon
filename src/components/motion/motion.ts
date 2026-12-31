/**
 * Site-wide scroll reveals (GSAP + ScrollTrigger).
 *
 * Markup hooks:
 *   data-reveal="heading" | "text" | "image" | "line"
 *   data-reveal-group  → children with data-reveal-item stagger in
 *   data-count="55"    → number counts up once (static value is already in the HTML)
 *   data-tilt          → photo layer tilts slightly under a fine pointer
 *
 * Content is visible in the HTML. Animations use gsap.from(), so if this file fails
 * to load, nothing is hidden. Each reveal runs once.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'power3.out';

function init() {
  if (reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  const ctx = gsap.context(() => {
    // Play once and never reverse. Deliberately not `once: true`: a once-trigger that is
    // already scrolled past kills itself inside ScrollTrigger's refresh loop, which crashes
    // the refresh ("reading 'end'") and stops every trigger created after it.
    const once = (el: Element, start = 'top 88%') => ({ trigger: el, start, toggleActions: 'play none none none' });
    const seen = new WeakSet<Element>();
    const fresh = (batch: Element[]) => batch.filter((e) => !seen.has(e) && (seen.add(e), true));

    // Section headings (marked or not): words rise out of a mask one after another.
    const SKIP = '.hero, .phero, [data-no-split], .sr-only';
    const headings = new Set<HTMLElement>([
      ...gsap.utils.toArray<HTMLElement>('[data-reveal="heading"]'),
      ...gsap.utils.toArray<HTMLElement>('main h2, .footer-cta h2'),
    ]);
    headings.forEach((el) => {
      if (el.closest(SKIP)) return;
      const words = splitWords(el);
      if (!words.length) {
        gsap.from(el, { y: 26, autoAlpha: 0, duration: 0.65, ease: EASE, scrollTrigger: once(el) });
        return;
      }
      gsap.from(words, {
        yPercent: 115,
        rotate: 5,
        duration: 0.85,
        stagger: 0.055,
        ease: EASE,
        clearProps: 'transform',
        scrollTrigger: once(el),
      });
    });

    // Automatic reveals for content that was not marked by hand
    const AUTO_SKIP = '.hero, .phero, [data-reveal], [data-reveal-group], [data-build], .marquee, .prose, nav';
    gsap.utils.toArray<HTMLElement>('main .eyebrow, .footer-cta .eyebrow').forEach((el) => {
      if (el.closest(AUTO_SKIP)) return;
      gsap.from(el, { x: -16, autoAlpha: 0, duration: 0.6, ease: EASE, scrollTrigger: once(el, 'top 92%') });
    });
    gsap.utils.toArray<HTMLElement>('main p.lead').forEach((el) => {
      if (el.closest(AUTO_SKIP)) return;
      gsap.from(el, { y: 16, autoAlpha: 0, duration: 0.6, delay: 0.1, ease: EASE, scrollTrigger: once(el, 'top 92%') });
    });
    const autoItems: HTMLElement[] = [];
    gsap.utils.toArray<HTMLElement>('main section :is(ul, ol)[role="list"], main .card-grid').forEach((list) => {
      if (list.closest(AUTO_SKIP) || list.parentElement?.closest('[role="list"]')) return;
      const kids = [...list.children].filter((c): c is HTMLElement => c instanceof HTMLElement && !c.hasAttribute('data-reveal-item'));
      if (kids.length >= 2) autoItems.push(...kids);
    });
    if (autoItems.length)
      ScrollTrigger.batch(autoItems, {
        start: 'top 92%',
        onEnter: (batch) => {
          const b = fresh(batch);
          if (b.length) gsap.from(b, { y: 28, autoAlpha: 0, scale: 0.98, duration: 0.65, stagger: 0.08, ease: EASE, clearProps: 'transform,opacity,visibility' });
        },
      });
    gsap.utils.toArray<HTMLElement>('main section .media').forEach((el) => {
      if (el.closest(AUTO_SKIP) || el.closest('[data-reveal-item], .fsite, li')) return;
      const img = el.querySelector('img');
      const tl = gsap.timeline({ scrollTrigger: once(el, 'top 90%') });
      tl.from(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power3.inOut', clearProps: 'clipPath' });
      if (img) tl.from(img, { scale: 1.1, duration: 1.1, ease: EASE, clearProps: 'transform' }, 0);
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal="text"]').forEach((el) => {
      gsap.from(el, { y: 14, autoAlpha: 0, duration: 0.55, delay: 0.08, ease: EASE, scrollTrigger: once(el, 'top 92%') });
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal="image"]').forEach((el) => {
      if (el.closest('[data-reveal-group]')) return; // handled by the group
      const img = el.querySelector('img');
      const tl = gsap.timeline({ scrollTrigger: once(el, 'top 90%') });
      tl.from(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.75, ease: 'power3.inOut' });
      if (img) tl.from(img, { scale: 1.08, duration: 1.1, ease: EASE }, 0);
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal="line"]').forEach((el) => {
      gsap.from(el, { scaleX: 0, transformOrigin: 'left center', duration: 0.9, ease: 'power2.out', scrollTrigger: once(el) });
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]');
      if (!items.length) return;
      ScrollTrigger.batch(items, {
        start: 'top 90%',
        onEnter: (batch) => {
          fresh(batch).forEach((item, i) => {
            const media = item.querySelector<HTMLElement>('[data-reveal="image"]');
            const meta = item.querySelectorAll<HTMLElement>('[data-reveal-meta]');
            const tl = gsap.timeline({ delay: i * 0.08 });
            tl.from(item, { y: 22, autoAlpha: 0, duration: 0.6, ease: EASE, clearProps: 'transform,opacity,visibility' });
            if (media) {
              tl.from(media, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'power3.inOut' }, 0);
              const img = media.querySelector('img');
              if (img) tl.from(img, { scale: 1.08, duration: 1, ease: EASE }, 0);
            }
            if (meta.length) tl.from(meta, { y: 10, autoAlpha: 0, duration: 0.45, stagger: 0.06, ease: EASE }, 0.3);
          });
        },
      });
    });

    // Count-up figures
    gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      const from = target > 1900 ? target - 40 : 0;
      const state = { v: from };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        onEnter: () =>
          fresh([el]).length &&
          gsap.to(state, {
            v: target,
            duration: 1.4,
            ease: 'power2.out',
            onUpdate: () => (el.textContent = String(Math.round(state.v))),
          }),
      });
    });

    // Process line: draws with scroll, steps light up as they're reached
    gsap.utils.toArray<HTMLElement>('[data-process]').forEach((section) => {
      const line = section.querySelector<HTMLElement>('[data-process-line]');
      const steps = section.querySelectorAll<HTMLElement>('[data-process-step]');
      if (line) {
        const vertical = getComputedStyle(line).getPropertyValue('--axis').trim() === 'y';
        gsap.fromTo(
          line,
          vertical ? { scaleY: 0 } : { scaleX: 0 },
          {
            ...(vertical ? { scaleY: 1 } : { scaleX: 1 }),
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top 75%', end: 'bottom 70%', scrub: 0.4 },
          },
        );
      }
      steps.forEach((step) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 72%',
          onEnter: () => step.classList.add('is-active'),
          onLeaveBack: () => step.classList.remove('is-active'),
        });
      });
    });

    // Timeline (About page)
    gsap.utils.toArray<HTMLElement>('[data-timeline]').forEach((tlEl) => {
      const line = tlEl.querySelector<HTMLElement>('[data-timeline-line]');
      if (line)
        gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', transformOrigin: 'top', scrollTrigger: { trigger: tlEl, start: 'top 70%', end: 'bottom 60%', scrub: 0.4 } });
    });
  });

  // Recalculate after fonts and late images settle layout.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  // Re-measure whenever the page height changes (e.g. the 3D section adds its pinned scroll,
  // lazy images load), otherwise reveals further down would wait at stale positions.
  let lastH = document.body.scrollHeight;
  let rt: number | undefined;
  new ResizeObserver(() => {
    const h = document.body.scrollHeight;
    if (Math.abs(h - lastH) < 2) return;
    lastH = h;
    window.clearTimeout(rt);
    rt = window.setTimeout(() => ScrollTrigger.refresh(), 150);
  }).observe(document.body);
  window.addEventListener('pagehide', () => ctx.revert(), { once: true });
}

/** Wrap each word of a heading in a mask so it can rise into view. Child elements (e.g. the gold accent) move as one word. */
function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split === 'done') return [...el.querySelectorAll<HTMLElement>('.mw-i')];
  const out: HTMLElement[] = [];
  const wrap = (content: Node) => {
    const mask = document.createElement('span');
    mask.className = 'mw';
    const inner = document.createElement('span');
    inner.className = 'mw-i';
    inner.appendChild(content);
    mask.appendChild(inner);
    out.push(inner);
    return mask;
  };
  [...el.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      (node.textContent ?? '').split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        frag.appendChild(/^\s+$/.test(tok) ? document.createTextNode(tok) : wrap(document.createTextNode(tok)));
      });
      node.replaceWith(frag);
    } else if (node instanceof HTMLElement && !node.classList.contains('sr-only') && node.tagName !== 'BR') {
      node.replaceWith(wrap(node.cloneNode(true)));
    }
  });
  el.dataset.split = 'done';
  return out;
}

/** Photo-layer tilt for project cards (fine pointers only). */
function initTilt() {
  if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.addEventListener(
    'pointermove',
    (e) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('[data-tilt]');
      document.querySelectorAll<HTMLElement>('[data-tilt].is-tilting').forEach((c) => {
        if (c !== card) {
          c.classList.remove('is-tilting');
          c.style.removeProperty('--rx');
          c.style.removeProperty('--ry');
        }
      });
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add('is-tilting');
      card.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`);
    },
    { passive: true },
  );
}

/** Cursor spotlight: cards with data-spotlight get --mx / --my for a radial glow. */
function initSpotlight() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.addEventListener(
    'pointermove',
    (e) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-spotlight]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    },
    { passive: true },
  );
}

try {
  init();
  initTilt();
  initSpotlight();
} catch (err) {
  // Never leave content hidden if something goes wrong.
  console.error(err);
  gsap.set('[data-reveal], [data-reveal-item], [data-reveal-meta], [data-reveal] img', { clearProps: 'all' });
}
