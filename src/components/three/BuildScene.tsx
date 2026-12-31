import { useEffect, useRef } from 'react';

interface Props {
  stages: string[];
}

/**
 * Decides whether the 3D model is worth showing (wide screen, fine pointer,
 * motion allowed, WebGL available). If so, it loads Three.js on demand, switches
 * the section into 3D mode and links a short pinned scroll to the model.
 * Otherwise it does nothing and the illustrated HTML steps remain.
 */
export default function BuildScene({ stages }: Props) {
  const mountRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = mountRef.current?.closest<HTMLElement>('[data-build]');
    const mount = section?.querySelector<HTMLElement>('[data-build-mount]');
    if (!mount || !section) return;

    // Same 3D sequence on desktop, tablet and phone; only very short (landscape phone) screens
    // and reduced-motion users keep the illustrated steps.
    const SIZE_QUERY = '(min-height: 560px) and (min-width: 320px)';
    const capable = window.matchMedia(SIZE_QUERY).matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!capable) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        // Load the 3D code; retry once if a chunk fails to download (flaky network, fresh deploy)
        const load = () => Promise.all([import('./scene'), import('gsap'), import('gsap/ScrollTrigger')]);
        const [{ createBuildScene }, { gsap }, { ScrollTrigger }] = await load().catch(
          () => new Promise<Awaited<ReturnType<typeof load>>>((res, rej) => setTimeout(() => load().then(res, rej), 1200)),
        );
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        section.dataset.mode = '3d';
        const scene = createBuildScene(mount, () => {
          // WebGL context lost → fall back to the illustrated steps
          teardown();
        });

        const items = [...section.querySelectorAll<HTMLElement>('[data-build-stage]')];
        const segs = [...section.querySelectorAll<HTMLElement>('[data-build-seg]')];
        const current = section.querySelector<HTMLElement>('[data-build-current]');
        let stage = -1;
        const setStage = (s: number) => {
          if (s === stage) return;
          stage = s;
          items.forEach((el, i) => el.classList.toggle('is-active', i === s));
          segs.forEach((el, i) => el.classList.toggle('is-on', i <= s));
          if (current) current.textContent = `Stage ${s + 1} of ${stages.length}: ${stages[s]}`;
        };

        const headerH = () => document.querySelector<HTMLElement>('[data-header]')?.offsetHeight ?? 0;
        const pin = section.querySelector<HTMLElement>('[data-build-pin]')!;
        const ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: section,
            pin,
            start: () => `top top+=${headerH()}`,
            end: () => `+=${Math.round(window.innerHeight * 1.4)}`,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              scene.setProgress(self.progress);
              setStage(Math.min(stages.length - 1, Math.floor(self.progress * stages.length * 0.999)));
            },
          });
        }, section);
        scene.setProgress(0);
        setStage(0);
        ScrollTrigger.refresh();

        // Re-check capability on resize (e.g. window narrowed below desktop)
        const mq = window.matchMedia(SIZE_QUERY);
        const onMq = () => {
          if (!mq.matches) teardown();
        };
        mq.addEventListener('change', onMq);

        let tornDown = false;
        function teardown() {
          if (tornDown) return;
          tornDown = true;
          mq.removeEventListener('change', onMq);
          ctx.revert();
          scene.dispose();
          section!.dataset.mode = 'static';
          items.forEach((el, i) => el.classList.toggle('is-active', i === 0));
          ScrollTrigger.refresh();
        }
        cleanup = teardown;
      } catch (err) {
        console.warn('3D sequence unavailable, showing illustrations instead.', err);
        section.dataset.mode = 'static';
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [stages]);

  // Sentinel only: it stays visible so the island hydrates near the viewport; the canvas goes into [data-build-mount].
  return <span ref={mountRef} style={{ position: 'absolute', top: 0, left: 0, width: 1, height: 1 }} aria-hidden="true" />;
}
