import { Component, lazy, Suspense } from 'react';
import paperThumbnail from '../../assets/paper-thumbnail.png';
import './PdfThumbnail.css';

// pdf.js is large, so it is only downloaded when a thumbnail is actually shown.
const PdfThumbnail = lazy(() => import('./PdfThumbnail'));

/** Safety net: a broken PDF shows the placeholder instead of crashing the page. */
class ThumbnailBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn('PDF thumbnail failed:', error?.message);
  }

  render() {
    if (this.state.failed) {
      return <img className="pdf-thumbnail-fallback" src={paperThumbnail} alt="Paper" width={this.props.width} />;
    }
    return this.props.children;
  }
}

export default function LazyPdfThumbnail(props) {
  const width = props.width ?? 220;
  return (
    <ThumbnailBoundary key={props.url} width={width}>
      <Suspense fallback={<div className="pdf-thumbnail-loading" style={{ width }} />}>
        <PdfThumbnail {...props} />
      </Suspense>
    </ThumbnailBoundary>
  );
}
