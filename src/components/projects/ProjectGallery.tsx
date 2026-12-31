import { useCallback, useEffect, useRef, useState } from 'react';

export interface GalleryImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  label?: string | null;
}

interface Props {
  images: GalleryImage[];
  title: string;
}

/**
 * Thumbnail grid + lightbox. Previous / next / close buttons, arrow keys,
 * Escape, swipe on touch, focus returns to the thumbnail that opened it.
 */
export default function ProjectGallery({ images, title }: Props) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastOpened = useRef(0);
  const touchX = useRef<number | null>(null);
  const many = images.length > 1;

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index !== null && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = 'hidden';
    }
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (!many) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, go, many]);

  const open = (i: number) => {
    lastOpened.current = i;
    setIndex(i);
  };
  const onClose = () => {
    document.documentElement.style.overflow = '';
    setIndex(null);
    thumbs.current[lastOpened.current]?.focus();
  };

  const current = index !== null ? images[index] : null;

  return (
    <>
      <ul className="gallery" role="list">
        {images.map((img, i) => (
          <li key={img.src}>
            <button
              ref={(el) => {
                thumbs.current[i] = el;
              }}
              type="button"
              className="gallery__btn"
              onClick={() => open(i)}
              aria-label={`Open image ${i + 1} of ${images.length}: ${img.alt}`}
            >
              <img src={img.src} alt="" width={img.width} height={img.height} loading="lazy" decoding="async" />
              {img.label && <span className="media-label">{img.label}</span>}
              <span className="gallery__zoom" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
              </span>
            </button>
            {img.caption && <p className="gallery__cap">{img.caption}</p>}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="lbox"
        aria-label={`${title} — image viewer`}
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
      >
        {current && index !== null && (
          <div className="lbox__inner">
            <div className="lbox__top">
              <p aria-live="polite">
                {index + 1} / {images.length}
              </p>
              <button type="button" className="lbox__btn" onClick={() => dialogRef.current?.close()} aria-label="Close image viewer" autoFocus>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div
              className="lbox__stage"
              onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchX.current === null || !many) return;
                const dx = e.changedTouches[0].clientX - touchX.current;
                if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
                touchX.current = null;
              }}
            >
              <img key={current.src} src={current.src} alt={current.alt} width={current.width} height={current.height} />
              {many && (
                <>
                  <button type="button" className="lbox__btn lbox__nav lbox__nav--prev" onClick={() => go(-1)} aria-label="Previous image">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 12H5M11 18l-6-6 6-6" />
                    </svg>
                  </button>
                  <button type="button" className="lbox__btn lbox__nav lbox__nav--next" onClick={() => go(1)} aria-label="Next image">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                </>
              )}
            </div>
            <div className="lbox__caption">
              {current.label && <span className="media-label" style={{ position: 'static' }}>{current.label}</span>}
              <span>{current.caption ?? current.alt}</span>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
