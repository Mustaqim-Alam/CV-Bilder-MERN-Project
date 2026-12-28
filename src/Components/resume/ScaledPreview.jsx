import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PAGE_BREAKS_MM, MM_TO_PX, PAGE_HEIGHT_PX, PAGE_WIDTH_PX } from "./page";

/**
 * Shows an A4 resume scaled down to fit its container's width.
 * With `showPageBreaks`, draws a dashed line where the PDF will start a new page
 * and reports the number of pages through `onPageCountChange`.
 */
export default function ScaledPreview({ children, maxScale = 1, showPageBreaks = false, onPageCountChange, className = "" }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [scale, setScale] = useState(0);
  const [height, setHeight] = useState(PAGE_HEIGHT_PX);
  const [contentHeight, setContentHeight] = useState(0);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    const measure = () => {
      setScale(Math.min(maxScale, outer.clientWidth / PAGE_WIDTH_PX));
      setHeight(inner.offsetHeight);
      if (showPageBreaks) setContentHeight(measureContentHeight(inner));
    };
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(outer);
    resizeObserver.observe(inner);

    // The page has an A4 min-height, so its size doesn't change while content fits on
    // page 1. Watch the content itself to know where the text really ends.
    const mutationObserver = showPageBreaks
      ? new MutationObserver(() => setContentHeight(measureContentHeight(inner)))
      : null;
    mutationObserver?.observe(inner, { subtree: true, childList: true, characterData: true, attributes: true });

    return () => {
      resizeObserver.disconnect();
      mutationObserver?.disconnect();
    };
  }, [maxScale, showPageBreaks]);

  const breaks = showPageBreaks ? pageBreakOffsets(contentHeight) : [];
  const pageCount = breaks.length + 1;
  useEffect(() => {
    onPageCountChange?.(pageCount);
  }, [onPageCountChange, pageCount]);

  return (
    <div ref={outerRef} className={className}>
      <div className="relative mx-auto" style={{ height: height * scale, width: PAGE_WIDTH_PX * scale }}>
        <div
          ref={innerRef}
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: PAGE_WIDTH_PX, transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }}
        >
          {children}
          {breaks.map((top, i) => (
            <div
              key={top}
              aria-hidden
              className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-brand-500/70"
              style={{ top }}
            >
              <span className="absolute -top-3 right-2 rounded bg-brand-500 px-2 py-0.5 text-xs font-medium text-white">
                Page {i + 2}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const BOTTOM_PADDING_PX = 14 * MM_TO_PX;

/** Unscaled distance from the top of the page to the bottom of its last block of text, plus padding. */
function measureContentHeight(container) {
  const page = container.querySelector(".resume-page");
  if (!page) return 0;
  const pageRect = page.getBoundingClientRect();
  const scale = pageRect.width / PAGE_WIDTH_PX || 1;
  let bottom = 0;
  page.querySelectorAll("header, section").forEach((el) => {
    bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
  });
  return (bottom - pageRect.top) / scale + BOTTOM_PADDING_PX;
}

function pageBreakOffsets(contentHeight) {
  const offsets = [];
  let position = PAGE_BREAKS_MM.first * MM_TO_PX;
  while (position < contentHeight - 4) {
    offsets.push(position);
    position += PAGE_BREAKS_MM.next * MM_TO_PX;
  }
  return offsets;
}
