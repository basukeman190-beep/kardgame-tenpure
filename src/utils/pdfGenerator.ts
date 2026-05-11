import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const A4 = { width: 210, height: 297 };

export async function captureElementToPdfPage(
  pdf: jsPDF,
  element: HTMLElement,
  pageIndex: number,
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true,
    logging: false,
  });
  const imgData = canvas.toDataURL('image/jpeg', 0.92);
  if (pageIndex > 0) pdf.addPage('a4', 'portrait');
  pdf.addImage(imgData, 'JPEG', 0, 0, A4.width, A4.height, undefined, 'FAST');
}

export function createA4Pdf(): jsPDF {
  return new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
}

export function downloadPdf(pdf: jsPDF, filename: string) {
  pdf.save(filename);
}
