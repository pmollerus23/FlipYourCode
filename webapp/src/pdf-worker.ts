import { pdfjs } from 'react-pdf';

// Use the .js version for better compatibility
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';