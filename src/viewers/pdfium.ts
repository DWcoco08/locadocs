import { localEngine } from '@embedpdf/engine'

// PDFium boots in its own worker on first use and stays warm across files, the viewer and the converters.
// No bundled Arabic and Hebrew fallback fonts: 212 KB gzip on every boot, needed only for PDFs that leave those fonts out.
export const engine = localEngine({ defaultFallbackFonts: false })
