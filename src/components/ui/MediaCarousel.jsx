import { useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6';

function MediaCarousel({ slides, label, caption, fit = 'cover' }) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef(null);
  const current = slides[index];
  const count = slides.length;
  const hasMultiple = count > 1;
  const isVideo = current.type === 'video';
  const mediaClass = `block h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover'}`;

  useEffect(() => {
    if (!hasMultiple) return;

    const neighbors = new Set([(index + 1) % count, (index - 1 + count) % count]);
    for (const neighbor of neighbors) {
      const slide = slides[neighbor];
      const src = slide.type === 'video' ? slide.poster : slide.src;
      if (src) {
        const image = new Image();
        image.src = src;
        void image.decode().catch(() => {});
      }
    }
  }, [count, hasMultiple, index, slides]);

  function moveSlide(offset) {
    setIndex(currentIndex => (currentIndex + offset + count) % count);
  }

  function startSwipe(event) {
    touchStart.current = null;
    if (event.touches.length !== 1 || event.target.closest('button')) return;

    const { clientX, clientY } = event.touches[0];
    // Leave the native playback controls available for tapping and seeking.
    if (isVideo && clientY > event.currentTarget.getBoundingClientRect().bottom - 56) return;
    touchStart.current = { x: clientX, y: clientY };
  }

  function finishSwipe(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.touches.length > 0) return;

    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - start.x;
    const dy = clientY - start.y;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
      moveSlide(dx < 0 ? 1 : -1);
    }
  }

  const arrowClass = 'absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200';

  return (
    <figure aria-label={label} className="self-start overflow-hidden rounded-lg border border-white/10 bg-black/35">
      <div
        className={`relative aspect-[4/3] ${hasMultiple ? 'touch-pan-y' : ''}`}
        onTouchStart={hasMultiple ? startSwipe : undefined}
        onTouchEnd={hasMultiple ? finishSwipe : undefined}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        {isVideo ? (
          <video
            src={current.src}
            poster={current.poster}
            className={mediaClass}
            controls
            muted
            playsInline
            preload="metadata"
            aria-label={current.alt || `${label} video`}
          />
        ) : (
          <img src={current.src} alt={current.alt || `${label} photo`} className={mediaClass} decoding="async" draggable={false} />
        )}

        {hasMultiple && (
          <>
            <button type="button" onClick={() => moveSlide(-1)} aria-label="Previous slide" className={`${arrowClass} left-3`}>
              <FaChevronLeft aria-hidden="true" className="text-xs" />
            </button>
            <button type="button" onClick={() => moveSlide(1)} aria-label="Next slide" className={`${arrowClass} right-3`}>
              <FaChevronRight aria-hidden="true" className="text-xs" />
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <div role="group" aria-label="Choose slide" className="flex items-center justify-center border-t border-white/10 bg-black/30 px-4 py-1">
          {slides.map((slide, dotIndex) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setIndex(dotIndex)}
              aria-label={`Show ${slide.type === 'video' ? 'video' : 'photo'}, slide ${dotIndex + 1} of ${count}`}
              aria-current={dotIndex === index ? 'true' : undefined}
              className="grid h-10 min-w-8 place-items-center rounded-full px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200"
            >
              <span aria-hidden="true" className={`h-2 rounded-full ${dotIndex === index ? 'w-7 bg-cyan-200' : 'w-2 bg-white/35'}`} />
            </button>
          ))}
        </div>
      )}

      {caption && <figcaption className="border-t border-white/10 px-4 py-3 text-xs leading-5 text-slate-300">{caption}</figcaption>}
    </figure>
  );
}

export default MediaCarousel;
