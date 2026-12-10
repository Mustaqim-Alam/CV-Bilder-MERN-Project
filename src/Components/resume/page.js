// A4 geometry shared by the on-screen preview and the print (PDF) stylesheet.
export const MM_TO_PX = 96 / 25.4;
export const PAGE_WIDTH_PX = 210 * MM_TO_PX;
export const PAGE_HEIGHT_PX = 297 * MM_TO_PX;

const PRINT_MARGIN_MM = 12;

// Page 1 has no top margin (the template has its own padding);
// later pages get a margin top and bottom so text never touches the edge.
export const PAGE_BREAKS_MM = {
  first: 297 - PRINT_MARGIN_MM,
  next: 297 - PRINT_MARGIN_MM * 2,
};

export const PRINT_PAGE_STYLE = `
  @page { size: A4; margin: ${PRINT_MARGIN_MM}mm 0; }
  @page :first { margin-top: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  .resume-page { box-shadow: none !important; min-height: ${PAGE_BREAKS_MM.first - 1}mm !important; }
`;
