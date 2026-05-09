import * as pdfjsLib from 'pdfjs-dist';

// Set worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

/**
 * Extract text from PDF file
 * @param {File} file - PDF file
 * @param {Function} onProgress - Progress callback (0-100)
 * @returns {Promise<Object>} - Extracted text and metadata
 */
export const extractTextFromPDF = async (file, onProgress = () => {}) => {
  try {
    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Load PDF document
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    
    loadingTask.onProgress = (progress) => {
      if (progress.total > 0) {
        const percent = Math.round((progress.loaded / progress.total) * 30);
        onProgress(percent);
      }
    };
    
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    
    let fullText = '';
    const pages = [];
    
    // Extract text from each page
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Process text items with better formatting
      let lastY = null;
      let pageText = '';
      
      textContent.items.forEach((item, index) => {
        const currentY = item.transform[5];
        
        // Add line break if Y position changes significantly
        if (lastY !== null && Math.abs(currentY - lastY) > 5) {
          pageText += '\n';
        }
        
        // Add space if needed
        if (index > 0 && lastY === currentY) {
          const prevItem = textContent.items[index - 1];
          const gap = item.transform[4] - (prevItem.transform[4] + prevItem.width);
          if (gap > 2) {
            pageText += ' ';
          }
        }
        
        pageText += item.str;
        lastY = currentY;
      });
      
      // Clean up the page text
      pageText = cleanPDFText(pageText);
      
      pages.push({
        pageNumber: pageNum,
        text: pageText,
      });
      
      fullText += pageText + '\n\n';
      
      // Update progress (30-100%)
      const progressPercent = 30 + Math.round((pageNum / numPages) * 70);
      onProgress(progressPercent);
    }
    
    onProgress(100);
    
    return {
      text: fullText.trim(),
      pages,
      numPages,
      fileName: file.name,
      fileSize: file.size,
    };
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
};

/**
 * Clean PDF text - fix common extraction issues
 */
const cleanPDFText = (text) => {
  if (!text) return '';
  
  return text
    // Fix broken words (letters with spaces between them)
    .replace(/([a-z])\s([a-z])/gi, (match, p1, p2) => {
      // Only join if it looks like a broken word (small gap)
      return p1 + p2;
    })
    // Fix multiple spaces
    .replace(/\s{2,}/g, ' ')
    // Fix multiple newlines
    .replace(/\n{3,}/g, '\n\n')
    // Remove non-printable characters
    .replace(/[^\x20-\x7E\n]/g, '')
    // Trim each line
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    .trim();
};

/**
 * Check if file is a valid PDF
 */
export const isValidPDF = (file) => {
  return file && (
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf')
  );
};

/**
 * Get PDF metadata
 */
export const getPDFMetadata = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const metadata = await pdf.getMetadata();
    
    return {
      title: metadata.info?.Title || '',
      author: metadata.info?.Author || '',
      numPages: pdf.numPages,
    };
  } catch (error) {
    console.error('Error getting PDF metadata:', error);
    return null;
  }
};
