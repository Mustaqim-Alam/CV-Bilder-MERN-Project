import { useReactToPrint } from "react-to-print";
import { fileNameFor } from "../../lib/resume";
import { PRINT_PAGE_STYLE } from "./page";

/**
 * Returns a function that opens the browser's print dialog for the resume in `contentRef`.
 * "Save as PDF" produces a vector PDF with real, selectable text — which ATS parsers need.
 */
export function usePrintResume(contentRef, content, options = {}) {
  return useReactToPrint({
    contentRef,
    documentTitle: fileNameFor(content),
    pageStyle: PRINT_PAGE_STYLE,
    ...options,
  });
}
