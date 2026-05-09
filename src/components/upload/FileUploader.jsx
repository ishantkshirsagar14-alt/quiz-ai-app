import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { formatFileSize } from '../../utils/helpers';

const ACCEPTED_FILES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

const FileUploader = ({ onFileSelect, disabled = false, maxSize = 50 * 1024 * 1024 }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError(null);
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors[0]?.code === 'file-too-large') {
        setError('File is too large. Maximum size is 50MB.');
      } else if (rejection.errors[0]?.code === 'file-invalid-type') {
        setError('Invalid file type. Please upload a PDF or DOCX file.');
      } else {
        setError('Unable to upload this file. Please try another.');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILES,
    maxSize,
    disabled,
    multiple: false,
  });

  const clearFile = () => {
    setSelectedFile(null);
    setError(null);
  };

  const getIcon = () => {
    if (error) return <AlertCircle className="w-12 h-12 text-red-400" />;
    if (selectedFile) return <CheckCircle className="w-12 h-12 text-green-400" />;
    return <Upload className="w-12 h-12 text-purple-400" />;
  };

  const getStatusText = () => {
    if (error) return error;
    if (selectedFile) return 'File selected!';
    if (isDragActive) return 'Drop your file here...';
    return 'Drag & drop your file here';
  };

  return (
    <div className="w-full">
      <motion.div
        {...getRootProps()}
        className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed p-8
          transition-all duration-300 ease-in-out
          ${isDragActive && !isDragReject ? 'border-purple-500 bg-purple-500/10' : ''}
          ${isDragReject ? 'border-red-500 bg-red-500/10' : ''}
          ${selectedFile ? 'border-green-500 bg-green-500/10' : ''}
          ${error ? 'border-red-500 bg-red-500/10' : ''}
          ${!isDragActive && !selectedFile && !error ? 'border-white/20 hover:border-purple-500 hover:bg-purple-500/5' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        whileHover={!disabled ? { scale: 1.01 } : {}}
        whileTap={!disabled ? { scale: 0.99 } : {}}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center justify-center text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          >
            {getIcon()}
          </motion.div>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={getStatusText()}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mt-4"
            >
              <p className="text-lg font-medium text-white">
                {getStatusText()}
              </p>
              
              {!selectedFile && !error && (
                <p className="mt-2 text-sm text-gray-400">
                  or <span className="text-purple-400 underline">browse</span> to choose a file
                </p>
              )}
            </motion.div>
          </AnimatePresence>
          
          {selectedFile && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex items-center gap-3 px-4 py-2 bg-white/10 rounded-lg"
            >
              <FileText className="w-5 h-5 text-purple-400" />
              <div className="text-left">
                <p className="text-sm font-medium text-white truncate max-w-[200px]">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-gray-400">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearFile();
                }}
                className="ml-2 p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </motion.div>
          )}
        </div>
        
        {/* Supported formats */}
        {!selectedFile && (
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-gray-500">
            <span className="px-2 py-1 bg-white/5 rounded">PDF</span>
            <span className="px-2 py-1 bg-white/5 rounded">DOCX</span>
            <span className="text-gray-600">Max {formatFileSize(maxSize)}</span>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FileUploader;
