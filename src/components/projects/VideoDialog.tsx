import { useEffect, useRef, useState } from 'react';

interface Props {
  src: string;
  poster: string;
  title: string;
  captions?: string | null;
  buttonLabel?: string;
}

/** Large glass "Play video" button that opens an accessible video dialog. */
export default function VideoDialog({ src, poster, title, captions, buttonLabel = 'Play Video' }: Props) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = 'hidden';
      videoRef.current?.play().catch(() => {});
    }
    if (!open && d.open) d.close();
  }, [open]);

  const onClose = () => {
    videoRef.current?.pause();
    document.documentElement.style.overflow = '';
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button ref={triggerRef} type="button" className="btn btn--glass btn--lg video-trigger" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="video-trigger__icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path d="M8 5.5v13a.5.5 0 0 0 .77.42l10-6.5a.5.5 0 0 0 0-.84l-10-6.5A.5.5 0 0 0 8 5.5Z" fill="currentColor" />
          </svg>
        </span>
        <span>{buttonLabel}</span>
      </button>
      <dialog
        ref={dialogRef}
        className="vdialog"
        aria-label={title}
        onClose={onClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="vdialog__inner">
          <div className="vdialog__bar">
            <p className="vdialog__title">{title}</p>
            <button type="button" className="vdialog__close" onClick={() => dialogRef.current?.close()} aria-label="Close video">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {open && (
            <video ref={videoRef} className="vdialog__video" controls playsInline preload="metadata" poster={poster}>
              <source src={src} type="video/mp4" />
              {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
              Your browser cannot play this video. <a href={src}>Download the video</a>.
            </video>
          )}
        </div>
      </dialog>
    </>
  );
}
