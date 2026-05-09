import mammoth from 'mammoth';

/**
 * Extract text from DOCX file
 * @param {File} file - DOCX file
 * @param {Function} onProgress - Progress callback (0-100)
 * @returns {Promise<Object>} - Extracted text and metadata
 */
export const extractTextFromDOCX = async (file, onProgress = () => {}) => {
  try {
    onProgress(10);
    
    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    
    onProgress(30);
    
    // Extract raw text
    const textResult = await mammoth.extractRawText({ arrayBuffer });
    
    onProgress(70);
    
    // Also extract with HTML for better formatting info
    const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
    
    onProgress(90);
    
    // Clean the extracted text
    const cleanedText = cleanDOCXText(textResult.value);
    
    onProgress(100);
    
    return {
      text: cleanedText,
      html: htmlResult.value,
      fileName: file.name,
      fileSize: file.size,
      messages: textResult.messages, // Any conversion warnings
    };
  } catch (error) {
    console.error('DOCX extraction error:', error);
    throw new Error(`Failed to extract text from DOCX: ${error.message}`);
  }
};

/**
 * Clean DOCX text - fix common extraction issues
 */
const cleanDOCXText = (text) => {
  if (!text) return '';
  
  return text
    // Fix multiple spaces
    .replace(/ {2,}/g, ' ')
    // Fix multiple newlines but preserve paragraph breaks
    .replace(/\n{3,}/g, '\n\n')
    // Remove non-breaking spaces
    .replace(/\u00A0/g, ' ')
    // Remove other special unicode characters
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    // Trim each line
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    .trim();
};

/**
 * Check if file is a valid DOCX
 */
export const isValidDOCX = (file) => {
  return file && (
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.name.toLowerCase().endsWith('.docx')
  );
};

/**
 * Extract structured content from DOCX
 * Attempts to identify headings, paragraphs, lists
 */
export const extractStructuredContent = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    
    // Convert to HTML to preserve structure
    const result = await mammoth.convertToHtml({ 
      arrayBuffer,
      styleMap: [
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
        "p[style-name='List Number'] => ol > li:fresh",
        "p[style-name='List Bullet'] => ul > li:fresh",
      ]
    });
    
    return {
      html: result.value,
      text: await mammoth.extractRawText({ arrayBuffer }).then(r => r.value),
      messages: result.messages,
    };
  } catch (error) {
    console.error('Error extracting structured content:', error);
    throw error;
  }
};
