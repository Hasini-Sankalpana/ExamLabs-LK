import { Document, Page, pdfjs } from 'react-pdf';
import paperThumbnail from '../../assets/paper-thumbnail.png';
import './PdfThumbnail.css';

// Bundle the pdf.js worker locally instead of loading it from a CDN.
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export function ThumbnailFallback({ width = 220 }) {
  return <img className="pdf-thumbnail-fallback" src={paperThumbnail} alt="Paper" width={width} />;
}

/** Renders the first page of a PDF as a thumbnail, with a static image fallback. */
export default function PdfThumbnail({ url, width = 220 }) {
  if (!url) return <ThumbnailFallback width={width} />;

  return (
    <Document
      file={url}
      // react-pdf v11 defaults to Suspense mode, which throws load errors (e.g. a 404)
      // up the tree. Effect mode reports them here and renders `error` instead.
      suspense={false}
      className="pdf-thumbnail"
      loading={<div className="pdf-thumbnail-loading" style={{ width }} />}
      error={<ThumbnailFallback width={width} />}
      noData={<ThumbnailFallback width={width} />}
      onLoadError={(err) => console.warn(`Could not load PDF thumbnail: ${url}`, err.message)}
    >
      <Page
        pageNumber={1}
        width={width}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        error={<ThumbnailFallback width={width} />}
      />
    </Document>
  );
}
