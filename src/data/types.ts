/** A single image used somewhere on the site. */
export interface Media {
  /**
   * Path under public/.
   * - Normal image: full path, e.g. '/media/projects/x/x-exterior-01.webp'
   * - responsive: true → base path without width/extension; the AVIF/WebP/JPEG
   *   files created by `npm run media` are picked up automatically.
   */
  src: string;
  alt: string;
  /** photo = real photograph, render = design render (labelled on the site), model = photo of a scale model */
  kind: 'photo' | 'render' | 'model';
  responsive?: boolean;
  /** CSS object-position to keep the important part visible when cropped */
  position?: string;
  caption?: string;
}
